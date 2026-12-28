ALTER TABLE public.modulos
  ADD COLUMN IF NOT EXISTS state BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE public.modulos
SET state = TRUE
WHERE state IS DISTINCT FROM TRUE;

ALTER TABLE public.empresa_suscripciones
  ADD COLUMN IF NOT EXISTS prorroga_hasta DATE;

ALTER TABLE public.suscripcion_facturas
  ADD COLUMN IF NOT EXISTS aviso_limite_dia_1_at TIMESTAMPTZ;

INSERT INTO public.impresoras (id_caja)
SELECT c.id
FROM public.caja c
WHERE NOT EXISTS (
  SELECT 1
  FROM public.impresoras i
  WHERE i.id_caja = c.id
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_impresoras_id_caja
  ON public.impresoras (id_caja);

DO $$
DECLARE
  v_mod_impresoras BIGINT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.modulos WHERE link = '/configuracion/impresoras') THEN
    INSERT INTO public.modulos (nombre, "check", descripcion, icono, link, etiquetas, state)
    VALUES (
      'Impresoras',
      false,
      'Configura la impresión directa térmica con QZ Tray',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="14" y="8" width="36" height="14" rx="3" fill="%236366F1"/><rect x="8" y="20" width="48" height="24" rx="6" fill="%231E293B"/><rect x="16" y="34" width="32" height="20" rx="3" fill="%23F8FAFC" stroke="%23CBD5E1" stroke-width="2"/><line x1="22" y1="41" x2="42" y2="41" stroke="%2364748B" stroke-width="2.5" stroke-linecap="round"/><line x1="22" y1="47" x2="36" y2="47" stroke="%2394A3B8" stroke-width="2.5" stroke-linecap="round"/><circle cx="48" cy="27" r="2.5" fill="%2310B981"/></svg>',
      '/configuracion/impresoras',
      '#configuracion',
      TRUE
    );
  ELSE
    UPDATE public.modulos
    SET
      nombre = 'Impresoras',
      descripcion = COALESCE(NULLIF(TRIM(descripcion), ''), 'Configura la impresión directa térmica con QZ Tray'),
      etiquetas = '#configuracion',
      state = TRUE
    WHERE link = '/configuracion/impresoras';
  END IF;

  SELECT id INTO v_mod_impresoras
  FROM public.modulos
  WHERE link = '/configuracion/impresoras'
  LIMIT 1;

  INSERT INTO public.permisos_default (id_rol, id_modulo)
  SELECT r.id, v_mod_impresoras
  FROM public.roles r
  WHERE TRIM(BOTH E' \t\r\n' FROM LOWER(r.nombre)) IN ('superadmin', 'admin', 'administrador', 'cajero')
    AND v_mod_impresoras IS NOT NULL
    AND NOT EXISTS (
      SELECT 1
      FROM public.permisos_default pd
      WHERE pd.id_rol = r.id AND pd.id_modulo = v_mod_impresoras
    );

  INSERT INTO public.permisos (id_usuario, id_modulo)
  SELECT u.id, v_mod_impresoras
  FROM public.usuarios u
  INNER JOIN public.roles r ON r.id = u.id_rol
  WHERE TRIM(BOTH E' \t\r\n' FROM LOWER(r.nombre)) IN ('superadmin', 'admin', 'administrador', 'cajero')
    AND v_mod_impresoras IS NOT NULL
    AND NOT EXISTS (
      SELECT 1
      FROM public.permisos p
      WHERE p.id_usuario = u.id AND p.id_modulo = v_mod_impresoras
    );
END $$;

GRANT SELECT ON public.empresa_suscripciones TO authenticated;
GRANT SELECT ON public.suscripcion_facturas TO authenticated;

DROP POLICY IF EXISTS select_empresa_suscripciones_propietario ON public.empresa_suscripciones;
CREATE POLICY select_empresa_suscripciones_propietario
  ON public.empresa_suscripciones
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.usuarios u
      LEFT JOIN public.asignacion_sucursal asig ON asig.id_usuario = u.id
      LEFT JOIN public.sucursales s ON s.id = asig.id_sucursal
      LEFT JOIN public.empresa e ON e.id_usuario = u.id
      WHERE u.id_auth = auth.uid()::text
        AND (
          s.id_empresa = empresa_suscripciones.id_empresa
          OR e.id = empresa_suscripciones.id_empresa
        )
    )
  );

DROP POLICY IF EXISTS select_suscripcion_facturas_propietario ON public.suscripcion_facturas;
CREATE POLICY select_suscripcion_facturas_propietario
  ON public.suscripcion_facturas
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.usuarios u
      LEFT JOIN public.asignacion_sucursal asig ON asig.id_usuario = u.id
      LEFT JOIN public.sucursales s ON s.id = asig.id_sucursal
      LEFT JOIN public.empresa e ON e.id_usuario = u.id
      WHERE u.id_auth = auth.uid()::text
        AND (
          s.id_empresa = suscripcion_facturas.id_empresa
          OR e.id = suscripcion_facturas.id_empresa
        )
    )
  );

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'empresa_suscripciones'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.empresa_suscripciones;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'suscripcion_facturas'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.suscripcion_facturas;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.obtener_estado_suscripcion_empresa(
  _id_empresa BIGINT,
  _fecha_referencia DATE DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_hoy DATE := COALESCE(_fecha_referencia, (NOW() AT TIME ZONE 'America/Bogota')::DATE);
  v_emp RECORD;
  v_owner_correo TEXT := '';
  v_susc RECORD;
  v_fact RECORD;
  v_es_invitado BOOLEAN := FALSE;
  v_estado_acceso TEXT := 'ok';
  v_motivo TEXT := 'al_dia';
  v_nequi TEXT := '3116025328';
  v_wa_veronica TEXT := '3163511784';
  v_fecha_limite DATE;
BEGIN
  IF _id_empresa IS NULL THEN
    RETURN jsonb_build_object(
      'estado_acceso', 'ok',
      'motivo', 'sin_empresa',
      'es_invitado', FALSE,
      'id_empresa', NULL,
      'nombre_empresa', '',
      'numero_factura', NULL,
      'periodo_clave', NULL,
      'mes_facturado', NULL,
      'total_cop', 0,
      'saldo_pendiente_cop', 0,
      'fecha_vencimiento', NULL,
      'estado_factura', NULL,
      'prorroga_hasta', NULL,
      'mes_gratis_hasta', NULL,
      'fecha_hoy_colombia', v_hoy,
      'nequi_destino', v_nequi,
      'whatsapp_veronica', v_wa_veronica
    );
  END IF;

  SELECT
    COALESCE(NULLIF(TRIM(nequi_destino), ''), '3116025328'),
    RIGHT(REGEXP_REPLACE(COALESCE(NULLIF(TRIM(telefono_agente), ''), '3163511784'), '\D', '', 'g'), 10)
  INTO v_nequi, v_wa_veronica
  FROM public.softcreate_agent_config
  WHERE id = 1;

  v_nequi := COALESCE(NULLIF(v_nequi, ''), '3116025328');
  v_wa_veronica := COALESCE(NULLIF(v_wa_veronica, ''), '3163511784');

  SELECT e.id, e.nombre, e.correo, e.id_usuario
  INTO v_emp
  FROM public.empresa e
  WHERE e.id = _id_empresa;

  IF v_emp.id_usuario IS NOT NULL THEN
    SELECT COALESCE(u.correo, '')
    INTO v_owner_correo
    FROM public.usuarios u
    WHERE u.id = v_emp.id_usuario;
  END IF;

  v_es_invitado := (
    _id_empresa = 4364
    OR LOWER(TRIM(COALESCE(v_emp.correo, ''))) = 'tester1@gmail.com'
    OR LOWER(TRIM(COALESCE(v_owner_correo, ''))) = 'tester1@gmail.com'
    OR EXISTS (
      SELECT 1
      FROM public.usuarios u
      INNER JOIN public.asignacion_sucursal asig ON asig.id_usuario = u.id
      INNER JOIN public.sucursales s ON s.id = asig.id_sucursal
      WHERE s.id_empresa = _id_empresa
        AND LOWER(TRIM(COALESCE(u.correo, ''))) = 'tester1@gmail.com'
    )
  );

  SELECT *
  INTO v_susc
  FROM public.empresa_suscripciones es
  WHERE es.id_empresa = _id_empresa
  LIMIT 1;

  SELECT *
  INTO v_fact
  FROM public.suscripcion_facturas sf
  WHERE sf.id_empresa = _id_empresa
    AND sf.estado IN ('pendiente', 'en_revision')
    AND COALESCE(sf.saldo_pendiente_cop, 0) > 0
    AND COALESCE(sf.es_mes_gratis, FALSE) = FALSE
  ORDER BY sf.fecha_vencimiento ASC, sf.id DESC
  LIMIT 1;

  IF v_es_invitado THEN
    v_estado_acceso := 'ok';
    v_motivo := 'modo_invitado';
  ELSIF v_susc.id IS NOT NULL AND (
    v_susc.estado = 'mes_gratis'
    OR (v_susc.mes_gratis_hasta IS NOT NULL AND v_susc.mes_gratis_hasta >= v_hoy)
  ) THEN
    v_estado_acceso := 'ok';
    v_motivo := 'mes_gratis';
  ELSIF v_susc.id IS NOT NULL AND v_susc.prorroga_hasta IS NOT NULL AND v_susc.prorroga_hasta >= v_hoy THEN
    v_estado_acceso := 'ok';
    v_motivo := 'prorroga_vigente';
  ELSIF v_fact.id IS NULL THEN
    v_estado_acceso := 'ok';
    v_motivo := 'sin_factura_pendiente';
  ELSE
    v_fecha_limite := v_fact.fecha_vencimiento;
    IF v_hoy < v_fecha_limite THEN
      v_estado_acceso := 'ok';
      v_motivo := 'dentro_de_plazo';
    ELSIF v_hoy = v_fecha_limite THEN
      v_estado_acceso := 'aviso_24h';
      v_motivo := 'fecha_limite_dia_1';
    ELSE
      v_estado_acceso := 'bloqueado';
      v_motivo := 'factura_vencida_dia_2';
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'estado_acceso', v_estado_acceso,
    'motivo', v_motivo,
    'es_invitado', v_es_invitado,
    'id_empresa', _id_empresa,
    'nombre_empresa', COALESCE(v_emp.nombre, ''),
    'numero_factura', v_fact.numero_factura,
    'periodo_clave', v_fact.periodo_clave,
    'mes_facturado', COALESCE(v_fact.mes_facturado, v_fact.desglose_json->>'mesFacturadoNombre', v_fact.periodo_clave),
    'total_cop', COALESCE(v_fact.total_cop, 0),
    'saldo_pendiente_cop', COALESCE(v_fact.saldo_pendiente_cop, 0),
    'fecha_vencimiento', v_fact.fecha_vencimiento,
    'estado_factura', v_fact.estado,
    'prorroga_hasta', v_susc.prorroga_hasta,
    'mes_gratis_hasta', v_susc.mes_gratis_hasta,
    'fecha_hoy_colombia', v_hoy,
    'nequi_destino', v_nequi,
    'whatsapp_veronica', v_wa_veronica
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.obtener_estado_suscripcion_empresa(BIGINT, DATE) TO authenticated, service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'enviar-facturas-mensuales') THEN
    PERFORM cron.unschedule('enviar-facturas-mensuales');
  END IF;
  PERFORM cron.schedule(
    'enviar-facturas-mensuales',
    '0 14 1,2,20,25,28 * *',
    $cron$
    SELECT net.http_post(
      url := 'https://nqtnayrpmamynxzogkne.supabase.co/functions/v1/enviar-facturas',
      headers := jsonb_build_object(
        'Authorization', 'Bearer ' || COALESCE(current_setting('app.settings.service_role_key', true), ''),
        'Content-Type', 'application/json'
      ),
      body := '{"origen":"pg_cron"}'::jsonb
    );
    $cron$
  );
END $$;

NOTIFY pgrst, 'reload schema';

CREATE TABLE IF NOT EXISTS public.softcreate_costos_operacion (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  piso_tarifa_cop NUMERIC(12, 2) NOT NULL DEFAULT 100000.00,
  techo_tarifa_cop NUMERIC(12, 2) NOT NULL DEFAULT 200000.00,
  costo_antigravity_cop NUMERIC(12, 2) NOT NULL DEFAULT 20000.00,
  costo_datos_bd_cop NUMERIC(12, 2) NOT NULL DEFAULT 90000.00,
  greenapi_instancias INTEGER NOT NULL DEFAULT 2 CHECK (greenapi_instancias >= 1),
  greenapi_costo_usd_instancia NUMERIC(8, 2) NOT NULL DEFAULT 12.00,
  trm_usd_cop NUMERIC(10, 2) NOT NULL DEFAULT 4500.00,
  costo_greenapi_cop NUMERIC(12, 2) NOT NULL DEFAULT 108000.00,
  horas_diarias_ingeniero NUMERIC(6, 2) NOT NULL DEFAULT 5.00,
  dias_habiles_mes INTEGER NOT NULL DEFAULT 22 CHECK (dias_habiles_mes >= 1),
  valor_hora_ingeniero_cop NUMERIC(12, 2) NOT NULL DEFAULT 25000.00,
  empresas_objetivo_escala INTEGER NOT NULL DEFAULT 25 CHECK (empresas_objetivo_escala >= 1),
  capacidad_bd_mb NUMERIC(12, 2) NOT NULL DEFAULT 500.00,
  tolerancia_redondeo_pago_cop NUMERIC(10, 2) NOT NULL DEFAULT 100.00,
  estandar_filas_ciclo NUMERIC(12, 2) NOT NULL DEFAULT 4200.00,
  estandar_kb_ciclo NUMERIC(12, 2) NOT NULL DEFAULT 1200.00,
  estandar_mb_acumulado NUMERIC(12, 2) NOT NULL DEFAULT 10.00,
  estandar_mb_veronica NUMERIC(12, 2) NOT NULL DEFAULT 2.50,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.softcreate_costos_operacion ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.softcreate_costos_operacion FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.softcreate_costos_operacion TO service_role;

INSERT INTO public.softcreate_costos_operacion (
  id,
  piso_tarifa_cop,
  techo_tarifa_cop,
  costo_antigravity_cop,
  costo_datos_bd_cop,
  greenapi_instancias,
  greenapi_costo_usd_instancia,
  trm_usd_cop,
  costo_greenapi_cop,
  horas_diarias_ingeniero,
  dias_habiles_mes,
  valor_hora_ingeniero_cop,
  empresas_objetivo_escala,
  capacidad_bd_mb,
  tolerancia_redondeo_pago_cop,
  estandar_filas_ciclo,
  estandar_kb_ciclo,
  estandar_mb_acumulado,
  estandar_mb_veronica
)
VALUES (
  1,
  100000.00,
  200000.00,
  20000.00,
  90000.00,
  2,
  12.00,
  4500.00,
  108000.00,
  5.00,
  22,
  25000.00,
  25,
  500.00,
  100.00,
  4200.00,
  1200.00,
  10.00,
  2.50
)
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.obtener_metricas_consumo_bd_ciclo(
  _fecha_inicio DATE,
  _fecha_fin DATE
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_inicio DATE := LEAST(_fecha_inicio, _fecha_fin);
  v_fin DATE := GREATEST(_fecha_inicio, _fecha_fin);
  v_db_bytes BIGINT := pg_database_size(current_database());
  v_costos JSONB;
  v_tablas_public JSONB;
  v_veronica JSONB;
  v_empresas JSONB;
  v_n_activas INTEGER := 1;
BEGIN
  SELECT to_jsonb(c)
  INTO v_costos
  FROM public.softcreate_costos_operacion c
  WHERE c.id = 1;

  IF v_costos IS NULL THEN
    v_costos := jsonb_build_object(
      'id', 1,
      'piso_tarifa_cop', 100000.00,
      'techo_tarifa_cop', 200000.00,
      'costo_antigravity_cop', 20000.00,
      'costo_datos_bd_cop', 90000.00,
      'greenapi_instancias', 2,
      'greenapi_costo_usd_instancia', 12.00,
      'trm_usd_cop', 4500.00,
      'costo_greenapi_cop', 108000.00,
      'horas_diarias_ingeniero', 5.00,
      'dias_habiles_mes', 22,
      'valor_hora_ingeniero_cop', 25000.00,
      'empresas_objetivo_escala', 25,
      'capacidad_bd_mb', 500.00,
      'tolerancia_redondeo_pago_cop', 100.00,
      'estandar_filas_ciclo', 4200.00,
      'estandar_kb_ciclo', 1200.00,
      'estandar_mb_acumulado', 10.00,
      'estandar_mb_veronica', 2.50
    );
  END IF;

  SELECT GREATEST(COUNT(*)::INTEGER, 1)
  INTO v_n_activas
  FROM public.empresa e
  LEFT JOIN public.empresa_suscripciones es ON es.id_empresa = e.id
  WHERE e.id <> 4364
    AND LOWER(TRIM(COALESCE(e.nombre, ''))) NOT IN ('generica', 'genericaaa')
    AND (
      es.id IS NOT NULL
      OR (
        COALESCE(e.correo, '') LIKE '%@%'
        AND LENGTH(REGEXP_REPLACE(COALESCE(e.telefono_celular::TEXT, ''), '\D', '', 'g')) >= 10
      )
    )
    AND COALESCE(es.estado, 'activa') NOT IN ('cancelada', 'inactiva');

  WITH tbl_stats AS (
    SELECT
      c.relname AS tabla,
      pg_total_relation_size(c.oid)::BIGINT AS total_bytes,
      pg_relation_size(c.oid)::BIGINT AS table_bytes,
      COALESCE(s.n_live_tup, 0)::BIGINT AS filas_estimadas,
      CASE
        WHEN COALESCE(s.n_live_tup, 0) > 0
          THEN ROUND(pg_total_relation_size(c.oid)::NUMERIC / s.n_live_tup::NUMERIC, 4)
        WHEN pg_total_relation_size(c.oid) > 0
          THEN 256.0000
        ELSE 0.0000
      END AS bytes_por_fila
    FROM pg_class c
    INNER JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_stat_user_tables s ON s.relid = c.oid
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
  )
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'tabla', t.tabla,
        'total_bytes', t.total_bytes,
        'table_bytes', t.table_bytes,
        'filas_estimadas', t.filas_estimadas,
        'bytes_por_fila', t.bytes_por_fila
      )
      ORDER BY t.total_bytes DESC, t.tabla ASC
    ),
    '[]'::jsonb
  )
  INTO v_tablas_public
  FROM tbl_stats t;

  WITH tbl_stats AS (
    SELECT
      c.relname AS tabla,
      pg_total_relation_size(c.oid)::BIGINT AS total_bytes,
      COALESCE(s.n_live_tup, 0)::BIGINT AS filas_estimadas,
      CASE
        WHEN COALESCE(s.n_live_tup, 0) > 0
          THEN ROUND(pg_total_relation_size(c.oid)::NUMERIC / s.n_live_tup::NUMERIC, 4)
        WHEN pg_total_relation_size(c.oid) > 0
          THEN 256.0000
        ELSE 0.0000
      END AS bytes_por_fila
    FROM pg_class c
    INNER JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_stat_user_tables s ON s.relid = c.oid
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relname IN (
        'veronica_conocimiento_sistema',
        'veronica_mensajes',
        'veronica_conversaciones',
        'veronica_actualizaciones',
        'veronica_avisos_enviados',
        'veronica_mensajes_enviados_admin',
        'veronica_empresa_sistemas',
        'softcreate_admin_approvals',
        'suscripcion_facturas',
        'suscripcion_pagos',
        'whatsapp_estados_banco',
        'whatsapp_estados_historial',
        'softcreate_agent_config'
      )
  )
  SELECT jsonb_build_object(
    'tablas', COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'tabla', t.tabla,
          'total_bytes', t.total_bytes,
          'filas', t.filas_estimadas,
          'bytes_por_fila', t.bytes_por_fila,
          'kb', ROUND(t.total_bytes::NUMERIC / 1024.0, 2)
        )
        ORDER BY t.total_bytes DESC, t.tabla ASC
      ),
      '[]'::jsonb
    ),
    'total_bytes', COALESCE(SUM(t.total_bytes), 0)::BIGINT,
    'total_kb', ROUND(COALESCE(SUM(t.total_bytes), 0)::NUMERIC / 1024.0, 2),
    'total_mb', ROUND(COALESCE(SUM(t.total_bytes), 0)::NUMERIC / 1048576.0, 4),
    'total_filas', COALESCE(SUM(t.filas_estimadas), 0)::BIGINT,
    'bytes_por_empresa', ROUND(COALESCE(SUM(t.total_bytes), 0)::NUMERIC / v_n_activas::NUMERIC, 2),
    'kb_por_empresa', ROUND((COALESCE(SUM(t.total_bytes), 0)::NUMERIC / v_n_activas::NUMERIC) / 1024.0, 2),
    'mb_por_empresa', ROUND((COALESCE(SUM(t.total_bytes), 0)::NUMERIC / v_n_activas::NUMERIC) / 1048576.0, 4),
    'filas_por_empresa', ROUND(COALESCE(SUM(t.filas_estimadas), 0)::NUMERIC / v_n_activas::NUMERIC, 2)
  )
  INTO v_veronica
  FROM tbl_stats t;

  WITH emp_activas AS (
    SELECT
      e.id AS id_empresa,
      e.nombre,
      e.correo,
      e.telefono_celular,
      e.id_fiscal
    FROM public.empresa e
    LEFT JOIN public.empresa_suscripciones es ON es.id_empresa = e.id
    WHERE e.id <> 4364
      AND LOWER(TRIM(COALESCE(e.nombre, ''))) NOT IN ('generica', 'genericaaa')
      AND (
        es.id IS NOT NULL
        OR (
          COALESCE(e.correo, '') LIKE '%@%'
          AND LENGTH(REGEXP_REPLACE(COALESCE(e.telefono_celular::TEXT, ''), '\D', '', 'g')) >= 10
        )
      )
      AND COALESCE(es.estado, 'activa') NOT IN ('cancelada', 'inactiva')
  ),
  catalogo_tablas(tabla) AS (
    VALUES
      ('ventas'),
      ('detalle_venta'),
      ('movimientos_caja'),
      ('movimientos_stock'),
      ('cierrecaja'),
      ('productos'),
      ('stock'),
      ('clientes_proveedores'),
      ('categorias'),
      ('creditos'),
      ('movimientos_credito'),
      ('anticipos'),
      ('movimientos_anticipos'),
      ('alertas_stock'),
      ('metodos_pago'),
      ('impresoras'),
      ('serealizacion_comprobantes'),
      ('sucursales'),
      ('caja'),
      ('almacenes'),
      ('usuarios'),
      ('permisos')
  ),
  tbl_stats AS (
    SELECT
      c.relname AS tabla,
      pg_total_relation_size(c.oid)::BIGINT AS total_bytes,
      COALESCE(s.n_live_tup, 0)::BIGINT AS filas_estimadas,
      CASE
        WHEN COALESCE(s.n_live_tup, 0) > 0
          THEN ROUND(pg_total_relation_size(c.oid)::NUMERIC / s.n_live_tup::NUMERIC, 4)
        WHEN pg_total_relation_size(c.oid) > 0
          THEN 256.0000
        ELSE 0.0000
      END AS bytes_por_fila
    FROM pg_class c
    INNER JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_stat_user_tables s ON s.relid = c.oid
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
  ),
  emp_users AS (
    SELECT DISTINCT s.id_empresa, a.id_usuario
    FROM public.asignacion_sucursal a
    INNER JOIN public.sucursales s ON s.id = a.id_sucursal
    WHERE a.id_usuario IS NOT NULL
    UNION
    SELECT e.id AS id_empresa, e.id_usuario
    FROM public.empresa e
    WHERE e.id_usuario IS NOT NULL
  ),
  raw_counts AS (
    SELECT
      v.id_empresa,
      'ventas'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE v.fecha::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.ventas v
    GROUP BY v.id_empresa

    UNION ALL

    SELECT
      v.id_empresa,
      'detalle_venta'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE v.fecha::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.detalle_venta dv
    INNER JOIN public.ventas v ON v.id = dv.id_venta
    GROUP BY v.id_empresa

    UNION ALL

    SELECT
      COALESCE(s_cc.id_empresa, v_mc.id_empresa) AS id_empresa,
      'movimientos_caja'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE mc.fecha_movimiento::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.movimientos_caja mc
    LEFT JOIN public.cierrecaja cc ON cc.id = mc.id_cierre_caja
    LEFT JOIN public.caja c ON c.id = cc.id_caja
    LEFT JOIN public.sucursales s_cc ON s_cc.id = c.id_sucursal
    LEFT JOIN public.ventas v_mc ON v_mc.id = mc.id_venta
    WHERE COALESCE(s_cc.id_empresa, v_mc.id_empresa) IS NOT NULL
    GROUP BY COALESCE(s_cc.id_empresa, v_mc.id_empresa)

    UNION ALL

    SELECT
      s.id_empresa,
      'movimientos_stock'::TEXT AS tabla,
      COUNT(*) FILTER (
        WHERE (ms.fecha AT TIME ZONE 'America/Bogota')::DATE BETWEEN v_inicio AND v_fin
      )::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.movimientos_stock ms
    INNER JOIN public.almacenes al ON al.id = ms.id_almacen
    INNER JOIN public.sucursales s ON s.id = al.id_sucursal
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'cierrecaja'::TEXT AS tabla,
      COUNT(*) FILTER (
        WHERE COALESCE(cc.fechainicio, cc.fechacierre)::DATE BETWEEN v_inicio AND v_fin
      )::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.cierrecaja cc
    INNER JOIN public.caja c ON c.id = cc.id_caja
    INNER JOIN public.sucursales s ON s.id = c.id_sucursal
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      p.id_empresa,
      'productos'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.productos p
    GROUP BY p.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'stock'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.stock st
    INNER JOIN public.almacenes al ON al.id = st.id_almacen
    INNER JOIN public.sucursales s ON s.id = al.id_sucursal
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      cp.id_empresa,
      'clientes_proveedores'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.clientes_proveedores cp
    GROUP BY cp.id_empresa

    UNION ALL

    SELECT
      cat.id_empresa,
      'categorias'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.categorias cat
    GROUP BY cat.id_empresa

    UNION ALL

    SELECT
      cp.id_empresa,
      'creditos'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE cr.fecha::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.creditos cr
    INNER JOIN public.clientes_proveedores cp ON cp.id = cr.id_cliente
    GROUP BY cp.id_empresa

    UNION ALL

    SELECT
      cp.id_empresa,
      'movimientos_credito'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE mcr.fecha_movimiento::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.movimientos_credito mcr
    INNER JOIN public.creditos cr ON cr.id = mcr.id_credito
    INNER JOIN public.clientes_proveedores cp ON cp.id = cr.id_cliente
    GROUP BY cp.id_empresa

    UNION ALL

    SELECT
      an.id_empresa,
      'anticipos'::TEXT AS tabla,
      COUNT(*) FILTER (
        WHERE (an.fecha_creacion AT TIME ZONE 'America/Bogota')::DATE BETWEEN v_inicio AND v_fin
      )::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.anticipos an
    GROUP BY an.id_empresa

    UNION ALL

    SELECT
      ma.id_empresa,
      'movimientos_anticipos'::TEXT AS tabla,
      COUNT(*) FILTER (
        WHERE (ma.fecha_movimiento AT TIME ZONE 'America/Bogota')::DATE BETWEEN v_inicio AND v_fin
      )::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.movimientos_anticipos ma
    GROUP BY ma.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'alertas_stock'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE ast.fecha::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.alertas_stock ast
    INNER JOIN public.almacenes al ON al.id = ast.id_almacen
    INNER JOIN public.sucursales s ON s.id = al.id_sucursal
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      mp.id_empresa,
      'metodos_pago'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.metodos_pago mp
    GROUP BY mp.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'impresoras'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.impresoras imp
    INNER JOIN public.caja c ON c.id = imp.id_caja
    INNER JOIN public.sucursales s ON s.id = c.id_sucursal
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'serealizacion_comprobantes'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.serealizacion_comprobantes sc
    INNER JOIN public.sucursales s ON s.id = sc.sucursal_id
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'sucursales'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.sucursales s
    WHERE COALESCE(s.delete, FALSE) = FALSE
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'caja'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE c.fecha_creacion::DATE BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.caja c
    INNER JOIN public.sucursales s ON s.id = c.id_sucursal
    WHERE COALESCE(c.delete, FALSE) = FALSE
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      s.id_empresa,
      'almacenes'::TEXT AS tabla,
      COUNT(*) FILTER (
        WHERE (al.fecha_creacion_a AT TIME ZONE 'America/Bogota')::DATE BETWEEN v_inicio AND v_fin
      )::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM public.almacenes al
    INNER JOIN public.sucursales s ON s.id = al.id_sucursal
    WHERE COALESCE(al.delete, FALSE) = FALSE
    GROUP BY s.id_empresa

    UNION ALL

    SELECT
      eu.id_empresa,
      'usuarios'::TEXT AS tabla,
      COUNT(*) FILTER (WHERE u.fecharegistro BETWEEN v_inicio AND v_fin)::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM emp_users eu
    INNER JOIN public.usuarios u ON u.id = eu.id_usuario
    GROUP BY eu.id_empresa

    UNION ALL

    SELECT
      eu.id_empresa,
      'permisos'::TEXT AS tabla,
      0::BIGINT AS filas_ciclo,
      COUNT(*)::BIGINT AS filas_acumuladas
    FROM emp_users eu
    INNER JOIN public.permisos p ON p.id_usuario = eu.id_usuario
    GROUP BY eu.id_empresa
  ),
  por_empresa_tabla AS (
    SELECT
      ea.id_empresa,
      ea.nombre,
      ct.tabla,
      COALESCE(rc.filas_ciclo, 0)::BIGINT AS filas_ciclo,
      COALESCE(rc.filas_acumuladas, 0)::BIGINT AS filas_acumuladas,
      COALESCE(ts.bytes_por_fila, 0)::NUMERIC AS bytes_por_fila,
      ROUND((COALESCE(rc.filas_ciclo, 0)::NUMERIC * COALESCE(ts.bytes_por_fila, 0)::NUMERIC), 2) AS bytes_ciclo,
      ROUND((COALESCE(rc.filas_acumuladas, 0)::NUMERIC * COALESCE(ts.bytes_por_fila, 0)::NUMERIC), 2) AS bytes_acumulados
    FROM emp_activas ea
    CROSS JOIN catalogo_tablas ct
    LEFT JOIN raw_counts rc ON rc.id_empresa = ea.id_empresa AND rc.tabla = ct.tabla
    LEFT JOIN tbl_stats ts ON ts.tabla = ct.tabla
  ),
  resumen_emp AS (
    SELECT
      pet.id_empresa,
      pet.nombre,
      SUM(pet.filas_ciclo)::BIGINT AS filas_ciclo_total,
      SUM(pet.filas_acumuladas)::BIGINT AS filas_acumuladas_total,
      ROUND(SUM(pet.bytes_ciclo), 2) AS bytes_ciclo_total,
      ROUND(SUM(pet.bytes_ciclo) / 1024.0, 4) AS kb_ciclo_total,
      ROUND(SUM(pet.bytes_acumulados), 2) AS bytes_acumulados_propios,
      ROUND(SUM(pet.bytes_acumulados) / 1024.0, 4) AS kb_acumulados_propios,
      ROUND(SUM(pet.bytes_acumulados) / 1048576.0, 4) AS mb_acumulados_propios,
      GREATEST(COALESCE(MAX(CASE WHEN pet.tabla = 'sucursales' THEN pet.filas_acumuladas END), 1), 1)::INTEGER AS sucursales,
      GREATEST(COALESCE(MAX(CASE WHEN pet.tabla = 'caja' THEN pet.filas_acumuladas END), 1), 1)::INTEGER AS cajas,
      GREATEST(COALESCE(MAX(CASE WHEN pet.tabla = 'almacenes' THEN pet.filas_acumuladas END), 1), 1)::INTEGER AS almacenes,
      GREATEST(COALESCE(MAX(CASE WHEN pet.tabla = 'usuarios' THEN pet.filas_acumuladas END), 1), 1)::INTEGER AS usuarios,
      COALESCE(MAX(CASE WHEN pet.tabla = 'ventas' THEN pet.filas_ciclo END), 0)::INTEGER AS ventas_ciclo,
      COALESCE(MAX(CASE WHEN pet.tabla = 'cierrecaja' THEN pet.filas_ciclo END), 0)::INTEGER AS cierres_ciclo,
      jsonb_agg(
        jsonb_build_object(
          'tabla', pet.tabla,
          'filas_ciclo', pet.filas_ciclo,
          'filas_acumuladas', pet.filas_acumuladas,
          'bytes_por_fila', pet.bytes_por_fila,
          'kb_ciclo', ROUND(pet.bytes_ciclo / 1024.0, 2),
          'kb_acumulados', ROUND(pet.bytes_acumulados / 1024.0, 2)
        )
        ORDER BY pet.filas_ciclo DESC, pet.bytes_acumulados DESC, pet.tabla ASC
      ) AS tablas
    FROM por_empresa_tabla pet
    GROUP BY pet.id_empresa, pet.nombre
  )
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id_empresa', re.id_empresa,
        'nombre', re.nombre,
        'filas_ciclo_total', re.filas_ciclo_total,
        'filas_acumuladas_total', re.filas_acumuladas_total,
        'bytes_ciclo_total', re.bytes_ciclo_total,
        'kb_ciclo_total', re.kb_ciclo_total,
        'bytes_acumulados_propios', re.bytes_acumulados_propios,
        'kb_acumulados_propios', re.kb_acumulados_propios,
        'mb_acumulados_propios', re.mb_acumulados_propios,
        'kb_veronica_prorrateado', COALESCE((v_veronica->>'kb_por_empresa')::NUMERIC, 0),
        'mb_veronica_prorrateado', COALESCE((v_veronica->>'mb_por_empresa')::NUMERIC, 0),
        'filas_veronica_prorrateadas', COALESCE((v_veronica->>'filas_por_empresa')::NUMERIC, 0),
        'mb_acumulados_total', ROUND(re.mb_acumulados_propios + COALESCE((v_veronica->>'mb_por_empresa')::NUMERIC, 0), 4),
        'ventas_ciclo', re.ventas_ciclo,
        'cierres_ciclo', re.cierres_ciclo,
        'estructura', jsonb_build_object(
          'sucursales', re.sucursales,
          'cajas', re.cajas,
          'almacenes', re.almacenes,
          'usuarios', re.usuarios
        ),
        'tablas', re.tablas
      )
      ORDER BY re.id_empresa ASC
    ),
    '[]'::jsonb
  )
  INTO v_empresas
  FROM resumen_emp re;

  RETURN jsonb_build_object(
    'fecha_inicio', v_inicio,
    'fecha_fin', v_fin,
    'bd_total_bytes', v_db_bytes,
    'bd_total_mb', ROUND(v_db_bytes::NUMERIC / 1048576.0, 4),
    'empresas_activas_count', v_n_activas,
    'costos_operacion', v_costos,
    'tablas_public', v_tablas_public,
    'veronica_compartida', v_veronica,
    'empresas', v_empresas
  );
END;
$$;

REVOKE ALL ON FUNCTION public.obtener_metricas_consumo_bd_ciclo(DATE, DATE) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.obtener_metricas_consumo_bd_ciclo(DATE, DATE) TO service_role;

NOTIFY pgrst, 'reload schema';

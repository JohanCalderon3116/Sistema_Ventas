-- =============================================================================
-- SoftCreate POS — Migración Aditiva 003
-- Registra las 4 facturas reales ya enviadas por correo el 20/12/2026 (verificadas
-- en Resend como 'delivered') bajo el mes facturado 'Noviembre 2026' ('2026-11'),
-- congelando sus valores exactos para pago hasta el día 1 / recordatorios 25, 28 y 2.
-- Desde el 21/12/2026 ya corre el nuevo método ($100.000-$250.000) para 'Diciembre 2026'.
-- =============================================================================

-- Agregar columna explícita mes_facturado en suscripcion_facturas (100% aditiva)
ALTER TABLE public.suscripcion_facturas
  ADD COLUMN IF NOT EXISTS mes_facturado TEXT;

-- Upsert de estado inicial en empresa_suscripciones para las 4 empresas activas
INSERT INTO public.empresa_suscripciones (
  id_empresa, plan_actual, estado, fecha_inicio_servicio, tarifa_mensual_base_cop, proximo_corte_fecha
)
VALUES
  (3583, 'mensual', 'pendiente_pago', '2026-07-04', 238000, '2027-01-20'),
  (4572, 'mensual', 'pendiente_pago', '2026-07-19', 194000, '2027-01-20'),
  (7044, 'mensual', 'pendiente_pago', '2026-09-27', 222000, '2027-01-20'),
  (7382, 'mensual', 'pendiente_pago', '2026-11-08', 172000, '2027-01-20')
ON CONFLICT (id_empresa) DO UPDATE SET
  tarifa_mensual_base_cop = EXCLUDED.tarifa_mensual_base_cop,
  proximo_corte_fecha = EXCLUDED.proximo_corte_fecha,
  updated_at = NOW();

-- Insertar las 4 facturas oficiales emitidas el 20/12/2026 (mes facturado: Noviembre 2026)
INSERT INTO public.suscripcion_facturas (
  numero_factura,
  id_empresa,
  tipo_factura,
  plan,
  meses_cubiertos,
  periodo_clave,
  mes_facturado,
  periodo_inicio,
  periodo_fin,
  fecha_emision,
  fecha_vencimiento,
  tarifa_mensual_cop,
  descuento_pct,
  descuento_cop,
  total_cop,
  saldo_pendiente_cop,
  es_mes_gratis,
  estado,
  envio_dia_20_at,
  desglose_json,
  notas
)
VALUES
  (
    'SC-202611-3583',
    3583,
    'ciclo_mensual',
    'mensual',
    1,
    '2026-11',
    'Noviembre 2026',
    '2026-11-21',
    '2026-12-20',
    '2026-12-20',
    '2027-01-01',
    238000,
    0,
    0,
    238000,
    238000,
    FALSE,
    'pendiente',
    '2026-12-20T17:00:07Z',
    jsonb_build_object(
      'metodo_calculo', 'transicion_dic20_legacy',
      'mesFacturadoNombre', 'Noviembre 2026',
      'periodoInicio', '2026-11-21',
      'periodoFin', '2026-12-20',
      'fechaAfiliacion', '04/07/2026',
      'tarifaMensualCop', 238000,
      'nivelFlujo', 'Alto Volumen (corte transición 20/12/2026)',
      'resendEmailId', '01a29465-75cb-729a-b953-a1f1d6dfeb5c',
      'correoEntregado', 'adrismile1905@gmail.com',
      'notaTransicion', 'Factura emitida y enviada el 20/12/2026 bajo el método anterior ($150.000-$250.000). A partir del 21/12/2026 el nuevo ciclo (Diciembre 2026) ya se calcula con el nuevo Índice de Consumo ($100.000-$250.000).'
    ),
    'Factura real enviada por correo el 20/12/2026 (Resend delivered) — Mes de Noviembre 2026'
  ),
  (
    'SC-202611-4572',
    4572,
    'ciclo_mensual',
    'mensual',
    1,
    '2026-11',
    'Noviembre 2026',
    '2026-11-21',
    '2026-12-20',
    '2026-12-20',
    '2027-01-01',
    194000,
    0,
    0,
    194000,
    194000,
    FALSE,
    'pendiente',
    '2026-12-20T17:00:08Z',
    jsonb_build_object(
      'metodo_calculo', 'transicion_dic20_legacy',
      'mesFacturadoNombre', 'Noviembre 2026',
      'periodoInicio', '2026-11-21',
      'periodoFin', '2026-12-20',
      'fechaAfiliacion', '19/07/2026',
      'tarifaMensualCop', 194000,
      'nivelFlujo', 'Flujo Comercial Medio-Alto (corte transición 20/12/2026)',
      'resendEmailId', '01a29465-779e-7a6c-96a6-063f76086201',
      'correoEntregado', 'yovanyburbanoapraez@gmail.com',
      'notaTransicion', 'Factura emitida y enviada el 20/12/2026 bajo el método anterior ($150.000-$250.000). A partir del 21/12/2026 el nuevo ciclo (Diciembre 2026) ya se calcula con el nuevo Índice de Consumo ($100.000-$250.000).'
    ),
    'Factura real enviada por correo el 20/12/2026 (Resend delivered) — Mes de Noviembre 2026'
  ),
  (
    'SC-202611-7044',
    7044,
    'ciclo_mensual',
    'mensual',
    1,
    '2026-11',
    'Noviembre 2026',
    '2026-11-21',
    '2026-12-20',
    '2026-12-20',
    '2027-01-01',
    222000,
    0,
    0,
    222000,
    222000,
    FALSE,
    'pendiente',
    '2026-12-20T17:00:07Z',
    jsonb_build_object(
      'metodo_calculo', 'transicion_dic20_legacy',
      'mesFacturadoNombre', 'Noviembre 2026',
      'periodoInicio', '2026-11-21',
      'periodoFin', '2026-12-20',
      'fechaAfiliacion', '27/09/2026',
      'tarifaMensualCop', 222000,
      'nivelFlujo', 'Flujo Comercial Medio-Alto',
      'ventasLegacy', 279,
      'productosLegacy', 306,
      'cierresLegacy', 81,
      'resendEmailId', '01a29465-774a-7722-8fde-14ae5cc6d797',
      'correoEntregado', 'elbarco155@gmail.com',
      'notaTransicion', 'Factura emitida y enviada el 20/12/2026 bajo el método anterior (279 ventas, 306 productos, 81 turnos = $222.000). Desde el 21/12/2026 el nuevo ciclo (Diciembre 2026) ya corre con el nuevo Índice de Consumo ($100.000-$250.000).'
    ),
    'Factura real enviada por correo el 20/12/2026 (Resend delivered + PDF verificado) — Mes de Noviembre 2026'
  ),
  (
    'SC-202611-7382',
    7382,
    'ciclo_mensual',
    'mensual',
    1,
    '2026-11',
    'Noviembre 2026',
    '2026-11-21',
    '2026-12-20',
    '2026-12-20',
    '2027-01-01',
    172000,
    0,
    0,
    172000,
    172000,
    FALSE,
    'pendiente',
    '2026-12-20T17:00:07Z',
    jsonb_build_object(
      'metodo_calculo', 'transicion_dic20_legacy',
      'mesFacturadoNombre', 'Noviembre 2026',
      'periodoInicio', '2026-11-21',
      'periodoFin', '2026-12-20',
      'fechaAfiliacion', '08/11/2026',
      'tarifaMensualCop', 172000,
      'nivelFlujo', 'Flujo Comercial Moderado',
      'ventasLegacy', 59,
      'productosLegacy', 1,
      'cierresLegacy', 34,
      'resendEmailId', '01a29465-76eb-74ed-99ac-a17cc25b015f',
      'correoEntregado', 'theglossclublm@gmail.com',
      'notaTransicion', 'Factura emitida y enviada el 20/12/2026 bajo el método anterior (59 ventas, 1 producto, 34 turnos = $172.000). Desde el 21/12/2026 el nuevo ciclo (Diciembre 2026) ya corre con el nuevo Índice de Consumo ($100.000-$250.000).'
    ),
    'Factura real enviada por correo el 20/12/2026 (Resend delivered + PDF verificado) — Mes de Noviembre 2026'
  )
ON CONFLICT (numero_factura) DO NOTHING;

NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- SoftCreate POS + Verónica (Vero) — Migración Aditiva 001
-- 100% aditiva: NO modifica ni elimina tablas ni registros de empresas reales.
-- =============================================================================

-- 1. Configuración global del agente Verónica (solo accesible vía service_role)
CREATE TABLE IF NOT EXISTS public.softcreate_agent_config (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  nombre_agente TEXT NOT NULL DEFAULT 'Verónica',
  apodo_agente TEXT NOT NULL DEFAULT 'Vero',
  telefono_agente TEXT NOT NULL DEFAULT '573163511784',
  telefono_ingeniero TEXT NOT NULL DEFAULT '573116025328',
  nombre_ingeniero TEXT NOT NULL DEFAULT 'Johan Calderón',
  nequi_destino TEXT NOT NULL DEFAULT '3116025328',
  greenapi_api_url TEXT,
  greenapi_id_instance TEXT,
  greenapi_api_token_instance TEXT,
  greenapi_webhook_token TEXT,
  ai_primary_provider TEXT NOT NULL DEFAULT 'gemini' CHECK (ai_primary_provider IN ('gemini', 'groq')),
  ai_fallback_approved BOOLEAN NOT NULL DEFAULT TRUE,
  ai_paused_by_credit_alert BOOLEAN NOT NULL DEFAULT FALSE,
  ultimo_aviso_creditos_at TIMESTAMPTZ,
  estados_limite_mensual INTEGER NOT NULL DEFAULT 100 CHECK (estados_limite_mensual BETWEEN 1 AND 100),
  estados_activos BOOLEAN NOT NULL DEFAULT TRUE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Estado de suscripción y plan por empresa
CREATE TABLE IF NOT EXISTS public.empresa_suscripciones (
  id BIGSERIAL PRIMARY KEY,
  id_empresa BIGINT UNIQUE NOT NULL REFERENCES public.empresa(id) ON DELETE CASCADE,
  plan_actual TEXT NOT NULL DEFAULT 'mensual' CHECK (plan_actual IN ('mensual', 'trimestral', 'semestral', 'anual')),
  plan_solicitado_post_gratis TEXT CHECK (
    plan_solicitado_post_gratis IS NULL
    OR plan_solicitado_post_gratis IN ('mensual', 'trimestral', 'semestral', 'anual')
  ),
  estado TEXT NOT NULL DEFAULT 'activa' CHECK (
    estado IN ('mes_gratis', 'activa', 'pendiente_pago', 'alerta_suspension')
  ),
  fecha_inicio_servicio DATE,
  mes_gratis_hasta DATE,
  tarifa_mensual_base_cop NUMERIC(12, 2),
  pagado_hasta DATE,
  proximo_corte_fecha DATE,
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Historial oficial de facturas de suscripción (ciclo 20-a-20 y cambios de plan)
CREATE TABLE IF NOT EXISTS public.suscripcion_facturas (
  id BIGSERIAL PRIMARY KEY,
  numero_factura TEXT UNIQUE NOT NULL,
  id_empresa BIGINT NOT NULL REFERENCES public.empresa(id) ON DELETE CASCADE,
  tipo_factura TEXT NOT NULL DEFAULT 'ciclo_mensual' CHECK (
    tipo_factura IN ('ciclo_mensual', 'cambio_plan', 'renovacion_plan')
  ),
  plan TEXT NOT NULL DEFAULT 'mensual' CHECK (plan IN ('mensual', 'trimestral', 'semestral', 'anual')),
  meses_cubiertos INTEGER NOT NULL DEFAULT 1 CHECK (meses_cubiertos >= 1),
  periodo_clave TEXT NOT NULL,
  periodo_inicio DATE NOT NULL,
  periodo_fin DATE NOT NULL,
  fecha_emision DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_vencimiento DATE NOT NULL,
  tarifa_mensual_cop NUMERIC(12, 2) NOT NULL,
  descuento_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  descuento_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_cop NUMERIC(12, 2) NOT NULL,
  saldo_pendiente_cop NUMERIC(12, 2) NOT NULL,
  es_mes_gratis BOOLEAN NOT NULL DEFAULT FALSE,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (
    estado IN ('pendiente', 'en_revision', 'pagada', 'mes_gratis', 'anulada')
  ),
  desglose_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  pdf_storage_path TEXT,
  pdf_pagado_storage_path TEXT,
  envio_dia_20_at TIMESTAMPTZ,
  envio_dia_25_at TIMESTAMPTZ,
  envio_dia_28_at TIMESTAMPTZ,
  aviso_suspension_dia_2_at TIMESTAMPTZ,
  pagada_at TIMESTAMPTZ,
  metodo_pago_confirmado TEXT,
  referencia_pago_confirmada TEXT,
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_suscripcion_facturas_empresa_periodo_activa
  ON public.suscripcion_facturas (id_empresa, periodo_clave)
  WHERE estado <> 'anulada';

CREATE INDEX IF NOT EXISTS idx_suscripcion_facturas_empresa_estado
  ON public.suscripcion_facturas (id_empresa, estado, created_at DESC);

-- 4. Registro contable de pagos y comprobantes validados por IA / Johan
CREATE TABLE IF NOT EXISTS public.suscripcion_pagos (
  id BIGSERIAL PRIMARY KEY,
  id_factura BIGINT REFERENCES public.suscripcion_facturas(id) ON DELETE SET NULL,
  id_empresa BIGINT REFERENCES public.empresa(id) ON DELETE SET NULL,
  metodo TEXT NOT NULL CHECK (metodo IN ('nequi', 'corresponsal', 'transferencia', 'efectivo', 'otro')),
  monto_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  referencia_unica TEXT,
  cuenta_destino TEXT,
  fecha_comprobante TEXT,
  telefono_remitente TEXT,
  comprobante_storage_path TEXT,
  comprobante_url TEXT,
  validacion_ia_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  estado TEXT NOT NULL DEFAULT 'pendiente_revision' CHECK (
    estado IN (
      'aprobado_auto',
      'aprobado_manual',
      'pendiente_revision',
      'pendiente_confirmacion_efectivo',
      'rechazado'
    )
  ),
  motivo_revision TEXT,
  aprobado_por TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índice anti-fraude: impide reutilizar la misma referencia/código único en dos pagos aprobados
CREATE UNIQUE INDEX IF NOT EXISTS uq_suscripcion_pagos_referencia_aprobada
  ON public.suscripcion_pagos (UPPER(TRIM(referencia_unica)))
  WHERE referencia_unica IS NOT NULL
    AND TRIM(referencia_unica) <> ''
    AND estado IN ('aprobado_auto', 'aprobado_manual');

CREATE INDEX IF NOT EXISTS idx_suscripcion_pagos_factura
  ON public.suscripcion_pagos (id_factura, created_at DESC);

-- 5. Auditoría de cambios de plan de suscripción
CREATE TABLE IF NOT EXISTS public.suscripcion_cambios_plan (
  id BIGSERIAL PRIMARY KEY,
  id_empresa BIGINT NOT NULL REFERENCES public.empresa(id) ON DELETE CASCADE,
  plan_anterior TEXT NOT NULL,
  plan_nuevo TEXT NOT NULL CHECK (plan_nuevo IN ('mensual', 'trimestral', 'semestral', 'anual')),
  es_usuario_nuevo_mes_gratis BOOLEAN NOT NULL DEFAULT FALSE,
  tarifa_mensual_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  descuento_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  total_calculado_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  id_factura BIGINT REFERENCES public.suscripcion_facturas(id) ON DELETE SET NULL,
  solicitado_por_telefono TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente_pago' CHECK (
    estado IN ('pendiente_pago', 'activo', 'programado_post_gratis', 'cancelado')
  ),
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Conversaciones y mensajes de Verónica (WhatsApp Green API)
CREATE TABLE IF NOT EXISTS public.veronica_conversaciones (
  id BIGSERIAL PRIMARY KEY,
  telefono_e164 TEXT UNIQUE NOT NULL,
  id_empresa BIGINT REFERENCES public.empresa(id) ON DELETE SET NULL,
  nombre_contacto TEXT,
  es_ingeniero BOOLEAN NOT NULL DEFAULT FALSE,
  modo TEXT NOT NULL DEFAULT 'auto' CHECK (modo IN ('auto', 'manual')),
  estado_flujo JSONB NOT NULL DEFAULT '{}'::jsonb,
  ultimo_mensaje_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.veronica_mensajes (
  id BIGSERIAL PRIMARY KEY,
  id_conversacion BIGINT NOT NULL REFERENCES public.veronica_conversaciones(id) ON DELETE CASCADE,
  greenapi_message_id TEXT UNIQUE,
  direccion TEXT NOT NULL CHECK (direccion IN ('inbound', 'outbound')),
  tipo_mensaje TEXT NOT NULL DEFAULT 'text',
  contenido TEXT NOT NULL,
  media_url TEXT,
  provider_usado TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_veronica_mensajes_conv_fecha
  ON public.veronica_mensajes (id_conversacion, created_at DESC);

-- 7. Cola de aprobaciones y alertas para Johan Calderón (3116025328)
CREATE TABLE IF NOT EXISTS public.softcreate_admin_approvals (
  id BIGSERIAL PRIMARY KEY,
  codigo TEXT UNIQUE NOT NULL,
  tipo TEXT NOT NULL CHECK (
    tipo IN (
      'pago_comprobante_revision',
      'pago_efectivo',
      'alerta_creditos_ia',
      'soporte_escalado'
    )
  ),
  id_empresa BIGINT REFERENCES public.empresa(id) ON DELETE SET NULL,
  id_factura BIGINT REFERENCES public.suscripcion_facturas(id) ON DELETE SET NULL,
  id_pago BIGINT REFERENCES public.suscripcion_pagos(id) ON DELETE SET NULL,
  telefono_cliente TEXT,
  resumen TEXT NOT NULL,
  detalles_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (
    estado IN ('pendiente', 'aprobado', 'rechazado', 'expirado')
  ),
  respuesta_johan TEXT,
  resuelto_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_approvals_pendientes
  ON public.softcreate_admin_approvals (estado, created_at DESC);

-- 8. Recomendaciones, sugerencias y testimonios de clientes
CREATE TABLE IF NOT EXISTS public.softcreate_recomendaciones (
  id BIGSERIAL PRIMARY KEY,
  id_empresa BIGINT REFERENCES public.empresa(id) ON DELETE SET NULL,
  nombre_empresa TEXT,
  telefono_cliente TEXT,
  sistema TEXT NOT NULL DEFAULT 'General' CHECK (sistema IN ('SoftCreate POS', 'SoftBook', 'General')),
  mensaje TEXT NOT NULL,
  es_testimonio_positivo BOOLEAN NOT NULL DEFAULT FALSE,
  notificado_johan BOOLEAN NOT NULL DEFAULT FALSE,
  estado TEXT NOT NULL DEFAULT 'recibida' CHECK (estado IN ('recibida', 'en_revision', 'implementada', 'publicada_estado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Banco de contenido y control mensual de Estados de WhatsApp (límite 100/mes)
CREATE TABLE IF NOT EXISTS public.whatsapp_estados_banco (
  id BIGSERIAL PRIMARY KEY,
  titulo TEXT UNIQUE NOT NULL,
  producto TEXT NOT NULL CHECK (producto IN ('SoftCreate POS', 'SoftBook', 'SoftCreate')),
  categoria TEXT NOT NULL CHECK (categoria IN ('promocional_texto', 'testimonio', 'imagen', 'video')),
  texto TEXT,
  color_fondo TEXT NOT NULL DEFAULT '#111827',
  fuente TEXT NOT NULL DEFAULT 'SANS_SERIF' CHECK (
    fuente IN ('SERIF', 'SANS_SERIF', 'NORICAN_REGULAR', 'BRYNDAN_WRITE', 'OSWALD_HEAVY')
  ),
  media_storage_path TEXT,
  media_public_url TEXT,
  media_filename TEXT,
  prioridad INTEGER NOT NULL DEFAULT 1,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  veces_publicado INTEGER NOT NULL DEFAULT 0,
  ultimo_publicado_en TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_estados_historial (
  id BIGSERIAL PRIMARY KEY,
  id_estado_banco BIGINT REFERENCES public.whatsapp_estados_banco(id) ON DELETE SET NULL,
  mes_clave TEXT NOT NULL,
  categoria TEXT NOT NULL,
  producto TEXT NOT NULL,
  contenido_enviado TEXT,
  media_url TEXT,
  greenapi_id_message TEXT,
  simulado BOOLEAN NOT NULL DEFAULT FALSE,
  estado_envio TEXT NOT NULL DEFAULT 'enviado' CHECK (
    estado_envio IN ('enviado', 'simulado', 'error', 'omitido_limite')
  ),
  detalle_error TEXT,
  publicado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_estados_historial_mes_estado
  ON public.whatsapp_estados_historial (mes_clave, estado_envio, publicado_at DESC);

-- =============================================================================
-- Seguridad RLS: bloquear acceso directo desde anon/authenticated.
-- Las Edge Functions usan service_role y tienen acceso completo.
-- =============================================================================
ALTER TABLE public.softcreate_agent_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.empresa_suscripciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suscripcion_facturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suscripcion_pagos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suscripcion_cambios_plan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veronica_conversaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veronica_mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.softcreate_admin_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.softcreate_recomendaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_estados_banco ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_estados_historial ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- Storage Buckets dedicados
-- 1) facturas-comprobantes (PRIVADO): PDFs de facturas, sellos PAGADO y comprobantes Nequi
-- 2) estados-whatsapp (PÚBLICO): imágenes y videos promocionales para sendMediaStatus
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'facturas-comprobantes',
    'facturas-comprobantes',
    FALSE,
    20971520,
    ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'estados-whatsapp',
    'estados-whatsapp',
    TRUE,
    104857600,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
  )
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Semilla inicial: configuración de Verónica (SIN secretos quemados en SQL)
-- =============================================================================
INSERT INTO public.softcreate_agent_config (
  id,
  nombre_agente,
  apodo_agente,
  telefono_agente,
  telefono_ingeniero,
  nombre_ingeniero,
  nequi_destino,
  ai_primary_provider,
  estados_limite_mensual,
  estados_activos,
  activo
)
VALUES (
  1,
  'Verónica',
  'Vero',
  '573163511784',
  '573116025328',
  'Johan Calderón',
  '3116025328',
  'gemini',
  100,
  TRUE,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Semilla inicial: Banco de Estados de WhatsApp (Textos promocionales + Testimonios)
-- =============================================================================
INSERT INTO public.whatsapp_estados_banco (
  titulo, producto, categoria, texto, color_fondo, fuente, prioridad
)
VALUES
  (
    'POS - Control total de caja',
    'SoftCreate POS',
    'promocional_texto',
    '🚀 ¿Tu caja no cuadra al final del día? Con SoftCreate POS controlas ventas, gastos, créditos y cierres de caja en segundos con reporte PDF al correo. 📲 Escríbenos al 316 351 1784 y prueba tu PRIMER MES GRATIS.',
    '#111827',
    'SANS_SERIF',
    1
  ),
  (
    'SoftBook - Agenda con IA 24/7',
    'SoftBook',
    'promocional_texto',
    '✨ ¿Tienes salón de belleza, barbería o spa? SoftBook agenda citas 24/7 por WhatsApp con asistente virtual, envía recordatorios automáticos y liquida comisiones al instante. 💬 Escríbenos al 316 351 1784.',
    '#4C1D95',
    'SANS_SERIF',
    1
  ),
  (
    'POS - Inventario sin pérdidas',
    'SoftCreate POS',
    'promocional_texto',
    '📦 Stock en tiempo real, alertas de inventario mínimo, múltiples almacenes y lector de código de barras. ¡Toma el control de tu negocio con SoftCreate POS! 📲 Info: 316 351 1784 | Primer mes GRATIS.',
    '#065F46',
    'OSWALD_HEAVY',
    1
  ),
  (
    'SoftBook - Cero citas olvidadas',
    'SoftBook',
    'promocional_texto',
    '📅 Reduce inasistencias en tu salón con recordatorios automáticos 24h antes por WhatsApp y lista de espera inteligente. SoftBook trabaja mientras tú atiendes. 💜 Escríbenos: 316 351 1784.',
    '#831843',
    'SERIF',
    1
  ),
  (
    'POS - Tarifa justa según tu uso',
    'SoftCreate POS',
    'promocional_texto',
    '💡 En SoftCreate POS pagas según el tamaño y movimiento real de tu negocio (desde $100.000/mes) + descuentos del 5%, 10% y hasta 16.7% en planes trimestrales, semestrales y anuales. 📲 316 351 1784.',
    '#1E3A8A',
    'SANS_SERIF',
    1
  ),
  (
    'POS - Impresión térmica directa',
    'SoftCreate POS',
    'promocional_texto',
    '🧾 Imprime tickets en 1 clic sin cuadros molestos gracias al servicio térmico local de SoftCreate POS. Compatible con impresoras de 58mm y 80mm. 🚀 Solicita demo al 316 351 1784.',
    '#0F766E',
    'SANS_SERIF',
    1
  ),
  (
    'SoftBook - Comisiones sin Excel',
    'SoftBook',
    'promocional_texto',
    '💼 Olvídate de calcular comisiones en cuadernos o Excel. Con SoftBook liquidas porcentajes o valores fijos por estilista en segundos y se los envías por WhatsApp. 📲 Pregunta hoy al 316 351 1784.',
    '#312E81',
    'OSWALD_HEAVY',
    1
  ),
  (
    'POS - Créditos y fiados organizados',
    'SoftCreate POS',
    'promocional_texto',
    '💳 ¿Das fiado o créditos a tus clientes? SoftCreate POS lleva cupo máximo, saldo pendiente, abonos con ticket e historial completo sin perder un peso. 📲 Escríbenos al 316 351 1784.',
    '#7C2D12',
    'SANS_SERIF',
    1
  ),
  (
    'SoftCreate - Ecosistema colombiano',
    'SoftCreate',
    'promocional_texto',
    '🇨🇴 Tecnología hecha en Pasto, Colombia para hacer crecer tu negocio: SoftCreate POS para comercio y SoftBook para salones y agendamiento con IA. 📲 Contáctanos al 316 351 1784 o al Ing. Johan Calderón (311 602 5328).',
    '#1F2937',
    'SERIF',
    1
  ),
  (
    'POS - Multi-sucursal y roles',
    'SoftCreate POS',
    'promocional_texto',
    '🏪 ¿Tu negocio está creciendo? Administra varias sucursales, cajas, almacenes y permisos por cajero desde tu celular o computador con SoftCreate POS. 📲 Escríbenos al 316 351 1784.',
    '#14532D',
    'SANS_SERIF',
    1
  ),
  (
    'SoftBook - Horarios y almuerzos',
    'SoftBook',
    'promocional_texto',
    '⏰ Con SoftBook tus estilistas consultan su agenda, comisiones y días libres desde WhatsApp, sin cruces de citas ni enredos en recepción. 💜 Pide tu demo al 316 351 1784.',
    '#581C87',
    'BRYNDAN_WRITE',
    1
  ),
  (
    'POS - Dashboard de ganancias reales',
    'SoftCreate POS',
    'promocional_texto',
    '📊 Descubre tus productos más vendidos, tus ventas por método de pago y tu ganancia neta al instante en el Dashboard de SoftCreate POS. 🚀 Prueba tu primer mes GRATIS: 316 351 1784.',
    '#1E293B',
    'OSWALD_HEAVY',
    1
  ),
  (
    'Testimonio - Cierre de caja rápido',
    'SoftCreate POS',
    'testimonio',
    '⭐ "Antes cerrábamos caja en 40 minutos y siempre había descuadres. Con SoftCreate POS cerramos turno en 2 minutos y el reporte PDF nos llega directo al correo." — Clientes SoftCreate POS 📲 316 351 1784',
    '#064E3B',
    'SERIF',
    1
  ),
  (
    'Testimonio - Agenda automática salón',
    'SoftBook',
    'testimonio',
    '⭐ "Nuestras clientas agendan por WhatsApp incluso en la noche y los recordatorios redujeron las cancelaciones de último momento." — Clientes SoftBook 💜 Agenda tu demo al 316 351 1784',
    '#701A75',
    'SERIF',
    1
  ),
  (
    'Testimonio - Control de inventario y ventas',
    'SoftCreate POS',
    'testimonio',
    '⭐ "Desde el celular veo qué se está vendiendo en tiempo real y qué productos están por agotarse. ¡Excelente soporte de Johan y su equipo!" — Comercios con SoftCreate POS 📲 316 351 1784',
    '#1E3A8A',
    'SERIF',
    1
  ),
  (
    'Testimonio - Comisiones transparentes',
    'SoftBook',
    'testimonio',
    '⭐ "Cada estilista sabe exactamente cuánto lleva en comisiones y las citas de su día. Nos ahorró horas de trabajo cada quincena." — Equipo de salón usando SoftBook ✨ Info: 316 351 1784',
    '#4A044E',
    'SERIF',
    1
  ),
  (
    'POS - Ahorra con plan anual',
    'SoftCreate POS',
    'promocional_texto',
    '🎁 ¿Sabías que con el Plan Anual de SoftCreate POS pagas 10 meses y disfrutas 12? (16.7% de ahorro). También tenemos planes trimestral (-5%) y semestral (-10%). 💬 Pregúntale a Vero al 316 351 1784.',
    '#0C4A6E',
    'SANS_SERIF',
    1
  ),
  (
    'SoftCreate - Presentación Verónica',
    'SoftCreate',
    'promocional_texto',
    '🤖 ¡Conoce a Verónica (Vero)! La nueva asistente virtual de SoftCreate por WhatsApp: te guía en SoftCreate POS y SoftBook, explica tu factura con total transparencia y valida pagos al instante. 📲 316 351 1784.',
    '#3B0764',
    'SANS_SERIF',
    1
  )
ON CONFLICT (titulo) DO NOTHING;

-- =============================================================================
-- Programación pg_cron:
-- 1) enviar-facturas-mensuales: Días 2, 20, 25 y 28 de cada mes a las 9:00 AM Colombia (14:00 UTC)
-- 2) publicar-estados-whatsapp: 3 veces al día (9:00 AM, 2:00 PM, 7:00 PM Colombia = 14:00, 19:00, 00:00 UTC)
--    -> ~90/mes, con tope estricto <= 100/mes validado en BD por la Edge Function.
-- =============================================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'enviar-facturas-mensuales') THEN
    PERFORM cron.unschedule('enviar-facturas-mensuales');
  END IF;
  PERFORM cron.schedule(
    'enviar-facturas-mensuales',
    '0 14 2,20,25,28 * *',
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

  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'publicar-estados-whatsapp') THEN
    PERFORM cron.unschedule('publicar-estados-whatsapp');
  END IF;
  PERFORM cron.schedule(
    'publicar-estados-whatsapp',
    '0 0,14,19 * * *',
    $cron$
    SELECT net.http_post(
      url := 'https://nqtnayrpmamynxzogkne.supabase.co/functions/v1/publicar-estados-whatsapp',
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

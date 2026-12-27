CREATE TABLE IF NOT EXISTS public.veronica_actualizaciones (
  id BIGSERIAL PRIMARY KEY,
  titulo TEXT NOT NULL,
  sistemas_afectados TEXT[] NOT NULL DEFAULT '{}'::text[],
  cambios JSONB NOT NULL DEFAULT '[]'::jsonb,
  estado TEXT NOT NULL DEFAULT 'pendiente_estudiar' CHECK (
    estado IN ('pendiente_estudiar', 'estudiada', 'notificada')
  ),
  origen TEXT NOT NULL DEFAULT 'manual' CHECK (
    origen IN ('codigo_sync', 'whatsapp_johan', 'manual')
  ),
  estudiada_at TIMESTAMPTZ,
  notificada_at TIMESTAMPTZ,
  total_notificados INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_veronica_actualizaciones_estado_created
  ON public.veronica_actualizaciones (estado, created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.veronica_avisos_enviados (
  id BIGSERIAL PRIMARY KEY,
  id_actualizacion BIGINT NOT NULL REFERENCES public.veronica_actualizaciones(id) ON DELETE CASCADE,
  id_empresa BIGINT,
  nombre_destinatario TEXT NOT NULL,
  telefono TEXT NOT NULL,
  sistemas_enviados TEXT[] NOT NULL DEFAULT '{}'::text[],
  mensaje_enviado TEXT NOT NULL,
  estado_envio TEXT NOT NULL DEFAULT 'enviado' CHECK (
    estado_envio IN ('enviado', 'error', 'simulado')
  ),
  greenapi_message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_veronica_avisos_actualizacion
  ON public.veronica_avisos_enviados (id_actualizacion, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_veronica_avisos_actualizacion_tel_enviado
  ON public.veronica_avisos_enviados (id_actualizacion, telefono)
  WHERE estado_envio = 'enviado';

CREATE TABLE IF NOT EXISTS public.veronica_empresa_sistemas (
  id_empresa BIGINT PRIMARY KEY REFERENCES public.empresa(id) ON DELETE CASCADE,
  sistemas TEXT[] NOT NULL DEFAULT ARRAY['SoftCreate POS']::text[],
  notas TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.veronica_actualizaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veronica_avisos_enviados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veronica_empresa_sistemas ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.veronica_actualizaciones TO service_role;
GRANT ALL ON TABLE public.veronica_avisos_enviados TO service_role;
GRANT ALL ON TABLE public.veronica_empresa_sistemas TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.veronica_actualizaciones_id_seq TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.veronica_avisos_enviados_id_seq TO service_role;

INSERT INTO public.veronica_empresa_sistemas (id_empresa, sistemas, notas, updated_at)
SELECT
  e.id,
  CASE
    WHEN lower(e.nombre) LIKE '%gloss club%' THEN ARRAY['SoftCreate POS', 'SoftBook']::text[]
    ELSE ARRAY['SoftCreate POS']::text[]
  END,
  CASE
    WHEN lower(e.nombre) LIKE '%gloss club%' THEN 'Usa SoftCreate POS y SoftBook'
    ELSE 'Usa SoftCreate POS'
  END,
  NOW()
FROM public.empresa e
WHERE e.id IN (SELECT es.id_empresa FROM public.empresa_suscripciones es)
ON CONFLICT (id_empresa) DO UPDATE SET
  sistemas = EXCLUDED.sistemas,
  notas = EXCLUDED.notas,
  updated_at = NOW();

INSERT INTO public.veronica_actualizaciones (
  titulo,
  sistemas_afectados,
  cambios,
  estado,
  origen
)
SELECT
  $tit$Anticipos, multimétodo en caja, comprobantes clicables y mejoras generales$tit$,
  ARRAY['SoftBook', 'SoftCreate POS']::text[],
  $jb$[
    {
      "orden": 1,
      "sistema": "SoftBook",
      "titulo": "Anticipos en la agenda de SoftBook",
      "detalle": "Al agendar una nueva cita (Paso 4) ahora puedes registrar el anticipo informativo con cálculo automático del saldo restante en tiempo real; en citas divididas en partes se guarda solo en la Parte 1 sin duplicar, se muestra etiqueta de anticipo en la agenda y, al cancelar o marcar No asistió en una cita con anticipo, aparece un aviso con el valor exacto para gestionar la devolución o saldo a favor en SoftCreate POS."
    },
    {
      "orden": 2,
      "sistema": "SoftCreate POS",
      "titulo": "Módulo de Anticipos y Saldos a Favor en el POS",
      "detalle": "Desde Vender (barra inferior en PC o menú flotante en celular) ya tienes el botón Anticipos para registrar anticipos o devolver saldos a favor de clientes registrados usando cualquier método de pago habilitado (excepto Crédito y Mixto), con comprobante automático y control de saldo por cliente."
    },
    {
      "orden": 3,
      "sistema": "SoftCreate POS",
      "titulo": "Aplicación automática de anticipo al cobrar",
      "detalle": "Al cobrar una venta y elegir al cliente con el lápiz azul, si tiene saldo a favor aparece automáticamente la tarjeta Anticipo disponible con el switch Aplicar anticipo encendido para descontarlo del total, cobrar hoy solo la diferencia y mostrar el desglose completo en el ticket de venta."
    },
    {
      "orden": 4,
      "sistema": "SoftCreate POS",
      "titulo": "Entradas y salidas de caja multimétodo en 2 columnas",
      "detalle": "Ingresar dinero y Retirar dinero ahora permiten elegir cualquier método de pago activo (no solo Efectivo, excepto Crédito y Mixto) en un diseño renovado de 2 columnas con selector visual de métodos a la izquierda y formulario a la derecha."
    },
    {
      "orden": 5,
      "sistema": "SoftCreate POS",
      "titulo": "Cuadre exacto entre Dashboard, Cierre de Caja y Movimientos de Caja",
      "detalle": "El Cierre de Caja ahora separa el Dinero en caja (Efectivo) incluyendo anticipos y devoluciones en efectivo, suma los Anticipos aplicados en ventas hoy dentro de Ventas Totales para cuadrar exactamente con el Dashboard, y muestra la sección Movimientos no-venta en otros métodos para Nequi, transferencias y demás métodos."
    },
    {
      "orden": 6,
      "sistema": "SoftCreate POS",
      "titulo": "Auditoría en Movimientos de anticipos",
      "detalle": "Nuevo módulo en Configuración → Movimientos de anticipos para consultar todos los movimientos por fecha, cliente y tipo (Anticipo recibido, Aplicado a venta y Devolución), viendo saldo anterior, saldo nuevo, método de pago y botón directo Ver ticket."
    },
    {
      "orden": 7,
      "sistema": "SoftCreate POS",
      "titulo": "Comprobantes clicables con fecha/hora exacta e impresión PDF",
      "detalle": "Ahora puedes abrir el comprobante detallado con fecha y hora exacta e imprimir PDF (desde computador) en Movimientos de caja (ventas, entradas, salidas, aperturas, anticipos y devoluciones), en Movimientos de anticipos y en la pestaña Abonos del historial de Créditos."
    },
    {
      "orden": 8,
      "sistema": "SoftCreate POS",
      "titulo": "Buscador mejorado en Productos y tablas alineadas",
      "detalle": "En Configuración → Productos el buscador ahora encuentra inteligentemente por nombre, código de barras (respetando la cantidad de dígitos configurada en Empresa) y código interno/creado, junto con mejoras de alineación en las tablas."
    }
  ]$jb$::jsonb,
  'pendiente_estudiar',
  'codigo_sync'
WHERE NOT EXISTS (
  SELECT 1
  FROM public.veronica_actualizaciones
  WHERE titulo = $tit$Anticipos, multimétodo en caja, comprobantes clicables y mejoras generales$tit$
);

NOTIFY pgrst, 'reload schema';

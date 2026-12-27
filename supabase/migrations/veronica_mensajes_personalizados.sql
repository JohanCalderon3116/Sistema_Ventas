CREATE TABLE IF NOT EXISTS public.veronica_mensajes_enviados_admin (
  id BIGSERIAL PRIMARY KEY,
  audiencia TEXT NOT NULL,
  filtro_sistema TEXT NOT NULL DEFAULT 'todos',
  id_empresa BIGINT,
  nombre_destinatario TEXT NOT NULL,
  telefono TEXT NOT NULL,
  mensaje_enviado TEXT NOT NULL,
  estado_envio TEXT NOT NULL DEFAULT 'enviado' CHECK (
    estado_envio IN ('enviado', 'error', 'simulado')
  ),
  greenapi_message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_veronica_mensajes_admin_created
  ON public.veronica_mensajes_enviados_admin (created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_veronica_mensajes_admin_audiencia
  ON public.veronica_mensajes_enviados_admin (audiencia, created_at DESC);

ALTER TABLE public.veronica_mensajes_enviados_admin ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.veronica_mensajes_enviados_admin TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.veronica_mensajes_enviados_admin_id_seq TO service_role;

NOTIFY pgrst, 'reload schema';

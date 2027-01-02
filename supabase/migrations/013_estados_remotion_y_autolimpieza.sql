ALTER TABLE public.whatsapp_estados_banco
  ADD COLUMN IF NOT EXISTS subtipo_visual TEXT,
  ADD COLUMN IF NOT EXISTS modo_veronica TEXT,
  ADD COLUMN IF NOT EXISTS audio_filename TEXT,
  ADD COLUMN IF NOT EXISTS duracion_seg NUMERIC(6, 2),
  ADD COLUMN IF NOT EXISTS storage_bytes BIGINT,
  ADD COLUMN IF NOT EXISTS expira_en TIMESTAMPTZ;

ALTER TABLE public.whatsapp_estados_historial
  ADD COLUMN IF NOT EXISTS subtipo_visual TEXT,
  ADD COLUMN IF NOT EXISTS modo_veronica TEXT,
  ADD COLUMN IF NOT EXISTS audio_filename TEXT,
  ADD COLUMN IF NOT EXISTS duracion_seg NUMERIC(6, 2);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_whatsapp_estados_banco_subtipo_visual'
  ) THEN
    ALTER TABLE public.whatsapp_estados_banco
      ADD CONSTRAINT chk_whatsapp_estados_banco_subtipo_visual
      CHECK (
        subtipo_visual IS NULL
        OR subtipo_visual IN (
          'pov_gafas_espejo',
          'hook_solucion',
          'meme_comerciante',
          'screenshot_pov',
          'tip_rapido'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_whatsapp_estados_banco_modo_veronica'
  ) THEN
    ALTER TABLE public.whatsapp_estados_banco
      ADD CONSTRAINT chk_whatsapp_estados_banco_modo_veronica
      CHECK (
        modo_veronica IS NULL
        OR modo_veronica IN ('en_camara', 'solo_voz', 'solo_musica')
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_estados_banco_video_expira
  ON public.whatsapp_estados_banco (categoria, activo, expira_en)
  WHERE media_storage_path IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_estados_historial_publicado_at
  ON public.whatsapp_estados_historial (publicado_at DESC);

CREATE OR REPLACE FUNCTION public.limpiar_historial_estados_antiguos(
  _dias_historial INTEGER DEFAULT 120
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_dias INTEGER := GREATEST(90, COALESCE(_dias_historial, 120));
  v_inicio_mes_co TIMESTAMP := date_trunc('month', NOW() AT TIME ZONE 'America/Bogota');
  v_limite_meses_co TIMESTAMP := v_inicio_mes_co - INTERVAL '3 months';
  v_limite_meses_utc TIMESTAMPTZ := v_limite_meses_co AT TIME ZONE 'America/Bogota';
  v_limite_dias_utc TIMESTAMPTZ := NOW() - make_interval(days => v_dias);
  v_corte_utc TIMESTAMPTZ := LEAST(v_limite_dias_utc, v_limite_meses_utc);
  v_mes_minimo_conservado TEXT := to_char(v_limite_meses_co, 'YYYY-MM');
  v_eliminados INTEGER := 0;
BEGIN
  DELETE FROM public.whatsapp_estados_historial
  WHERE publicado_at < v_corte_utc
    AND mes_clave < v_mes_minimo_conservado;

  GET DIAGNOSTICS v_eliminados = ROW_COUNT;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'eliminados', v_eliminados,
    'dias_aplicados', v_dias,
    'corte_utc', v_corte_utc,
    'mes_minimo_conservado', v_mes_minimo_conservado
  );
END;
$$;

REVOKE ALL ON FUNCTION public.limpiar_historial_estados_antiguos(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.limpiar_historial_estados_antiguos(INTEGER) TO service_role;

NOTIFY pgrst, 'reload schema';

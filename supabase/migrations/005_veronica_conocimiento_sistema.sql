-- =============================================================================
-- SoftCreate POS + SoftBook + Verónica (Vero) — Migración Aditiva 005
-- Base de conocimiento estructurada en PostgreSQL para Verónica:
--  - Guarda el manual real, 100% verificado contra el código fuente de
--    SoftCreate POS y SoftBook (pantallas, rutas, botones, íconos, colores,
--    formularios campo por campo, prerrequisitos, preguntas diagnósticas,
--    trampas/errores comunes, preguntas básicas/frecuentes y capturas guía).
--  - Función veronica_norm_text (sin depender de extensión unaccent).
--  - RPC veronica_buscar_conocimiento (búsqueda inteligente por puntaje).
--  - RPC veronica_listar_modulos_conocimiento (índice completo de módulos).
--  - Bucket público veronica-guias para capturas visuales opcionales.
-- 100% aditiva: NO modifica tablas del POS ni datos de empresas reales.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.veronica_conocimiento_sistema (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  sistema TEXT NOT NULL CHECK (
    sistema IN ('SoftCreate POS', 'SoftBook', 'SoftCreate General')
  ),
  modulo TEXT NOT NULL,
  ruta_app TEXT,
  titulo TEXT NOT NULL,
  resumen TEXT NOT NULL,
  keywords TEXT[] NOT NULL DEFAULT '{}'::text[],
  prerrequisitos TEXT NOT NULL DEFAULT '',
  preguntas_diagnosticas TEXT NOT NULL DEFAULT '',
  pasos_detallados TEXT NOT NULL,
  campos_formulario JSONB NOT NULL DEFAULT '[]'::jsonb,
  trampas_y_errores TEXT NOT NULL DEFAULT '',
  preguntas_frecuentes TEXT NOT NULL DEFAULT '',
  captura_guia_url TEXT,
  captura_guia_caption TEXT,
  prioridad INTEGER NOT NULL DEFAULT 1,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_veronica_conocimiento_sistema_activo
  ON public.veronica_conocimiento_sistema (sistema, activo, prioridad DESC);

ALTER TABLE public.veronica_conocimiento_sistema ENABLE ROW LEVEL SECURITY;

-- Bucket público para capturas visuales de guías (opcionales)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'veronica-guias',
  'veronica-guias',
  TRUE,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Normalizador inmutable sin tildes ni signos para búsqueda en español
CREATE OR REPLACE FUNCTION public.veronica_norm_text(p_text TEXT)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE
AS $$
  SELECT trim(
    regexp_replace(
      translate(
        lower(coalesce(p_text, '')),
        'áéíóúüñàèìòùâêîôûäëïöç',
        'aeiouunaeiouaeiouaeioc'
      ),
      '[^a-z0-9/\-\s]+',
      ' ',
      'g'
    )
  );
$$;

-- RPC principal de búsqueda semántica por palabras clave, frases y campos
CREATE OR REPLACE FUNCTION public.veronica_buscar_conocimiento(
  p_consulta TEXT DEFAULT '',
  p_sistema TEXT DEFAULT NULL,
  p_slug TEXT DEFAULT NULL,
  p_limite INTEGER DEFAULT 4
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_norm_query TEXT := public.veronica_norm_text(p_consulta);
  v_norm_sistema TEXT := NULLIF(public.veronica_norm_text(p_sistema), '');
  v_norm_slug TEXT := NULLIF(trim(lower(coalesce(p_slug, ''))), '');
  v_limit INTEGER := GREATEST(1, LEAST(COALESCE(p_limite, 4), 8));
  v_tokens TEXT[];
  v_result JSONB;
BEGIN
  -- 1) Búsqueda directa por slug exacto si se pidió
  IF v_norm_slug IS NOT NULL THEN
    SELECT coalesce(jsonb_agg(row_obj), '[]'::jsonb)
    INTO v_result
    FROM (
      SELECT jsonb_build_object(
        'slug', c.slug,
        'sistema', c.sistema,
        'modulo', c.modulo,
        'ruta_app', c.ruta_app,
        'titulo', c.titulo,
        'resumen', c.resumen,
        'prerrequisitos', c.prerrequisitos,
        'preguntas_diagnosticas', c.preguntas_diagnosticas,
        'pasos_detallados', c.pasos_detallados,
        'campos_formulario', c.campos_formulario,
        'trampas_y_errores', c.trampas_y_errores,
        'preguntas_frecuentes', c.preguntas_frecuentes,
        'captura_guia_url', c.captura_guia_url,
        'captura_guia_caption', c.captura_guia_caption,
        'score', 1000
      ) AS row_obj
      FROM public.veronica_conocimiento_sistema c
      WHERE c.activo = TRUE
        AND lower(c.slug) = v_norm_slug
      LIMIT 1
    ) exact_q;

    IF jsonb_array_length(v_result) > 0 THEN
      RETURN v_result;
    END IF;
  END IF;

  -- 2) Extraer tokens útiles (ignorando conectores muy comunes en español)
  SELECT coalesce(array_agg(DISTINCT tok), ARRAY[]::TEXT[])
  INTO v_tokens
  FROM unnest(regexp_split_to_array(v_norm_query, '\s+')) AS tok
  WHERE length(tok) >= 2
    AND tok NOT IN (
      'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
      'de', 'del', 'al', 'en', 'a', 'por', 'para', 'con', 'sin',
      'que', 'como', 'hago', 'hacer', 'puede', 'puedo', 'quiero',
      'ya', 'me', 'se', 'mi', 'mis', 'tu', 'tus', 'su', 'sus',
      'es', 'son', 'si', 'no', 'pero', 'mas', 'muy', 'bien',
      'estoy', 'esta', 'este', 'esto', 'aqui', 'aca', 'ahi',
      'hola', 'vero', 'veronica', 'favor', 'ayuda', 'dime', 'sobre'
    );

  -- 3) Puntaje ponderado sobre todos los campos relevantes
  WITH scored AS (
    SELECT
      c.*,
      (
        -- Coincidencia exacta de frase completa
        (CASE WHEN v_norm_query <> '' AND public.veronica_norm_text(c.titulo) LIKE '%' || v_norm_query || '%' THEN 45 ELSE 0 END)
        + (CASE WHEN v_norm_query <> '' AND public.veronica_norm_text(c.modulo) LIKE '%' || v_norm_query || '%' THEN 35 ELSE 0 END)
        + (CASE WHEN v_norm_query <> '' AND public.veronica_norm_text(array_to_string(c.keywords, ' ')) LIKE '%' || v_norm_query || '%' THEN 40 ELSE 0 END)
        + (CASE WHEN v_norm_query <> '' AND public.veronica_norm_text(c.ruta_app) LIKE '%' || v_norm_query || '%' THEN 30 ELSE 0 END)
        -- Boost por sistema solicitado
        + (CASE
            WHEN v_norm_sistema IS NOT NULL AND public.veronica_norm_text(c.sistema) = v_norm_sistema THEN 15
            WHEN v_norm_sistema IS NOT NULL AND c.sistema = 'SoftCreate General' THEN 4
            ELSE 0
          END)
        -- Puntaje acumulado por cada token
        + coalesce((
            SELECT sum(
              (CASE WHEN public.veronica_norm_text(c.slug) LIKE '%' || t || '%' THEN 18 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(array_to_string(c.keywords, ' ')) LIKE '%' || t || '%' THEN 20 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.titulo) LIKE '%' || t || '%' THEN 16 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.modulo) LIKE '%' || t || '%' THEN 12 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.ruta_app) LIKE '%' || t || '%' THEN 10 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.resumen) LIKE '%' || t || '%' THEN 7 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.trampas_y_errores) LIKE '%' || t || '%' THEN 6 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.preguntas_frecuentes) LIKE '%' || t || '%' THEN 6 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.pasos_detallados) LIKE '%' || t || '%' THEN 5 ELSE 0 END)
              + (CASE WHEN public.veronica_norm_text(c.campos_formulario::text) LIKE '%' || t || '%' THEN 4 ELSE 0 END)
            )
            FROM unnest(v_tokens) AS t
          ), 0)
        + c.prioridad
      ) AS score
    FROM public.veronica_conocimiento_sistema c
    WHERE c.activo = TRUE
      AND (
        v_norm_sistema IS NULL
        OR public.veronica_norm_text(c.sistema) = v_norm_sistema
        OR c.sistema = 'SoftCreate General'
      )
  )
  SELECT coalesce(jsonb_agg(row_obj), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT jsonb_build_object(
      'slug', s.slug,
      'sistema', s.sistema,
      'modulo', s.modulo,
      'ruta_app', s.ruta_app,
      'titulo', s.titulo,
      'resumen', s.resumen,
      'prerrequisitos', s.prerrequisitos,
      'preguntas_diagnosticas', s.preguntas_diagnosticas,
      'pasos_detallados', s.pasos_detallados,
      'campos_formulario', s.campos_formulario,
      'trampas_y_errores', s.trampas_y_errores,
      'preguntas_frecuentes', s.preguntas_frecuentes,
      'captura_guia_url', s.captura_guia_url,
      'captura_guia_caption', s.captura_guia_caption,
      'score', s.score
    ) AS row_obj
    FROM scored s
    WHERE (
      cardinality(v_tokens) = 0
      OR s.score > s.prioridad + (
        CASE
          WHEN v_norm_sistema IS NOT NULL AND public.veronica_norm_text(s.sistema) = v_norm_sistema THEN 15
          WHEN v_norm_sistema IS NOT NULL AND s.sistema = 'SoftCreate General' THEN 4
          ELSE 0
        END
      ) + 4
    )
    ORDER BY s.score DESC, s.prioridad DESC, s.id ASC
    LIMIT v_limit
  ) ranked;

  RETURN v_result;
END;
$$;

-- RPC índice compacto para listar todos los temas disponibles en BD
CREATE OR REPLACE FUNCTION public.veronica_listar_modulos_conocimiento(
  p_sistema TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT coalesce(jsonb_agg(row_obj), '[]'::jsonb)
  FROM (
    SELECT jsonb_build_object(
      'slug', c.slug,
      'sistema', c.sistema,
      'modulo', c.modulo,
      'ruta_app', c.ruta_app,
      'titulo', c.titulo,
      'tiene_captura_guia', (c.captura_guia_url IS NOT NULL AND trim(c.captura_guia_url) <> '')
    ) AS row_obj
    FROM public.veronica_conocimiento_sistema c
    WHERE c.activo = TRUE
      AND (
        NULLIF(public.veronica_norm_text(p_sistema), '') IS NULL
        OR public.veronica_norm_text(c.sistema) = public.veronica_norm_text(p_sistema)
      )
    ORDER BY c.sistema ASC, c.prioridad DESC, c.id ASC
  ) t;
$$;

REVOKE ALL ON FUNCTION public.veronica_buscar_conocimiento(TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.veronica_buscar_conocimiento(TEXT, TEXT, TEXT, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION public.veronica_listar_modulos_conocimiento(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.veronica_listar_modulos_conocimiento(TEXT) TO service_role;

NOTIFY pgrst, 'reload schema';

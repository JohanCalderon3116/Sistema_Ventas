-- =============================================================================
-- SoftCreate POS + Verónica (Vero) — Migración Aditiva 004
-- Mejora veronica_claim_reply_batch para el flujo asíncrono real de Green API
-- (ACK HTTP 200 inmediato + EdgeRuntime.waitUntil con ventana de 8 segundos):
--  1) Elimina el filtro frágil por v_last_outbound_at que podía omitir mensajes
--     pendientes llegados mientras un turno anterior aún estaba generando respuesta.
--  2) Agrupa estrictamente todos los mensajes inbound 'pending' (o 'processing'
--     huérfanos > 3 min) hasta v_msg en orden cronológico.
--  3) Preserva stickers/audios sin activar validación de comprobantes de pago.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.veronica_claim_reply_batch(
  p_conversacion_id BIGINT,
  p_mensaje_id BIGINT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_conv public.veronica_conversaciones%ROWTYPE;
  v_msg public.veronica_mensajes%ROWTYPE;
  v_claim UUID := gen_random_uuid();
  v_has_newer BOOLEAN := FALSE;
  v_has_busy_sibling BOOLEAN := FALSE;
  v_batch_ids BIGINT[];
  v_combined TEXT;
  v_has_image BOOLEAN := FALSE;
  v_image_url TEXT;
  v_image_meta JSONB := '{}'::jsonb;
  v_image_green_id TEXT;
BEGIN
  -- Bloquear la conversación para serializar reclamos concurrentes de una ráfaga
  SELECT * INTO v_conv
  FROM public.veronica_conversaciones
  WHERE id = p_conversacion_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('state', 'skip', 'reason', 'CONVERSATION_NOT_FOUND');
  END IF;

  IF v_conv.modo <> 'auto' THEN
    UPDATE public.veronica_mensajes
    SET reply_state = 'skipped', reply_claim = NULL, reply_claimed_at = NULL
    WHERE id = p_mensaje_id AND reply_state = 'pending';
    RETURN jsonb_build_object('state', 'skip', 'reason', 'NOT_IN_AUTO_MODE');
  END IF;

  SELECT * INTO v_msg
  FROM public.veronica_mensajes
  WHERE id = p_mensaje_id
    AND id_conversacion = p_conversacion_id
    AND direccion = 'inbound'
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('state', 'skip', 'reason', 'MESSAGE_NOT_FOUND');
  END IF;

  IF COALESCE(v_msg.reply_state, '') NOT IN ('pending', 'processing') THEN
    RETURN jsonb_build_object('state', 'skip', 'reason', 'ALREADY_HANDLED');
  END IF;

  -- Si existe un mensaje entrante MÁS RECIENTE en esta conversación,
  -- este worker cede el turno ('yielded') para que el último mensaje
  -- de la ráfaga espere 8 segundos desde su llegada y agrupe TODOS en 1 sola respuesta.
  SELECT EXISTS (
    SELECT 1
    FROM public.veronica_mensajes nm
    WHERE nm.id_conversacion = p_conversacion_id
      AND nm.direccion = 'inbound'
      AND nm.id <> v_msg.id
      AND nm.reply_state IN ('pending', 'processing', 'sent')
      AND (
        nm.created_at > v_msg.created_at
        OR (nm.created_at = v_msg.created_at AND nm.id > v_msg.id)
      )
  ) INTO v_has_newer;

  IF v_has_newer THEN
    RETURN jsonb_build_object('state', 'yielded', 'reason', 'NEWER_MESSAGE_IN_BURST');
  END IF;

  -- Si otro lote anterior todavía se está procesando (< 3 min), avisar 'busy'
  SELECT EXISTS (
    SELECT 1
    FROM public.veronica_mensajes bm
    WHERE bm.id_conversacion = p_conversacion_id
      AND bm.direccion = 'inbound'
      AND bm.reply_state = 'processing'
      AND bm.reply_claimed_at > NOW() - INTERVAL '3 minutes'
      AND (bm.id <> v_msg.id OR v_msg.reply_state = 'processing')
  ) INTO v_has_busy_sibling;

  IF v_has_busy_sibling THEN
    RETURN jsonb_build_object('state', 'busy', 'reason', 'PREVIOUS_BATCH_PROCESSING');
  END IF;

  -- Agrupar TODOS los mensajes entrantes pendientes (o huérfanos > 3 min) hasta v_msg
  SELECT
    array_agg(b.id ORDER BY b.created_at ASC, b.id ASC),
    string_agg(
      CASE
        WHEN b.contenido IN ('[Comprobante/Imagen adjunta]', '[Video adjunto]', '[Mensaje]') THEN NULL
        ELSE b.contenido
      END,
      E'\n' ORDER BY b.created_at ASC, b.id ASC
    ),
    bool_or(b.tipo_mensaje = 'image')
  INTO v_batch_ids, v_combined, v_has_image
  FROM public.veronica_mensajes b
  WHERE b.id_conversacion = p_conversacion_id
    AND b.direccion = 'inbound'
    AND (
      b.reply_state = 'pending'
      OR (
        b.reply_state = 'processing'
        AND (b.reply_claimed_at IS NULL OR b.reply_claimed_at <= NOW() - INTERVAL '3 minutes')
      )
    )
    AND (
      b.created_at < v_msg.created_at
      OR (b.created_at = v_msg.created_at AND b.id <= v_msg.id)
    );

  IF v_batch_ids IS NULL OR array_length(v_batch_ids, 1) IS NULL THEN
    v_batch_ids := ARRAY[v_msg.id];
    v_combined := v_msg.contenido;
    v_has_image := (v_msg.tipo_mensaje = 'image');
  END IF;

  IF v_has_image THEN
    SELECT b.media_url, COALESCE(b.metadata, '{}'::jsonb), b.greenapi_message_id
    INTO v_image_url, v_image_meta, v_image_green_id
    FROM public.veronica_mensajes b
    WHERE b.id = ANY(v_batch_ids)
      AND b.tipo_mensaje = 'image'
    ORDER BY b.created_at DESC, b.id DESC
    LIMIT 1;
  END IF;

  -- Reclamar atómicamente todo el lote
  UPDATE public.veronica_mensajes
  SET
    reply_state = 'processing',
    reply_claim = v_claim,
    reply_claimed_at = NOW()
  WHERE id_conversacion = p_conversacion_id
    AND id = ANY(v_batch_ids);

  RETURN jsonb_build_object(
    'state', 'claimed',
    'claim', v_claim,
    'count', array_length(v_batch_ids, 1),
    'message_ids', to_jsonb(v_batch_ids),
    'combined_body', COALESCE(NULLIF(TRIM(v_combined), ''), v_msg.contenido),
    'has_image', COALESCE(v_has_image, FALSE),
    'image_media_url', COALESCE(v_image_url, ''),
    'image_metadata', COALESCE(v_image_meta, '{}'::jsonb),
    'image_greenapi_id', COALESCE(v_image_green_id, '')
  );
END;
$$;

REVOKE ALL ON FUNCTION public.veronica_claim_reply_batch(BIGINT, BIGINT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.veronica_claim_reply_batch(BIGINT, BIGINT) TO service_role;

NOTIFY pgrst, 'reload schema';

// =============================================================================
// Cliente compartido Green API para Verónica (SoftCreate POS / SoftBook)
// Soporta envío de texto, PDFs/archivos (URL y Upload), descarga de comprobantes
// y publicación de Estados de WhatsApp (texto, imagen, video).
// Credenciales SIEMPRE desde variables de entorno o tabla softcreate_agent_config.
// =============================================================================

export function stripWhatsAppAsterisks(text) {
  if (!text) return "";
  return String(text)
    .replace(/^#{1,6}\s+(.+)$/gm, "$1")
    .replace(/^\s*[-*_]{3,}\s*$/gm, "")
    .replace(/^\s*\*\s+/gm, "• ")
    .replace(/\*/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function formatWhatsAppChatText(text) {
  if (!text) return "";
  return String(text)
    .replace(/^#{1,6}\s+(.+)$/gm, "*$1*")
    .replace(/^\s*[-*_]{3,}\s*$/gm, "")
    .replace(/^\s*\*\s+/gm, "• ")
    .replace(/\*{2,3}([^*\n]+?)\*{2,3}/g, "*$1*")
    .replace(/\*{2,}/g, "*")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeChatId(phoneRaw) {
  const digits = String(phoneRaw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 && digits.startsWith("3")) {
    return `57${digits}@c.us`;
  }
  return `${digits}@c.us`;
}

export function deriveMediaUrl(apiUrl) {
  const clean = String(apiUrl || "https://api.green-api.com").replace(/\/+$/, "");
  if (clean.includes(".media.")) return clean;
  if (/^https?:\/\/\d+\.api\.green-?api\.com$/i.test(clean)) {
    return clean.replace(/\.api\./i, ".media.");
  }
  if (clean.includes("api.green-api.com")) {
    return clean.replace("api.green-api.com", "media.green-api.com");
  }
  return clean;
}

export async function resolveGreenApiConfig({ supabase = null, getEnv = () => "" } = {}) {
  let dbCfg = null;
  if (supabase) {
    try {
      const { data } = await supabase
        .from("softcreate_agent_config")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      dbCfg = data || null;
    } catch {
      dbCfg = null;
    }
  }

  const apiUrl = String(
    dbCfg?.greenapi_api_url || getEnv("GREENAPI_API_URL") || "https://api.green-api.com",
  )
    .trim()
    .replace(/\/+$/, "");
  const explicitMediaUrl = String(
    dbCfg?.greenapi_media_url || getEnv("GREENAPI_MEDIA_URL") || "",
  )
    .trim()
    .replace(/\/+$/, "");
  const idInstance = String(
    dbCfg?.greenapi_id_instance || getEnv("GREENAPI_ID_INSTANCE") || "",
  ).trim();
  const apiTokenInstance = String(
    dbCfg?.greenapi_api_token_instance || getEnv("GREENAPI_API_TOKEN_INSTANCE") || "",
  ).trim();
  const webhookToken = String(
    dbCfg?.greenapi_webhook_token || getEnv("GREENAPI_WEBHOOK_TOKEN") || "",
  ).trim();

  return {
    apiUrl,
    // En clústeres nuevos de Green API (ej. 7107.api.greenapi.com) el propio apiUrl
    // atiende subidas de media y 7107.media.greenapi.com no tiene registro DNS A;
    // sendFileByUpload mantiene fallback automático a deriveMediaUrl(apiUrl).
    mediaUrl: explicitMediaUrl || apiUrl,
    idInstance,
    apiTokenInstance,
    webhookToken,
    agentPhone: String(dbCfg?.telefono_agente || getEnv("VERONICA_WHATSAPP_PHONE") || "573163511784").replace(/\D/g, ""),
    engineerPhone: String(dbCfg?.telefono_ingeniero || getEnv("OWNER_WHATSAPP_PHONE") || "573116025328").replace(/\D/g, ""),
    engineerName: String(dbCfg?.nombre_ingeniero || "Johan Calderón").trim(),
    nequiDestino: String(dbCfg?.nequi_destino || getEnv("NEQUI_TARGET_PHONE") || "3116025328").replace(/\D/g, ""),
    dbConfig: dbCfg,
  };
}

export function createGreenApiClient({
  apiUrl = "https://api.green-api.com",
  mediaUrl = "",
  idInstance = "",
  apiTokenInstance = "",
  fetchImpl = globalThis.fetch,
  mockMode = false,
  mockLog = null,
} = {}) {
  const baseUrl = String(apiUrl || "https://api.green-api.com").replace(/\/+$/, "");
  const resolvedMediaUrl = String(mediaUrl || deriveMediaUrl(baseUrl)).replace(/\/+$/, "");

  function recordMock(action, payload) {
    const idMessage = `MOCK_${action.toUpperCase()}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    if (Array.isArray(mockLog)) {
      mockLog.push({ action, payload, idMessage, at: new Date().toISOString() });
    }
    return { ok: true, simulated: true, idMessage, payload };
  }

  async function postJson(endpoint, body, timeoutMs = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      const ok = response.ok && !data?.error;
      return {
        ok,
        httpStatus: response.status,
        idMessage: data?.idMessage || null,
        data,
        error: ok ? null : data?.message || data?.error || `GREENAPI_HTTP_${response.status}`,
      };
    } catch (err) {
      return {
        ok: false,
        httpStatus: 0,
        idMessage: null,
        data: null,
        error: err?.message || String(err),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    isConfigured: Boolean(idInstance && apiTokenInstance),

    async sendTextMessage({ toPhone, message, quotedMessageId = "" }) {
      const chatId = normalizeChatId(toPhone);
      const cleanMessage = formatWhatsAppChatText(message);
      if (!chatId || !cleanMessage) {
        return { ok: false, error: "MISSING_PHONE_OR_MESSAGE" };
      }
      if (mockMode) {
        return recordMock("sendMessage", { chatId, message: cleanMessage });
      }
      if (!idInstance || !apiTokenInstance) {
        return { ok: false, error: "MISSING_GREENAPI_CREDENTIALS" };
      }
      const endpoint = `${baseUrl}/waInstance${encodeURIComponent(idInstance)}/sendMessage/${encodeURIComponent(apiTokenInstance)}`;
      const body = {
        chatId,
        message: cleanMessage,
        ...(quotedMessageId ? { quotedMessageId } : {}),
      };
      return postJson(endpoint, body);
    },

    async sendFileByUrl({ toPhone, urlFile, fileName, caption = "" }) {
      const chatId = normalizeChatId(toPhone);
      const cleanCaption = formatWhatsAppChatText(caption).slice(0, 1024);
      if (!chatId || !urlFile || !fileName) {
        return { ok: false, error: "MISSING_FILE_URL_PARAMS" };
      }
      if (mockMode) {
        return recordMock("sendFileByUrl", { chatId, urlFile, fileName, caption: cleanCaption });
      }
      if (!idInstance || !apiTokenInstance) {
        return { ok: false, error: "MISSING_GREENAPI_CREDENTIALS" };
      }
      const endpoint = `${baseUrl}/waInstance${encodeURIComponent(idInstance)}/sendFileByUrl/${encodeURIComponent(apiTokenInstance)}`;
      return postJson(
        endpoint,
        {
          chatId,
          urlFile,
          fileName,
          caption: cleanCaption,
        },
        25000,
      );
    },

    async sendFileByUpload({ toPhone, fileBytes, mimeType = "application/pdf", fileName, caption = "" }) {
      const chatId = normalizeChatId(toPhone);
      const cleanCaption = formatWhatsAppChatText(caption).slice(0, 1024);
      if (!chatId || !fileBytes || !fileName) {
        return { ok: false, error: "MISSING_FILE_UPLOAD_PARAMS" };
      }
      if (mockMode) {
        return recordMock("sendFileByUpload", {
          chatId,
          fileName,
          mimeType,
          byteLength: fileBytes.length || fileBytes.byteLength || 0,
          caption: cleanCaption,
        });
      }
      if (!idInstance || !apiTokenInstance) {
        return { ok: false, error: "MISSING_GREENAPI_CREDENTIALS" };
      }
      const mediaHostCandidates = Array.from(
        new Set([resolvedMediaUrl, baseUrl, deriveMediaUrl(baseUrl)].filter(Boolean)),
      );

      let lastErr = "GREENAPI_UPLOAD_ERROR";
      let lastStatus = 0;

      for (const host of mediaHostCandidates) {
        const endpoint = `${host}/waInstance${encodeURIComponent(idInstance)}/sendFileByUpload/${encodeURIComponent(apiTokenInstance)}`;
        const form = new FormData();
        form.append("chatId", chatId);
        form.append("fileName", fileName);
        if (cleanCaption) form.append("caption", cleanCaption);
        const blob = new Blob([fileBytes], { type: mimeType });
        form.append("file", blob, fileName);

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
          const response = await fetchImpl(endpoint, {
            method: "POST",
            body: form,
            signal: controller.signal,
          });
          const data = await response.json().catch(() => ({}));
          const ok = response.ok && Boolean(data?.idMessage);
          if (ok) {
            return {
              ok: true,
              httpStatus: response.status,
              idMessage: data.idMessage,
              urlFile: data?.urlFile || null,
              data,
              error: null,
            };
          }
          lastStatus = response.status;
          lastErr = data?.message || `GREENAPI_UPLOAD_HTTP_${response.status}`;
        } catch (err) {
          lastStatus = 0;
          lastErr = err?.message || String(err);
        } finally {
          clearTimeout(timer);
        }
      }

      // Respaldo 2 pasos oficial de Green API: uploadFile -> sendFileByUrl
      for (const host of mediaHostCandidates) {
        const uploadEndpoint = `${host}/waInstance${encodeURIComponent(idInstance)}/uploadFile/${encodeURIComponent(apiTokenInstance)}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
          const upRes = await fetchImpl(uploadEndpoint, {
            method: "POST",
            headers: { "Content-Type": mimeType },
            body: fileBytes,
            signal: controller.signal,
          });
          const upData = await upRes.json().catch(() => ({}));
          if (upRes.ok && upData?.urlFile) {
            const urlEndpoint = `${baseUrl}/waInstance${encodeURIComponent(idInstance)}/sendFileByUrl/${encodeURIComponent(apiTokenInstance)}`;
            const sendRes = await postJson(
              urlEndpoint,
              {
                chatId,
                urlFile: upData.urlFile,
                fileName,
                caption: cleanCaption,
              },
              25000,
            );
            if (sendRes.ok) {
              return {
                ok: true,
                httpStatus: sendRes.httpStatus,
                idMessage: sendRes.idMessage,
                urlFile: upData.urlFile,
                data: sendRes.data,
                error: null,
              };
            }
            lastStatus = sendRes.httpStatus;
            lastErr = sendRes.error || lastErr;
          }
        } catch (err) {
          lastErr = err?.message || lastErr;
        } finally {
          clearTimeout(timer);
        }
      }

      return { ok: false, httpStatus: lastStatus, idMessage: null, error: lastErr };
    },

    async downloadFile({ chatId, idMessage }) {
      if (mockMode) {
        return { ok: true, simulated: true, downloadUrl: "https://mock.local/comprobante.jpg" };
      }
      if (!idInstance || !apiTokenInstance || !chatId || !idMessage) {
        return { ok: false, error: "MISSING_DOWNLOAD_PARAMS" };
      }
      const endpoint = `${baseUrl}/waInstance${encodeURIComponent(idInstance)}/downloadFile/${encodeURIComponent(apiTokenInstance)}`;
      const res = await postJson(endpoint, { chatId, idMessage }, 20000);
      return {
        ok: Boolean(res.ok && res.data?.downloadUrl),
        downloadUrl: res.data?.downloadUrl || "",
        error: res.error,
      };
    },

    async sendTextStatus({ message, backgroundColor = "#111827", font = "SANS_SERIF", participants = [] }) {
      const cleanMessage = stripWhatsAppAsterisks(message).slice(0, 500);
      if (!cleanMessage) {
        return { ok: false, error: "EMPTY_STATUS_MESSAGE" };
      }
      const safeColor = /^#[0-9a-fA-F]{6}$/.test(backgroundColor) && backgroundColor.toLowerCase() !== "#ffffff"
        ? backgroundColor
        : "#111827";
      const allowedFonts = new Set(["SERIF", "SANS_SERIF", "NORICAN_REGULAR", "BRYNDAN_WRITE", "OSWALD_HEAVY"]);
      const safeFont = allowedFonts.has(font) ? font : "SANS_SERIF";

      if (mockMode) {
        return recordMock("sendTextStatus", {
          message: cleanMessage,
          backgroundColor: safeColor,
          font: safeFont,
          participants,
        });
      }
      if (!idInstance || !apiTokenInstance) {
        return { ok: false, error: "MISSING_GREENAPI_CREDENTIALS" };
      }
      const endpoint = `${baseUrl}/waInstance${encodeURIComponent(idInstance)}/sendTextStatus/${encodeURIComponent(apiTokenInstance)}`;
      return postJson(endpoint, {
        message: cleanMessage,
        backgroundColor: safeColor,
        font: safeFont,
        ...(Array.isArray(participants) && participants.length > 0 ? { participants } : {}),
      });
    },

    async sendMediaStatus({ urlFile, fileName, caption = "", participants = [] }) {
      if (!urlFile || !fileName) {
        return { ok: false, error: "MISSING_MEDIA_STATUS_PARAMS" };
      }
      const cleanCaption = stripWhatsAppAsterisks(caption).slice(0, 1024);
      if (mockMode) {
        return recordMock("sendMediaStatus", {
          urlFile,
          fileName,
          caption: cleanCaption,
          participants,
        });
      }
      if (!idInstance || !apiTokenInstance) {
        return { ok: false, error: "MISSING_GREENAPI_CREDENTIALS" };
      }
      const endpoint = `${baseUrl}/waInstance${encodeURIComponent(idInstance)}/sendMediaStatus/${encodeURIComponent(apiTokenInstance)}`;
      return postJson(
        endpoint,
        {
          urlFile,
          fileName,
          caption: cleanCaption,
          ...(Array.isArray(participants) && participants.length > 0 ? { participants } : {}),
        },
        30000,
      );
    },
  };
}

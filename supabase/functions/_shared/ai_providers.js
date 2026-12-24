// =============================================================================
// Proveedores de IA para Verónica:
// - Principal: Gemini Flash (gratis + visión + herramientas: gemini-3.5-flash /
//   gemini-3.5-flash-lite / gemini-3-flash-preview)
// - Respaldo automático: Groq (openai/gpt-oss-120b / openai/gpt-oss-20b / qwen)
// - Detección de agotamiento de tokens/créditos -> failover a Groq + notificación
//   a Johan Calderón preguntando si desea continuar así.
// Todas las claves vienen ÚNICAMENTE de variables de entorno (.env / Secrets).
// =============================================================================

export class AiQuotaExhaustedError extends Error {
  constructor(provider, message, httpStatus = 429) {
    super(message);
    this.name = "AiQuotaExhaustedError";
    this.provider = provider;
    this.httpStatus = httpStatus;
  }
}

export class AllAiProvidersFailedError extends Error {
  constructor(message, details = [], quotaHit = false) {
    super(message);
    this.name = "AllAiProvidersFailedError";
    this.details = details;
    this.quotaHit = quotaHit;
  }
}

export function isQuotaOrCreditError(httpStatus, errorText = "") {
  const txt = String(errorText || "").toLowerCase();
  if (httpStatus === 429 || httpStatus === 402) return true;
  return /resource_exhausted|quota|rate[_\s-]?limit|insufficient[_\s-]?quota|credit|billing|tokens?\s+per\s+day|daily\s+limit|exceeded/i.test(
    txt,
  );
}

async function fetchWithTimeout(fetchImpl, url, options, timeoutMs = 22000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function toGeminiContents(messages) {
  const contents = [];
  for (const m of messages) {
    if (m.role === "user") {
      const parts = [];
      const text = String(m.content || "").trim();
      if (text) parts.push({ text });
      if (m.imageBase64 && m.imageMimeType) {
        parts.push({
          inlineData: {
            mimeType: m.imageMimeType,
            data: m.imageBase64,
          },
        });
      }
      if (parts.length === 0) continue;
      const prev = contents[contents.length - 1];
      if (prev && prev.role === "user") {
        if (
          parts.length === 1 &&
          typeof parts[0].text === "string" &&
          prev.parts.length > 0 &&
          typeof prev.parts[prev.parts.length - 1].text === "string"
        ) {
          prev.parts[prev.parts.length - 1].text = `${prev.parts[prev.parts.length - 1].text}\n${parts[0].text}`;
        } else {
          prev.parts.push(...parts);
        }
      } else {
        contents.push({ role: "user", parts });
      }
    } else if (m.role === "assistant") {
      if (Array.isArray(m.rawGeminiParts) && m.rawGeminiParts.length > 0) {
        contents.push({ role: "model", parts: m.rawGeminiParts });
        continue;
      }
      const parts = [];
      if (m.content) parts.push({ text: String(m.content) });
      if (Array.isArray(m.toolCalls)) {
        for (const tc of m.toolCalls) {
          parts.push({
            functionCall: {
              name: tc.name,
              args: tc.args || {},
            },
            thoughtSignature: tc.thoughtSignature || "skip_thought_signature_validator",
          });
        }
      }
      if (parts.length > 0) {
        contents.push({ role: "model", parts });
      }
    } else if (m.role === "tool") {
      const part = {
        functionResponse: {
          name: m.name,
          response: { result: m.result },
        },
      };
      const prev = contents[contents.length - 1];
      if (prev && prev.role === "user" && prev.parts.every((p) => p.functionResponse)) {
        prev.parts.push(part);
      } else {
        contents.push({ role: "user", parts: [part] });
      }
    }
  }
  if (contents.length > 0 && contents[0].role === "model") {
    contents.unshift({ role: "user", parts: [{ text: "(Inicio de conversación)" }] });
  }
  return contents;
}

export function createGeminiProvider({
  apiKey,
  model = "gemini-3.5-flash-lite",
  fetchImpl = globalThis.fetch,
  timeoutMs = 20000,
}) {
  return {
    providerType: "gemini",
    supportsVision: true,
    name: `gemini:${model}`,
    isConfigured: Boolean(apiKey),

    async complete({ systemPrompt, messages, tools = [], responseMimeType = "" }) {
      if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const isGemini3 = /gemini-3/i.test(model);
      const generationConfig = {
        temperature: responseMimeType === "application/json" ? 0.1 : 0.45,
        maxOutputTokens: 2048,
        ...(responseMimeType ? { responseMimeType } : {}),
        ...(isGemini3 ? { thinkingConfig: { thinkingLevel: "MINIMAL" } } : {}),
      };

      const body = {
        ...(systemPrompt
          ? { systemInstruction: { parts: [{ text: systemPrompt }] } }
          : {}),
        contents: toGeminiContents(messages),
        ...(Array.isArray(tools) && tools.length > 0
          ? {
              tools: [
                {
                  functionDeclarations: tools.map((t) => ({
                    name: t.name,
                    description: t.description,
                    parameters: t.parameters,
                  })),
                },
              ],
            }
          : {}),
        generationConfig,
      };

      const res = await fetchWithTimeout(
        fetchImpl,
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
        timeoutMs,
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        if (isQuotaOrCreditError(res.status, errText)) {
          throw new AiQuotaExhaustedError(
            "gemini",
            `Gemini HTTP ${res.status}: ${errText.slice(0, 220)}`,
            res.status,
          );
        }
        throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 220)}`);
      }

      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const textParts = [];
      const toolCalls = [];

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (p.text && !p.thought) textParts.push(p.text);
        if (p.functionCall?.name) {
          const sig = p.thoughtSignature || p.thought_signature;
          toolCalls.push({
            id: `gem_call_${i}_${p.functionCall.name}`,
            name: p.functionCall.name,
            args: p.functionCall.args || {},
            ...(sig ? { thoughtSignature: sig } : {}),
          });
        }
      }

      return {
        provider: "gemini",
        providerName: `gemini:${model}`,
        text: textParts.join("\n").trim(),
        toolCalls,
        rawGeminiParts: parts,
      };
    },
  };
}

function toOpenAiMessages(systemPrompt, messages) {
  const out = systemPrompt ? [{ role: "system", content: systemPrompt }] : [];
  for (const m of messages) {
    if (m.role === "user") {
      const text = String(m.content || "").trim();
      if (!text) continue;
      const prev = out[out.length - 1];
      if (prev && prev.role === "user") {
        prev.content = `${prev.content}\n${text}`;
      } else {
        out.push({ role: "user", content: text });
      }
    } else if (m.role === "assistant") {
      const msg = { role: "assistant", content: m.content || null };
      if (Array.isArray(m.toolCalls) && m.toolCalls.length > 0) {
        msg.tool_calls = m.toolCalls.map((tc) => ({
          id: tc.id,
          type: "function",
          function: {
            name: tc.name,
            arguments: JSON.stringify(tc.args || {}),
          },
        }));
      }
      out.push(msg);
    } else if (m.role === "tool") {
      out.push({
        role: "tool",
        tool_call_id: m.toolCallId,
        name: m.name,
        content: JSON.stringify(m.result),
      });
    }
  }
  return out;
}

export function createGroqProvider({
  apiKey,
  model = "openai/gpt-oss-120b",
  fetchImpl = globalThis.fetch,
  timeoutMs = 22000,
}) {
  return {
    providerType: "groq",
    supportsVision: false,
    name: `groq:${model}`,
    isConfigured: Boolean(apiKey),

    async complete({ systemPrompt, messages, tools = [] }) {
      if (!apiKey) throw new Error("GROQ_API_KEY not configured");

      const isGptOss = /gpt-oss/i.test(model);
      const body = {
        model,
        temperature: 0.45,
        max_tokens: 2048,
        messages: toOpenAiMessages(systemPrompt, messages),
        ...(Array.isArray(tools) && tools.length > 0
          ? {
              tools: tools.map((t) => ({
                type: "function",
                function: {
                  name: t.name,
                  description: t.description,
                  parameters: t.parameters,
                },
              })),
              tool_choice: "auto",
            }
          : {}),
        ...(isGptOss ? { reasoning_effort: "low", parallel_tool_calls: false } : {}),
      };

      const res = await fetchWithTimeout(
        fetchImpl,
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
        timeoutMs,
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        if (isQuotaOrCreditError(res.status, errText)) {
          throw new AiQuotaExhaustedError(
            "groq",
            `Groq HTTP ${res.status}: ${errText.slice(0, 220)}`,
            res.status,
          );
        }
        throw new Error(`Groq HTTP ${res.status}: ${errText.slice(0, 220)}`);
      }

      const data = await res.json();
      const msg = data?.choices?.[0]?.message || {};
      const toolCalls = (msg.tool_calls || []).map((tc, i) => {
        let parsedArgs = {};
        try {
          parsedArgs = tc?.function?.arguments ? JSON.parse(tc.function.arguments) : {};
        } catch {
          parsedArgs = {};
        }
        return {
          id: tc.id || `groq_call_${i}`,
          name: tc?.function?.name || "",
          args: parsedArgs,
        };
      });

      return {
        provider: "groq",
        providerName: `groq:${model}`,
        text: (msg.content || "").trim(),
        toolCalls: toolCalls.filter((tc) => tc.name),
      };
    },
  };
}

/**
 * Orquestador de Failover Gemini -> Groq con soporte de visión y notificación
 * automática al ingeniero cuando Gemini o Groq se quedan sin créditos/tokens.
 */
export function createVeronicaAiRouter({
  geminiApiKey = "",
  groqApiKey = "",
  geminiModels = ["gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-3.5-flash"],
  groqModels = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"],
  allowGroqFallback = true,
  fetchImpl = globalThis.fetch,
  onCreditExhausted = null,
} = {}) {
  const geminiChain = geminiModels.map((m) =>
    createGeminiProvider({ apiKey: geminiApiKey, model: m, fetchImpl }),
  );
  const groqChain = groqModels.map((m) =>
    createGroqProvider({ apiKey: groqApiKey, model: m, fetchImpl }),
  );

  return {
    async complete(payload) {
      const requireVision = Boolean(payload?.requireVision);
      const candidates = requireVision
        ? geminiChain
        : allowGroqFallback
          ? [...geminiChain, ...groqChain]
          : geminiChain;

      const errors = [];
      let geminiQuotaHit = false;
      let geminiQuotaReason = "";
      let groqQuotaHit = false;

      for (const provider of candidates) {
        if (!provider.isConfigured) {
          errors.push(`${provider.name}: not configured`);
          continue;
        }
        try {
          const result = await provider.complete(payload);
          if (geminiQuotaHit && provider.providerType === "groq") {
            result.failoverFromGeminiQuota = true;
            if (typeof onCreditExhausted === "function") {
              try {
                await onCreditExhausted({
                  exhaustedProvider: "gemini",
                  activeFallback: provider.name,
                  allExhausted: false,
                  reason: geminiQuotaReason,
                });
              } catch {
                // no bloquear respuesta al cliente
              }
            }
          }
          return result;
        } catch (err) {
          const msg = err?.message || String(err);
          errors.push(`${provider.name}: ${msg}`);
          if (err instanceof AiQuotaExhaustedError || isQuotaOrCreditError(0, msg)) {
            if (provider.providerType === "gemini") {
              geminiQuotaHit = true;
              geminiQuotaReason = msg;
            } else if (provider.providerType === "groq") {
              groqQuotaHit = true;
            }
          }
        }
      }

      if ((geminiQuotaHit || groqQuotaHit) && typeof onCreditExhausted === "function") {
        try {
          await onCreditExhausted({
            exhaustedProvider: groqQuotaHit ? "gemini_y_groq" : "gemini",
            activeFallback: "menu_determinista",
            allExhausted: true,
            reason: errors.join(" | ").slice(0, 400),
          });
        } catch {
          // silencioso
        }
      }

      throw new AllAiProvidersFailedError(
        "Todos los proveedores de IA fallaron o agotaron cuota",
        errors,
        geminiQuotaHit || groqQuotaHit,
      );
    },
  };
}

const GLOBAL_MODEL_COOLDOWNS = new Map();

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

export function resetAiProviderCooldowns() {
  GLOBAL_MODEL_COOLDOWNS.clear();
}

export function isQuotaOrCreditError(httpStatus, errorText = "") {
  const txt = String(errorText || "").toLowerCase();
  if (httpStatus === 429 || httpStatus === 402 || httpStatus === 413) {
    return true;
  }
  return /resource_exhausted|quota|rate[_\s-]?limit|insufficient[_\s-]?quota|credit|billing|tokens?\s+per\s+(?:day|minute)|daily\s+limit|request\s+too\s+large|exceeded/i.test(
    txt,
  );
}

function isTransientServerError(httpStatus, errorText = "") {
  if (httpStatus === 500 || httpStatus === 502 || httpStatus === 503 || httpStatus === 504) {
    return true;
  }
  return /unavailable|high\s+demand|overloaded|abort|timeout/i.test(
    String(errorText || ""),
  );
}

function computeCooldownMs(err) {
  const status = Number(err?.httpStatus || 0);
  const msg = String(err?.message || "").toLowerCase();
  if (status === 429 || err instanceof AiQuotaExhaustedError) {
    if (/per\s+minute|tpm|rpm|retry\s+in\s+\d+s|request\s+too\s+large/i.test(msg)) {
      return 65 * 1000;
    }
    return 5 * 60 * 1000;
  }
  if (isTransientServerError(status, msg)) {
    return 45 * 1000;
  }
  return 0;
}

function summarizeErrorBrief(providerName, err) {
  const msg = String(err?.message || err || "")
    .replace(/\s+/g, " ")
    .trim();
  const statusMatch = msg.match(/HTTP\s+(\d{3})/i);
  if (statusMatch) {
    const code = statusMatch[1];
    if (code === "429") return `${providerName}: 429 quota/rate`;
    if (code === "413") return `${providerName}: 413 tpm/size`;
    if (code === "503") return `${providerName}: 503 busy`;
    return `${providerName}: HTTP ${code}`;
  }
  return `${providerName}: ${msg.slice(0, 70)}`;
}

async function fetchWithTimeout(fetchImpl, url, options, timeoutMs = 15000) {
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
          prev.parts[prev.parts.length - 1].text =
            `${prev.parts[prev.parts.length - 1].text}\n${parts[0].text}`;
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
            thoughtSignature:
              tc.thoughtSignature || "skip_thought_signature_validator",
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
      if (
        prev &&
        prev.role === "user" &&
        prev.parts.every((p) => p.functionResponse)
      ) {
        prev.parts.push(part);
      } else {
        contents.push({ role: "user", parts: [part] });
      }
    }
  }
  if (contents.length > 0 && contents[0].role === "model") {
    contents.unshift({
      role: "user",
      parts: [{ text: "(Inicio de conversación)" }],
    });
  }
  return contents;
}

function resolveGeminiThinkingConfig(model) {
  const m = String(model || "");
  if (/gemini-3\.(7|8)/i.test(m)) {
    return { thinkingLevel: "LOW" };
  }
  if (/gemini-3/i.test(m)) {
    return { thinkingLevel: "MINIMAL" };
  }
  return null;
}

export function createGeminiProvider({
  apiKey,
  model = "gemini-3.5-flash-lite",
  fetchImpl = globalThis.fetch,
  timeoutMs = 13000,
}) {
  return {
    providerType: "gemini",
    supportsVision: true,
    name: `gemini:${model}`,
    isConfigured: Boolean(apiKey),

    async complete({
      systemPrompt,
      messages,
      tools = [],
      responseMimeType = "",
    }) {
      if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const thinkingConfig = resolveGeminiThinkingConfig(model);
      const generationConfig = {
        temperature: responseMimeType === "application/json" ? 0.1 : 0.45,
        maxOutputTokens: 1400,
        ...(responseMimeType ? { responseMimeType } : {}),
        ...(thinkingConfig ? { thinkingConfig } : {}),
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
        const err = new Error(
          `Gemini HTTP ${res.status}: ${errText.slice(0, 220)}`,
        );
        err.httpStatus = res.status;
        throw err;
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

function truncateText(text, maxLen) {
  const s = String(text || "");
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 3)).trim()}...`;
}

function compactSchemaDescriptions(node, maxDescLen = 85) {
  if (Array.isArray(node)) {
    return node.map((item) => compactSchemaDescriptions(item, maxDescLen));
  }
  if (!node || typeof node !== "object") return node;
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (k === "description" && typeof v === "string") {
      out[k] = truncateText(v, maxDescLen);
    } else {
      out[k] = compactSchemaDescriptions(v, maxDescLen);
    }
  }
  return out;
}

function compactToolsForGroq(tools = [], aggressive = false) {
  if (!Array.isArray(tools) || tools.length === 0) return [];
  const descCap = aggressive ? 70 : 120;
  const propCap = aggressive ? 45 : 75;
  return tools.map((t) => ({
    type: "function",
    function: {
      name: t.name,
      description: truncateText(t.description || "", descCap),
      parameters: compactSchemaDescriptions(t.parameters || {}, propCap),
    },
  }));
}

function toOpenAiMessages(systemPrompt, messages, { maxToolChars = 2600, maxHistoryMsgChars = 420 } = {}) {
  const out = systemPrompt ? [{ role: "system", content: systemPrompt }] : [];
  const list = Array.isArray(messages) ? messages : [];
  const lastUserIdx = (() => {
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i]?.role === "user") return i;
    }
    return -1;
  })();

  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    const isRecentActive = i >= lastUserIdx;
    if (m.role === "user") {
      const rawText = String(m.content || "").trim();
      if (!rawText) continue;
      const text = isRecentActive
        ? rawText
        : truncateText(rawText, maxHistoryMsgChars);
      const prev = out[out.length - 1];
      if (prev && prev.role === "user") {
        prev.content = `${prev.content}\n${text}`;
      } else {
        out.push({ role: "user", content: text });
      }
    } else if (m.role === "assistant") {
      const content = m.content
        ? isRecentActive
          ? String(m.content)
          : truncateText(m.content, maxHistoryMsgChars)
        : null;
      const msg = { role: "assistant", content };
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
      const serialized = JSON.stringify(m.result);
      out.push({
        role: "tool",
        tool_call_id: m.toolCallId,
        name: m.name,
        content: truncateText(serialized, maxToolChars),
      });
    }
  }
  return out;
}

export function compactPayloadForGroq({
  systemPrompt = "",
  messages = [],
  tools = [],
  maxCharsBudget = 16500,
} = {}) {
  const list = Array.isArray(messages) ? messages : [];
  let trimmedMessages = list;
  let openAiTools = compactToolsForGroq(tools, false);
  let openAiMessages = toOpenAiMessages(systemPrompt, trimmedMessages, {
    maxToolChars: 2800,
    maxHistoryMsgChars: 420,
  });

  const measure = (msgs, tls) =>
    JSON.stringify(msgs).length + JSON.stringify(tls).length;

  if (measure(openAiMessages, openAiTools) > maxCharsBudget) {
    let startIdx = Math.max(0, list.length - 5);
    while (startIdx > 0 && list[startIdx]?.role === "tool") {
      startIdx--;
    }
    if (startIdx > 0 && list[startIdx]?.role === "assistant" && Array.isArray(list[startIdx]?.toolCalls)) {
      startIdx = Math.max(0, startIdx - 1);
    }
    trimmedMessages = list.slice(startIdx);
    openAiTools = compactToolsForGroq(tools, true);
    openAiMessages = toOpenAiMessages(systemPrompt, trimmedMessages, {
      maxToolChars: 2000,
      maxHistoryMsgChars: 280,
    });
  }

  if (measure(openAiMessages, openAiTools) > maxCharsBudget && openAiMessages[0]?.role === "system") {
    const excess = measure(openAiMessages, openAiTools) - maxCharsBudget;
    const minSysLen = 2800;
    const targetSysLen = Math.max(
      minSysLen,
      openAiMessages[0].content.length - excess - 200,
    );
    openAiMessages[0] = {
      role: "system",
      content: truncateText(openAiMessages[0].content, targetSysLen),
    };
  }

  return {
    messages: openAiMessages,
    tools: openAiTools,
  };
}

export function createGroqProvider({
  apiKey,
  model = "openai/gpt-oss-120b",
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
}) {
  return {
    providerType: "groq",
    supportsVision: false,
    name: `groq:${model}`,
    isConfigured: Boolean(apiKey),

    async complete({ systemPrompt, messages, tools = [] }) {
      if (!apiKey) throw new Error("GROQ_API_KEY not configured");

      const isGptOss = /gpt-oss/i.test(model);
      const compacted = compactPayloadForGroq({
        systemPrompt,
        messages,
        tools,
      });

      const body = {
        model,
        temperature: 0.45,
        max_tokens: 900,
        messages: compacted.messages,
        ...(compacted.tools.length > 0
          ? {
              tools: compacted.tools,
              tool_choice: "auto",
            }
          : {}),
        ...(isGptOss
          ? { reasoning_effort: "low", parallel_tool_calls: false }
          : {}),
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
        const err = new Error(
          `Groq HTTP ${res.status}: ${errText.slice(0, 220)}`,
        );
        err.httpStatus = res.status;
        throw err;
      }

      const data = await res.json();
      const msg = data?.choices?.[0]?.message || {};
      const toolCalls = (msg.tool_calls || []).map((tc, i) => {
        let parsedArgs = {};
        try {
          parsedArgs = tc?.function?.arguments
            ? JSON.parse(tc.function.arguments)
            : {};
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

export function createVeronicaAiRouter({
  geminiApiKey = "",
  groqApiKey = "",
  geminiModels = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
  ],
  groqModels = [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
  ],
  allowGroqFallback = true,
  fetchImpl = globalThis.fetch,
  onCreditExhausted = null,
  cooldownMap = null,
} = {}) {
  const activeCooldowns =
    cooldownMap ||
    (fetchImpl === globalThis.fetch ? GLOBAL_MODEL_COOLDOWNS : new Map());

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

      const now = Date.now();
      const readyCandidates = [];
      const coolingCandidates = [];

      for (const provider of candidates) {
        if (!provider.isConfigured) continue;
        const coolUntil = activeCooldowns.get(provider.name) || 0;
        if (coolUntil > now) {
          coolingCandidates.push({ provider, coolUntil });
        } else {
          readyCandidates.push(provider);
        }
      }

      const orderedCandidates =
        readyCandidates.length > 0
          ? readyCandidates
          : coolingCandidates
              .sort((a, b) => a.coolUntil - b.coolUntil)
              .map((item) => item.provider);

      const errors = [];
      const briefErrors = [];
      let geminiQuotaHit = candidates.some(
        (p) =>
          p.providerType === "gemini" &&
          p.isConfigured &&
          (activeCooldowns.get(p.name) || 0) > now,
      );
      let geminiQuotaReason = geminiQuotaHit
        ? "gemini: cuota en enfriamiento reciente"
        : "";
      let groqQuotaHit = false;

      if (orderedCandidates.length === 0) {
        for (const p of candidates) {
          errors.push(`${p.name}: not configured`);
        }
      }

      for (const provider of orderedCandidates) {
        try {
          const result = await provider.complete(payload);
          activeCooldowns.delete(provider.name);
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
              } catch {}
            }
          }
          return result;
        } catch (err) {
          const msg = err?.message || String(err);
          errors.push(`${provider.name}: ${msg}`);
          briefErrors.push(summarizeErrorBrief(provider.name, err));
          const coolMs = computeCooldownMs(err);
          if (coolMs > 0) {
            activeCooldowns.set(provider.name, Date.now() + coolMs);
          }
          if (
            err instanceof AiQuotaExhaustedError ||
            isQuotaOrCreditError(Number(err?.httpStatus || 0), msg)
          ) {
            if (provider.providerType === "gemini") {
              geminiQuotaHit = true;
              geminiQuotaReason = summarizeErrorBrief(provider.name, err);
            } else if (provider.providerType === "groq") {
              groqQuotaHit = true;
            }
          }
        }
      }

      if (
        (geminiQuotaHit || groqQuotaHit) &&
        typeof onCreditExhausted === "function"
      ) {
        try {
          await onCreditExhausted({
            exhaustedProvider: groqQuotaHit ? "gemini_y_groq" : "gemini",
            activeFallback: "menu_determinista",
            allExhausted: true,
            reason: briefErrors.join(" | ").slice(0, 380),
          });
        } catch {}
      }

      throw new AllAiProvidersFailedError(
        "Todos los proveedores de IA fallaron o agotaron cuota",
        errors,
        geminiQuotaHit || groqQuotaHit,
      );
    },
  };
}

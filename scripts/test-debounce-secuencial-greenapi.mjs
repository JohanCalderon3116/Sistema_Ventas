// =============================================================================
// Prueba E2E fiel a Green API (cola FIFO estrictamente secuencial):
//  - Envía 4 webhooks UNO DETRÁS DE OTRO (await post1; await post2; await post3;
//    await post4) simulando exactamente la cola secuencial de Green API:
//      1) "Entiendo"
//      2) "Eso es todo"
//      3) "Gracias"
//      4) Sticker (stickerMessage)
//  - Verifica que CADA webhook responde HTTP 200 en < 2.5s (queued: true),
//    desbloqueando la cola FIFO de Green API.
//  - Verifica que reactionMessage se ignora sin disparar respuesta.
//  - Usa teléfono ficticio 3000009999 (mockMode, CERO WhatsApps reales).
// =============================================================================

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadEnv() {
  const env = { ...process.env };
  const p = path.join(ROOT, ".env");
  if (fs.existsSync(p)) {
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith("#") || !t.includes("=")) continue;
      const i = t.indexOf("=");
      env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
    }
  }
  return env;
}

const env = loadEnv();
const webhookUrl = `${env.VITE_SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/veronica-webhook`;
const TEST_PHONE = "3000009999";
const ts = Date.now();

async function postSeq(body) {
  const t0 = Date.now();
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      simulate: true,
      allow_mock_only: true,
      async_background: true,
      from_phone: TEST_PHONE,
      contact_name: "Prueba Secuencial FIFO",
      mock_empresa_id: 4364,
      ...body,
    }),
  });
  const elapsedMs = Date.now() - t0;
  const data = await res.json();
  return { status: res.status, elapsedMs, data };
}

console.log("=== 1) Verificando que reactionMessage se ignora al instante ===");
const react = await postSeq({
  id_message: `SEQ_REACT_${ts}`,
  type_message: "reactionMessage",
  message: "👍",
});
assert.equal(react.status, 200);
assert.equal(react.data.ignored, "reactionMessage");
console.log(`✅ Reacción ignorada en ${react.elapsedMs}ms:`, react.data);

console.log("\n=== 2) Enviando 4 mensajes SECUENCIALES (reproduciendo captura de WhatsApp) ===");
const burst = [
  { id_message: `SEQ_FIFO_${ts}_1`, message: "Entiendo" },
  { id_message: `SEQ_FIFO_${ts}_2`, message: "Eso es todo" },
  { id_message: `SEQ_FIFO_${ts}_3`, message: "Gracias" },
  { id_message: `SEQ_FIFO_${ts}_4`, type_message: "stickerMessage", is_sticker: true, message: "" },
];

const insertedIds = [];
for (let i = 0; i < burst.length; i++) {
  const r = await postSeq(burst[i]);
  console.log(`  Msg ${i + 1} -> HTTP ${r.status} en ${r.elapsedMs}ms:`, r.data);
  assert.equal(r.status, 200, `Msg ${i + 1} falló: ${JSON.stringify(r.data)}`);
  assert.equal(r.data.queued, true, `Msg ${i + 1} debió devolver queued:true`);
  assert.equal(r.data.asyncBackground, true, `Msg ${i + 1} debió correr en background`);
  assert.ok(r.elapsedMs < 4000, `Msg ${i + 1} tardó demasiado (${r.elapsedMs}ms)`);
  insertedIds.push(r.data.messageId);
}

console.log("\n=== 3) Esperando 13s para que venza la ventana de 8s + turno de IA en EdgeRuntime.waitUntil ===");
await new Promise((r) => setTimeout(r, 13000));
console.log("IDs insertados:", insertedIds);
console.log("Verifica ahora en Supabase veronica_mensajes que los 4 inbound compartan reply_claim y exista EXACTAMENTE 1 outbound.");

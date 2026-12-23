// =============================================================================
// Pruebas reales de:
//  1) Trato exclusivo respetuoso para el Ing. Johan Calderón (3116025328)
//     (sin tratarlo como cliente, con herramientas administrativas reales)
//  2) Debounce real de 8 segundos agrupando ráfagas de 3 mensajes en 1 sola
//     respuesta (con número ficticio 3000008888 + prueba con tu número 3116025328)
// CERO mensajes a números de empresas reales.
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function postSim(body) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      simulate: true,
      allow_mock_only: true,
      ...body,
    }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

console.log("=== PRUEBA 1: Trato respetuoso al Ing. Johan Calderón (3116025328) ===");
const p1 = await postSim({
  dry_run_no_db: true,
  from_phone: "3116025328",
  contact_name: "Johan Calderón",
  message: "Hola Vero, ¿cómo vamos hoy? Pásame el resumen de facturación de las empresas y cuántos estados de WhatsApp llevamos este mes.",
});
assert.equal(p1.status, 200, JSON.stringify(p1.data));
assert.equal(p1.data.isEngineer, true);
assert.ok(p1.data.replyText.length > 40);
assert.match(p1.data.replyText, /johan|ingeniero/i, `Debe dirigirse con respeto a Johan: ${p1.data.replyText}`);
assert.ok(
  !/nombre de tu empresa|escr[ií]bele al 3116025328|hablar con el ingeniero johan/i.test(p1.data.replyText),
  `NO debe hablarle como cliente ni darle su propio número: ${p1.data.replyText}`,
);
console.log(`✅ Prueba 1 OK (${p1.data.providerUsed}, tools=${JSON.stringify(p1.data.toolsCalled.map((t) => t.name))}):\n${p1.data.replyText}\n`);

console.log("=== PRUEBA 2: Sin falso positivo en 'Ok Vero...' (Johan 3116025328) ===");
const p2 = await postSim({
  dry_run_no_db: true,
  from_phone: "3116025328",
  contact_name: "Johan Calderón",
  message: "Ok Vero, gracias, ¿tienes alguna aprobación pendiente en cola?",
});
assert.equal(p2.status, 200, JSON.stringify(p2.data));
assert.equal(p2.data.isEngineer, true);
assert.notEqual(p2.data.providerUsed, "engineer_workflow", "No debe disparar fast-path de aprobación por iniciar con 'Ok'");
console.log(`✅ Prueba 2 OK (${p2.data.providerUsed}):\n${p2.data.replyText}\n`);

console.log("=== PRUEBA 3: Ráfaga REAL de 3 mensajes seguidos con debounce de 8 segundos (Número ficticio 3000008888) ===");
const burstTs = Date.now();
const t0 = Date.now();
const req1 = postSim({
  use_debounce: true,
  from_phone: "3000008888",
  contact_name: "Cliente Ficticio Ráfaga",
  mock_empresa_id: 4364,
  id_message: `BURST_FICT_${burstTs}_1`,
  message: "Hola Vero",
});
await sleep(1500);
const req2 = postSim({
  use_debounce: true,
  from_phone: "3000008888",
  contact_name: "Cliente Ficticio Ráfaga",
  mock_empresa_id: 4364,
  id_message: `BURST_FICT_${burstTs}_2`,
  message: "tengo dos dudas rápidas",
});
await sleep(1500);
const req3 = postSim({
  use_debounce: true,
  from_phone: "3000008888",
  contact_name: "Cliente Ficticio Ráfaga",
  mock_empresa_id: 4364,
  id_message: `BURST_FICT_${burstTs}_3`,
  message: "¿cómo hago el cierre de caja en SoftCreate POS y cuánto descuento tiene el plan anual?",
});

const [r1, r2, r3] = await Promise.all([req1, req2, req3]);
const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);

console.log(`  Msg 1 -> state=${r1.data.state || "replied"}, yielded=${Boolean(r1.data.yielded)}, mockSent=${r1.data.mockLog?.length || 0}`);
console.log(`  Msg 2 -> state=${r2.data.state || "replied"}, yielded=${Boolean(r2.data.yielded)}, mockSent=${r2.data.mockLog?.length || 0}`);
console.log(`  Msg 3 -> batchedCount=${r3.data.batchedCount}, mockSent=${r3.data.mockLog?.length || 0} (tiempo total ${elapsedSec}s)`);

assert.equal(r1.data.yielded, true, `Msg 1 debió ceder el turno: ${JSON.stringify(r1.data)}`);
assert.equal(r2.data.yielded, true, `Msg 2 debió ceder el turno: ${JSON.stringify(r2.data)}`);
assert.equal(r3.data.batchedCount, 3, `Msg 3 debió agrupar los 3 mensajes: ${JSON.stringify(r3.data)}`);
assert.equal(r3.data.mockLog?.length, 1, "Debió enviarse EXACTAMENTE 1 respuesta de WhatsApp para los 3 mensajes");
assert.ok(r3.data.combinedMessage.includes("Hola Vero") && r3.data.combinedMessage.includes("dos dudas") && r3.data.combinedMessage.includes("plan anual"));
console.log(`✅ Prueba 3 OK — 3 mensajes agrupados en 1 sola respuesta:\n${r3.data.replyText}\n`);

console.log("=== PRUEBA 4: Ráfaga REAL de 3 mensajes con tu número (3116025328) + envío real de 1 sola respuesta respetuosa a tu WhatsApp ===");
const ownerTs = Date.now();
const o1 = postSim({
  use_debounce: true,
  send_real_whatsapp: true,
  from_phone: "3116025328",
  contact_name: "Johan Calderón",
  id_message: `BURST_OWNER_${ownerTs}_1`,
  message: "Hola Vero",
});
await sleep(1500);
const o2 = postSim({
  use_debounce: true,
  send_real_whatsapp: true,
  from_phone: "3116025328",
  contact_name: "Johan Calderón",
  id_message: `BURST_OWNER_${ownerTs}_2`,
  message: "estoy probando cómo agrupas 3 mensajes seguidos en 8 segundos",
});
await sleep(1500);
const o3 = postSim({
  use_debounce: true,
  send_real_whatsapp: true,
  from_phone: "3116025328",
  contact_name: "Johan Calderón",
  id_message: `BURST_OWNER_${ownerTs}_3`,
  message: "confírmame cuántos estados de WhatsApp hay activos en el banco y si hay algún pendiente.",
});

const [or1, or2, or3] = await Promise.all([o1, o2, o3]);
assert.equal(or1.data.yielded, true, `Owner Msg 1 debió ceder: ${JSON.stringify(or1.data)}`);
assert.equal(or2.data.yielded, true, `Owner Msg 2 debió ceder: ${JSON.stringify(or2.data)}`);
assert.equal(or3.data.batchedCount, 3, `Owner Msg 3 debió agrupar los 3: ${JSON.stringify(or3.data)}`);
assert.equal(or3.data.isEngineer, true);
console.log(`✅ Prueba 4 OK — 3 mensajes de Johan agrupados en 1 sola respuesta enviada a 3116025328:\n${or3.data.replyText}\n`);
console.log("=============================================================");
console.log("TODAS LAS PRUEBAS DE TRATO AL DUEÑO Y DEBOUNCE 8s PASARON 4/4");
console.log("=============================================================");

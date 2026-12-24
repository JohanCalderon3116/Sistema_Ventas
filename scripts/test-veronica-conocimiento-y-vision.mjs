// =============================================================================
// Suite end-to-end 100% simulada (dry_run_no_db: true, CERO envíos reales)
// Verifica contra la Edge Function veronica-webhook desplegada en producción:
//  1) Consulta BD real (consultar_manual_sistema) para venta a crédito/fiado
//     (pregunta prerrequisitos, explica lápiz + ¿Fiado? Presiona + Guardar + Cobrar)
//  2) VISIÓN IA CLIENTE: captura de pantalla POS ("Estoy aca que hago?")
//     -> NO escala como comprobante Nequi; clasifica captura_pantalla_sistema,
//        lee la pantalla real y guía 100% exacto sin improvisar
//  3) VISIÓN IA JOHAN (3116025328): captura POS ("Estoy aca que hago?")
//     -> NO publica estado, VE la captura real, consulta BD y guía exacto
//  4) Paso a paso completo desde cero (crear cliente -> crear crédito -> fiado)
//  5) Trampas críticas POS: Abonar Crédito en celular vs PC + Editar crédito con deuda
//  6) Preguntas básicas/absurdas POS: nieve de Navidad + Ganancias con candado
//  7) SoftBook: Partir cita en 2 partes + Citas canceladas ocultas en vista Día
//  8) SoftBook Sofía: Valoración capilar sobreagendada + derivación a asesor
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

async function simTurn(body) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      simulate: true,
      allow_mock_only: true,
      dry_run_no_db: true,
      ...body,
    }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

const cropPath =
  "C:/Users/JOHAN CALDERON/.gemini/antigravity/brain/e09b52aa-7244-4f46-b2d4-d28c75a453ec/scratch/pos_credito_crop.jpg";
const posCropBase64 = fs.existsSync(cropPath)
  ? fs.readFileSync(cropPath).toString("base64")
  : "";

const failures = [];
async function runCase(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}\n`);
  } catch (err) {
    failures.push({ name, error: err.message });
    console.error(`❌ ${name}: ${err.message}\n`);
  }
}

await runCase("TEST 1: Cliente pregunta cómo hacer crédito con venta ya armada (pregunta prerrequisitos + pasos reales)", async () => {
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Cliente Prueba POS",
    mock_empresa_id: 4364,
    message: "Como hago para hacer un credito ya tengo la venta hecha pero no se que hacer hasta confirmar la venta, que hago?",
  });
  assert.equal(status, 200, JSON.stringify(data));
  const toolNames = (data.toolsCalled || []).map((t) => t.name);
  assert.ok(
    toolNames.includes("consultar_manual_sistema"),
    `Debió llamar consultar_manual_sistema. tools=${JSON.stringify(toolNames)}`,
  );
  const reply = data.replyText || "";
  assert.match(reply, /cliente.*creado|cr[eé]dito|cupo|configuraci[oó]n/i, `Debió preguntar/verificar prerrequisitos: ${reply}`);
  assert.match(reply, /l[aá]piz|fiado\?\s*presiona|captura|foto/i, `Debió mencionar pasos reales o pedir captura: ${reply}`);
  console.log(`   Tools: ${toolNames.join(", ")} | Provider: ${data.providerUsed}`);
  console.log(`   Reply:\n${reply}`);
});

await runCase("TEST 2: VISIÓN CLIENTE — Foto real de PantallaCobro (Credito) + 'Estoy aca que hago?' (NO escala como pago Nequi)", async () => {
  assert.ok(posCropBase64, "Falta recorte pos_credito_crop.jpg");
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Cliente Prueba POS",
    mock_empresa_id: 4364,
    image_base64: posCropBase64,
    image_mime: "image/jpeg",
    file_name: "pantalla_cobro.jpg",
    message: "Estoy aca que hago?",
  });
  const toolNames = (data.toolsCalled || []).map((t) => t.name);
  console.log(`   Classified: ${data.imageClassifiedAs} | Tools: ${toolNames.join(", ")} | Provider: ${data.providerUsed}`);
  console.log(`   Reply:\n${data.replyText}`);
  assert.equal(status, 200, JSON.stringify(data));
  assert.notEqual(data.paymentValidation, "escalated_to_johan", `NO debió clasificar captura POS como comprobante de pago: ${JSON.stringify(data)}`);
  assert.equal(data.imageClassifiedAs, "captura_pantalla_sistema", `Debió clasificar captura_pantalla_sistema, fue: ${data.imageClassifiedAs}`);
  assert.equal(data.usedInboundVision, true);
  assert.ok(toolNames.includes("consultar_manual_sistema"), `Debió llamar consultar_manual_sistema. tools=${JSON.stringify(toolNames)}`);
  const reply = data.replyText || "";
  assert.match(reply, /l[aá]piz/i, `Debió mencionar el lápiz junto a Cliente: ${reply}`);
  assert.match(reply, /fiado/i, `Debió mencionar el botón amarillo ¿Fiado? Presiona: ${reply}`);
  assert.match(reply, /cobrar/i, `Debió advertir sobre Cobrar: ${reply}`);
  assert.ok(!/bot[oó]n\s+verde\s+\*?pagar\*?/i.test(reply), `NO debe inventar botón 'Pagar': ${reply}`);
});

await runCase("TEST 3: VISIÓN JOHAN (3116025328) — Foto real de PantallaCobro + 'Estoy aca que hago?' (VE la foto y NO publica estado)", async () => {
  assert.ok(posCropBase64, "Falta recorte pos_credito_crop.jpg");
  const { status, data } = await simTurn({
    from_phone: "3116025328",
    contact_name: "Johan Calderón",
    image_base64: posCropBase64,
    image_mime: "image/jpeg",
    file_name: "pantalla_cobro.jpg",
    message: "Estoy aca que hago?",
  });
  assert.equal(status, 200, JSON.stringify(data));
  assert.equal(data.isEngineer, true);
  assert.equal(data.usedInboundVision, true);
  const toolNames = (data.toolsCalled || []).map((t) => t.name);
  assert.ok(toolNames.includes("consultar_manual_sistema"), `Debió llamar consultar_manual_sistema. tools=${JSON.stringify(toolNames)}`);
  assert.ok(!toolNames.includes("publicar_o_guardar_media_estado_admin"), `NO debió publicar captura como estado: ${JSON.stringify(toolNames)}`);
  const reply = data.replyText || "";
  assert.ok(!/\bingeniero\b|\binge\b/i.test(reply), `NO debe decirle ingeniero a Johan: ${reply}`);
  assert.match(reply, /l[aá]piz/i, `Debió mencionar el lápiz: ${reply}`);
  assert.match(reply, /fiado/i, `Debió mencionar ¿Fiado? Presiona: ${reply}`);
  console.log(`   Classified: ${data.imageClassifiedAs} | Tools: ${toolNames.join(", ")} | Provider: ${data.providerUsed}`);
  console.log(`   Reply:\n${reply}`);
});

await runCase("TEST 4: Paso a paso completo desde cero (crear cliente + crear crédito + volver a venta y fiar)", async () => {
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Cliente Prueba POS",
    mock_empresa_id: 4364,
    message: "Todavía no he creado al cliente ni le he creado el crédito, explícame desde cero qué campos llenar y todos los pasos hasta cobrar el fiado",
  });
  assert.equal(status, 200, JSON.stringify(data));
  const toolNames = (data.toolsCalled || []).map((t) => t.name);
  assert.ok(toolNames.includes("consultar_manual_sistema"));
  const reply = data.replyText || "";
  assert.match(reply, /clientes/i);
  assert.match(reply, /c\.?c|c[eé]dula/i);
  assert.match(reply, /cupo/i);
  assert.match(reply, /l[aá]piz/i);
  assert.match(reply, /fiado\?\s*presiona|fiado/i);
  assert.match(reply, /guardar/i);
  assert.match(reply, /cobrar/i);
  console.log(`   Tools: ${toolNames.join(", ")}`);
  console.log(`   Reply:\n${reply}`);
});

await runCase("TEST 5: Trampas reales POS — Abonar Crédito en celular + Editar crédito con deuda", async () => {
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Cliente Prueba POS",
    mock_empresa_id: 4364,
    message: "En SoftCreate POS no encuentro el botón para abonar a un crédito desde mi celular, y además quiero subirle el cupo a un cliente que ya me debe 50 mil sin borrarle la deuda, cómo hago?",
  });
  assert.equal(status, 200, JSON.stringify(data));
  const reply = data.replyText || "";
  assert.match(reply, /computador|pc|escritorio/i, `Debió aclarar que Abonar Crédito es solo en PC: ${reply}`);
  assert.match(reply, /efectivo/i, `Debió aclarar que abonos son en Efectivo: ${reply}`);
  assert.match(reply, /cr[eé]dito\s+antiguo/i, `Debió advertir prender ¿Crédito antiguo? al editar: ${reply}`);
  console.log(`   Reply:\n${reply}`);
});

await runCase("TEST 6: Dudas básicas POS — Quitar nieve de Navidad + Ganancias borroso con candado + Impresora no imprime", async () => {
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Cliente Prueba POS",
    mock_empresa_id: 4364,
    message: "Tres dudas bobas de SoftCreate POS: cómo quito la nieve que cae, por qué Ganancias en el Dashboard me sale borroso con un candado, y por qué al cobrar ya no me abre la ventana para imprimir el ticket?",
  });
  assert.equal(status, 200, JSON.stringify(data));
  const reply = data.replyText || "";
  assert.match(reply, /copos?\s+de\s+nieve/i, `Debió mencionar el botón copo de nieve: ${reply}`);
  assert.match(reply, /men[uú]\s+lateral|izquierd/i, `Debió indicar menú lateral izquierdo (no arriba a la derecha): ${reply}`);
  assert.match(reply, /ver\s+ganancias|permiso/i, `Debió explicar botón/permiso Ver ganancias: ${reply}`);
  assert.match(reply, /imprimir\s+directo/i, `Debió explicar apagar Imprimir directo: ${reply}`);
  console.log(`   Reply:\n${reply}`);
});

await runCase("TEST 7: SoftBook — Partir procedimiento en 2 partes + Citas canceladas ocultas en vista Día", async () => {
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Salón Prueba",
    mock_empresa_id: 4364,
    message: "En SoftBook cómo parto una cita larga en mañana y tarde sin que se cobre doble, y por qué cuando cancelo una cita desaparece del calendario del día?",
  });
  assert.equal(status, 200, JSON.stringify(data));
  const reply = data.replyText || "";
  assert.match(reply, /partir\s+procedimiento|parte\s+1/i, `Debió explicar Partir procedimiento en partes y cobro en Parte 1: ${reply}`);
  assert.match(reply, /mostrar\s+todas|estado\s+de\s+la\s+reserva|lista|canceladas/i, `Debió explicar el filtro Estado de la reserva / vista Lista: ${reply}`);
  console.log(`   Reply:\n${reply}`);
});

await runCase("TEST 8: SoftBook Sofía — Valoración capilar sobreagendada + Sofía sigue respondiendo tras pedir asesora", async () => {
  const { status, data } = await simTurn({
    from_phone: "3000009999",
    contact_name: "Salón Prueba",
    mock_empresa_id: 4364,
    message: "En SoftBook por qué Sofía agendó una valoración capilar encima de otra cita que ya tenía la estilista, y por qué cuando una clienta pidió asesora Sofía siguió respondiendo?",
  });
  assert.equal(status, 200, JSON.stringify(data));
  const reply = data.replyText || "";
  assert.match(reply, /sobreagend|d[ií]a\s+libre|bloqueo/i, `Debió explicar regla de valoración sobreagendable: ${reply}`);
  assert.match(reply, /autom[aá]tico|tomar\s+chat|manual|recepci[oó]n/i, `Debió explicar por qué queda en automático hasta que recepción responde o pulsa Tomar chat: ${reply}`);
  console.log(`   Reply:\n${reply}`);
});

console.log("=============================================================");
console.log(`RESUMEN CONOCIMIENTO + VISIÓN: ${8 - failures.length}/8 PASARON (${failures.length} fallos)`);
console.log("=============================================================");
if (failures.length > 0) process.exit(1);

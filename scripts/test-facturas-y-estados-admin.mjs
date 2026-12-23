// =============================================================================
// Pruebas end-to-end 100% simuladas (dry_run_no_db: true / dry_run: true)
// CERO mensajes reales a clientes y CERO estados reales publicados.
// Verifica contra las Edge Functions desplegadas:
//  1) Registrar pago directo + enviar PDF con sello PAGADO al WhatsApp del cliente
//     (incluyendo coincidencia sin tildes: "Cafetería" -> "Cafeteria Aromas...")
//  2) Enviar factura pendiente a una empresa específica
//  3) Enviar facturas pendientes a TODAS las empresas pendientes
//  4) Crear y subir Estado de WhatsApp con IA desde el chat del Ing. Johan
//  5) Subir imagen adjunta del Ing. Johan como Estado de WhatsApp (sendMediaStatus)
//  6) Acción generar_y_publicar con IA en publicar-estados-whatsapp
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
const baseUrl = env.VITE_SUPABASE_URL.replace(/\/+$/, "");
const webhookUrl = `${baseUrl}/functions/v1/veronica-webhook`;
const statusUrl = `${baseUrl}/functions/v1/publicar-estados-whatsapp`;

async function simJohan(body) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      simulate: true,
      allow_mock_only: true,
      dry_run_no_db: true,
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      ...body,
    }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

console.log("=== TEST 1: Pago directo + envío REAL de PDF PAGADO a Cafetería Aromas de mi tierra ===");
const t1 = await simJohan({
  message:
    "Si, Cafetería Aromas de mi tierra ya pagó por Nequi, márcala como pagada y envíale la factura con el sello de pagado al cliente",
});
assert.equal(t1.status, 200, JSON.stringify(t1.data));
assert.equal(t1.data.isEngineer, true);
assert.ok(
  t1.data.toolsCalled.some((tc) => tc.name === "registrar_pago_y_enviar_factura_pagada_admin"),
  `Debió llamar registrar_pago_y_enviar_factura_pagada_admin: ${JSON.stringify(t1.data.toolsCalled)}`,
);
const pdfPaidCall = (t1.data.mockLog || []).find(
  (m) => m.action === "sendFileByUpload" && m.payload.chatId === "573137486741@c.us",
);
assert.ok(pdfPaidCall, `Debió enviar PDF a 573137486741@c.us. mockLog=${JSON.stringify(t1.data.mockLog)}`);
assert.match(pdfPaidCall.payload.fileName, /^Factura_PAGADA_SC-202611-4572_/);
assert.ok(pdfPaidCall.payload.byteLength > 2000, "El PDF con sello PAGADO debe tener contenido real");
assert.ok(
  !/no tengo una l[ií]nea de whatsapp saliente|no puedo enviar el pdf/i.test(t1.data.replyText),
  `NO debe decir que no puede enviar PDFs: ${t1.data.replyText}`,
);
console.log(`✅ Test 1 OK -> PDF=${pdfPaidCall.payload.fileName} (${pdfPaidCall.payload.byteLength} bytes) a ${pdfPaidCall.payload.chatId}`);
console.log(`   Respuesta Vero: ${t1.data.replyText.slice(0, 220).replace(/\n/g, " ")}...\n`);

console.log("=== TEST 2: Enviar factura pendiente a una empresa específica (SURTITODO EL BARCO) ===");
const t2 = await simJohan({
  message: "Vero, envíale la factura pendiente por WhatsApp a Surtitodo el Barco",
});
assert.equal(t2.status, 200, JSON.stringify(t2.data));
assert.ok(
  t2.data.toolsCalled.some((tc) => tc.name === "enviar_factura_cliente_admin"),
  `Debió llamar enviar_factura_cliente_admin: ${JSON.stringify(t2.data.toolsCalled)}`,
);
const pdfPendCall = (t2.data.mockLog || []).find(
  (m) => m.action === "sendFileByUpload" && m.payload.chatId === "573147706238@c.us",
);
assert.ok(pdfPendCall, `Debió enviar PDF a 573147706238@c.us. mockLog=${JSON.stringify(t2.data.mockLog)}`);
assert.match(pdfPendCall.payload.fileName, /^Factura_SC-202611-7044_/);
assert.ok(pdfPendCall.payload.byteLength > 2000);
console.log(`✅ Test 2 OK -> PDF=${pdfPendCall.payload.fileName} (${pdfPendCall.payload.byteLength} bytes) a ${pdfPendCall.payload.chatId}\n`);

console.log("=== TEST 3: Enviar facturas pendientes a TODAS las empresas pendientes ===");
const t3 = await simJohan({
  message: "Envíale la factura pendiente a todas las empresas que deben este mes",
});
assert.equal(t3.status, 200, JSON.stringify(t3.data));
const allPdfCalls = (t3.data.mockLog || []).filter((m) => m.action === "sendFileByUpload");
assert.ok(
  allPdfCalls.length >= 4,
  `Debió despachar PDF a las 4 empresas pendientes, envió ${allPdfCalls.length}: ${JSON.stringify(allPdfCalls)}`,
);
console.log(`✅ Test 3 OK -> ${allPdfCalls.length} PDFs despachados en lote: ${allPdfCalls.map((c) => c.payload.chatId).join(", ")}\n`);

console.log("=== TEST 4: Crear y subir Estado de WhatsApp con IA desde el chat del Ing. Johan ===");
const t4 = await simJohan({
  message:
    "Crea un estado promocional nuevo de SoftCreate POS hablando del cierre de caja en 2 minutos con reporte PDF y súbelo ya mismo a los estados de WhatsApp",
});
assert.equal(t4.status, 200, JSON.stringify(t4.data));
assert.ok(
  t4.data.toolsCalled.some((tc) => tc.name === "crear_y_publicar_estado_whatsapp_admin"),
  `Debió llamar crear_y_publicar_estado_whatsapp_admin: ${JSON.stringify(t4.data.toolsCalled)}`,
);
const textStatusCall = (t4.data.mockLog || []).find((m) => m.action === "sendTextStatus");
assert.ok(textStatusCall, `Debió ejecutar sendTextStatus. mockLog=${JSON.stringify(t4.data.mockLog)}`);
assert.ok(textStatusCall.payload.message.length >= 40 && textStatusCall.payload.message.length <= 500);
assert.ok(!textStatusCall.payload.message.includes("*"), "El estado no debe contener asteriscos");
assert.match(textStatusCall.payload.backgroundColor, /^#[0-9A-Fa-f]{6}$/);
console.log(`✅ Test 4 OK -> sendTextStatus (${textStatusCall.payload.backgroundColor}, ${textStatusCall.payload.font}):\n   "${textStatusCall.payload.message}"\n`);

console.log("=== TEST 5: Johan adjunta una imagen y pide subirla como Estado de WhatsApp ===");
const t5 = await simJohan({
  download_url: "https://example.com/promo-softbook.jpg",
  image_mime: "image/jpeg",
  file_name: "promo-softbook.jpg",
  message: "Sube esta imagen a los estados de WhatsApp para SoftBook con un texto llamativo invitando a pedir demo",
});
assert.equal(t5.status, 200, JSON.stringify(t5.data));
assert.ok(
  t5.data.toolsCalled.some((tc) => tc.name === "publicar_o_guardar_media_estado_admin"),
  `Debió llamar publicar_o_guardar_media_estado_admin: ${JSON.stringify(t5.data.toolsCalled)}`,
);
const mediaStatusCall = (t5.data.mockLog || []).find((m) => m.action === "sendMediaStatus");
assert.ok(mediaStatusCall, `Debió ejecutar sendMediaStatus. mockLog=${JSON.stringify(t5.data.mockLog)}`);
assert.ok(mediaStatusCall.payload.caption.length > 10);
assert.ok(!mediaStatusCall.payload.caption.includes("*"));
console.log(`✅ Test 5 OK -> sendMediaStatus caption: "${mediaStatusCall.payload.caption}"\n`);

console.log("=== TEST 6: Edge Function publicar-estados-whatsapp (action: generar_y_publicar, dry_run: true) ===");
const r6 = await fetch(statusUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    action: "generar_y_publicar",
    producto: "SoftBook",
    tema: "Agenda inteligente por WhatsApp 24/7 para salones de belleza y barberías",
    dry_run: true,
  }),
});
const d6 = await r6.json();
assert.equal(r6.status, 200, JSON.stringify(d6));
assert.equal(d6.ok, true);
assert.equal(d6.createdByAi, true);
assert.equal(d6.published, true);
assert.equal(d6.simulado, true);
assert.ok(d6.selected?.texto && d6.selected.texto.length >= 40);
console.log(`✅ Test 6 OK (${d6.providerUsed}) -> "${d6.selected.titulo}": "${d6.selected.texto}"\n`);

console.log("===================================================================");
console.log("TODAS LAS PRUEBAS DE FACTURAS ADMIN + ESTADOS CON IA PASARON 6/6 ✅");
console.log("===================================================================");

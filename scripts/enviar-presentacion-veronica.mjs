#!/usr/bin/env node
// =============================================================================
// Envía el mensaje oficial de presentación de Verónica (Vero) vía Green API
// únicamente a las 4 empresas activas confirmadas + copia al Ing. Johan Calderón.
// Por seguridad requiere --enviar para despachar mensajes reales; sin bandera
// ejecuta en modo --dry-run.
// =============================================================================

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createGreenApiClient } from "../supabase/functions/_shared/greenapi.js";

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

const DESTINATARIOS = [
  { id: 3583, nombre: "Tienda Adry", telefono: "3233150970", esCopiaOwner: false },
  { id: 4572, nombre: "Cafeteria Aromas de mi tierra", telefono: "3137486741", esCopiaOwner: false },
  { id: 7044, nombre: "SURTITODO EL BARCO", telefono: "3147706238", esCopiaOwner: false },
  { id: 7382, nombre: "The Gloss Club LM", telefono: "3146401606", esCopiaOwner: false },
  { id: 0, nombre: "Ing. Johan Calderón (Copia de verificación)", telefono: "3116025328", esCopiaOwner: true },
];

function construirMensajePresentacion(dest) {
  const saludo = dest.esCopiaOwner
    ? "Hola *Johan* 👋✨ _(Copia de verificación del anuncio enviado a las 4 empresas activas)_"
    : `¡Hola, equipo de *${dest.nombre}*! 👋✨`;

  return [
    saludo,
    "",
    "Te escribe *Verónica* (puedes decirme *Vero*) 💜, la nueva *asistente virtual oficial de SoftCreate*. Hemos lanzado esta nueva mejora en *SoftCreate* para brindarte una atención más rápida, clara y disponible cuando la necesites.",
    "",
    "🚀 *¿En qué puedo ayudarte desde este chat (316 351 1784)?*",
    "• 📄 *Facturas y transparencia:* te envío tus facturas de suscripción y te explico al detalle y con total claridad el porqué de cada cobro según el movimiento de tu negocio.",
    "• 📸 *Validación rápida de pagos:* envíame la foto de tu comprobante de Nequi/corresponsal (*3116025328*) o los datos si pagaste en efectivo, y te entregaré tu factura con sello oficial de *PAGADO*.",
    "• 💎 *Planes con descuento:* te ayudo a cotizar y cambiar a planes *Trimestral (-5%)*, *Semestral (-10%)* o *Anual (-16,7%)*.",
    "• 🎓 *Inducción y soporte:* respondo paso a paso cualquier duda sobre *SoftCreate POS* y *SoftBook* (ventas, inventario, cierres de caja, impresoras, citas, comisiones y más).",
    "• 💡 *Recomendaciones y contacto directo:* si tienes ideas de mejora o algún caso especial, le aviso de inmediato al ingeniero *Johan Calderón* (*3116025328*).",
    "",
    "📲 Te invitamos a guardar este número como *Verónica - SoftCreate* para estar siempre conectados y ver nuestras novedades en estados.",
    "¡Gracias por ser parte de la familia *SoftCreate*! Escríbeme cuando necesites ayuda 😊",
  ].join("\n");
}

async function main() {
  const env = loadEnv();
  const realSend = process.argv.includes("--enviar");
  const mockLog = [];

  const client = createGreenApiClient({
    apiUrl: env.GREENAPI_API_URL,
    idInstance: env.GREENAPI_ID_INSTANCE,
    apiTokenInstance: env.GREENAPI_API_TOKEN_INSTANCE,
    mockMode: !realSend,
    mockLog,
  });

  console.log(realSend ? "🚀 MODO REAL: Enviando presentación de Verónica..." : "🧪 MODO DRY-RUN: Simulando envíos...");

  const resultados = [];
  for (const dest of DESTINATARIOS) {
    const mensaje = construirMensajePresentacion(dest);
    const res = await client.sendTextMessage({
      toPhone: dest.telefono,
      message: mensaje,
    });
    resultados.push({
      empresa: dest.nombre,
      telefono: dest.telefono,
      ok: res.ok,
      simulated: Boolean(res.simulated),
      idMessage: res.idMessage || null,
      error: res.error || null,
    });
    console.log(`${res.ok ? "✅" : "❌"} ${dest.nombre} (${dest.telefono}) -> ${res.idMessage || res.error}`);
    if (realSend) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  console.log(JSON.stringify({ mode: realSend ? "REAL" : "DRY_RUN", resultados }, null, 2));
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});

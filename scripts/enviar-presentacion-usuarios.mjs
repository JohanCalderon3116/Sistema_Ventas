#!/usr/bin/env node
// =============================================================================
// Envía el mensaje personalizado de presentación de Verónica (Vero) vía Green API
// a los usuarios reales registrados en Sistema de Ventas (SoftCreate POS) y
// SoftBook, indicando su nombre, la empresa a la que pertenecen y en qué les
// ayuda Verónica.
//
// Seguridad:
//  - Por defecto corre en modo DRY-RUN (NO envía mensajes reales).
//  - Requiere la bandera --enviar para despachar mensajes reales por WhatsApp.
//  - Excluye automáticamente cuentas de prueba/demo, a Johan (3116025328) y al
//    número del bot Sofía de SoftBook (3146401606) para evitar bucles bot-a-bot.
//  - Banderas opcionales:
//      --solo-nuevos         Omite los 3 números principales de empresa que ya
//                            tuvieron contacto hoy (3233150970, 3137486741, 3147706238).
//      --excluir=3128495346  Excluye números adicionales separados por coma.
//      --copia-johan         Envía una copia de verificación a Johan (3116025328).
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

// Lista consolidada y deduplicada desde:
//  - SoftCreate POS (nqtnayrpmamynxzogkne): public.usuarios + asignacion_sucursal + empresa
//  - SoftBook (fylrfqucfmvifgwxorrj): public.workers + public.organizations + public.memberships
// Excluidos por seguridad:
//  - 3146401606 (Liseth Meneses / The Gloss Club LM): número conectado al bot Sofía (SoftBook)
//  - 3116025328 (Johan Calderón): dueño/programador de SoftCreate
//  - Usuarios demo/test o con teléfonos inválidos (< 10 dígitos)
export const USUARIOS_DESTINATARIOS = [
  // --- Tienda Adry (id_empresa: 3583) ---
  {
    nombre: "Adriana Muñoz",
    primerNombre: "Adriana",
    telefono: "3233150970",
    empresa: "Tienda Adry",
    idEmpresa: 3583,
    rol: "superadmin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: true,
    activoSoftBook: null,
  },
  {
    nombre: "Juan Camilo Checa",
    primerNombre: "Juan Camilo",
    telefono: "3233137202",
    empresa: "Tienda Adry",
    idEmpresa: 3583,
    rol: "admin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: null,
  },

  // --- Cafeteria Aromas de mi tierra (id_empresa: 4572) ---
  {
    nombre: "Ingrith Michelle Alvarez Erazo",
    primerNombre: "Ingrith",
    telefono: "3137486741",
    empresa: "Cafeteria Aromas de mi tierra",
    idEmpresa: 4572,
    rol: "superadmin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: true,
    activoSoftBook: null,
  },
  {
    nombre: "Yobani Burbano Apraez",
    primerNombre: "Yobani",
    telefono: "3148319366",
    empresa: "Cafeteria Aromas de mi tierra",
    idEmpresa: 4572,
    rol: "admin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: null,
  },
  {
    nombre: "Jimena Lara Apraez",
    primerNombre: "Jimena",
    telefono: "3178217654",
    empresa: "Cafeteria Aromas de mi tierra",
    idEmpresa: 4572,
    rol: "cajero",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: null,
  },
  {
    nombre: "Liz Alvarez",
    primerNombre: "Liz",
    telefono: "3233150207",
    empresa: "Cafeteria Aromas de mi tierra",
    idEmpresa: 4572,
    rol: "cajero",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: null,
  },

  // --- SURTITODO EL BARCO (id_empresa: 7044) ---
  {
    nombre: "Manuel Francisco Alvarez Toro",
    primerNombre: "Manuel",
    telefono: "3147706238",
    empresa: "SURTITODO EL BARCO",
    idEmpresa: 7044,
    rol: "superadmin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: true,
    activoSoftBook: null,
  },
  {
    nombre: "Camila Calderon",
    primerNombre: "Camila",
    telefono: "3104681763",
    empresa: "SURTITODO EL BARCO",
    idEmpresa: 7044,
    rol: "admin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: null,
  },

  // --- The Gloss Club LM (id_empresa: 7382 — POS + SoftBook) ---
  {
    nombre: "Lorena Alvarez",
    primerNombre: "Lorena",
    telefono: "3127769299",
    empresa: "The Gloss Club LM",
    idEmpresa: 7382,
    rol: "superadmin",
    sistemas: ["SoftCreate POS", "SoftBook"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: true,
  },
  {
    nombre: "Ingrith Vallejo",
    primerNombre: "Ingrith",
    telefono: "3128495346",
    empresa: "The Gloss Club LM",
    idEmpresa: 7382,
    rol: "admin",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: false,
  },
  {
    nombre: "Daniela Cancimance",
    primerNombre: "Daniela",
    telefono: "3127610928",
    empresa: "The Gloss Club LM",
    idEmpresa: 7382,
    rol: "admin",
    sistemas: ["SoftCreate POS", "SoftBook"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: true,
  },
  {
    nombre: "Jhoana Rios",
    primerNombre: "Jhoana",
    telefono: "3105309369",
    empresa: "The Gloss Club LM",
    idEmpresa: 7382,
    rol: "cajero",
    sistemas: ["SoftCreate POS", "SoftBook"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: true,
  },
  {
    nombre: "Carol Melo",
    primerNombre: "Carol",
    telefono: "3106597743",
    empresa: "The Gloss Club LM",
    idEmpresa: 7382,
    rol: "cajero",
    sistemas: ["SoftCreate POS"],
    yaTuvoContactoEmpresa: false,
    activoSoftBook: null,
  },
];

export function construirMensajeUsuario(dest) {
  const usaSoftBook = dest.sistemas.includes("SoftBook");
  const sistemasTexto = usaSoftBook ? "*SoftCreate POS* y *SoftBook*" : "*SoftCreate POS*";
  const lineaSoporte = usaSoftBook
    ? "• 🎓 *Soporte e inducción 24/7:* te guío paso a paso con dudas de ventas, inventario, cierres de caja, impresoras, agenda de citas, comisiones y horarios en *SoftCreate POS* y *SoftBook*."
    : "• 🎓 *Soporte e inducción 24/7:* te guío paso a paso con cualquier duda sobre *SoftCreate POS* (ventas, inventario, cierres de caja, créditos, impresoras y reportes).";

  return [
    `¡Hola, *${dest.primerNombre}*! 👋✨`,
    "",
    `Te saluda *Verónica* (me puedes decir *Vero*) 💜, la nueva asistente virtual oficial de *SoftCreate*. Te escribo porque haces parte del equipo de *${dest.empresa}* en ${sistemasTexto} y quiero contarte que ya estoy disponible por este WhatsApp para ayudarte cuando lo necesites 🚀💻`,
    "",
    "*¿En qué te puedo ayudar desde este chat?*",
    lineaSoporte,
    "• 📄 *Facturas y pagos:* resuelvo dudas sobre facturas de suscripción, planes con descuento y validación rápida de comprobantes.",
    "• 💡 *Sugerencias y soporte técnico:* si tienes alguna idea de mejora o un caso especial, le aviso de inmediato al ingeniero *Johan Calderón* (*311 602 5328*).",
    "",
    "📲 Guarda este contacto como *Verónica - SoftCreate* (*316 351 1784*) para tenerme siempre a la mano. ¡Cuando necesites una mano, me escribes de una! 😊",
  ].join("\n");
}

async function main() {
  const env = loadEnv();
  const realSend = process.argv.includes("--enviar");
  const soloNuevos = process.argv.includes("--solo-nuevos");
  const copiaJohan = process.argv.includes("--copia-johan");
  const excluirArg = process.argv.find((a) => a.startsWith("--excluir=")) || "";
  const excluidosSet = new Set(
    excluirArg
      .replace(/^--excluir=/, "")
      .split(",")
      .map((s) => s.replace(/\D/g, "").slice(-10))
      .filter(Boolean),
  );

  // Protecciones fijas: nunca escribir al bot Sofía ni a Verónica misma
  excluidosSet.add("3146401606");
  excluidosSet.add("3163511784");

  const listaFinal = USUARIOS_DESTINATARIOS.filter((u) => {
    const last10 = u.telefono.replace(/\D/g, "").slice(-10);
    if (excluidosSet.has(last10)) return false;
    if (soloNuevos && u.yaTuvoContactoEmpresa) return false;
    return true;
  });

  if (copiaJohan) {
    listaFinal.push({
      nombre: "Johan Calderón (Copia de verificación)",
      primerNombre: "Johan",
      telefono: "3116025328",
      empresa: "SoftCreate",
      idEmpresa: null,
      rol: "owner",
      sistemas: ["SoftCreate POS", "SoftBook"],
      yaTuvoContactoEmpresa: false,
      esCopia: true,
    });
  }

  const mockLog = [];
  const client = createGreenApiClient({
    apiUrl: env.GREENAPI_API_URL,
    idInstance: env.GREENAPI_ID_INSTANCE,
    apiTokenInstance: env.GREENAPI_API_TOKEN_INSTANCE,
    mockMode: !realSend,
    mockLog,
  });

  console.log(
    realSend
      ? `🚀 MODO REAL: Enviando presentación personalizada de Verónica a ${listaFinal.length} usuario(s)...`
      : `🧪 MODO DRY-RUN: Simulando envío a ${listaFinal.length} usuario(s) (agrega --enviar para despachar reales)...`,
  );

  const resultados = [];
  for (const dest of listaFinal) {
    const mensaje = dest.esCopia
      ? `Hola Johan 👋⚡ (Copia de verificación: se despachó presentación personalizada a ${listaFinal.length - 1} usuarios reales de POS/SoftBook).`
      : construirMensajeUsuario(dest);

    const res = await client.sendTextMessage({
      toPhone: dest.telefono,
      message: mensaje,
    });

    resultados.push({
      nombre: dest.nombre,
      telefono: dest.telefono,
      empresa: dest.empresa,
      idEmpresa: dest.idEmpresa,
      sistemas: dest.sistemas,
      mensaje,
      ok: res.ok,
      simulated: Boolean(res.simulated),
      idMessage: res.idMessage || null,
      error: res.error || null,
    });

    console.log(
      `${res.ok ? "✅" : "❌"} ${dest.nombre} | ${dest.empresa} (${dest.sistemas.join(" + ")}) | ${dest.telefono} -> ${res.idMessage || res.error}`,
    );

    if (realSend) {
      await new Promise((r) => setTimeout(r, 2500));
    }
  }

  const outJsonFlag = process.argv.find((a) => a.startsWith("--out-json="));
  if (outJsonFlag) {
    const outPath = outJsonFlag.replace(/^--out-json=/, "");
    fs.writeFileSync(outPath, JSON.stringify(resultados, null, 2), "utf8");
  }

  if (!realSend && listaFinal.length > 0) {
    console.log("\n--- EJEMPLO MENSAJE (Solo SoftCreate POS) ---");
    const ejPos = listaFinal.find((u) => !u.sistemas.includes("SoftBook"));
    if (ejPos) console.log(construirMensajeUsuario(ejPos));
    console.log("\n--- EJEMPLO MENSAJE (SoftCreate POS + SoftBook) ---");
    const ejBoth = listaFinal.find((u) => u.sistemas.includes("SoftBook"));
    if (ejBoth) console.log(construirMensajeUsuario(ejBoth));
  }

  console.log(`\nResumen: ${resultados.filter((r) => r.ok).length}/${resultados.length} OK.`);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});

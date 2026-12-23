// =============================================================================
// Generador IA de Estados de WhatsApp para Verónica (SoftCreate POS & SoftBook)
// Crea textos promocionales frescos, tips y testimonios sin repetir los
// existentes, eligiendo color de fondo de alto contraste y fuente válida para
// Green API (sendTextStatus), usando Gemini Flash con respaldo automático Groq.
// =============================================================================

import { stripWhatsAppAsterisks } from "./greenapi.js";

export const STATUS_COLOR_PALETTE = [
  "#111827", // Negro pizarra elegante
  "#1E3A8A", // Azul corporativo profundo
  "#4C1D95", // Morado SoftCreate / SoftBook
  "#065F46", // Verde esmeralda negocio
  "#831843", // Vino elegante belleza/salón
  "#0F766E", // Turquesa oscuro moderno
  "#312E81", // Índigo tecnológico
  "#7C2D12", // Terracota cálido
  "#14532D", // Verde bosque
  "#0C4A6E", // Azul petróleo
  "#3B0764", // Violeta intenso
  "#1F2937", // Gris grafito
];

export const ALLOWED_STATUS_FONTS = [
  "SANS_SERIF",
  "SERIF",
  "OSWALD_HEAVY",
  "NORICAN_REGULAR",
  "BRYNDAN_WRITE",
];

const ALLOWED_PRODUCTS = new Set(["SoftCreate POS", "SoftBook", "SoftCreate"]);
const ALLOWED_CATEGORIES = new Set(["promocional_texto", "testimonio"]);

function parseJsonObject(rawText) {
  const txt = String(rawText || "").trim();
  if (!txt) return null;
  const fenced = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : txt;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

export function normalizeProductName(raw) {
  const clean = String(raw || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (/softbook|salon|belleza|barber|spa|cita|estilista/.test(clean)) {
    return "SoftBook";
  }
  if (/pos|venta|caja|inventario|tienda|negocio|comercio/.test(clean)) {
    return "SoftCreate POS";
  }
  if (/softcreate|marca|ambos|general|empresa/.test(clean)) {
    return "SoftCreate";
  }
  return "SoftCreate POS";
}

function isDarkReadableHex(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(String(hex || ""))) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  // Luminancia relativa aproximada (evitar fondos claros porque el texto de WhatsApp es blanco)
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance < 155;
}

export function sanitizeStatusPayload(raw = {}, fallback = {}, existingTitles = []) {
  const producto = ALLOWED_PRODUCTS.has(raw.producto)
    ? raw.producto
    : normalizeProductName(raw.producto || fallback.producto || "SoftCreate POS");

  const categoria = ALLOWED_CATEGORIES.has(raw.categoria)
    ? raw.categoria
    : fallback.categoria === "testimonio"
      ? "testimonio"
      : "promocional_texto";

  let texto = stripWhatsAppAsterisks(raw.texto || fallback.texto || "").trim();
  if (texto.length > 480) {
    texto = `${texto.slice(0, 477).trim()}...`;
  }

  let color_fondo = String(raw.color_fondo || fallback.color_fondo || "").trim().toUpperCase();
  if (!isDarkReadableHex(color_fondo)) {
    const idx = Math.floor(Math.random() * STATUS_COLOR_PALETTE.length);
    color_fondo = STATUS_COLOR_PALETTE[idx];
  }

  const fontRaw = String(raw.fuente || fallback.fuente || "SANS_SERIF").trim().toUpperCase();
  const fuente = ALLOWED_STATUS_FONTS.includes(fontRaw) ? fontRaw : "SANS_SERIF";

  let baseTitle = stripWhatsAppAsterisks(raw.titulo || fallback.titulo || `${producto} - Estado IA`)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (!baseTitle) baseTitle = `${producto} - Promo IA`;

  const existingLower = new Set(
    (existingTitles || []).map((t) => String(t || "").trim().toLowerCase()),
  );
  let titulo = baseTitle;
  if (existingLower.has(titulo.toLowerCase())) {
    const stamp = new Date().toISOString().slice(5, 16).replace(/[-T:]/g, "");
    const rand = Math.floor(10 + Math.random() * 89);
    titulo = `${baseTitle.slice(0, 62)} (${stamp}${rand})`;
  }

  return {
    titulo,
    producto,
    categoria,
    texto,
    color_fondo,
    fuente,
  };
}

const STATUS_AI_SYSTEM_PROMPT = `Eres Verónica (Vero), especialista en marketing digital y copywriting por WhatsApp para SoftCreate (Pasto, Colombia).
Creas Estados de WhatsApp de texto (tarjetas de color con tipografía atractiva) altamente persuasivos, frescos, humanos y variados para los dos productos de SoftCreate:

1. SoftCreate POS (Sistema punto de venta en la nube para tiendas, minimarkets, cafeterías, ferreterías, comercios):
   - Ventas rápidas, lector de código de barras, múltiples métodos de pago (efectivo, Nequi, tarjeta, crédito/fiado).
   - Cierre de caja en 2 minutos con cuadre exacto y reporte PDF automático al correo del dueño.
   - Inventario multi-almacén con alertas de stock mínimo y control de ganancias reales en Dashboard.
   - Impresión térmica directa (58mm/80mm) sin cuadros molestos.
   - Primer mes 100% GRATIS + tarifa justa según consumo real desde $100.000 COP/mes + descuentos en planes Trimestral (-5%), Semestral (-10%) y Anual (-16,7%, pagas 10 meses).

2. SoftBook (Plataforma de agenda inteligente con IA WhatsApp "Sofía" para salones de belleza, spas, centros estéticos y barberías):
   - Agenda citas 24/7 por WhatsApp automáticamente, cero cruces de horarios, lista de espera inteligente.
   - Recordatorios automáticos 24 horas antes para reducir inasistencias.
   - Liquidación automática de comisiones por estilista sin cuadernos ni Excel.

3. SoftCreate (Marca institucional / ecosistema colombiano + Verónica asistente IA):
   - Tecnología hecha en Pasto, Colombia con soporte cercano del Ing. Johan Calderón y asistencia rápida con Verónica.

REGLAS ESTRICTAS DE SALIDA:
- Devuelve ÚNICAMENTE un objeto JSON válido con estas claves exactas:
  {
    "titulo": "Título corto único descriptivo (máx 65 caracteres)",
    "producto": "SoftCreate POS" | "SoftBook" | "SoftCreate",
    "categoria": "promocional_texto" | "testimonio",
    "texto": "Texto listo para publicar en Estado de WhatsApp (entre 140 y 400 caracteres, máximo 450)",
    "color_fondo": "#HEX oscuro de alto contraste (ej: #111827, #4C1D95, #065F46, #1E3A8A, #831843, #0F766E, #312E81, #7C2D12, #0C4A6E)",
    "fuente": "SANS_SERIF" | "SERIF" | "OSWALD_HEAVY" | "NORICAN_REGULAR" | "BRYNDAN_WRITE"
  }
- Español colombiano natural, cercano y vendedor.
- Incluye 2 a 4 emojis bien ubicados y un llamado a la acción claro con el WhatsApp de Verónica: 316 351 1784.
- PROHIBIDO usar asteriscos (*), encabezados (#) ni comillas triples.
- PROHIBIDO repetir ángulos, titulares o frases de los estados previos listados.
- El texto de WhatsApp siempre se muestra en color BLANCO, así que "color_fondo" DEBE ser oscuro y elegante (nunca blanco ni amarillo claro).`;

export async function generateAiWhatsAppStatus({
  aiRouter,
  producto = "",
  categoria = "",
  tema = "",
  instrucciones = "",
  titulosExistentes = [],
  textosRecientes = [],
  testimoniosReales = [],
} = {}) {
  const prodObjetivo = producto ? normalizeProductName(producto) : "";
  const catObjetivo =
    categoria === "testimonio" || categoria === "promocional_texto" ? categoria : "";

  const userLines = [
    "Crea 1 nuevo Estado de WhatsApp original y atractivo.",
    prodObjetivo
      ? `Producto objetivo obligatorio: ${prodObjetivo}.`
      : "Alterna de forma creativa entre SoftCreate POS, SoftBook o SoftCreate.",
    catObjetivo ? `Categoría obligatoria: ${catObjetivo}.` : "",
    tema ? `Tema / enfoque pedido por el ingeniero Johan: ${tema}.` : "",
    instrucciones ? `Instrucciones adicionales: ${instrucciones}` : "",
  ].filter(Boolean);

  if (Array.isArray(testimoniosReales) && testimoniosReales.length > 0 && (!catObjetivo || catObjetivo === "testimonio")) {
    userLines.push(
      `Testimonios reales de clientes disponibles para inspirarte (puedes usar uno si aplica): ${testimoniosReales
        .slice(0, 4)
        .map((t) => `[${t.sistema}] ${t.nombre_empresa || "Cliente"}: "${t.mensaje}"`)
        .join(" | ")}`,
    );
  }

  if (Array.isArray(titulosExistentes) && titulosExistentes.length > 0) {
    userLines.push(
      `Títulos ya existentes en el banco (NO repitas ninguno): ${titulosExistentes.slice(-25).join(" | ")}`,
    );
  }

  if (Array.isArray(textosRecientes) && textosRecientes.length > 0) {
    userLines.push(
      `Últimos estados publicados (cambia el ángulo, gancho y color): ${textosRecientes
        .slice(0, 6)
        .map((t) => String(t || "").slice(0, 110))
        .join(" || ")}`,
    );
  }

  if (!aiRouter) {
    throw new Error("AI_ROUTER_NOT_CONFIGURED");
  }

  const res = await aiRouter.complete({
    responseMimeType: "application/json",
    systemPrompt: STATUS_AI_SYSTEM_PROMPT,
    messages: [{ role: "user", content: userLines.join("\n") }],
  });

  const parsed = parseJsonObject(res?.text || "");
  if (!parsed || !parsed.texto) {
    throw new Error("AI_STATUS_INVALID_JSON");
  }

  const clean = sanitizeStatusPayload(
    parsed,
    {
      producto: prodObjetivo || "SoftCreate POS",
      categoria: catObjetivo || "promocional_texto",
    },
    titulosExistentes,
  );

  if (!clean.texto || clean.texto.length < 20) {
    throw new Error("AI_STATUS_EMPTY_TEXT");
  }

  return {
    ...clean,
    providerUsed: res?.providerName || res?.provider || "ia",
  };
}

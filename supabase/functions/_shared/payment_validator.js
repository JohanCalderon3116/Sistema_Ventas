// =============================================================================
// Validador de Comprobantes de Pago con Visión IA (Gemini Flash) + Reglas
// Estrictas Anti-Fraude en Servidor (Punto 1.4).
//
// Reglas obligatorias para aprobación automática:
//  1) Imagen clara y legible (confianza != baja, es_comprobante_valido = true)
//  2) Destino coincide exactamente con 3116025328 (Nequi / Corresponsal)
//  3) Valor coincide exactamente con el saldo pendiente de la factura
//  4) Fecha es reciente (no futura, dentro de últimos 20 días y >= inicio ciclo)
//  5) Referencia / código único presente y NO usado antes en suscripcion_pagos
//
// Si CUALQUIER regla falla -> NO aprueba automáticamente; escala a Johan Calderón.
// =============================================================================

import { formatCOP, NEQUI_DESTINO_DEFAULT, obtenerFechaColombia } from "./billing_engine.js";

const VISION_EXTRACTION_PROMPT = `Eres un auditor contable experto en comprobantes de pago de Colombia (Nequi, corresponsal bancario Bancolombia/Nequi, PSE, transferencias).
Analiza la imagen recibida y devuelve ÚNICAMENTE un objeto JSON válido con estas claves exactas:
{
  "es_comprobante_valido": boolean,
  "imagen_clara": boolean,
  "motivo_ilegible": string,
  "tipo_pago": "nequi" | "corresponsal" | "transferencia" | "efectivo" | "otro",
  "valor_cop": number | null,
  "fecha_iso": string | null,
  "cuenta_destino": string | null,
  "referencia_unica": string | null,
  "nombre_remitente": string | null,
  "confianza": "alta" | "media" | "baja",
  "resumen": string
}
REGLAS ESTRICTAS:
- Si la imagen está borrosa, cortada, oscura, con reflejo o no se lee algún dato clave (valor, fecha, destino o referencia), marca "imagen_clara": false y "confianza": "baja".
- Si la imagen NO es un comprobante de pago (ej. foto personal, meme, pantalla de error), marca "es_comprobante_valido": false.
- "valor_cop" debe ser un número entero en pesos colombianos sin puntos ni signos (ej. 145000). Nunca adivines dígitos borrosos.
- "fecha_iso" en formato YYYY-MM-DD (ej. 2026-12-20). Si no se lee la fecha completa, devuelve null.
- "cuenta_destino" solo los dígitos del número de celular/cuenta destino que recibió el dinero (ej. "3116025328").
- "referencia_unica" es el código/referencia única del comprobante (ej. M12345678, S987654, CUS, número de aprobación o comprobante). Si no aparece, devuelve null.
- NO inventes NINGÚN dato. Ante la mínima duda, pon null y baja la confianza.`;

const INBOUND_IMAGE_CLASSIFIER_PROMPT = `Eres un inspector visual experto para SoftCreate (creadores de SoftCreate POS en softcreatepos.com y SoftBook).
Un usuario envió una imagen por WhatsApp. Debes clasificar qué tipo de imagen es y extraer información precisa en JSON ESTRICTO con estas claves exactas:
{
  "tipo_imagen": "comprobante_pago" | "captura_pantalla_sistema" | "otra_imagen",
  "sistema_detectado": "SoftCreate POS" | "SoftBook" | "Desconocido",
  "pantalla_detectada": string,
  "texto_clave_visible": string[],
  "estado_actual": string,
  "posible_error_o_faltante": string,
  "descripcion_detallada": string,
  "comprobante_extraido": {
    "es_comprobante_valido": boolean,
    "imagen_clara": boolean,
    "motivo_ilegible": string,
    "tipo_pago": "nequi" | "corresponsal" | "transferencia" | "efectivo" | "otro",
    "valor_cop": number | null,
    "fecha_iso": string | null,
    "cuenta_destino": string | null,
    "referencia_unica": string | null,
    "nombre_remitente": string | null,
    "confianza": "alta" | "media" | "baja",
    "resumen": string
  } | null
}

REGLAS ESTRICTAS DE CLASIFICACIÓN:
1. "captura_pantalla_sistema": foto a un computador/celular o captura de pantalla donde se ve el software SoftCreate POS (softcreatepos.com, pantalla de cobro, Factura/Ticket, botón Cobrar (Enter), ¿Fiado? Presiona, Cliente con lápiz, carrito POS, apertura/cierre de caja, productos, clientes, créditos, inventario, dashboard, impresoras, login) O SoftBook (Agenda por estilista, Nueva cita, Clientas, Servicios y Equipo, Comisiones, Recordatorios, bandeja WhatsApp, Ajustes) O un mensaje de error de navegador/impresora/sistema.
   - Si es "captura_pantalla_sistema", deja "comprobante_extraido": null y llena con extremo detalle "pantalla_detectada", "texto_clave_visible" (textos exactos de etiquetas, botones, títulos, montos y campos), "estado_actual" (ej. qué método/pestaña está seleccionado, qué campo está vacío) y "posible_error_o_faltante" (ej. "Campo Cliente vacío junto al lápiz azul, aún no se ha presionado ¿Fiado? Presiona").
   - PISTA CLAVE DE SOFTCREATE POS: Si en la pantalla de cobro ves el botón amarillo "¿Fiado? Presiona" arriba de "Cobrar (Enter)" o la etiqueta rosada/fucsia "Credito" arriba a la derecha, significa que el usuario YA eligió el método de pago *Credito* (Fiado). Verifica siempre si al lado de "Cliente" + ícono de lápiz azul hay un nombre escrito o está vacío (null).
2. "comprobante_pago": captura o foto de un recibo/comprobante de pago bancario o billetera (Nequi, Daviplata, Bancolombia, corresponsal bancario, PSE, transferencia, consignación) O cualquier imagen borrosa/dudosa cuando el texto del usuario indica que está pagando o enviando su comprobante de suscripción.
   - Si es "comprobante_pago", llena TODOS los campos de "comprobante_extraido" sin inventar dígitos borrosos (si algo no se lee, pon null y baja confianza).
3. "otra_imagen": fotos personales, fotos de productos físicos, memes o documentos que NO son comprobante de pago ni pantalla del sistema. Deja "comprobante_extraido": null.
4. NUNCA clasifiques una captura de pantalla del POS o SoftBook (como la pantalla de cobro de una venta de un comercio) como "comprobante_pago" de suscripción.`;

export async function classifyAndInspectInboundImage({
  imageBase64,
  mimeType = "image/jpeg",
  caption = "",
  aiRouter,
}) {
  if (!imageBase64 || !aiRouter) {
    return {
      ok: false,
      result: null,
      providerUsed: null,
      error: "MISSING_IMAGE_OR_AI_ROUTER",
    };
  }

  try {
    const res = await aiRouter.complete({
      requireVision: true,
      responseMimeType: "application/json",
      systemPrompt: INBOUND_IMAGE_CLASSIFIER_PROMPT,
      messages: [
        {
          role: "user",
          content: caption
            ? `Clasifica e inspecciona esta imagen enviada por WhatsApp. Mensaje que acompaña la imagen: "${caption}"`
            : "Clasifica e inspecciona esta imagen enviada por WhatsApp y devuelve el JSON exacto.",
          imageBase64,
          imageMimeType: mimeType,
        },
      ],
    });

    const parsed = parseVisionJson(res?.text || "");
    if (!parsed || !parsed.tipo_imagen) {
      return {
        ok: false,
        result: null,
        providerUsed: res?.providerName || null,
        error: "CLASSIFIER_NON_JSON_RESPONSE",
      };
    }

    return {
      ok: true,
      result: parsed,
      providerUsed: res?.providerName || "gemini",
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      result: null,
      providerUsed: null,
      error: err?.message || String(err),
    };
  }
}

export function parseVisionJson(rawText) {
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

export async function extractPaymentReceiptWithVision({
  imageBase64,
  mimeType = "image/jpeg",
  caption = "",
  aiRouter,
}) {
  if (!imageBase64 || !aiRouter) {
    return {
      ok: false,
      extracted: null,
      providerUsed: null,
      error: "MISSING_IMAGE_OR_AI_ROUTER",
    };
  }

  try {
    const res = await aiRouter.complete({
      requireVision: true,
      responseMimeType: "application/json",
      systemPrompt: VISION_EXTRACTION_PROMPT,
      messages: [
        {
          role: "user",
          content: caption
            ? `Analiza este comprobante enviado por un cliente. Texto adjunto del cliente: "${caption}"`
            : "Analiza este comprobante de pago y extrae los datos exactos en JSON.",
          imageBase64,
          imageMimeType: mimeType,
        },
      ],
    });

    const parsed = parseVisionJson(res?.text || "");
    if (!parsed) {
      return {
        ok: false,
        extracted: null,
        providerUsed: res?.providerName || null,
        error: "VISION_NON_JSON_RESPONSE",
      };
    }

    return {
      ok: true,
      extracted: parsed,
      providerUsed: res?.providerName || "gemini",
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      extracted: null,
      providerUsed: null,
      error: err?.message || String(err),
    };
  }
}

export function normalizeDigits(val) {
  return String(val || "").replace(/\D/g, "");
}

export function normalizeReferenceCode(val) {
  return String(val || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

/**
 * Evalúa programáticamente los datos extraídos por Visión IA contra la factura
 * pendiente y las reglas de seguridad de SoftCreate.
 */
export function evaluatePaymentReceipt({
  extracted,
  facturaPendiente = null,
  nequiDestino = NEQUI_DESTINO_DEFAULT,
  referenciaYaUsada = false,
  ahora = new Date(),
  maxDiasAntiguedadComprobante = 20,
}) {
  const reasons = [];
  const targetDigits = normalizeDigits(nequiDestino).slice(-10);

  if (!extracted || typeof extracted !== "object") {
    return {
      approved: false,
      status: "pendiente_revision",
      reasons: ["No fue posible leer los datos del comprobante con la visión automática."],
      normalized: {
        metodo: "nequi",
        montoCop: 0,
        cuentaDestino: "",
        fechaComprobante: "",
        referenciaUnica: "",
      },
    };
  }

  const metodoRaw = String(extracted.tipo_pago || "nequi").toLowerCase();
  const metodo = ["nequi", "corresponsal", "transferencia", "efectivo"].includes(metodoRaw)
    ? metodoRaw
    : "otro";
  const montoCop = Math.round(Number(extracted.valor_cop) || 0);
  const cuentaDigits = normalizeDigits(extracted.cuenta_destino);
  const fechaStr = String(extracted.fecha_iso || "").trim().slice(0, 10);
  const referenciaUnica = normalizeReferenceCode(extracted.referencia_unica);
  const confianza = String(extracted.confianza || "baja").toLowerCase();

  // 1. Validez y claridad de imagen
  if (!extracted.es_comprobante_valido) {
    reasons.push("La imagen no parece ser un comprobante de pago válido.");
  }
  if (!extracted.imagen_clara || confianza === "baja") {
    reasons.push(
      extracted.motivo_ilegible
        ? `Imagen poco clara o borrosa: ${extracted.motivo_ilegible}`
        : "La imagen está borrosa, incompleta o con baja confianza de lectura.",
    );
  }

  // 2. Factura pendiente
  if (!facturaPendiente) {
    reasons.push("No se encontró una factura pendiente asociada a esta empresa.");
  }

  // 3. Cuenta / número destino (3116025328)
  if (!cuentaDigits || cuentaDigits.slice(-10) !== targetDigits) {
    reasons.push(
      cuentaDigits
        ? `El número/cuenta destino detectado (${cuentaDigits}) no coincide con la cuenta autorizada (${targetDigits}).`
        : `No se logró leer el número de destino (${targetDigits}) en el comprobante.`,
    );
  }

  // 4. Valor exacto contra saldo pendiente
  const saldoPendiente = facturaPendiente
    ? Math.round(Number(facturaPendiente.saldo_pendiente_cop ?? facturaPendiente.total_cop) || 0)
    : 0;
  if (montoCop <= 0) {
    reasons.push("No se logró leer el valor pagado en el comprobante.");
  } else if (facturaPendiente && montoCop !== saldoPendiente) {
    reasons.push(
      `El valor del comprobante (${formatCOP(montoCop)} COP) no coincide con el saldo pendiente de la factura (${formatCOP(saldoPendiente)} COP).`,
    );
  }

  // 5. Fecha reciente
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) {
    reasons.push("No se pudo verificar una fecha válida (YYYY-MM-DD) en el comprobante.");
  } else {
    const hoyCo = obtenerFechaColombia(ahora).fechaStr;
    const msComprobante = Date.parse(`${fechaStr}T12:00:00Z`);
    const msHoy = Date.parse(`${hoyCo}T12:00:00Z`);
    const diffDias = Math.round((msHoy - msComprobante) / (1000 * 60 * 60 * 24));
    if (isNaN(diffDias)) {
      reasons.push("Fecha de comprobante inválida.");
    } else if (diffDias < -1) {
      reasons.push(`La fecha del comprobante (${fechaStr}) aparece en el futuro respecto a hoy (${hoyCo}).`);
    } else if (diffDias > maxDiasAntiguedadComprobante) {
      reasons.push(
        `La fecha del comprobante (${fechaStr}) tiene ${diffDias} días de antigüedad (no es reciente).`,
      );
    }
  }

  // 6. Referencia / código único irrepetible
  if (!referenciaUnica || referenciaUnica.length < 4) {
    reasons.push("Falta el código o referencia única de la transacción en el comprobante.");
  } else if (referenciaYaUsada) {
    reasons.push(
      `ALERTA DE DUPLICADO: La referencia ${referenciaUnica} ya fue utilizada en otro pago aprobado anteriormente.`,
    );
  }

  const approved = reasons.length === 0;
  return {
    approved,
    status: approved ? "aprobado_auto" : "pendiente_revision",
    reasons,
    normalized: {
      metodo,
      montoCop,
      cuentaDestino: cuentaDigits,
      fechaComprobante: fechaStr,
      referenciaUnica,
      nombreRemitente: String(extracted.nombre_remitente || "").trim(),
      confianza,
    },
  };
}

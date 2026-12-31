import {
  formatCOP,
  NEQUI_DESTINO_DEFAULT,
  obtenerFechaColombia,
  round2,
} from "./billing_engine.js";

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
  "nombre_destinatario": string | null,
  "es_corresponsal_sin_nombre": boolean,
  "certeza_porcentaje": number,
  "nombre_remitente": string | null,
  "confianza": "alta" | "media" | "baja",
  "resumen": string
}
REGLAS ESTRICTAS:
- Si la imagen está borrosa, cortada, oscura, con reflejo o no se lee algún dato clave (valor, fecha, destino, referencia o titular), marca "imagen_clara": false, "confianza": "baja" y "certeza_porcentaje" <= 70.
- Si la imagen NO es un comprobante de pago (foto personal, meme, pantalla de error), marca "es_comprobante_valido": false y "certeza_porcentaje": 0.
- "valor_cop": entero en pesos colombianos sin puntos ni signos. Nunca adivines dígitos borrosos.
- "fecha_iso": formato YYYY-MM-DD. Si no se lee la fecha completa, devuelve null.
- "cuenta_destino": solo los dígitos del celular/cuenta destino que recibió el dinero.
- "referencia_unica": código o referencia única de la transacción (M..., S..., CUS, aprobación o comprobante). Si no aparece, null.
- "nombre_destinatario": nombre impreso del beneficiario/destinatario ("Para:", "Beneficiario:", "Titular:") tal como aparece en el recibo; null si no aparece impreso o es ilegible. Nunca lo inventes ni copies el remitente.
- "es_corresponsal_sin_nombre": true ÚNICAMENTE si es tirilla física de corresponsal bancario que genuinamente no imprime nombre del titular destino; si aparece cualquier nombre impreso o es app Nequi, siempre false.
- "certeza_porcentaje": entero de 0 a 100 basado en nitidez y legibilidad real de cuenta, monto, fecha, referencia y titular.
- NO inventes NINGÚN dato. Ante la mínima duda, pon null y baja "certeza_porcentaje" <= 70.`;

const INBOUND_IMAGE_CLASSIFIER_PROMPT = `Eres un inspector visual experto para SoftCreate (SoftCreate POS en softcreatepos.com y SoftBook).
Un usuario envió una imagen por WhatsApp. Clasifica qué tipo de imagen es y devuelve JSON ESTRICTO con estas claves exactas:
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
    "nombre_destinatario": string | null,
    "es_corresponsal_sin_nombre": boolean,
    "certeza_porcentaje": number,
    "nombre_remitente": string | null,
    "confianza": "alta" | "media" | "baja",
    "resumen": string
  } | null
}

REGLAS ESTRICTAS DE CLASIFICACIÓN:
1. "captura_pantalla_sistema": foto a un computador/celular o captura de pantalla donde se ve SoftCreate POS (softcreatepos.com, pantalla de cobro, Factura/Ticket, botón Cobrar (Enter), ¿Fiado? Presiona, Cliente con lápiz, carrito POS, apertura/cierre de caja, productos, clientes, créditos, inventario, dashboard, impresoras, login, aviso de suscripción bloqueada) O SoftBook (Agenda por estilista, Nueva cita, Clientas, Servicios y Equipo, Comisiones, Recordatorios, bandeja WhatsApp, Ajustes) O un error de navegador/impresora/sistema.
   - Si es "captura_pantalla_sistema", deja "comprobante_extraido": null y llena con detalle "pantalla_detectada", "texto_clave_visible", "estado_actual" y "posible_error_o_faltante".
   - PISTA POS: Si en cobro ves "¿Fiado? Presiona" o etiqueta "Credito", el método es *Credito* (Fiado). Verifica si al lado de "Cliente" + lápiz azul hay nombre o está vacío.
2. "comprobante_pago": recibo/comprobante bancario o billetera (Nequi, Daviplata, Bancolombia, corresponsal bancario, PSE, transferencia, consignación) O imagen borrosa/dudosa acompañada de texto indicando pago/comprobante.
   - Si es "comprobante_pago", llena TODOS los campos de "comprobante_extraido": copia literal "nombre_destinatario" si aparece ("Para:", "Beneficiario:"), marca "es_corresponsal_sin_nombre": true solo en tirilla física de corresponsal que genuinamente no imprime nombre de titular, y calcula "certeza_porcentaje" (0-100; <=70 si está borrosa, incompleta o dudosa). Nunca inventes datos.
3. "otra_imagen": fotos personales, productos físicos, memes o documentos que NO son comprobante ni pantalla del sistema. Deja "comprobante_extraido": null.
4. NUNCA clasifiques una captura de pantalla del POS o SoftBook como "comprobante_pago".`;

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

export function esTitularJohanCalderon(nombreRaw) {
  const clean = String(nombreRaw || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return false;
  const tokens = clean.split(" ").filter(Boolean);
  if (tokens.length < 2) return false;
  const johanRe = /^(johan|yojan|jhoan|yohan|joan)$/;
  const hasJohan = tokens.some((t) => johanRe.test(t));
  const hasCalderon = tokens.some((t) => t === "calderon");
  const firstValid = johanRe.test(tokens[0]) || tokens[0] === "calderon";
  return Boolean(hasJohan && hasCalderon && firstValid);
}

function esDeslizOcrCuenta(cuentaDigits, targetDigits) {
  if (!cuentaDigits || !targetDigits) return false;
  const last10 = cuentaDigits.slice(-10);
  if (last10.length !== 10 || targetDigits.length !== 10) return true;
  if (last10 === targetDigits) return false;
  let diffs = 0;
  for (let i = 0; i < 10; i++) {
    if (last10[i] !== targetDigits[i]) diffs++;
  }
  return diffs <= 2;
}

export function evaluatePaymentReceipt({
  extracted,
  facturaPendiente = null,
  nequiDestino = NEQUI_DESTINO_DEFAULT,
  referenciaYaUsada = false,
  ahora = new Date(),
  maxDiasAntiguedadComprobante = 20,
  toleranciaRedondeoCop = 100,
}) {
  const reasons = [];
  const targetDigits = normalizeDigits(nequiDestino).slice(-10);

  if (!extracted || typeof extracted !== "object") {
    return {
      approved: false,
      status: "pendiente_revision",
      reasons: [
        "No fue posible leer los datos del comprobante con la visión automática.",
      ],
      normalized: {
        metodo: "nequi",
        montoCop: 0,
        cuentaDestino: "",
        fechaComprobante: "",
        referenciaUnica: "",
        nombreDestinatario: "",
        esCorresponsalSinNombre: false,
        certezaPorcentaje: 0,
        titularValido: false,
        nombreRemitente: "",
        confianza: "baja",
      },
    };
  }

  const metodoRaw = String(extracted.tipo_pago || "nequi").toLowerCase();
  const metodo = [
    "nequi",
    "corresponsal",
    "transferencia",
    "efectivo",
  ].includes(metodoRaw)
    ? metodoRaw
    : "otro";
  const montoCop = round2(Number(extracted.valor_cop) || 0);
  const cuentaDigits = normalizeDigits(extracted.cuenta_destino);
  const fechaStr = String(extracted.fecha_iso || "")
    .trim()
    .slice(0, 10);
  const referenciaUnica = normalizeReferenceCode(extracted.referencia_unica);
  const confianza = String(extracted.confianza || "baja").toLowerCase();
  const nombreDestinatario = String(extracted.nombre_destinatario || "").trim();
  const esCorresponsalSinNombre = extracted.es_corresponsal_sin_nombre === true;
  const motivoIlegible = String(extracted.motivo_ilegible || "").trim();
  const rawCerteza =
    extracted.certeza_porcentaje === null ||
    extracted.certeza_porcentaje === undefined ||
    extracted.certeza_porcentaje === ""
      ? NaN
      : Number(extracted.certeza_porcentaje);
  let certezaPorcentaje = Number.isFinite(rawCerteza)
    ? Math.max(0, Math.min(100, Math.round(rawCerteza)))
    : 0;

  if (!extracted.es_comprobante_valido) {
    reasons.push("La imagen no parece ser un comprobante de pago válido.");
  }

  let titularValido = false;
  if (nombreDestinatario) {
    if (esTitularJohanCalderon(nombreDestinatario)) {
      titularValido = true;
    } else {
      reasons.push(
        `Titular distinto detectado en el comprobante: ${nombreDestinatario} (el único titular oficial autorizado es Johan Calderón).`,
      );
    }
  } else if (esCorresponsalSinNombre) {
    titularValido = true;
  } else {
    reasons.push(
      "No se logró verificar el nombre del titular destino (Johan Calderón) en el comprobante.",
    );
  }

  const fechaFormatoValido = /^\d{4}-\d{2}-\d{2}$/.test(fechaStr);
  let diffDias = NaN;
  const hoyCo = obtenerFechaColombia(ahora).fechaStr;
  if (fechaFormatoValido) {
    const msComprobante = Date.parse(`${fechaStr}T12:00:00Z`);
    const msHoy = Date.parse(`${hoyCo}T12:00:00Z`);
    diffDias = Math.round((msHoy - msComprobante) / (1000 * 60 * 60 * 24));
  }

  const motivoIlegibleReal =
    Boolean(motivoIlegible) &&
    !/^(?:ningun[oa]?|n\/?a|no\s+aplica|sin\s+(?:novedad|observaciones|problemas|motivo)|clara?|legible|ok|none|null|-)$/i.test(
      motivoIlegible,
    );
  const imagenNoClara =
    extracted.imagen_clara === false ||
    confianza !== "alta" ||
    (motivoIlegibleReal && extracted.imagen_clara !== true);
  const campoCriticoIlegibleOErrado =
    !extracted.es_comprobante_valido ||
    montoCop <= 0 ||
    !cuentaDigits ||
    esDeslizOcrCuenta(cuentaDigits, targetDigits) ||
    !fechaFormatoValido ||
    isNaN(diffDias) ||
    diffDias < -1 ||
    diffDias > 180 ||
    !referenciaUnica ||
    referenciaUnica.length < 4 ||
    (!nombreDestinatario && !esCorresponsalSinNombre);

  if (imagenNoClara || campoCriticoIlegibleOErrado) {
    certezaPorcentaje = Math.min(certezaPorcentaje, 65);
  }

  if (certezaPorcentaje <= 70) {
    reasons.push(
      `Certeza visual insuficiente (${certezaPorcentaje}%, mínimo requerido > 70%).`,
    );
  }

  if (!extracted.imagen_clara || confianza === "baja") {
    reasons.push(
      motivoIlegible
        ? `Imagen poco clara o borrosa: ${motivoIlegible}`
        : "La imagen está borrosa, incompleta o con baja confianza de lectura.",
    );
  }

  if (!facturaPendiente) {
    reasons.push(
      "No se encontró una factura pendiente asociada a esta empresa.",
    );
  }

  if (!cuentaDigits || cuentaDigits.slice(-10) !== targetDigits) {
    reasons.push(
      cuentaDigits
        ? `El número/cuenta destino detectado (${cuentaDigits}) no coincide con la cuenta autorizada (${targetDigits}).`
        : `No se logró leer el número de destino (${targetDigits}) en el comprobante.`,
    );
  }

  const saldoPendiente = facturaPendiente
    ? round2(
        Number(
          facturaPendiente.saldo_pendiente_cop ?? facturaPendiente.total_cop,
        ) || 0,
      )
    : 0;
  const tolerancia = Math.max(0, round2(Number(toleranciaRedondeoCop ?? 100)));
  const pisoEnteroSaldo = Math.floor(saldoPendiente);
  const faltanteReal = round2(saldoPendiente - montoCop);
  const diferenciaAbs = round2(Math.abs(montoCop - saldoPendiente));
  const montoValidoConRedondeo =
    montoCop >= pisoEnteroSaldo &&
    faltanteReal <= 1 &&
    diferenciaAbs <= tolerancia;

  if (montoCop <= 0) {
    reasons.push("No se logró leer el valor pagado en el comprobante.");
  } else if (facturaPendiente && !montoValidoConRedondeo) {
    reasons.push(
      `El valor del comprobante (${formatCOP(montoCop, { incluirCentavos: true })} COP) no coincide con el saldo pendiente de la factura (${formatCOP(saldoPendiente, { incluirCentavos: true })} COP).`,
    );
  }

  if (!fechaFormatoValido) {
    reasons.push(
      "No se pudo verificar una fecha válida (YYYY-MM-DD) en el comprobante.",
    );
  } else if (isNaN(diffDias)) {
    reasons.push("Fecha de comprobante inválida.");
  } else if (diffDias < -1) {
    reasons.push(
      `La fecha del comprobante (${fechaStr}) aparece en el futuro respecto a hoy (${hoyCo}).`,
    );
  } else if (diffDias > maxDiasAntiguedadComprobante) {
    reasons.push(
      `La fecha del comprobante (${fechaStr}) tiene ${diffDias} días de antigüedad (no es reciente).`,
    );
  }

  if (!referenciaUnica || referenciaUnica.length < 4) {
    reasons.push(
      "Falta el código o referencia única de la transacción en el comprobante.",
    );
  } else if (referenciaYaUsada) {
    reasons.push(
      `ALERTA DE DUPLICADO: La referencia ${referenciaUnica} ya fue utilizada en otro pago aprobado anteriormente.`,
    );
  }

  const approved =
    reasons.length === 0 && certezaPorcentaje > 70 && titularValido;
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
      nombreDestinatario,
      esCorresponsalSinNombre,
      certezaPorcentaje,
      titularValido,
      nombreRemitente: String(extracted.nombre_remitente || "").trim(),
      confianza,
    },
  };
}

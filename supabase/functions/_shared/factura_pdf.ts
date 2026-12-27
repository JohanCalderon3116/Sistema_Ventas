import { PDFDocument, rgb, StandardFonts, degrees } from "npm:pdf-lib";
import { SOFTCREATE_LOGO_PNG_BASE64 } from "../enviar-facturas/logo.ts";
import {
  formatCOP,
  formatDateOnly,
  PLANES_SUSCRIPCION,
  sanitizePdfText,
} from "./billing_engine.js";

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const subarray = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(subarray));
  }
  return btoa(binary);
}

export interface FacturaPdfInput {
  numeroFactura: string;
  empresaNombre: string;
  empresaCorreo: string;
  empresaIdFiscal: string;
  fechaCreacionStr: string;
  diasAntiguedad: number;
  esMesGratis: boolean;
  planKey: string;
  mesFacturado?: string;
  periodoInicio: string;
  periodoFin: string;
  fechaEmision: string;
  fechaVencimiento: string;
  tarifaMensualCop: number;
  descuentoPct: number;
  descuentoCop: number;
  totalCop: number;
  desglose: any;
  pagado?: boolean;
  fechaPagoStr?: string;
  metodoPago?: string;
  referenciaPago?: string;
  nequiDestino?: string;
}

export async function buildFacturaSoftCreatePdf(
  input: FacturaPdfInput,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const logoBytes = base64ToUint8Array(SOFTCREATE_LOGO_PNG_BASE64);
  const logoImage = await pdfDoc.embedPng(logoBytes);

  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN_X = 40;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;

  const page = pdfDoc.addPage([PAGE_W, PAGE_H]);

  const cDark = rgb(0.07, 0.09, 0.15);
  const cSlate700 = rgb(0.2, 0.25, 0.33);
  const cSlate500 = rgb(0.39, 0.45, 0.55);
  const cSlate400 = rgb(0.58, 0.64, 0.72);
  const cBorder = rgb(0.88, 0.91, 0.94);
  const cCardBg = rgb(0.97, 0.98, 0.99);
  const cRowAlt = rgb(0.985, 0.99, 0.996);
  const cWhite = rgb(1, 1, 1);

  const cBlue = rgb(0.15, 0.39, 0.92);
  const cBlueSoft = rgb(0.93, 0.96, 1.0);
  const cBlueBorder = rgb(0.75, 0.86, 0.99);

  const cGreen = rgb(0.08, 0.5, 0.24);
  const cGreenSoft = rgb(0.94, 0.99, 0.96);
  const cGreenBorder = rgb(0.53, 0.94, 0.67);

  const drawRightText = (
    text: string,
    rightX: number,
    posY: number,
    size: number,
    font: any,
    color: any,
  ) => {
    const clean = sanitizePdfText(text);
    const w = font.widthOfTextAtSize(clean, size);
    page.drawText(clean, { x: rightX - w, y: posY, size, font, color });
  };

  const isPaid = Boolean(input.pagado);
  const planInfo =
    (PLANES_SUSCRIPCION as Record<string, any>)[input.planKey || "mensual"] ||
    PLANES_SUSCRIPCION.mensual;
  const nequiDestino = input.nequiDestino || "3116025328";

  page.drawRectangle({
    x: 0,
    y: PAGE_H - 8,
    width: PAGE_W,
    height: 8,
    color: isPaid || input.esMesGratis ? cGreen : cDark,
  });

  page.drawImage(logoImage, {
    x: MARGIN_X,
    y: PAGE_H - 58,
    width: 152,
    height: 35.8,
  });

  page.drawText(
    "facturacion@softcreatepos.com  |  WhatsApp Verónica: 316 351 1784  |  Pasto, Colombia",
    {
      x: MARGIN_X + 2,
      y: PAGE_H - 72,
      size: 7.8,
      font: fontNormal,
      color: cSlate500,
    },
  );

  const mesFacturado =
    input.mesFacturado || input.desglose?.mesFacturadoNombre || "";
  const tituloFacturaPdf = mesFacturado
    ? `FACTURA — MES DE ${mesFacturado.toUpperCase()}`
    : "FACTURA DE SUSCRIPCIÓN";

  drawRightText(
    tituloFacturaPdf,
    PAGE_W - MARGIN_X,
    PAGE_H - 34,
    14,
    fontBold,
    cDark,
  );
  drawRightText(
    `No. ${input.numeroFactura}  |  Emisión: ${input.fechaEmision}`,
    PAGE_W - MARGIN_X,
    PAGE_H - 49,
    8.5,
    fontNormal,
    cSlate500,
  );

  const badgeLabel = isPaid
    ? "PAGADO - PAZ Y SALVO"
    : input.esMesGratis
      ? "PRIMER MES GRATIS - $ 0 COP"
      : `PLAN ${planInfo.nombre.toUpperCase()} - PENDIENTE DE PAGO`;
  const badgeBg = isPaid || input.esMesGratis ? cGreenSoft : cBlueSoft;
  const badgeBrd = isPaid || input.esMesGratis ? cGreenBorder : cBlueBorder;
  const badgeFg = isPaid || input.esMesGratis ? cGreen : cBlue;

  const pillW =
    fontBold.widthOfTextAtSize(sanitizePdfText(badgeLabel), 7.6) + 18;
  const pillX = PAGE_W - MARGIN_X - pillW;
  const pillY = PAGE_H - 74;

  page.drawRectangle({
    x: pillX,
    y: pillY,
    width: pillW,
    height: 17,
    color: badgeBg,
    borderColor: badgeBrd,
    borderWidth: 1,
  });
  page.drawText(sanitizePdfText(badgeLabel), {
    x: pillX + 9,
    y: pillY + 5,
    size: 7.6,
    font: fontBold,
    color: badgeFg,
  });

  page.drawLine({
    start: { x: MARGIN_X, y: PAGE_H - 85 },
    end: { x: PAGE_W - MARGIN_X, y: PAGE_H - 85 },
    thickness: 1,
    color: cBorder,
  });

  let y = PAGE_H - 102;

  const infoH = 74;
  const infoBottom = y - infoH;
  page.drawRectangle({
    x: MARGIN_X,
    y: infoBottom,
    width: CONTENT_W,
    height: infoH,
    color: cCardBg,
    borderColor: cBorder,
    borderWidth: 1,
  });

  const col1X = MARGIN_X + 12;
  const col2X = MARGIN_X + CONTENT_W / 2 + 8;

  page.drawText("FACTURAR A:", {
    x: col1X,
    y: y - 16,
    size: 7.8,
    font: fontBold,
    color: cBlue,
  });
  page.drawText(sanitizePdfText(input.empresaNombre).slice(0, 38), {
    x: col1X,
    y: y - 32,
    size: 11.5,
    font: fontBold,
    color: cDark,
  });
  page.drawText(
    `NIT / ID Fiscal: ${sanitizePdfText(input.empresaIdFiscal && input.empresaIdFiscal !== "-" ? input.empresaIdFiscal : "Consumidor Final")}`,
    { x: col1X, y: y - 47, size: 8.5, font: fontNormal, color: cSlate700 },
  );
  page.drawText(
    `Correo: ${sanitizePdfText(input.empresaCorreo || "No registrado")}`,
    {
      x: col1X,
      y: y - 61,
      size: 8.3,
      font: fontNormal,
      color: cSlate500,
    },
  );

  page.drawText("DETALLES DEL CICLO (20 A 20):", {
    x: col2X,
    y: y - 16,
    size: 7.8,
    font: fontBold,
    color: cBlue,
  });

  const drawDetailRow = (
    rowY: number,
    label: string,
    val: string,
    color = cDark,
  ) => {
    page.drawText(sanitizePdfText(label), {
      x: col2X,
      y: rowY,
      size: 8.5,
      font: fontNormal,
      color: cSlate500,
    });
    page.drawText(sanitizePdfText(val), {
      x: col2X + 98,
      y: rowY,
      size: 8.5,
      font: fontBold,
      color,
    });
  };

  drawDetailRow(
    y - 31,
    mesFacturado ? `Mes (${mesFacturado}):` : "Período facturado:",
    `${formatDateOnly(input.periodoInicio)} al ${formatDateOnly(input.periodoFin)}`,
  );
  drawDetailRow(y - 46, "Modalidad / Plan:", planInfo.nombre);
  drawDetailRow(
    y - 61,
    isPaid ? "Estado del pago:" : "Fecha límite:",
    isPaid
      ? `Pagado (${input.fechaPagoStr || input.fechaEmision})`
      : input.esMesGratis
        ? "Sin cobro (Mes Gratis)"
        : formatDateOnly(input.fechaVencimiento),
    isPaid || input.esMesGratis ? cGreen : cDark,
  );

  y = infoBottom - 18;

  const desglose = input.desglose || {};
  const indicadores = Array.isArray(desglose.indicadores)
    ? desglose.indicadores
    : [];
  const indicePct = desglose.indicePct ?? 0;
  const esTransicionLegacy =
    desglose.metodo_calculo === "transicion_dic20_legacy" ||
    indicadores.length === 0;

  if (esTransicionLegacy) {
    page.drawText("RESUMEN DE ACTIVIDAD FACTURADA EN EL CORTE DEL 20/12/2026", {
      x: MARGIN_X,
      y,
      size: 9.5,
      font: fontBold,
      color: cDark,
    });
    y -= 8;
    const legacyH = 66;
    page.drawRectangle({
      x: MARGIN_X,
      y: y - legacyH,
      width: CONTENT_W,
      height: legacyH,
      color: cCardBg,
      borderColor: cBorder,
      borderWidth: 0.9,
    });
    page.drawText(
      sanitizePdfText(
        `Mes facturado: ${mesFacturado || "Noviembre 2026"}  |  Clasificación: ${desglose.nivelFlujo || "Flujo comercial"}`,
      ),
      { x: MARGIN_X + 12, y: y - 18, size: 8.8, font: fontBold, color: cDark },
    );
    const lineaDatosLegacy =
      desglose.ventasLegacy !== undefined
        ? `Actividad medida en esa factura: ${desglose.ventasLegacy} ventas  |  ${desglose.productosLegacy ?? 0} productos  |  ${desglose.cierresLegacy ?? 0} turnos de caja.`
        : "Factura correspondiente al corte mensual emitido el 20/12/2026 con fecha límite día 1 del mes.";
    page.drawText(sanitizePdfText(lineaDatosLegacy), {
      x: MARGIN_X + 12,
      y: y - 35,
      size: 8.4,
      font: fontNormal,
      color: cSlate700,
    });
    page.drawText(
      "Nota: Desde el 21/12/2026 ya rige el nuevo Índice de Consumo ($ 100.000 - $ 250.000 COP) para Diciembre 2026.",
      { x: MARGIN_X + 12, y: y - 52, size: 8, font: fontBold, color: cBlue },
    );
    y -= legacyH + 18;
  } else {
    page.drawText(
      "TRANSPARENCIA DE COBRO: ÍNDICE DE CONSUMO DEL PERÍODO (0% A 100%)",
      {
        x: MARGIN_X,
        y,
        size: 9.5,
        font: fontBold,
        color: cDark,
      },
    );
    y -= 8;

    const thH = 21;
    page.drawRectangle({
      x: MARGIN_X,
      y: y - thH,
      width: CONTENT_W,
      height: thH,
      color: cDark,
    });
    page.drawText("INDICADOR", {
      x: MARGIN_X + 10,
      y: y - 14,
      size: 7.8,
      font: fontBold,
      color: cWhite,
    });
    page.drawText("USO MEDIDO", {
      x: MARGIN_X + 165,
      y: y - 14,
      size: 7.8,
      font: fontBold,
      color: cWhite,
    });
    page.drawText("ESTÁNDAR (100%)", {
      x: MARGIN_X + 278,
      y: y - 14,
      size: 7.8,
      font: fontBold,
      color: cWhite,
    });
    page.drawText("PESO", {
      x: MARGIN_X + 402,
      y: y - 14,
      size: 7.8,
      font: fontBold,
      color: cWhite,
    });
    drawRightText(
      "APORTE",
      MARGIN_X + CONTENT_W - 10,
      y - 14,
      7.8,
      fontBold,
      cWhite,
    );
    y -= thH;

    const indRowH = 20;
    indicadores.forEach((ind: any, idx: number) => {
      const rBottom = y - indRowH;
      page.drawRectangle({
        x: MARGIN_X,
        y: rBottom,
        width: CONTENT_W,
        height: indRowH,
        color: idx % 2 === 1 ? cRowAlt : cWhite,
        borderColor: cBorder,
        borderWidth: 0.5,
      });
      const usoTexto =
        ind.baseIncluida > 0
          ? `${ind.valorTotal} total (${ind.valorMedido} extra)`
          : `${ind.valorMedido} en el ciclo`;
      const estTexto = `${ind.estandar} ${ind.unidad || ""}`;
      page.drawText(sanitizePdfText(ind.label), {
        x: MARGIN_X + 10,
        y: rBottom + 6,
        size: 8.3,
        font: fontBold,
        color: cDark,
      });
      page.drawText(sanitizePdfText(usoTexto), {
        x: MARGIN_X + 165,
        y: rBottom + 6,
        size: 8.2,
        font: fontNormal,
        color: cSlate700,
      });
      page.drawText(sanitizePdfText(estTexto), {
        x: MARGIN_X + 278,
        y: rBottom + 6,
        size: 8,
        font: fontNormal,
        color: cSlate500,
      });
      page.drawText(`${ind.pesoPct}%`, {
        x: MARGIN_X + 404,
        y: rBottom + 6,
        size: 8.2,
        font: fontNormal,
        color: cSlate700,
      });
      drawRightText(
        `${ind.aporteIndicePct}%`,
        MARGIN_X + CONTENT_W - 10,
        rBottom + 6,
        8.3,
        fontBold,
        cBlue,
      );
      y = rBottom;
    });

    const formulaH = 24;
    page.drawRectangle({
      x: MARGIN_X,
      y: y - formulaH,
      width: CONTENT_W,
      height: formulaH,
      color: cCardBg,
      borderColor: cBorder,
      borderWidth: 0.8,
    });
    page.drawText(
      sanitizePdfText(
        `Fórmula: Tarifa Mensual (M) = $ 100.000 + ($ 150.000 x ${indicePct}%) = ${formatCOP(input.tarifaMensualCop)} COP`,
      ),
      {
        x: MARGIN_X + 10,
        y: y - 15.5,
        size: 8.4,
        font: fontBold,
        color: cDark,
      },
    );
    y -= formulaH + 18;
  }

  page.drawText("DETALLE DE LIQUIDACIÓN", {
    x: MARGIN_X,
    y,
    size: 9.5,
    font: fontBold,
    color: cDark,
  });
  y -= 8;

  page.drawRectangle({
    x: MARGIN_X,
    y: y - 22,
    width: CONTENT_W,
    height: 22,
    color: cDark,
  });
  page.drawText("CONCEPTO", {
    x: MARGIN_X + 12,
    y: y - 14.5,
    size: 8,
    font: fontBold,
    color: cWhite,
  });
  page.drawText("COBERTURA", {
    x: MARGIN_X + 325,
    y: y - 14.5,
    size: 8,
    font: fontBold,
    color: cWhite,
  });
  drawRightText(
    "VALOR",
    MARGIN_X + CONTENT_W - 12,
    y - 14.5,
    8,
    fontBold,
    cWhite,
  );
  y -= 22;

  const subtotalBruto = input.esMesGratis
    ? input.tarifaMensualCop
    : input.tarifaMensualCop * (planInfo.meses || 1);

  const r1H = 34;
  page.drawRectangle({
    x: MARGIN_X,
    y: y - r1H,
    width: CONTENT_W,
    height: r1H,
    color: cWhite,
    borderColor: cBorder,
    borderWidth: 0.8,
  });
  page.drawText("Suscripción SoftCreate POS", {
    x: MARGIN_X + 12,
    y: y - 14,
    size: 9.2,
    font: fontBold,
    color: cDark,
  });
  page.drawText(
    sanitizePdfText(
      `Tarifa mensual calculada M = ${formatCOP(input.tarifaMensualCop)} COP (${desglose.nivelFlujo || "Estándar"})`,
    ),
    {
      x: MARGIN_X + 12,
      y: y - 26,
      size: 7.9,
      font: fontNormal,
      color: cSlate500,
    },
  );
  page.drawText(
    sanitizePdfText(input.esMesGratis ? "1 Mes" : `${planInfo.meses} Mes(es)`),
    {
      x: MARGIN_X + 325,
      y: y - 20,
      size: 8.8,
      font: fontNormal,
      color: cSlate700,
    },
  );
  drawRightText(
    `${formatCOP(subtotalBruto)} COP`,
    MARGIN_X + CONTENT_W - 12,
    y - 20,
    9.4,
    fontBold,
    cDark,
  );
  y -= r1H;

  if (input.esMesGratis || Number(input.descuentoCop) > 0) {
    const r2H = 30;
    page.drawRectangle({
      x: MARGIN_X,
      y: y - r2H,
      width: CONTENT_W,
      height: r2H,
      color: cGreenSoft,
      borderColor: cGreenBorder,
      borderWidth: 0.8,
    });
    const descTitle = input.esMesGratis
      ? "Beneficio Primer Mes Gratis de Bienvenida (-100%)"
      : `Descuento Plan ${planInfo.nombre} (-${input.descuentoPct}%)`;
    const descSub = input.esMesGratis
      ? `Empresa registrada el ${input.fechaCreacionStr} (primeros 30 días sin costo)`
      : `Regla aplicada: ${planInfo.formulaDescripcion}`;
    page.drawText(sanitizePdfText(descTitle), {
      x: MARGIN_X + 12,
      y: y - 12.5,
      size: 8.7,
      font: fontBold,
      color: cGreen,
    });
    page.drawText(sanitizePdfText(descSub), {
      x: MARGIN_X + 12,
      y: y - 23.5,
      size: 7.7,
      font: fontNormal,
      color: cGreen,
    });
    page.drawText(input.esMesGratis ? "Cortesía" : `-${input.descuentoPct}%`, {
      x: MARGIN_X + 325,
      y: y - 18,
      size: 8.6,
      font: fontBold,
      color: cGreen,
    });
    drawRightText(
      `- ${formatCOP(input.descuentoCop)} COP`,
      MARGIN_X + CONTENT_W - 12,
      y - 18,
      9.4,
      fontBold,
      cGreen,
    );
    y -= r2H;
  }

  const totH = 36;
  page.drawRectangle({
    x: MARGIN_X,
    y: y - totH,
    width: CONTENT_W,
    height: totH,
    color: isPaid || input.esMesGratis ? cGreenSoft : cBlueSoft,
    borderColor: isPaid || input.esMesGratis ? cGreenBorder : cBlueBorder,
    borderWidth: 1.2,
  });
  page.drawText(
    isPaid
      ? "TOTAL PAGADO (SALDO PENDIENTE $ 0 COP):"
      : input.esMesGratis
        ? "TOTAL A PAGAR ESTE MES (PRIMER MES GRATIS):"
        : "TOTAL A PAGAR:",
    {
      x: MARGIN_X + 12,
      y: y - 22.5,
      size: 10,
      font: fontBold,
      color: isPaid || input.esMesGratis ? cGreen : cDark,
    },
  );
  drawRightText(
    `${formatCOP(input.totalCop)} COP`,
    MARGIN_X + CONTENT_W - 12,
    y - 23.5,
    13.5,
    fontBold,
    isPaid || input.esMesGratis ? cGreen : cBlue,
  );
  y -= totH + 16;

  const boxH = 74;
  page.drawRectangle({
    x: MARGIN_X,
    y: y - boxH,
    width: CONTENT_W,
    height: boxH,
    color: isPaid || input.esMesGratis ? cGreenSoft : cCardBg,
    borderColor: isPaid || input.esMesGratis ? cGreenBorder : cBorder,
    borderWidth: 1,
  });

  if (isPaid) {
    page.drawText("COMPROBANTE DE PAGO CONFIRMADO", {
      x: MARGIN_X + 14,
      y: y - 18,
      size: 9.5,
      font: fontBold,
      color: cGreen,
    });
    page.drawText(
      sanitizePdfText(
        `- Método confirmado: ${input.metodoPago || "Nequi"}   |   Fecha de confirmación: ${input.fechaPagoStr || input.fechaEmision}`,
      ),
      {
        x: MARGIN_X + 14,
        y: y - 35,
        size: 8.6,
        font: fontNormal,
        color: cDark,
      },
    );
    page.drawText(
      sanitizePdfText(
        `- Referencia registrada: ${input.referenciaPago || "Validada por SoftCreate"}`,
      ),
      {
        x: MARGIN_X + 14,
        y: y - 50,
        size: 8.6,
        font: fontNormal,
        color: cDark,
      },
    );
    page.drawText(
      "Gracias por tu pago oportuno. No recibirás más recordatorios para este período.",
      { x: MARGIN_X + 14, y: y - 64, size: 8.2, font: fontBold, color: cGreen },
    );
  } else if (input.esMesGratis) {
    page.drawText("¡DISFRUTA TU PRIMER MES GRATIS EN SOFTCREATE POS!", {
      x: MARGIN_X + 14,
      y: y - 18,
      size: 9.5,
      font: fontBold,
      color: cGreen,
    });
    page.drawText(
      "- Factura informativa: NO debes realizar ningún pago en este corte.",
      {
        x: MARGIN_X + 14,
        y: y - 35,
        size: 8.5,
        font: fontNormal,
        color: cDark,
      },
    );
    page.drawText(
      "- Planes disponibles tras el mes gratis: Trimestral (-5%), Semestral (-10%) y Anual (-16,7%).",
      {
        x: MARGIN_X + 14,
        y: y - 50,
        size: 8.5,
        font: fontNormal,
        color: cDark,
      },
    );
    page.drawText(
      "- Escríbele a Verónica (Vero) al WhatsApp 316 351 1784 para resolver dudas o elegir tu plan.",
      {
        x: MARGIN_X + 14,
        y: y - 64,
        size: 8.3,
        font: fontNormal,
        color: cSlate700,
      },
    );
  } else {
    page.drawText("MEDIOS DE PAGO Y VALIDACIÓN AUTOMÁTICA CON VERÓNICA", {
      x: MARGIN_X + 14,
      y: y - 18,
      size: 9.2,
      font: fontBold,
      color: cDark,
    });
    page.drawText(`- Nequi / Corresponsal: ${nequiDestino}`, {
      x: MARGIN_X + 14,
      y: y - 34,
      size: 8.8,
      font: fontBold,
      color: cSlate700,
    });
    page.drawText(
      "- Efectivo: Entrega personal (avisa por WhatsApp para confirmación)",
      {
        x: MARGIN_X + 14,
        y: y - 48,
        size: 8.6,
        font: fontNormal,
        color: cSlate700,
      },
    );
    page.drawText(
      "Envía tu comprobante al WhatsApp de Verónica (316 351 1784) para recibir esta factura con sello PAGADO.",
      {
        x: MARGIN_X + 14,
        y: y - 63,
        size: 8.1,
        font: fontNormal,
        color: cSlate500,
      },
    );
  }

  if (isPaid) {
    const stampX = 338;
    const stampY = 278;
    const stampW = 190;
    const stampH = 74;
    const stampAngle = degrees(14);

    page.drawRectangle({
      x: stampX,
      y: stampY,
      width: stampW,
      height: stampH,
      rotate: stampAngle,
      color: rgb(0.92, 0.99, 0.94),
      opacity: 0.88,
      borderColor: cGreen,
      borderWidth: 3.2,
      borderOpacity: 0.95,
    });
    page.drawRectangle({
      x: stampX + 5,
      y: stampY + 5,
      width: stampW - 10,
      height: stampH - 10,
      rotate: stampAngle,
      borderColor: cGreen,
      borderWidth: 1,
      borderOpacity: 0.85,
    });
    page.drawText("PAGADO", {
      x: stampX + 34,
      y: stampY + 34,
      size: 28,
      font: fontBold,
      color: cGreen,
      rotate: stampAngle,
    });
    page.drawText(
      sanitizePdfText(
        `${input.fechaPagoStr || input.fechaEmision} | ${input.metodoPago || "Nequi"}`,
      ).slice(0, 28),
      {
        x: stampX + 26,
        y: stampY + 17,
        size: 8.5,
        font: fontBold,
        color: cGreen,
        rotate: stampAngle,
      },
    );
  }

  page.drawLine({
    start: { x: MARGIN_X, y: 44 },
    end: { x: PAGE_W - MARGIN_X, y: 44 },
    thickness: 0.8,
    color: cBorder,
  });
  page.drawText(
    "¡Gracias por confiar en SoftCreate POS! Soporte con Verónica (316 351 1784) o Ing. Johan Calderón (311 602 5328).",
    { x: MARGIN_X, y: 28, size: 7.8, font: fontBold, color: cSlate500 },
  );

  return await pdfDoc.save();
}

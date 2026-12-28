import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { PDFDocument, rgb, StandardFonts } from "npm:pdf-lib";
import { SOFTCREATE_LOGO_PNG_BASE64 } from "../enviar-cierre-caja/logo.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizePdfText(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/[\u00A0\u202F\u2007]/g, " ")
    .replace(/[•·]/g, "-")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMoney(value: unknown, simbolo = "$", currency = "COP"): string {
  const num = Number(value) || 0;
  const isNegative = num < 0;
  const absNum = Math.abs(num);
  const hasDecimals =
    Math.round((absNum % 1) * 100) !== 0 && currency !== "COP";
  const fixed = hasDecimals ? absNum.toFixed(2) : Math.round(absNum).toString();
  const [intPart, decPart] = fixed.split(".");
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const formattedNumber = decPart
    ? `${withThousands},${decPart}`
    : withThousands;
  const cleanSymbol = sanitizePdfText(simbolo || "$") || "$";
  return `${isNegative ? "-" : ""}${cleanSymbol} ${formattedNumber}`;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const subarray = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(subarray));
  }
  return btoa(binary);
}

function wrapText(
  text: string,
  font: any,
  fontSize: number,
  maxWidth: number,
): string[] {
  const clean = sanitizePdfText(text) || "-";
  const words = clean.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.length > 0 ? lines : ["-"];
}

export interface TicketVentaCorreoPayload {
  idEmpresa: number;
  empresaNombre: string;
  empresaIdFiscal: string;
  empresaDireccion: string;
  empresaTelefono: string;
  empresaPais: string;
  piePagina: string;
  simboloMoneda: string;
  currency: string;
  nombreComprobante: string;
  nroComprobante: string;
  fecha: string;
  hora: string;
  nombreUsuario: string;
  nombreComisionista: string | null;
  nombreCliente: string;
  ccCliente: string;
  direccionCliente: string;
  correoDestino: string;
  productos: Array<{
    cantidad: number;
    descripcion: string;
    precio_venta: number;
    subtotal: number;
  }>;
  subtotal: number;
  descuentoValor: number;
  descuentoPorcentaje: number;
  montoTotal: number;
  montoAnticipoAplicado: number;
  saldoPagadoHoy: number;
  formasPago: Array<{ metodo: string; monto: number }>;
  vuelto: number;
}

export async function buildTicketVentaPdf(
  payload: TicketVentaCorreoPayload,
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
  const BOTTOM_LIMIT = 68;

  const cDark = rgb(0.07, 0.09, 0.15);
  const cSlate700 = rgb(0.2, 0.25, 0.33);
  const cSlate500 = rgb(0.39, 0.45, 0.55);
  const cBorder = rgb(0.88, 0.91, 0.94);
  const cCardBg = rgb(0.97, 0.98, 0.99);
  const cRowAlt = rgb(0.985, 0.99, 0.996);
  const cWhite = rgb(1, 1, 1);
  const cGreen = rgb(0.06, 0.48, 0.28);
  const cGreenSoft = rgb(0.93, 0.99, 0.96);
  const cPurple = rgb(0.49, 0.23, 0.93);
  const cRed = rgb(0.73, 0.11, 0.11);

  const fmt = (val: unknown) =>
    formatMoney(val, payload.simboloMoneda, payload.currency);

  const pages: any[] = [];
  let page: any = null;
  let y = 0;

  const drawRightText = (
    p: any,
    text: string,
    rightX: number,
    posY: number,
    size: number,
    font: any,
    color: any,
  ) => {
    const clean = sanitizePdfText(text);
    const w = font.widthOfTextAtSize(clean, size);
    p.drawText(clean, { x: rightX - w, y: posY, size, font, color });
  };

  const addPage = (isFirst: boolean) => {
    page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    pages.push(page);

    page.drawRectangle({
      x: 0,
      y: PAGE_H - 8,
      width: PAGE_W,
      height: 8,
      color: cDark,
    });

    if (isFirst) {
      page.drawImage(logoImage, {
        x: MARGIN_X,
        y: PAGE_H - 54,
        width: 128,
        height: 30.1,
      });

      drawRightText(
        page,
        sanitizePdfText(payload.nombreComprobante || "COMPROBANTE DE VENTA").toUpperCase(),
        PAGE_W - MARGIN_X,
        PAGE_H - 34,
        14,
        fontBold,
        cDark,
      );
      drawRightText(
        page,
        `No. ${sanitizePdfText(payload.nroComprobante)}`,
        PAGE_W - MARGIN_X,
        PAGE_H - 50,
        10.5,
        fontBold,
        cGreen,
      );

      page.drawLine({
        start: { x: MARGIN_X, y: PAGE_H - 66 },
        end: { x: PAGE_W - MARGIN_X, y: PAGE_H - 66 },
        thickness: 1,
        color: cBorder,
      });

      y = PAGE_H - 84;
    } else {
      drawRightText(
        page,
        `${sanitizePdfText(payload.empresaNombre)}  -  ${sanitizePdfText(payload.nroComprobante)}`,
        PAGE_W - MARGIN_X,
        PAGE_H - 34,
        9,
        fontBold,
        cSlate700,
      );
      page.drawLine({
        start: { x: MARGIN_X, y: PAGE_H - 46 },
        end: { x: PAGE_W - MARGIN_X, y: PAGE_H - 46 },
        thickness: 0.8,
        color: cBorder,
      });
      y = PAGE_H - 64;
    }
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < BOTTOM_LIMIT) {
      addPage(false);
    }
  };

  addPage(true);

  const infoBoxH = payload.nombreComisionista ? 104 : 90;
  const infoBottom = y - infoBoxH;
  page.drawRectangle({
    x: MARGIN_X,
    y: infoBottom,
    width: CONTENT_W,
    height: infoBoxH,
    color: cCardBg,
    borderColor: cBorder,
    borderWidth: 1,
  });

  const col1X = MARGIN_X + 12;
  const col2X = MARGIN_X + CONTENT_W / 2 + 8;

  page.drawText("EMPRESA", {
    x: col1X,
    y: y - 16,
    size: 7.8,
    font: fontBold,
    color: cSlate500,
  });
  page.drawText(sanitizePdfText(payload.empresaNombre).slice(0, 38), {
    x: col1X,
    y: y - 31,
    size: 11,
    font: fontBold,
    color: cDark,
  });
  const empLines = [
    payload.empresaIdFiscal && payload.empresaIdFiscal !== "-"
      ? `NIT / ID: ${payload.empresaIdFiscal}`
      : "",
    payload.empresaDireccion && payload.empresaDireccion !== "-"
      ? payload.empresaDireccion
      : "",
    payload.empresaTelefono && payload.empresaTelefono !== "-"
      ? `Tel: ${payload.empresaTelefono}`
      : "",
  ].filter(Boolean);
  empLines.slice(0, 3).forEach((line, idx) => {
    page.drawText(sanitizePdfText(line).slice(0, 44), {
      x: col1X,
      y: y - 46 - idx * 13,
      size: 8.4,
      font: fontNormal,
      color: cSlate700,
    });
  });

  page.drawText("CLIENTE Y OPERACIÓN", {
    x: col2X,
    y: y - 16,
    size: 7.8,
    font: fontBold,
    color: cSlate500,
  });

  const drawMeta = (posY: number, label: string, val: string) => {
    page.drawText(sanitizePdfText(label), {
      x: col2X,
      y: posY,
      size: 8.3,
      font: fontNormal,
      color: cSlate500,
    });
    page.drawText(sanitizePdfText(val).slice(0, 32), {
      x: col2X + 74,
      y: posY,
      size: 8.4,
      font: fontBold,
      color: cDark,
    });
  };

  drawMeta(y - 31, "Cliente:", payload.nombreCliente || "Cliente");
  drawMeta(y - 45, "C.C / NIT:", payload.ccCliente || "-");
  drawMeta(y - 59, "Fecha/Hora:", `${payload.fecha} ${payload.hora}`.trim());
  drawMeta(y - 73, "Cajero(a):", payload.nombreUsuario || "-");
  if (payload.nombreComisionista) {
    drawMeta(y - 87, "Comisionista:", payload.nombreComisionista);
  }

  y = infoBottom - 18;

  const drawTableHeader = () => {
    const thH = 22;
    page.drawRectangle({
      x: MARGIN_X,
      y: y - thH,
      width: CONTENT_W,
      height: thH,
      color: cDark,
    });
    page.drawText("CANT", {
      x: MARGIN_X + 10,
      y: y - 14.5,
      size: 8,
      font: fontBold,
      color: cWhite,
    });
    page.drawText("PRODUCTO / DESCRIPCIÓN", {
      x: MARGIN_X + 62,
      y: y - 14.5,
      size: 8,
      font: fontBold,
      color: cWhite,
    });
    drawRightText(
      page,
      "V. UNIT",
      MARGIN_X + CONTENT_W - 102,
      y - 14.5,
      8,
      fontBold,
      cWhite,
    );
    drawRightText(
      page,
      "TOTAL",
      MARGIN_X + CONTENT_W - 10,
      y - 14.5,
      8,
      fontBold,
      cWhite,
    );
    y -= thH;
  };

  drawTableHeader();

  const descMaxW = CONTENT_W - 245;
  payload.productos.forEach((prod, idx) => {
    const wrapped = wrapText(prod.descripcion || "-", fontNormal, 8.6, descMaxW);
    const rowH = Math.max(21, wrapped.length * 11 + 10);
    if (y - rowH < BOTTOM_LIMIT) {
      addPage(false);
      drawTableHeader();
    }
    const rBottom = y - rowH;
    page.drawRectangle({
      x: MARGIN_X,
      y: rBottom,
      width: CONTENT_W,
      height: rowH,
      color: idx % 2 === 1 ? cRowAlt : cWhite,
      borderColor: cBorder,
      borderWidth: 0.5,
    });
    page.drawText(sanitizePdfText(String(prod.cantidad ?? 1)), {
      x: MARGIN_X + 12,
      y: y - 14,
      size: 8.6,
      font: fontBold,
      color: cDark,
    });
    wrapped.forEach((line, lIdx) => {
      page.drawText(line, {
        x: MARGIN_X + 62,
        y: y - 14 - lIdx * 11,
        size: 8.6,
        font: fontNormal,
        color: cDark,
      });
    });
    drawRightText(
      page,
      fmt(prod.precio_venta),
      MARGIN_X + CONTENT_W - 102,
      y - 14,
      8.6,
      fontNormal,
      cSlate700,
    );
    drawRightText(
      page,
      fmt(prod.subtotal),
      MARGIN_X + CONTENT_W - 10,
      y - 14,
      8.8,
      fontBold,
      cDark,
    );
    y = rBottom;
  });

  y -= 16;

  const totalsRows: Array<{
    label: string;
    value: string;
    bold?: boolean;
    color?: any;
  }> = [
    { label: "Subtotal", value: fmt(payload.subtotal) },
  ];

  if (payload.descuentoValor > 0) {
    totalsRows.push({
      label:
        payload.descuentoPorcentaje > 0
          ? `Descuento (${payload.descuentoPorcentaje}%)`
          : "Descuento",
      value: `- ${fmt(payload.descuentoValor)}`,
      bold: true,
      color: cRed,
    });
  }

  totalsRows.push({
    label: payload.montoAnticipoAplicado > 0 ? "Total de la venta" : "Total",
    value: fmt(payload.montoTotal),
    bold: true,
    color: cDark,
  });

  if (payload.montoAnticipoAplicado > 0) {
    totalsRows.push({
      label: "Anticipo aplicado",
      value: `- ${fmt(payload.montoAnticipoAplicado)}`,
      bold: true,
      color: cPurple,
    });
    totalsRows.push({
      label: "Saldo pagado hoy",
      value: fmt(payload.saldoPagadoHoy),
      bold: true,
      color: cGreen,
    });
  }

  const payRows: Array<{ label: string; value: string }> = [];
  if (payload.montoAnticipoAplicado > 0) {
    payRows.push({
      label: "Anticipo aplicado",
      value: fmt(payload.montoAnticipoAplicado),
    });
  }
  for (const fp of payload.formasPago || []) {
    payRows.push({
      label: sanitizePdfText(fp.metodo || "Pago"),
      value: fmt(fp.monto),
    });
  }
  if (payload.vuelto > 0) {
    payRows.push({
      label: "Cambio / Vuelto",
      value: fmt(payload.vuelto),
    });
  }

  const maxSummaryRows = Math.max(totalsRows.length, payRows.length, 1);
  const summaryH = 26 + maxSummaryRows * 20 + 12;
  ensureSpace(summaryH + 24);

  const halfGap = 14;
  const halfW = (CONTENT_W - halfGap) / 2;
  const sTop = y;
  const sBottom = sTop - summaryH;

  page.drawRectangle({
    x: MARGIN_X,
    y: sBottom,
    width: halfW,
    height: summaryH,
    color: cCardBg,
    borderColor: cBorder,
    borderWidth: 1,
  });
  page.drawText("FORMAS DE PAGO", {
    x: MARGIN_X + 12,
    y: sTop - 16,
    size: 8.2,
    font: fontBold,
    color: cSlate500,
  });
  payRows.forEach((pr, idx) => {
    const py = sTop - 35 - idx * 20;
    page.drawText(sanitizePdfText(pr.label), {
      x: MARGIN_X + 12,
      y: py,
      size: 8.8,
      font: fontNormal,
      color: cSlate700,
    });
    drawRightText(
      page,
      pr.value,
      MARGIN_X + halfW - 12,
      py,
      8.9,
      fontBold,
      cDark,
    );
  });

  const rightX = MARGIN_X + halfW + halfGap;
  page.drawRectangle({
    x: rightX,
    y: sBottom,
    width: halfW,
    height: summaryH,
    color: cGreenSoft,
    borderColor: cBorder,
    borderWidth: 1,
  });
  page.drawText("RESUMEN DE TOTALES", {
    x: rightX + 12,
    y: sTop - 16,
    size: 8.2,
    font: fontBold,
    color: cGreen,
  });
  totalsRows.forEach((tr, idx) => {
    const ty = sTop - 35 - idx * 20;
    page.drawText(sanitizePdfText(tr.label), {
      x: rightX + 12,
      y: ty,
      size: tr.bold ? 9.4 : 8.8,
      font: tr.bold ? fontBold : fontNormal,
      color: tr.color || cSlate700,
    });
    drawRightText(
      page,
      tr.value,
      rightX + halfW - 12,
      ty,
      tr.bold ? 9.8 : 8.8,
      tr.bold ? fontBold : fontNormal,
      tr.color || cDark,
    );
  });

  y = sBottom - 20;

  if (payload.piePagina && payload.piePagina !== "-") {
    ensureSpace(24);
    page.drawText(sanitizePdfText(payload.piePagina).slice(0, 95), {
      x: MARGIN_X,
      y,
      size: 8.5,
      font: fontNormal,
      color: cSlate500,
    });
  }

  const totalPages = pages.length;
  for (let i = 0; i < totalPages; i++) {
    const p = pages[i];
    p.drawLine({
      start: { x: MARGIN_X, y: 42 },
      end: { x: PAGE_W - MARGIN_X, y: 42 },
      thickness: 0.8,
      color: cBorder,
    });
    p.drawText(
      `${sanitizePdfText(payload.empresaNombre)}  -  Emitido con SoftCreate POS`,
      {
        x: MARGIN_X,
        y: 26,
        size: 8,
        font: fontBold,
        color: cSlate500,
      },
    );
    drawRightText(
      p,
      `Página ${i + 1} de ${totalPages}`,
      PAGE_W - MARGIN_X,
      26,
      8,
      fontBold,
      cSlate500,
    );
  }

  return await pdfDoc.save();
}

export function buildTicketVentaEmailHtml(
  payload: TicketVentaCorreoPayload,
): string {
  const fmt = (val: unknown) =>
    formatMoney(val, payload.simboloMoneda, payload.currency);
  const filasProductos = payload.productos
    .map(
      (p) => `
      <tr>
        <td style="padding: 8px 6px; border-bottom: 1px solid #f1f5f9; text-align: center; color: #0f172a; font-weight: 600; font-size: 13.5px;">${escapeHtml(p.cantidad)}</td>
        <td style="padding: 8px 6px; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-size: 13.5px;">${escapeHtml(p.descripcion)}</td>
        <td style="padding: 8px 6px; border-bottom: 1px solid #f1f5f9; text-align: right; color: #475569; font-size: 13.5px;">${escapeHtml(fmt(p.precio_venta))}</td>
        <td style="padding: 8px 6px; border-bottom: 1px solid #f1f5f9; text-align: right; color: #0f172a; font-weight: 600; font-size: 13.5px;">${escapeHtml(fmt(p.subtotal))}</td>
      </tr>`,
    )
    .join("");

  const filasPagos = (payload.formasPago || [])
    .map(
      (fp) => `
      <tr>
        <td style="padding: 5px 0; color: #475569; font-size: 13.5px;">${escapeHtml(fp.metodo)}</td>
        <td style="padding: 5px 0; text-align: right; color: #0f172a; font-weight: 600; font-size: 13.5px;">${escapeHtml(fmt(fp.monto))}</td>
      </tr>`,
    )
    .join("");

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
  </head>
  <body style="font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px 12px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0;">
      <div style="height: 6px; background-color: #0f172a;"></div>
      <div style="padding: 24px 28px 18px; border-bottom: 1px solid #e2e8f0; text-align: center;">
        <div style="font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 4px;">${escapeHtml(payload.empresaNombre)}</div>
        <div style="font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin-bottom: 10px;">
          ${escapeHtml(payload.nombreComprobante)} No. ${escapeHtml(payload.nroComprobante)}
        </div>
        <span style="display: inline-block; background-color: #dcfce7; color: #15803d; font-weight: 700; font-size: 12px; padding: 5px 14px; border-radius: 999px;">
          TOTAL: ${escapeHtml(fmt(payload.montoTotal))}
        </span>
      </div>
      <div style="padding: 24px 28px;">
        <p style="color: #1e293b; font-size: 14.5px; margin-top: 0; line-height: 1.5;">
          Hola, <strong>${escapeHtml(payload.nombreCliente)}</strong>. Adjunto encontrarás en PDF tu comprobante de compra emitido el <strong>${escapeHtml(payload.fecha)} ${escapeHtml(payload.hora)}</strong>.
        </p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="background-color: #f8fafc; border-bottom: 1px solid #e2e8f0;">
              <th style="padding: 8px 6px; text-align: center; font-size: 11.5px; color: #64748b;">CANT</th>
              <th style="padding: 8px 6px; text-align: left; font-size: 11.5px; color: #64748b;">PRODUCTO</th>
              <th style="padding: 8px 6px; text-align: right; font-size: 11.5px; color: #64748b;">V. UNIT</th>
              <th style="padding: 8px 6px; text-align: right; font-size: 11.5px; color: #64748b;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${filasProductos}
          </tbody>
        </table>
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; margin: 16px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 5px 0; color: #475569; font-size: 13.5px;">Subtotal:</td>
              <td style="padding: 5px 0; text-align: right; color: #0f172a; font-weight: 600; font-size: 13.5px;">${escapeHtml(fmt(payload.subtotal))}</td>
            </tr>
            ${
              payload.descuentoValor > 0
                ? `<tr>
                    <td style="padding: 5px 0; color: #b91c1c; font-size: 13.5px; font-weight: 600;">${payload.descuentoPorcentaje > 0 ? `Descuento (${payload.descuentoPorcentaje}%):` : "Descuento:"}</td>
                    <td style="padding: 5px 0; text-align: right; color: #b91c1c; font-weight: 700; font-size: 13.5px;">- ${escapeHtml(fmt(payload.descuentoValor))}</td>
                  </tr>`
                : ""
            }
            <tr>
              <td style="padding: 8px 0 4px; border-top: 1px solid #e2e8f0; color: #0f172a; font-size: 15px; font-weight: 700;">Total venta:</td>
              <td style="padding: 8px 0 4px; border-top: 1px solid #e2e8f0; text-align: right; color: #0f172a; font-size: 16px; font-weight: 800;">${escapeHtml(fmt(payload.montoTotal))}</td>
            </tr>
            ${
              payload.montoAnticipoAplicado > 0
                ? `<tr>
                    <td style="padding: 5px 0; color: #6d28d9; font-size: 13.5px; font-weight: 600;">Anticipo aplicado:</td>
                    <td style="padding: 5px 0; text-align: right; color: #6d28d9; font-weight: 700; font-size: 13.5px;">- ${escapeHtml(fmt(payload.montoAnticipoAplicado))}</td>
                  </tr>
                  <tr>
                    <td style="padding: 6px 0 2px; color: #15803d; font-size: 14px; font-weight: 700;">Saldo pagado hoy:</td>
                    <td style="padding: 6px 0 2px; text-align: right; color: #15803d; font-size: 15px; font-weight: 800;">${escapeHtml(fmt(payload.saldoPagadoHoy))}</td>
                  </tr>`
                : ""
            }
          </table>
        </div>
        ${
          filasPagos || payload.vuelto > 0
            ? `<div style="margin: 14px 0;">
                <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Detalle de pago</div>
                <table style="width: 100%; border-collapse: collapse;">
                  ${filasPagos}
                  ${
                    payload.vuelto > 0
                      ? `<tr>
                          <td style="padding: 5px 0; color: #475569; font-size: 13.5px;">Cambio / Vuelto</td>
                          <td style="padding: 5px 0; text-align: right; color: #0f172a; font-weight: 600; font-size: 13.5px;">${escapeHtml(fmt(payload.vuelto))}</td>
                        </tr>`
                      : ""
                  }
                </table>
              </div>`
            : ""
        }
        <p style="color: #64748b; font-size: 13px; margin: 16px 0 0;">
          ${escapeHtml(payload.piePagina || "Gracias por su compra.")}
        </p>
      </div>
      <div style="background-color: #f8fafc; padding: 14px 28px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; font-size: 12px; margin: 0;">
          <strong>${escapeHtml(payload.empresaNombre)}</strong> &nbsp;|&nbsp; Enviado con SoftCreate POS
        </p>
      </div>
    </div>
  </body>
  </html>
  `;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 405,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";

    const authHeader = String(req.headers.get("authorization") || "").trim();
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return new Response(
        JSON.stringify({ error: "Sesión no autenticada." }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        },
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const body = await req.json().catch(() => ({}));

    const idVenta = Number(body?.id_venta);
    const idEmpresa = Number(body?.id_empresa);
    const correoDestino = String(body?.correo_destino || "").trim();
    const dryRun = Boolean(body?.dry_run || body?.simular);

    const isServiceRoleCall = Boolean(
      serviceRoleKey && token === serviceRoleKey,
    );
    let authUserId = "";

    if (!isServiceRoleCall) {
      const { data: userData, error: authErr } =
        await supabase.auth.getUser(token);
      if (authErr || !userData?.user?.id) {
        return new Response(
          JSON.stringify({ error: "Token de sesión inválido o expirado." }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 401,
          },
        );
      }
      authUserId = userData.user.id;
    }

    if (!idVenta || !Number.isFinite(idVenta) || idVenta <= 0) {
      return new Response(
        JSON.stringify({ error: "Falta un id_venta válido." }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        },
      );
    }

    if (!idEmpresa || !Number.isFinite(idEmpresa) || idEmpresa <= 0) {
      return new Response(
        JSON.stringify({ error: "Falta un id_empresa válido." }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        },
      );
    }

    if (!EMAIL_REGEX.test(correoDestino)) {
      return new Response(
        JSON.stringify({ error: "El correo destino no tiene un formato válido." }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        },
      );
    }

    if (!isServiceRoleCall) {
      const { data: usuarioRow } = await supabase
        .from("usuarios")
        .select("id")
        .eq("id_auth", authUserId)
        .maybeSingle();

      if (!usuarioRow?.id) {
        return new Response(
          JSON.stringify({ error: "Usuario no autorizado para esta empresa." }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 403,
          },
        );
      }

      const [resEmpOwner, resAsig] = await Promise.all([
        supabase
          .from("empresa")
          .select("id")
          .eq("id", idEmpresa)
          .eq("id_usuario", usuarioRow.id)
          .maybeSingle(),
        supabase
          .from("asignacion_sucursal")
          .select("id, sucursales!inner(id_empresa)")
          .eq("id_usuario", usuarioRow.id)
          .eq("sucursales.id_empresa", idEmpresa)
          .limit(1),
      ]);

      const perteneceEmpresa = Boolean(
        resEmpOwner.data?.id ||
          (Array.isArray(resAsig.data) && resAsig.data.length > 0),
      );
      if (!perteneceEmpresa) {
        return new Response(
          JSON.stringify({
            error: "No tienes permisos sobre la empresa solicitada.",
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 403,
          },
        );
      }
    }

    const [resVentaRpc, resEmpresa, resMovs] = await Promise.all([
      supabase.rpc("mostrar_venta_completa_por_id", { _id_venta: idVenta }),
      supabase
        .from("empresa")
        .select(
          "id, nombre, id_fiscal, direccion_fiscal, telefono_celular, pais, pie_pagina_ticket, currency, simbolo_moneda",
        )
        .eq("id", idEmpresa)
        .maybeSingle(),
      supabase
        .from("movimientos_caja")
        .select("descripcion")
        .eq("id_venta", idVenta)
        .limit(1),
    ]);

    if (resVentaRpc.error) throw resVentaRpc.error;
    const venta = resVentaRpc.data;
    if (!venta || Number(venta.id_empresa) !== idEmpresa) {
      return new Response(
        JSON.stringify({
          error: "Venta no encontrada o no pertenece a la empresa indicada.",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 404,
        },
      );
    }

    const productos = Array.isArray(venta.productos)
      ? venta.productos.map((p: any) => ({
          cantidad: Number(p?.cantidad) || 0,
          descripcion: String(p?.descripcion || "-"),
          precio_venta: Number(p?.precio_venta) || 0,
          subtotal:
            Number(p?.subtotal) ||
            (Number(p?.precio_venta) || 0) * (Number(p?.cantidad) || 0),
        }))
      : [];

    const sumaProductos =
      Math.round(
        (productos.reduce((acc: number, p: any) => acc + p.subtotal, 0) +
          Number.EPSILON) *
          100,
      ) / 100;
    const montoTotal = Number(venta.monto_total) || 0;
    const descuentoValor =
      sumaProductos > montoTotal + 0.01
        ? Math.round((sumaProductos - montoTotal + Number.EPSILON) * 100) / 100
        : 0;
    const subtotal = descuentoValor > 0 ? sumaProductos : montoTotal;

    let descuentoPorcentaje = 0;
    const descMov = String(resMovs.data?.[0]?.descripcion || "");
    const matchPct = descMov.match(/Descuento tipo porcentaje:\s*([\d.,]+)%/i);
    if (matchPct) {
      const parsed = parseFloat(matchPct[1].replace(",", "."));
      if (!isNaN(parsed) && parsed > 0) descuentoPorcentaje = parsed;
    }

    const montoAnticipoAplicado = Math.max(
      0,
      Number(venta.monto_anticipo_aplicado) || 0,
    );
    const saldoPagadoHoy = Math.max(
      0,
      Math.round((montoTotal - montoAnticipoAplicado + Number.EPSILON) * 100) /
        100,
    );

    const formasPago = Array.isArray(venta.formas_pago)
      ? venta.formas_pago.map((fp: any) => ({
          metodo: String(fp?.metodo || "Pago"),
          monto: Number(fp?.monto) || 0,
        }))
      : [];

    const empData = resEmpresa.data || {};
    const payload: TicketVentaCorreoPayload = {
      idEmpresa,
      empresaNombre: String(
        venta.nombre_empresa || empData.nombre || "SoftCreate POS",
      ),
      empresaIdFiscal: String(empData.id_fiscal || ""),
      empresaDireccion: String(
        venta.direccion_empresa || empData.direccion_fiscal || "",
      ),
      empresaTelefono: String(venta.telefono || empData.telefono_celular || ""),
      empresaPais: String(venta.pais || empData.pais || ""),
      piePagina: String(
        venta.pie_pagina || empData.pie_pagina_ticket || "Gracias por su compra",
      ),
      simboloMoneda: String(empData.simbolo_moneda || "$"),
      currency: String(empData.currency || "COP"),
      nombreComprobante: String(venta.nombre_comprobante || "Comprobante"),
      nroComprobante: String(venta.nro_comprobante || idVenta),
      fecha: String(venta.fecha || ""),
      hora: String(venta.hora || ""),
      nombreUsuario: String(venta.nombre_usuario || "-"),
      nombreComisionista:
        idEmpresa === 7382 &&
        venta.nombre_comisionista &&
        venta.nombre_comisionista !== "-"
          ? String(venta.nombre_comisionista)
          : null,
      nombreCliente: String(venta.nombre_cliente || "Cliente"),
      ccCliente: String(venta.cc || "-"),
      direccionCliente: String(venta.direccion_cliente || "-"),
      correoDestino,
      productos,
      subtotal,
      descuentoValor,
      descuentoPorcentaje,
      montoTotal,
      montoAnticipoAplicado,
      saldoPagadoHoy,
      formasPago,
      vuelto: Number(venta.vuelto) || 0,
    };

    const pdfBytes = await buildTicketVentaPdf(payload);
    const htmlBody = buildTicketVentaEmailHtml(payload);
    const safeComp = sanitizePdfText(payload.nroComprobante)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .replace(/_+/g, "_");
    const filename = `Comprobante_${safeComp}.pdf`;

    if (dryRun) {
      return new Response(
        JSON.stringify({
          ok: true,
          simulado: true,
          correo_destino: correoDestino,
          filename,
          pdf_bytes_length: pdfBytes.byteLength,
          pdf_header: new TextDecoder().decode(pdfBytes.subarray(0, 8)),
          monto_total: payload.montoTotal,
          descuento_valor: payload.descuentoValor,
          monto_anticipo_aplicado: payload.montoAnticipoAplicado,
          saldo_pagado_hoy: payload.saldoPagadoHoy,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        },
      );
    }

    if (!resendKey) {
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY no configurada en el servidor." }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        },
      );
    }

    const resEmail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "SoftCreate POS <facturacion@softcreatepos.com>",
        to: correoDestino,
        subject: `${payload.nombreComprobante} ${payload.nroComprobante} | ${payload.empresaNombre}`,
        html: htmlBody,
        attachments: [
          {
            filename,
            content: uint8ArrayToBase64(pdfBytes),
          },
        ],
      }),
    });

    if (!resEmail.ok) {
      const errText = await resEmail.text().catch(() => "");
      return new Response(
        JSON.stringify({
          error: `Error enviando correo con Resend: ${errText}`,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500,
        },
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        correo_destino: correoDestino,
        filename,
        message: `Factura enviada correctamente a ${correoDestino}`,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || "Error interno" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      },
    );
  }
});

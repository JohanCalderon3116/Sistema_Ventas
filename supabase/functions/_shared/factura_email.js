import {
  formatCOP,
  formatDateOnly,
  PLANES_SUSCRIPCION,
} from "./billing_engine.js";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatColombianPhoneDisplay(rawPhone) {
  const digits = String(rawPhone || "573163511784").replace(/\D/g, "");
  const local10 = digits.length >= 10 ? digits.slice(-10) : "3163511784";
  return `${local10.slice(0, 3)} ${local10.slice(3, 6)} ${local10.slice(6)}`;
}

function normalizeWaPhone(rawPhone) {
  const digits = String(rawPhone || "573163511784").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("3")) return `57${digits}`;
  return digits.length >= 10 ? digits : "573163511784";
}

export function buildFacturaEmailHtml({
  emp = {},
  numeroFactura = "",
  tipoEvento = "emitir_y_enviar_dia_20",
  logoPublicUrl = "",
  nequiDestino = "3116025328",
  veronicaPhone = "573163511784",
} = {}) {
  const isAvisoLimiteDia1 = tipoEvento === "aviso_limite_dia_1";
  const isCorteDia2 =
    tipoEvento === "corte_servicio_dia_2" ||
    tipoEvento === "alerta_suspension_dia_2";
  const isCorreccionFavorable = tipoEvento === "correccion_favorable";
  const esMesGratis = Boolean(emp.esMesGratis);
  const planKey = emp.planFacturado || emp.plan || "mensual";
  const planInfo = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const esPlanMensual = planKey === "mensual";

  const nombreEmpresa = escapeHtml(emp.nombre || "Cliente SoftCreate");
  const numFactSafe = escapeHtml(numeroFactura || "");
  const mesFacturado = String(
    emp.mesFacturado || emp.desglose?.mesFacturadoNombre || "",
  ).trim();
  const mesFacturadoSafe = escapeHtml(mesFacturado);
  const fechaCreacionStr = escapeHtml(emp.fechaCreacionStr || "");
  const nivelFlujo = escapeHtml(
    emp.nivelFlujo || emp.desglose?.nivelFlujo || "Flujo Comercial",
  );
  const desglose = emp.desglose || emp.desglose_json || {};
  const correccion = desglose.correccion_factura || null;
  const componentesSuma = Array.isArray(desglose.componentes_suma)
    ? desglose.componentes_suma
    : [];

  const tarifaMensual = Number(
    emp.tarifaMensualCalculada ??
      emp.tarifa_mensual_cop ??
      emp.totalAPagar ??
      0,
  );
  const totalAPagar = Number(emp.totalAPagar ?? emp.total_cop ?? 0);
  const descuentoCop = Number(
    emp.descuentoCop ?? emp.descuentoMesGratis ?? emp.descuento_cop ?? 0,
  );
  const descuentoPct = Number(emp.descuentoPct ?? emp.descuento_pct ?? 0);
  const pesoEntero = Math.ceil(totalAPagar);

  const nequiSafe = escapeHtml(nequiDestino || "3116025328");
  const waDigits = normalizeWaPhone(veronicaPhone);
  const waDisplay = formatColombianPhoneDisplay(waDigits);
  const waPrefill = encodeURIComponent(
    `Hola Verónica, envío mi comprobante de pago de la factura ${numeroFactura || ""} (${emp.nombre || ""})`.trim(),
  );
  const veronicaWaLink = `https://wa.me/${waDigits}?text=${waPrefill}`;
  const veronicaWaDirect = `https://wa.me/${waDigits}`;

  const topColor = isCorteDia2
    ? "#dc2626"
    : isAvisoLimiteDia1
      ? "#d97706"
      : isCorreccionFavorable || esMesGratis
        ? "#15803d"
        : "#0f172a";
  const badgeBgHtml = isCorteDia2
    ? "#fee2e2"
    : isAvisoLimiteDia1
      ? "#fef3c7"
      : isCorreccionFavorable || esMesGratis
        ? "#dcfce7"
        : "#dbeafe";
  const badgeColorHtml = isCorteDia2
    ? "#b91c1c"
    : isAvisoLimiteDia1
      ? "#b45309"
      : isCorreccionFavorable || esMesGratis
        ? "#15803d"
        : "#1d4ed8";

  const headerSubtitle = isCorreccionFavorable
    ? "Factura Corregida a tu Favor (Rango $100.000 - $200.000 COP)"
    : esPlanMensual
      ? "Factura de Suscripción Mensual (Rango $100.000 - $200.000 COP)"
      : `Factura de Suscripción — Plan ${escapeHtml(planInfo.nombre)}`;

  const badgeTextHtml = isCorteDia2
    ? `CORTE AUTOMÁTICO DÍA 2 — TOTAL A PAGAR: ${formatCOP(totalAPagar, { incluirCentavos: true })} COP`
    : isAvisoLimiteDia1
      ? `ÚLTIMAS 24 HORAS (DÍA 1) — TOTAL A PAGAR: ${formatCOP(totalAPagar, { incluirCentavos: true })} COP`
      : isCorreccionFavorable
        ? `CORRECCIÓN FAVORABLE — NUEVO TOTAL: ${formatCOP(totalAPagar, { incluirCentavos: true })} COP`
        : esMesGratis
          ? "PRIMER MES GRATIS DE BIENVENIDA — TOTAL A PAGAR: $ 0,00 COP"
          : esPlanMensual
            ? `SUSCRIPCIÓN MENSUAL — TOTAL A PAGAR: ${formatCOP(totalAPagar, { incluirCentavos: true })} COP`
            : `PLAN ${escapeHtml(planInfo.nombre).toUpperCase()} — TOTAL A PAGAR: ${formatCOP(totalAPagar, { incluirCentavos: true })} COP`;

  const conceptoLabel = esPlanMensual
    ? `Valor mensualidad (${nivelFlujo}):`
    : `Plan ${escapeHtml(planInfo.nombre)} (${planInfo.meses} meses · base ${formatCOP(tarifaMensual, { incluirCentavos: true })}/mes):`;
  const conceptoValor = esPlanMensual
    ? `${formatCOP(tarifaMensual, { incluirCentavos: true })} COP`
    : `${formatCOP(tarifaMensual * planInfo.meses, { incluirCentavos: true })} COP`;

  const fechaLimiteTexto = esMesGratis
    ? "No aplica (Mes Gratis)"
    : isCorteDia2
      ? "Vencida (Corte automático activo hoy día 2)"
      : isAvisoLimiteDia1
        ? "Hoy día 1 (Corte automático mañana día 2)"
        : "Día 1 del mes (corte automático día 2)";

  const filasSumaHtml =
    componentesSuma.length > 0
      ? componentesSuma
          .map(
            (c, idx) => `<tr>
              <td style="padding: 4px 0; color: #475569; font-size: 13px;">${idx === 0 ? "" : "+ "}${escapeHtml(c.label)}${c.consumo_texto ? ` <span style="color:#64748b;">(${escapeHtml(c.consumo_texto)})</span>` : ""}</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a; font-size: 13px; font-weight: 600;">${formatCOP(c.valor_cop, { incluirCentavos: true })}</td>
            </tr>`,
          )
          .join("")
      : "";

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
  </head>
  <body style="font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px 12px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0;">

      <div style="height: 6px; background-color: ${topColor};"></div>

      <div style="padding: 28px 30px 20px; border-bottom: 1px solid #e2e8f0; text-align: center; background-color: #ffffff;">
        ${
          logoPublicUrl
            ? `<img src="${escapeHtml(logoPublicUrl)}" width="185" alt="SoftCreate" style="display: block; margin: 0 auto 12px; max-width: 185px; height: auto;" />`
            : `<div style="font-size: 24px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">SoftCreate</div>`
        }
        <div style="font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; margin-bottom: 10px;">
          ${headerSubtitle}
        </div>
        <span style="display: inline-block; background-color: ${badgeBgHtml}; color: ${badgeColorHtml}; font-weight: 700; font-size: 12px; padding: 6px 14px; border-radius: 999px;">
          ${badgeTextHtml}
        </span>
      </div>

      <div style="padding: 28px 30px;">
        <p style="color: #1e293b; font-size: 15.5px; margin-top: 0; line-height: 1.5;">
          Hola, <strong>${nombreEmpresa}</strong>,
        </p>
        ${
          isCorreccionFavorable
            ? `<p style="color: #166534; font-size: 14.5px; line-height: 1.6; background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px 14px; border-radius: 4px;">
                <strong>¡Buenas noticias! Corrección favorable aplicada:</strong> Actualizamos nuestro esquema de tarifas al nuevo rango de <strong>$ 100.000 a $ 200.000 COP</strong> calculado al centavo sobre tu consumo real en base de datos. Tu factura <strong>${numFactSafe}</strong>${mesFacturadoSafe ? ` (${mesFacturadoSafe})` : ""} bajó${correccion?.total_anterior_cop ? ` de <strong>${formatCOP(correccion.total_anterior_cop, { incluirCentavos: true })} COP</strong> a <strong>${formatCOP(totalAPagar, { incluirCentavos: true })} COP</strong> (ahorro de <strong>${formatCOP(correccion.ahorro_cop, { incluirCentavos: true })} COP</strong>)` : ` a <strong>${formatCOP(totalAPagar, { incluirCentavos: true })} COP</strong>`}. Adjunto encontrarás tu nuevo PDF actualizado.
              </p>`
            : isCorteDia2
              ? `<p style="color: #991b1b; font-size: 14.5px; line-height: 1.6; background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 12px 14px; border-radius: 4px;">
                  <strong>Corte automático activo:</strong> La fecha límite de pago (día 1) venció para tu factura <strong>${numFactSafe}</strong>${mesFacturadoSafe ? ` (${mesFacturadoSafe})` : ""} y hoy día 2 tu acceso a SoftCreate POS quedó suspendido temporalmente. Envíanos tu comprobante por WhatsApp a <strong>Verónica</strong> (<a href="${veronicaWaLink}" style="color: #b91c1c; font-weight: 700; text-decoration: underline;">${waDisplay}</a>) para reactivar el sistema automáticamente al instante.
                </p>`
              : isAvisoLimiteDia1
                ? `<p style="color: #92400e; font-size: 14.5px; line-height: 1.6; background-color: #fffbeb; border-left: 4px solid #d97706; padding: 12px 14px; border-radius: 4px;">
                    <strong>Últimas 24 horas:</strong> Hoy día 1 es tu fecha límite de pago para la factura <strong>${numFactSafe}</strong>${mesFacturadoSafe ? ` (${mesFacturadoSafe})` : ""}. Si no registramos tu pago hoy, el servicio será <strong>cortado automáticamente mañana día 2</strong>. Envíanos tu comprobante por WhatsApp a <strong>Verónica</strong> (<a href="${veronicaWaLink}" style="color: #b45309; font-weight: 700; text-decoration: underline;">${waDisplay}</a>).
                  </p>`
                : esMesGratis
                  ? `<p style="color: #334155; font-size: 14.5px; line-height: 1.6;">
                      ¡Gracias por unirte a <strong>SoftCreate POS</strong>! Te enviamos el resumen de tu suscripción mensual${numFactSafe ? ` (<strong>${numFactSafe}</strong>)` : ""}. Como tu empresa fue registrada recientemente${fechaCreacionStr ? ` (<strong>${fechaCreacionStr}</strong>)` : ""}, <strong>este primer mes es totalmente GRATIS</strong> y no debes realizar ningún pago.
                    </p>`
                  : `<p style="color: #334155; font-size: 14.5px; line-height: 1.6;">
                      Esperamos que estés teniendo un excelente mes de ventas. Adjunto a este correo encontrarás la factura${numFactSafe ? ` <strong>${numFactSafe}</strong>` : ""} en formato PDF correspondiente a la mensualidad de tu sistema <strong>SoftCreate POS</strong>${mesFacturadoSafe ? ` (${mesFacturadoSafe})` : ""}, calculada al centavo según el consumo real de base de datos de tu negocio (rango $ 100.000 a $ 200.000 COP).
                    </p>`
        }

        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px 20px; margin: 22px 0;">
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 12px;">
            Resumen y Suma Exacta de tu Factura
          </div>
          <table style="width: 100%; border-collapse: collapse;">
            ${
              filasSumaHtml ||
              `<tr>
                <td style="padding: 6px 0; color: #475569; font-size: 14px;">${conceptoLabel}</td>
                <td style="padding: 6px 0; text-align: right; color: #0f172a; font-size: 14.5px; font-weight: 600;">${conceptoValor}</td>
              </tr>`
            }
            ${
              esMesGratis || descuentoCop > 0
                ? `<tr>
                    <td style="padding: 6px 0; color: #15803d; font-size: 14px; font-weight: 600;">${esMesGratis ? "Beneficio Primer Mes Gratis (-100%):" : `Descuento Plan (${descuentoPct}%):`}</td>
                    <td style="padding: 6px 0; text-align: right; color: #15803d; font-size: 14.5px; font-weight: 700;">- ${formatCOP(esMesGratis ? descuentoCop || tarifaMensual : descuentoCop, { incluirCentavos: true })} COP</td>
                  </tr>`
                : ""
            }
            <tr>
              <td style="padding: 10px 0 4px; border-top: 1px solid #e2e8f0; color: #0f172a; font-size: 15px; font-weight: 700;">Total a pagar:</td>
              <td style="padding: 10px 0 4px; border-top: 1px solid #e2e8f0; text-align: right; color: ${esMesGratis ? "#15803d" : "#2563eb"}; font-size: 18px; font-weight: 800;">
                ${formatCOP(totalAPagar, { incluirCentavos: true })} COP
              </td>
            </tr>
            <tr>
              <td style="padding-top: 6px; color: #64748b; font-size: 13px;">Fecha límite de pago:</td>
              <td style="padding-top: 6px; text-align: right; color: ${esMesGratis ? "#15803d" : "#dc2626"}; font-size: 13px; font-weight: 700;">
                ${fechaLimiteTexto}
              </td>
            </tr>
          </table>
        </div>

        ${
          esMesGratis
            ? `<div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 14px 16px; border-radius: 4px; color: #166534; font-size: 13.5px; line-height: 1.5;">
                <strong>Nota importante:</strong> No tienes que realizar ningún pago este mes. Disfruta todas las funciones de <strong>SoftCreate POS</strong>; tu facturación normal comenzará a partir del segundo mes.
              </div>`
            : `<h3 style="color: #0f172a; font-size: 15px; margin-bottom: 10px;">Medios de pago autorizados:</h3>
              <ul style="color: #334155; font-size: 14px; line-height: 1.6; padding-left: 20px; margin-bottom: 16px;">
                <li style="margin-bottom: 6px;"><strong>Nequi / Corresponsal Bancolombia (Depósito a Nequi):</strong> ${nequiSafe} (titular <strong>Johan Calderón</strong>)</li>
                <li style="margin-bottom: 6px;"><strong>Redondeo bancario:</strong> Si tu canal no admite centavos, puedes transferir redondeando al peso entero (<strong>${formatCOP(pesoEntero)} COP</strong>) y el saldo quedará en $ 0.</li>
                <li style="margin-bottom: 6px;"><strong>Efectivo:</strong> Pago presencial (entrega personal)</li>
                <li><strong>Enviar comprobante:</strong> Escríbele a <strong>Verónica</strong> al WhatsApp <a href="${veronicaWaLink}" style="color: #2563eb; font-weight: 700; text-decoration: underline;">${waDisplay}</a> para validar tu pago y recibir tu factura con sello <strong>PAGADO</strong>.</li>
              </ul>`
        }

        <p style="color: #64748b; font-size: 13.5px; line-height: 1.5; margin-top: 20px; margin-bottom: 0;">
          Para cualquier consulta, desglose tabla por tabla o soporte técnico, puedes responder a este correo o escribirle a Verónica por WhatsApp al <a href="${veronicaWaDirect}" style="color: #2563eb; font-weight: 600; text-decoration: underline;">${waDisplay}</a>.
        </p>
      </div>

      <div style="background-color: #f8fafc; padding: 18px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; font-size: 12.5px; margin: 0; line-height: 1.5;">
          <strong>SoftCreate POS</strong> — Tecnología para hacer crecer tu negocio.<br>
          Pasto, Colombia.
        </p>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function buildFacturaPagadaEmailHtml({
  empresaNombre = "Cliente SoftCreate",
  numeroFactura = "",
  mesLabel = "",
  totalCop = 0,
  metodoPago = "",
  referenciaPago = "",
  fechaPagoStr = "",
  proximoCorteStr = "",
  logoPublicUrl = "",
  veronicaPhone = "573163511784",
} = {}) {
  const nombreSafe = escapeHtml(empresaNombre);
  const numFactSafe = escapeHtml(numeroFactura);
  const mesSafe = escapeHtml(mesLabel);
  const waDigits = normalizeWaPhone(veronicaPhone);
  const waDisplay = formatColombianPhoneDisplay(waDigits);
  const veronicaWaDirect = `https://wa.me/${waDigits}`;

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
  </head>
  <body style="font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px 12px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0;">

      <div style="height: 6px; background-color: #15803d;"></div>

      <div style="padding: 28px 30px 20px; border-bottom: 1px solid #e2e8f0; text-align: center; background-color: #ffffff;">
        ${
          logoPublicUrl
            ? `<img src="${escapeHtml(logoPublicUrl)}" width="185" alt="SoftCreate" style="display: block; margin: 0 auto 12px; max-width: 185px; height: auto;" />`
            : `<div style="font-size: 24px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">SoftCreate</div>`
        }
        <div style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 10px;">
          Comprobante de Pago Confirmado
        </div>
        <span style="display: inline-block; background-color: #dcfce7; color: #15803d; font-weight: 700; font-size: 12px; padding: 6px 14px; border-radius: 999px;">
          PAGO CONFIRMADO — FACTURA CON SELLO PAGADO
        </span>
      </div>

      <div style="padding: 28px 30px;">
        <p style="color: #1e293b; font-size: 15.5px; margin-top: 0; line-height: 1.5;">
          Hola, <strong>${nombreSafe}</strong>,
        </p>
        <p style="color: #334155; font-size: 14.5px; line-height: 1.6;">
          Confirmamos el pago de tu suscripción de <strong>SoftCreate POS</strong> correspondiente a la factura <strong>${numFactSafe}</strong>${mesSafe ? ` (${mesSafe})` : ""}. Adjunto encontrarás tu factura oficial en PDF con el sello <strong>PAGADO</strong>.
        </p>

        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px 20px; margin: 22px 0;">
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 12px;">
            Resumen de tu Factura
          </div>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #475569; font-size: 14px;">Factura:</td>
              <td style="padding: 6px 0; text-align: right; color: #0f172a; font-size: 14px; font-weight: 600;">${numFactSafe}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #475569; font-size: 14px;">Método de pago:</td>
              <td style="padding: 6px 0; text-align: right; color: #0f172a; font-size: 14px; font-weight: 600;">${escapeHtml(metodoPago || "Confirmado")}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #475569; font-size: 14px;">Referencia:</td>
              <td style="padding: 6px 0; text-align: right; color: #0f172a; font-size: 14px; font-weight: 600;">${escapeHtml(referenciaPago || numFactSafe)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #475569; font-size: 14px;">Fecha de confirmación:</td>
              <td style="padding: 6px 0; text-align: right; color: #0f172a; font-size: 14px; font-weight: 600;">${escapeHtml(fechaPagoStr || formatDateOnly(new Date().toISOString()))}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0 4px; border-top: 1px solid #e2e8f0; color: #0f172a; font-size: 15px; font-weight: 700;">Total pagado:</td>
              <td style="padding: 10px 0 4px; border-top: 1px solid #e2e8f0; text-align: right; color: #15803d; font-size: 18px; font-weight: 800;">
                ${formatCOP(totalCop, { incluirCentavos: true })} COP
              </td>
            </tr>
            ${
              proximoCorteStr
                ? `<tr>
                    <td style="padding-top: 6px; color: #64748b; font-size: 13px;">Próximo corte:</td>
                    <td style="padding-top: 6px; text-align: right; color: #0f172a; font-size: 13px; font-weight: 700;">${escapeHtml(proximoCorteStr)}</td>
                  </tr>`
                : ""
            }
          </table>
        </div>

        <p style="color: #64748b; font-size: 13.5px; line-height: 1.5; margin-top: 20px; margin-bottom: 0;">
          Para cualquier consulta o soporte técnico, puedes responder directamente a este correo o escribirle a Verónica por WhatsApp al <a href="${veronicaWaDirect}" style="color: #2563eb; font-weight: 600; text-decoration: underline;">${waDisplay}</a>.
        </p>
      </div>

      <div style="background-color: #f8fafc; padding: 18px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="color: #64748b; font-size: 12.5px; margin: 0; line-height: 1.5;">
          <strong>SoftCreate POS</strong> — Tecnología para hacer crecer tu negocio.<br>
          Pasto, Colombia.
        </p>
      </div>
    </div>
  </body>
  </html>
  `;
}

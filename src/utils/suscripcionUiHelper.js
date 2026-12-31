export function formatearMontoCop(valor) {
  const raw = Number(valor) || 0;
  const totalCentavos = Math.round((Math.abs(raw) + 1e-9) * 100);
  const pesos = Math.floor(totalCentavos / 100);
  const centavos = totalCentavos % 100;
  const miles = pesos.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sufijo = centavos > 0 ? `,${String(centavos).padStart(2, "0")}` : "";
  return `${raw < 0 && totalCentavos > 0 ? "-" : ""}$ ${miles}${sufijo} COP`;
}

export function formatearTelefonoDisplay(telefono) {
  const digitos = String(telefono || "3163511784")
    .replace(/\D/g, "")
    .slice(-10);
  if (digitos.length !== 10) return "316 351 1784";
  return `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}`;
}

export function construirLinkWhatsappVeronica(estadoSuscripcion) {
  const digitos = String(estadoSuscripcion?.whatsapp_veronica || "3163511784")
    .replace(/\D/g, "")
    .slice(-10);
  const numeroE164 = `57${digitos.length === 10 ? digitos : "3163511784"}`;
  const factura = estadoSuscripcion?.numero_factura || "";
  const empresa = estadoSuscripcion?.nombre_empresa || "";
  const monto = formatearMontoCop(estadoSuscripcion?.saldo_pendiente_cop || 0);
  const texto =
    `Hola Verónica, envío mi soporte de pago de la factura ${factura} (${empresa}) por ${monto}`.trim();
  return `https://wa.me/${numeroE164}?text=${encodeURIComponent(texto)}`;
}

export function construirMensajeAviso24h(estadoSuscripcion) {
  const factura = estadoSuscripcion?.numero_factura || "pendiente";
  const monto = formatearMontoCop(estadoSuscripcion?.saldo_pendiente_cop || 0);
  const telefonoDisplay = formatearTelefonoDisplay(
    estadoSuscripcion?.whatsapp_veronica,
  );
  return `Hoy día 1 es tu fecha límite de pago. Tienes 24 horas para pagar tu factura ${factura} (${monto}) y enviar el soporte a Verónica (${telefonoDisplay}) o tu servicio será cortado mañana día 2.`;
}

export function construirNotificacionesSuscripcion(estadoSuscripcion) {
  if (estadoSuscripcion?.estado_acceso !== "aviso_24h") {
    return [];
  }
  return [
    {
      id: `aviso-24h-${estadoSuscripcion?.numero_factura || "suscripcion"}`,
      tipo: "alerta_pago",
      titulo: "Fecha límite de pago (Día 1)",
      mensaje: construirMensajeAviso24h(estadoSuscripcion),
      whatsappUrl: construirLinkWhatsappVeronica(estadoSuscripcion),
    },
  ];
}

export function claveAvisoSesion(estadoSuscripcion) {
  return `softcreate_aviso_24h_cerrado_${estadoSuscripcion?.id_empresa || "0"}_${estadoSuscripcion?.numero_factura || "sin_factura"}`;
}

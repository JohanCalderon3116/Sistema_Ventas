export const redondearMonto = (valor) => {
  const num = Number(valor) || 0;
  return Math.round(num * 100) / 100;
};

export const esMetodoPermitidoSinCreditoNiMixto = (nombre) => {
  const norm = String(nombre || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!norm || norm === "-") return false;
  return norm !== "mixto" && norm !== "credito";
};

export const esMetodoEfectivo = (nombre) => {
  return (
    String(nombre || "")
      .trim()
      .toLowerCase() === "efectivo"
  );
};

export const calcularCobroConAnticipo = ({
  totalAPagar,
  anticipoDisponible,
  usarAnticipo,
  montoSolicitado,
  valoresPago = {},
}) => {
  const totalReal = redondearMonto(Math.max(0, Number(totalAPagar) || 0));
  const disponible = redondearMonto(
    Math.max(0, Number(anticipoDisponible) || 0),
  );
  const maxAplicable = redondearMonto(Math.min(disponible, totalReal));
  const solicitado = Number(montoSolicitado);
  const anticipoAplicado =
    usarAnticipo &&
    disponible > 0 &&
    !Number.isNaN(solicitado) &&
    solicitado > 0
      ? redondearMonto(Math.min(solicitado, maxAplicable))
      : 0;
  const saldoACobrarHoy = redondearMonto(
    Math.max(0, totalReal - anticipoAplicado),
  );
  const saldoRestanteCliente = redondearMonto(
    Math.max(0, disponible - anticipoAplicado),
  );

  if (saldoACobrarHoy <= 0) {
    return {
      totalRealVenta: totalReal,
      anticipoAplicado,
      saldoACobrarHoy: 0,
      saldoRestanteCliente,
      vuelto: 0,
      restante: 0,
    };
  }

  const totalPagado = redondearMonto(
    Object.values(valoresPago).reduce((acc, v) => acc + (Number(v) || 0), 0),
  );
  const efectivoPagado = Number(valoresPago.Efectivo) || 0;
  const totalSinEfectivo = redondearMonto(totalPagado - efectivoPagado);

  let vuelto = 0;
  let restante = 0;
  if (totalSinEfectivo > saldoACobrarHoy) {
    vuelto = 0;
    restante = redondearMonto(saldoACobrarHoy - totalSinEfectivo);
  } else if (totalPagado >= saldoACobrarHoy) {
    const exceso = redondearMonto(totalPagado - saldoACobrarHoy);
    vuelto = efectivoPagado > 0 ? exceso : 0;
    restante = 0;
  } else {
    vuelto = 0;
    restante = redondearMonto(saldoACobrarHoy - totalPagado);
  }

  return {
    totalRealVenta: totalReal,
    anticipoAplicado,
    saldoACobrarHoy,
    saldoRestanteCliente,
    vuelto,
    restante,
  };
};

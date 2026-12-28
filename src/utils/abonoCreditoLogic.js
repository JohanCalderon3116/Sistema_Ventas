import {
  esMetodoEfectivo,
  esMetodoPermitidoSinCreditoNiMixto,
  redondearMonto,
} from "./anticiposLogic.js";

export {
  esMetodoEfectivo,
  esMetodoPermitidoSinCreditoNiMixto,
  redondearMonto,
};

export const filtrarYOrdenarMetodosAbonoCredito = (metodos = []) => {
  return (metodos || [])
    .filter((item) => esMetodoPermitidoSinCreditoNiMixto(item?.nombre))
    .sort((a, b) => {
      const aEsEfectivo = esMetodoEfectivo(a?.nombre);
      const bEsEfectivo = esMetodoEfectivo(b?.nombre);
      if (aEsEfectivo !== bEsEfectivo) {
        return aEsEfectivo ? 1 : -1;
      }
      return String(a?.nombre || "")
        .trim()
        .localeCompare(String(b?.nombre || "").trim(), "es", {
          sensitivity: "base",
        });
    });
};

export const esCreditoSeleccionadoValido = (credito) => {
  return Boolean(
    credito &&
      !Array.isArray(credito) &&
      Number.isFinite(Number(credito.id)) &&
      Number(credito.id) > 0,
  );
};

export const validarDatosAbonoCredito = ({ credito, monto, metodoPago }) => {
  if (!esCreditoSeleccionadoValido(credito)) {
    return {
      valido: false,
      error: "Selecciona un cliente con crédito válido.",
    };
  }

  if (
    !metodoPago?.id ||
    !esMetodoPermitidoSinCreditoNiMixto(metodoPago?.nombre)
  ) {
    return {
      valido: false,
      error:
        "Selecciona un método de pago válido (no se permite Crédito ni Mixto).",
    };
  }

  const montoNumerico = redondearMonto(Number(monto));
  if (!Number.isFinite(montoNumerico) || montoNumerico <= 0) {
    return {
      valido: false,
      error: "El monto del abono debe ser mayor a cero.",
    };
  }

  const saldoActual = redondearMonto(Number(credito?.saldo_actual) || 0);
  if (saldoActual <= 0) {
    return {
      valido: false,
      error: "El cliente seleccionado no tiene deuda pendiente por abonar.",
    };
  }

  if (montoNumerico > saldoActual) {
    return {
      valido: false,
      error: "El monto del abono no puede superar el saldo pendiente del cliente.",
    };
  }

  const cupoMaximo = redondearMonto(Number(credito?.cupo_maximo) || 0);
  const saldoRestante = redondearMonto(
    Math.max(0, saldoActual - montoNumerico),
  );
  const creditoDisponibleNuevo = redondearMonto(
    Math.max(0, cupoMaximo - saldoRestante),
  );

  return {
    valido: true,
    monto: montoNumerico,
    saldoAnterior: saldoActual,
    saldoRestante,
    cupoMaximo,
    creditoDisponibleNuevo,
  };
};

export const calcularResumenAbonoEnVivo = ({ credito, monto }) => {
  const tieneCredito = esCreditoSeleccionadoValido(credito);
  const cupoMaximo = tieneCredito
    ? redondearMonto(Number(credito?.cupo_maximo) || 0)
    : 0;
  const saldoActual = tieneCredito
    ? redondearMonto(Number(credito?.saldo_actual) || 0)
    : 0;
  const creditoDisponible = tieneCredito
    ? redondearMonto(
        credito?.credito_disponible !== undefined &&
          credito?.credito_disponible !== null
          ? Number(credito.credito_disponible) || 0
          : Math.max(0, cupoMaximo - saldoActual),
      )
    : 0;
  const montoRaw = Number(monto);
  const montoNumerico =
    Number.isFinite(montoRaw) && montoRaw > 0 ? redondearMonto(montoRaw) : 0;
  const excedeSaldo = tieneCredito && montoNumerico > saldoActual;
  const saldoRestante = tieneCredito
    ? redondearMonto(Math.max(0, saldoActual - montoNumerico))
    : 0;
  const disponibleDespues = tieneCredito
    ? redondearMonto(Math.max(0, cupoMaximo - saldoRestante))
    : 0;

  return {
    tieneCredito,
    cupoMaximo,
    saldoActual,
    creditoDisponible,
    montoNumerico,
    excedeSaldo,
    saldoRestante,
    disponibleDespues,
  };
};

export const construirDescripcionAbonoCreditoCaja = ({
  nombreCliente,
  nombreMetodo,
  motivo,
}) => {
  const cliente = String(nombreCliente || "Cliente").trim() || "Cliente";
  const metodo = String(nombreMetodo || "Efectivo").trim() || "Efectivo";
  const motivoLimpio = String(motivo || "").trim();
  return `Abono a crédito - ${cliente} (${metodo})${motivoLimpio ? ` - ${motivoLimpio}` : ""}`;
};

export const obtenerFechaHoraLocalActual = () => {
  const ahora = new Date();
  const offset = ahora.getTimezoneOffset() * 60000;
  return new Date(ahora - offset)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
};

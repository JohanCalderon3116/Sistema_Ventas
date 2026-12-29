import { normalizarNombreCliente } from "./facturaCorreoHelper.js";

export const redondearMontoCredito = (valor) => {
  const num = Number(valor) || 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

export const esMetodoCredito = (nombre) => {
  return (
    String(nombre || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") === "credito"
  );
};

export const esClienteGenerico = (cliente) => {
  const nombreNorm = normalizarNombreCliente(
    cliente?.nombres ?? cliente?.clientes_proveedores?.nombres,
  );
  return !nombreNorm || nombreNorm === "generico";
};

export const esCreditoAprobadoValido = (credito) => {
  if (!credito || Array.isArray(credito)) return false;
  const idCredito = Number(credito.id);
  const idCliente = Number(
    credito.id_cliente ?? credito.clientes_proveedores?.id,
  );
  if (!Number.isFinite(idCredito) || idCredito <= 0) return false;
  if (!Number.isFinite(idCliente) || idCliente <= 0) return false;
  if (credito.estado === false) return false;
  return true;
};

export const extraerClienteDesdeCredito = (credito) => {
  if (!esCreditoAprobadoValido(credito)) return null;
  const cp = credito?.clientes_proveedores || {};
  const id = Number(cp?.id ?? credito?.id_cliente) || 0;
  if (!id) return null;
  return {
    id,
    nombres: cp?.nombres || credito?.nombres || "",
    identificador_nacional: cp?.identificador_nacional ?? "-",
    direccion: cp?.direccion ?? "-",
    email: cp?.email ?? "-",
    telefono: cp?.telefono ?? "-",
    tipo: cp?.tipo || "cliente",
    id_empresa: cp?.id_empresa ?? null,
  };
};

export const buscarCreditoPorClienteId = (creditos = [], idCliente) => {
  const idNum = Number(idCliente) || 0;
  if (idNum <= 0 || !Array.isArray(creditos)) return null;
  return (
    creditos.find((item) => {
      if (!esCreditoAprobadoValido(item)) return false;
      const itemClienteId = Number(
        item?.id_cliente ?? item?.clientes_proveedores?.id,
      );
      return itemClienteId === idNum;
    }) || null
  );
};

export const obtenerCupoDisponibleReal = (credito) => {
  if (!esCreditoAprobadoValido(credito)) return 0;
  const cupoMaximo = redondearMontoCredito(Number(credito?.cupo_maximo) || 0);
  const saldoActual = redondearMontoCredito(Number(credito?.saldo_actual) || 0);
  const disponiblePorSaldo = redondearMontoCredito(
    Math.max(0, cupoMaximo - saldoActual),
  );
  if (
    credito?.credito_disponible !== undefined &&
    credito?.credito_disponible !== null
  ) {
    const disponibleColumna = redondearMontoCredito(
      Number(credito.credito_disponible) || 0,
    );
    return Math.min(disponibleColumna, disponiblePorSaldo);
  }
  return disponiblePorSaldo;
};

export const calcularResumenCreditoEnVivo = ({ credito, totalAPagar }) => {
  const tieneCredito = esCreditoAprobadoValido(credito);
  const cupoMaximo = tieneCredito
    ? redondearMontoCredito(Number(credito?.cupo_maximo) || 0)
    : 0;
  const saldoActual = tieneCredito
    ? redondearMontoCredito(Number(credito?.saldo_actual) || 0)
    : 0;
  const creditoDisponible = tieneCredito
    ? obtenerCupoDisponibleReal(credito)
    : 0;
  const totalAFiar = redondearMontoCredito(Math.max(0, Number(totalAPagar) || 0));
  const superaDisponible = tieneCredito && totalAFiar > creditoDisponible;
  const disponibleDespues = tieneCredito
    ? redondearMontoCredito(creditoDisponible - totalAFiar)
    : 0;

  return {
    tieneCredito,
    cupoMaximo,
    saldoActual,
    creditoDisponible,
    totalAFiar,
    superaDisponible,
    disponibleDespues,
  };
};

export const validarVentaCredito = ({
  credito,
  cliente,
  totalAPagar,
  creditoFresco = null,
}) => {
  if (!esCreditoAprobadoValido(credito)) {
    return {
      valido: false,
      codigo: "SIN_CREDITO",
      error: "Selecciona un cliente con crédito aprobado antes de cobrar",
    };
  }

  const clienteDesdeCredito = extraerClienteDesdeCredito(credito);
  const clienteObjetivo =
    cliente && !Array.isArray(cliente) && Number(cliente?.id) > 0
      ? cliente
      : clienteDesdeCredito;

  if (
    !clienteObjetivo ||
    !Number(clienteObjetivo.id) ||
    esClienteGenerico(clienteObjetivo) ||
    esClienteGenerico(clienteDesdeCredito)
  ) {
    return {
      valido: false,
      codigo: "CLIENTE_INVALIDO",
      error: "Selecciona un cliente con crédito aprobado antes de cobrar",
    };
  }

  const idClienteCredito = Number(
    credito.id_cliente ?? credito.clientes_proveedores?.id,
  );
  if (Number(clienteObjetivo.id) !== idClienteCredito) {
    return {
      valido: false,
      codigo: "CLIENTE_NO_COINCIDE",
      error: "Selecciona un cliente con crédito aprobado antes de cobrar",
    };
  }

  const montoFiar = redondearMontoCredito(Number(totalAPagar) || 0);
  if (montoFiar <= 0) {
    return {
      valido: false,
      codigo: "MONTO_INVALIDO",
      error: "El total de la venta a crédito debe ser mayor a cero",
    };
  }

  const disponibleActual = obtenerCupoDisponibleReal(credito);
  if (montoFiar > disponibleActual) {
    return {
      valido: false,
      codigo: "CUPO_INSUFICIENTE",
      error: "El cliente no tiene cupo de crédito disponible suficiente",
    };
  }

  if (creditoFresco !== null) {
    if (
      !esCreditoAprobadoValido(creditoFresco) ||
      Number(creditoFresco.id_cliente) !== idClienteCredito
    ) {
      return {
        valido: false,
        codigo: "CREDITO_NO_DISPONIBLE",
        error: "Selecciona un cliente con crédito aprobado antes de cobrar",
      };
    }
    const disponibleFresco = obtenerCupoDisponibleReal(creditoFresco);
    if (montoFiar > disponibleFresco) {
      return {
        valido: false,
        codigo: "CUPO_INSUFICIENTE",
        error: "El cliente no tiene cupo de crédito disponible suficiente",
      };
    }
  }

  return {
    valido: true,
    codigo: "OK",
    error: "",
    credito,
    cliente: clienteDesdeCredito
      ? { ...clienteDesdeCredito, ...clienteObjetivo }
      : clienteObjetivo,
    montoFiar,
    creditoDisponible:
      creditoFresco !== null
        ? obtenerCupoDisponibleReal(creditoFresco)
        : disponibleActual,
  };
};

export const construirPayloadMovimientoCreditoVenta = ({
  idCredito,
  idVenta,
  valor,
  observacion,
  fechaMovimiento,
}) => ({
  id_credito: Number(idCredito),
  id_venta: Number(idVenta),
  tipo_movimiento: "venta",
  valor: redondearMontoCredito(Number(valor) || 0),
  observacion: String(observacion || "").trim(),
  fecha_movimiento: fechaMovimiento,
});

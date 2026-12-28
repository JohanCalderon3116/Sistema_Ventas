const TITULOS_MOVIMIENTO_CAJA = {
  ingreso: "ENTRADA DE CAJA",
  salida: "SALIDA DE CAJA",
  apertura: "APERTURA DE CAJA",
  anticipo: "COMPROBANTE DE ANTICIPO",
  devolucion_anticipo: "DEVOLUCIÓN DE ANTICIPO",
};

const limpiarTexto = (valor, fallback = "-") => {
  if (valor === null || valor === undefined) return fallback;
  const texto = String(valor).trim();
  if (!texto || texto === "-") return fallback;
  return texto;
};

export const formatearFechaHoraExacta = (valor) => {
  if (!valor) return "-";
  const raw = String(valor).trim();
  if (!raw) return "-";

  if (/^\d{2}-\d{2}-\d{4}\s+\d{2}:\d{2}(:\d{2})?/.test(raw)) {
    return raw;
  }

  const normalized =
    raw.includes(" ") && !raw.includes("T") ? raw.replace(" ", "T") : raw;
  const fecha = new Date(normalized);
  if (Number.isNaN(fecha.getTime())) {
    return raw;
  }

  const partes = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(fecha);

  const getPart = (type) => partes.find((p) => p.type === type)?.value || "00";
  const hour = getPart("hour") === "24" ? "00" : getPart("hour");
  return `${getPart("day")}-${getPart("month")}-${getPart("year")} ${hour}:${getPart("minute")}:${getPart("second")}`;
};

export const resolverTituloMovimientoCaja = (tipoMovimiento) => {
  const norm = String(tipoMovimiento || "")
    .trim()
    .toLowerCase();
  return TITULOS_MOVIMIENTO_CAJA[norm] || "MOVIMIENTO DE CAJA";
};

export const construirDatosComprobanteMovimiento = ({
  categoria,
  movimiento,
  dataempresa,
  credito,
}) => {
  if (!movimiento) return null;

  const baseEmpresa = {
    logo:
      dataempresa?.logo && dataempresa.logo !== "-" ? dataempresa.logo : null,
    nombre_empresa: limpiarTexto(dataempresa?.nombre, "EMPRESA"),
    direccion_empresa: limpiarTexto(dataempresa?.direccion_fiscal, ""),
    pais: limpiarTexto(dataempresa?.pais, ""),
    telefono: limpiarTexto(dataempresa?.telefono_celular, ""),
    pie_pagina: limpiarTexto(
      dataempresa?.pie_pagina_ticket,
      "- - SoftCreate POS",
    ),
    currency: dataempresa?.currency || "COP",
    iso: dataempresa?.iso || "CO",
  };

  if (categoria === "caja") {
    const tipoNorm = String(movimiento.tipo_movimiento || "")
      .trim()
      .toLowerCase();
    const titulo = resolverTituloMovimientoCaja(tipoNorm);
    const fechaHora = formatearFechaHoraExacta(movimiento.fecha_movimiento);
    const monto = Number(movimiento.monto) || 0;
    const metodoPago = limpiarTexto(movimiento.metodo_pago, "Efectivo");
    const usuario = limpiarTexto(movimiento.usuario_nombre, "-");
    const sucursal = limpiarTexto(movimiento.sucursal_nombre, "-");
    const caja = limpiarTexto(movimiento.caja_nombre, "-");
    const descripcion = limpiarTexto(movimiento.descripcion, "-");

    return {
      ...baseEmpresa,
      categoria: "caja",
      titulo,
      subtitulo: "MOVIMIENTO DE CAJA",
      etiquetaMonto: "MONTO",
      fecha_hora: fechaHora,
      usuario,
      sucursal,
      caja,
      metodo_pago: metodoPago,
      monto,
      descripcion,
      pdfPayload: {
        tipo: tipoNorm,
        titulo,
        logo: baseEmpresa.logo,
        nombre_empresa: baseEmpresa.nombre_empresa,
        direccion_empresa: baseEmpresa.direccion_empresa,
        pais: baseEmpresa.pais,
        fecha: fechaHora,
        metodo_pago: metodoPago,
        usuario,
        sucursal,
        caja,
        monto,
        motivo: descripcion,
        currency: baseEmpresa.currency,
        iso: baseEmpresa.iso,
      },
    };
  }

  if (categoria === "anticipo") {
    const tipoNorm = String(movimiento.tipo_movimiento || "")
      .trim()
      .toLowerCase();
    const esDevolucion = tipoNorm === "devolucion";
    const titulo = esDevolucion
      ? "COMPROBANTE DE DEVOLUCIÓN DE ANTICIPO"
      : "COMPROBANTE DE ANTICIPO";
    const etiquetaMonto = esDevolucion ? "MONTO DEVUELTO" : "MONTO RECIBIDO";
    const fechaHora = formatearFechaHoraExacta(
      movimiento.fecha_movimiento || movimiento.fecha_iso,
    );
    const cliente = limpiarTexto(movimiento.cliente_nombre, "-");
    const usuario = limpiarTexto(movimiento.usuario_nombre, "-");
    const metodoPago = limpiarTexto(movimiento.metodo_pago, "Efectivo");
    const monto = Number(movimiento.monto) || 0;
    const saldoAnterior = Number(movimiento.saldo_anterior) || 0;
    const saldoNuevo = Number(movimiento.saldo_nuevo) || 0;
    const observacion = limpiarTexto(movimiento.observacion, "-");

    return {
      ...baseEmpresa,
      categoria: "anticipo",
      titulo,
      subtitulo: esDevolucion ? "DEVOLUCIÓN" : "ANTICIPO RECIBIDO",
      etiquetaMonto,
      fecha_hora: fechaHora,
      cliente,
      usuario,
      metodo_pago: metodoPago,
      monto,
      saldo_anterior: saldoAnterior,
      saldo_nuevo: saldoNuevo,
      observacion,
      pdfPayload: {
        tipo: esDevolucion ? "devolucion" : "anticipo",
        logo: baseEmpresa.logo,
        nombre_empresa: baseEmpresa.nombre_empresa,
        direccion_empresa: baseEmpresa.direccion_empresa,
        pais: baseEmpresa.pais,
        telefono: baseEmpresa.telefono,
        currency: baseEmpresa.currency,
        iso: baseEmpresa.iso,
        fecha: fechaHora,
        cliente,
        metodo_pago: metodoPago,
        usuario,
        monto,
        saldo_anterior: saldoAnterior,
        saldo_nuevo: saldoNuevo,
        observacion: observacion === "-" ? "" : observacion,
      },
    };
  }

  if (categoria === "abono_credito") {
    const fechaHora = formatearFechaHoraExacta(movimiento.fecha_movimiento);
    const cliente = limpiarTexto(
      credito?.clientes_proveedores?.nombres ||
        credito?.nombres ||
        movimiento.cliente_nombre,
      "-",
    );
    const monto = Number(movimiento.valor ?? movimiento.monto) || 0;
    const metodoPago = limpiarTexto(
      movimiento.metodo_pago || movimiento.metodos_pago?.nombre,
      "Efectivo",
    );
    const observacion = limpiarTexto(movimiento.observacion, "-");
    const creditoMaximo =
      credito?.cupo_maximo !== undefined && credito?.cupo_maximo !== null
        ? Number(credito.cupo_maximo)
        : null;
    const saldoActual =
      credito?.saldo_actual !== undefined && credito?.saldo_actual !== null
        ? Number(credito.saldo_actual)
        : null;

    return {
      ...baseEmpresa,
      categoria: "abono_credito",
      titulo: "ABONO A CRÉDITO",
      subtitulo: "HISTORIAL DE CRÉDITO",
      etiquetaMonto: "MONTO ABONADO",
      fecha_hora: fechaHora,
      cliente,
      metodo_pago: metodoPago,
      monto,
      observacion,
      credito_maximo_aprobado: creditoMaximo,
      saldo_actual: saldoActual,
      pdfPayload: {
        titulo: "ABONO A CRÉDITO",
        logo: baseEmpresa.logo,
        nombre_empresa: baseEmpresa.nombre_empresa,
        direccion_empresa: baseEmpresa.direccion_empresa,
        pais: baseEmpresa.pais,
        fecha: fechaHora,
        cliente,
        credito_maximo_aprobado: creditoMaximo,
        saldo_actual: saldoActual,
        monto,
        metodo_pago: metodoPago,
        motivo: observacion,
        currency: baseEmpresa.currency,
        iso: baseEmpresa.iso,
      },
    };
  }

  return null;
};

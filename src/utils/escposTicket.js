import writtenNumber from "written-number";

writtenNumber.defaults.lang = "es";

function calcularResumenDescuentoEscPos(data) {
  const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const productos = Array.isArray(data?.productos) ? data.productos : [];
  const sumaProductos = redondear(
    productos.reduce((acc, item) => {
      const linea =
        item?.subtotal ??
        item?.total ??
        (Number(item?.precio_venta) || 0) * (Number(item?.cantidad) || 0);
      return acc + (Number(linea) || 0);
    }, 0),
  );

  const montoTotal = redondear(Number(data?.monto_total) || 0);
  const descuentoExplicito = Number(data?.descuento_valor) || 0;
  const totalOriginalExplicito = Number(data?.total_original) || 0;
  const descuentoPorcentaje = Number(data?.descuento_porcentaje) || 0;

  let totalOriginal;
  let descuentoValor;

  if (descuentoExplicito > 0) {
    descuentoValor = redondear(descuentoExplicito);
    totalOriginal =
      totalOriginalExplicito > 0
        ? redondear(totalOriginalExplicito)
        : redondear(montoTotal + descuentoValor);
  } else if (sumaProductos > montoTotal + 0.01) {
    totalOriginal = sumaProductos;
    descuentoValor = redondear(sumaProductos - montoTotal);
  } else {
    totalOriginal =
      totalOriginalExplicito > 0
        ? redondear(totalOriginalExplicito)
        : montoTotal;
    descuentoValor = 0;
  }

  const hayDescuento = descuentoValor > 0;
  const descuentoTipo = !hayDescuento
    ? "ninguno"
    : descuentoPorcentaje > 0 || data?.descuento_tipo === "porcentaje"
      ? "porcentaje"
      : "dinero";

  return {
    totalOriginal,
    descuentoValor,
    descuentoPorcentaje:
      descuentoTipo === "porcentaje" ? descuentoPorcentaje : 0,
    descuentoTipo,
    montoTotal,
    hayDescuento,
  };
}

export const ANCHO_COLUMNAS_80MM = 48;

export const ESC_POS = {
  INIT: "\x1B@",
  CODEPAGE_CP858: "\x1Bt\x13",
  ALIGN_LEFT: "\x1Ba\x00",
  ALIGN_CENTER: "\x1Ba\x01",
  ALIGN_RIGHT: "\x1Ba\x02",
  BOLD_ON: "\x1BE\x01",
  BOLD_OFF: "\x1BE\x00",
  DOUBLE_ON: "\x1D!\x11",
  DOUBLE_OFF: "\x1D!\x00",
  CUT_PARTIAL_FEED: "\x1DV\x42\x00",
};

const CP858_MAP = {
  Ç: 0x80,
  ü: 0x81,
  é: 0x82,
  â: 0x83,
  ä: 0x84,
  à: 0x85,
  ç: 0x87,
  ê: 0x88,
  ë: 0x89,
  è: 0x8a,
  ï: 0x8b,
  î: 0x8c,
  ì: 0x8d,
  Ä: 0x8e,
  É: 0x90,
  ô: 0x93,
  ö: 0x94,
  ò: 0x95,
  û: 0x96,
  ù: 0x97,
  Ö: 0x99,
  Ü: 0x9a,
  á: 0xa0,
  í: 0xa1,
  ó: 0xa2,
  ú: 0xa3,
  ñ: 0xa4,
  Ñ: 0xa5,
  ª: 0xa6,
  º: 0xa7,
  "¿": 0xa8,
  "¡": 0xad,
  Á: 0xb5,
  Â: 0xb6,
  À: 0xb7,
  "€": 0xd5,
  Í: 0xd6,
  Î: 0xd7,
  Ï: 0xd8,
  Ó: 0xe0,
  Ô: 0xe2,
  Ò: 0xe3,
  Ú: 0xe9,
  Û: 0xea,
  Ù: 0xeb,
  "°": 0xf8,
};

const limpiarTexto = (valor, fallback = "") => {
  if (valor === null || valor === undefined) return fallback;
  const texto = String(valor).trim();
  if (!texto || texto === "-") return fallback;
  return texto;
};

const formatearDineroEscPos = (valor) => {
  const num = Math.round(Number(valor) || 0);
  const negativo = num < 0;
  const abs = Math.abs(num);
  const miles = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negativo ? "-" : ""}$${miles}`;
};

const ajustarIzquierda = (texto, ancho) => {
  const s = String(texto || "");
  if (s.length >= ancho) return s.slice(0, ancho);
  return s + " ".repeat(ancho - s.length);
};

const ajustarDerecha = (texto, ancho) => {
  const s = String(texto || "");
  if (s.length >= ancho) return s.slice(0, ancho);
  return " ".repeat(ancho - s.length) + s;
};

const filaDosColumnas = (izquierda, derecha, ancho = ANCHO_COLUMNAS_80MM) => {
  const izq = String(izquierda || "").trim();
  const der = String(derecha || "").trim();
  const espacioMin = 1;
  const maxIzq = Math.max(4, ancho - der.length - espacioMin);
  const izqRecortada = izq.length > maxIzq ? izq.slice(0, maxIzq) : izq;
  const espacios = Math.max(espacioMin, ancho - izqRecortada.length - der.length);
  return `${izqRecortada}${" ".repeat(espacios)}${der}\n`;
};

const dividirTextoEnLineas = (texto, ancho) => {
  const limpio = String(texto || "").replace(/\s+/g, " ").trim();
  if (!limpio) return [""];
  const palabras = limpio.split(" ");
  const lineas = [];
  let actual = "";
  for (const palabra of palabras) {
    const candidato = actual ? `${actual} ${palabra}` : palabra;
    if (candidato.length <= ancho) {
      actual = candidato;
    } else {
      if (actual) lineas.push(actual);
      if (palabra.length > ancho) {
        let resto = palabra;
        while (resto.length > ancho) {
          lineas.push(resto.slice(0, ancho));
          resto = resto.slice(ancho);
        }
        actual = resto;
      } else {
        actual = palabra;
      }
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
};

const separador = (caracter = "-") =>
  `${caracter.repeat(ANCHO_COLUMNAS_80MM)}\n`;

export function codificarTextoCP858Hex(texto) {
  const str = String(texto || "");
  const hexParts = [];
  let i = 0;

  while (i < str.length) {
    const code = str.charCodeAt(i);
    if (code === 0x1b || code === 0x1d) {
      hexParts.push(code.toString(16).padStart(2, "0"));
      if (i + 1 < str.length) {
        const cmd = str.charCodeAt(i + 1);
        hexParts.push(cmd.toString(16).padStart(2, "0"));
        if (code === 0x1b && (cmd === 0x74 || cmd === 0x61 || cmd === 0x45)) {
          if (i + 2 < str.length) {
            hexParts.push(
              (str.charCodeAt(i + 2) & 0xff).toString(16).padStart(2, "0"),
            );
            i += 3;
            continue;
          }
        }
        if (code === 0x1d && cmd === 0x21 && i + 2 < str.length) {
          hexParts.push(
            (str.charCodeAt(i + 2) & 0xff).toString(16).padStart(2, "0"),
          );
          i += 3;
          continue;
        }
        if (code === 0x1d && cmd === 0x56 && i + 3 < str.length) {
          hexParts.push(
            (str.charCodeAt(i + 2) & 0xff).toString(16).padStart(2, "0"),
          );
          hexParts.push(
            (str.charCodeAt(i + 3) & 0xff).toString(16).padStart(2, "0"),
          );
          i += 4;
          continue;
        }
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }

    const ch = str[i];
    if (Object.prototype.hasOwnProperty.call(CP858_MAP, ch)) {
      hexParts.push(CP858_MAP[ch].toString(16).padStart(2, "0"));
    } else if (code <= 0x7e) {
      hexParts.push(code.toString(16).padStart(2, "0"));
    } else if (ch === "•" || ch === "·" || ch === "—" || ch === "–") {
      hexParts.push("2d");
    } else {
      const ascii = ch
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\x20-\x7E]/g, " ");
      for (let j = 0; j < ascii.length; j++) {
        hexParts.push((ascii.charCodeAt(j) & 0xff).toString(16).padStart(2, "0"));
      }
    }
    i += 1;
  }

  return hexParts.join("").toUpperCase();
}

export function comandosAHexEscPos(commandsArray) {
  const lista = Array.isArray(commandsArray) ? commandsArray : [commandsArray];
  return lista.map((cmd) => codificarTextoCP858Hex(cmd)).join("");
}

export function construirComandosTicketVentaEscPos(dataenv = {}) {
  const {
    montoTotal,
    totalOriginal,
    descuentoValor,
    descuentoPorcentaje,
    hayDescuento,
  } = calcularResumenDescuentoEscPos(dataenv);

  const vuelto = Number(dataenv?.vuelto) || 0;
  const montoAnticipoAplicado = Math.max(
    0,
    Number(dataenv?.monto_anticipo_aplicado) || 0,
  );
  const hayAnticipo = montoAnticipoAplicado > 0;
  const saldoPagadoHoy = Math.max(
    0,
    Math.round((montoTotal - montoAnticipoAplicado + Number.EPSILON) * 100) /
      100,
  );

  const nombreEmpresa = limpiarTexto(
    dataenv?.nombre || dataenv?.nombre_empresa,
    "EMPRESA",
  ).toUpperCase();
  const nitEmpresa = limpiarTexto(dataenv?.id_fiscal);
  const direccionEmpresa = limpiarTexto(dataenv?.direccion_empresa);
  const telefonoEmpresa = limpiarTexto(dataenv?.telefono);
  const paisEmpresa = limpiarTexto(dataenv?.pais);
  const nombreComprobante = limpiarTexto(
    dataenv?.nombre_comprobante,
    "TICKET DE VENTA",
  ).toUpperCase();
  const nroComprobante = limpiarTexto(
    dataenv?.id_venta || dataenv?.nro_comprobante,
    "-",
  );
  const fechaHora = `${dataenv?.fecha || ""} ${dataenv?.hora || ""}`.trim();
  const nombreCajero = limpiarTexto(dataenv?.nombre_usuario, "-").toUpperCase();
  const nombreComisionista = limpiarTexto(
    dataenv?.nombre_comisionista,
    "",
  ).toUpperCase();
  const mostrarComisionista =
    Number(dataenv?.id_empresa) === 7382 || Boolean(nombreComisionista);
  const nombreCliente = limpiarTexto(
    dataenv?.nombre_cliente,
    "CLIENTE GENERAL",
  ).toUpperCase();
  const ccCliente = limpiarTexto(dataenv?.cc, "-");
  const direccionCliente = limpiarTexto(dataenv?.direccion_cliente);
  const piePagina = limpiarTexto(dataenv?.pie_pagina, "GRACIAS POR SU COMPRA");

  const productos = Array.isArray(dataenv?.productos) ? dataenv.productos : [];
  const totalUnidades = productos.reduce(
    (acc, item) => acc + (Number(item?.cantidad) || 0),
    0,
  );

  const comandos = [
    ESC_POS.INIT,
    ESC_POS.CODEPAGE_CP858,
    ESC_POS.ALIGN_CENTER,
    ESC_POS.BOLD_ON,
    ESC_POS.DOUBLE_ON,
    `${nombreEmpresa}\n`,
    ESC_POS.DOUBLE_OFF,
    ESC_POS.BOLD_OFF,
  ];

  if (nitEmpresa) comandos.push(`NIT: ${nitEmpresa}\n`);
  if (direccionEmpresa) comandos.push(`${direccionEmpresa}\n`);
  if (telefonoEmpresa) comandos.push(`TEL: ${telefonoEmpresa}\n`);
  if (paisEmpresa) comandos.push(`${paisEmpresa.toUpperCase()}\n`);

  comandos.push(
    separador("="),
    ESC_POS.BOLD_ON,
    `${nombreComprobante}\n`,
    `N° ${nroComprobante}\n`,
    ESC_POS.BOLD_OFF,
    separador("="),
    ESC_POS.ALIGN_LEFT,
  );

  comandos.push(filaDosColumnas("FECHA:", fechaHora || "-"));
  comandos.push(filaDosColumnas("CAJERO:", nombreCajero));
  if (mostrarComisionista) {
    comandos.push(
      filaDosColumnas("COMISIONISTA:", nombreComisionista || "-"),
    );
  }
  comandos.push(filaDosColumnas("CLIENTE:", nombreCliente));
  comandos.push(filaDosColumnas("C.C / NIT:", ccCliente));
  if (direccionCliente) {
    comandos.push(
      filaDosColumnas("DIRECCIÓN:", direccionCliente.toUpperCase()),
    );
  }

  comandos.push(
    separador("-"),
    ESC_POS.BOLD_ON,
    `${ajustarIzquierda("CANT", 5)}${ajustarIzquierda("DESC", 23)}${ajustarDerecha("V.UNIT", 10)}${ajustarDerecha("TOT", 10)}\n`,
    ESC_POS.BOLD_OFF,
    separador("-"),
  );

  for (const item of productos) {
    const cantStr = String(item?.cantidad ?? 1);
    const desc = limpiarTexto(item?.descripcion, "-").toUpperCase();
    const vUnitStr = formatearDineroEscPos(Number(item?.precio_venta) || 0);
    const totStr = formatearDineroEscPos(
      Number(item?.total ?? item?.subtotal) || 0,
    );
    const lineasDesc = dividirTextoEnLineas(desc, 22);
    comandos.push(
      `${ajustarIzquierda(cantStr, 5)}${ajustarIzquierda(lineasDesc[0], 23)}${ajustarDerecha(vUnitStr, 10)}${ajustarDerecha(totStr, 10)}\n`,
    );
    for (let i = 1; i < lineasDesc.length; i++) {
      comandos.push(`${" ".repeat(5)}${lineasDesc[i]}\n`);
    }
  }

  comandos.push(separador("-"));
  comandos.push(
    filaDosColumnas(
      `SUBTOTAL (${totalUnidades || productos.length} ${(totalUnidades || productos.length) === 1 ? "UND" : "UNDS"})`,
      formatearDineroEscPos(totalOriginal),
    ),
  );

  if (hayDescuento) {
    comandos.push(
      filaDosColumnas(
        descuentoPorcentaje > 0
          ? `DESCUENTO (${descuentoPorcentaje}%)`
          : "DESCUENTO",
        `-${formatearDineroEscPos(descuentoValor)}`,
      ),
    );
  }

  comandos.push(
    ESC_POS.BOLD_ON,
    filaDosColumnas(
      hayAnticipo ? "TOTAL DE LA VENTA" : "TOTAL A PAGAR",
      formatearDineroEscPos(montoTotal),
    ),
    ESC_POS.BOLD_OFF,
  );

  if (hayAnticipo) {
    comandos.push(
      filaDosColumnas(
        "ANTICIPO APLICADO",
        `-${formatearDineroEscPos(montoAnticipoAplicado)}`,
      ),
      ESC_POS.BOLD_ON,
      filaDosColumnas("SALDO PAGADO HOY", formatearDineroEscPos(saldoPagadoHoy)),
      ESC_POS.BOLD_OFF,
    );
  }

  const montoEnLetras = `SON: ${writtenNumber(Math.round(montoTotal)).toUpperCase()} PESOS M/CTE`;
  comandos.push(separador("-"));
  for (const linea of dividirTextoEnLineas(montoEnLetras, ANCHO_COLUMNAS_80MM)) {
    comandos.push(`${linea}\n`);
  }

  comandos.push(separador("-"), ESC_POS.BOLD_ON, "DETALLE DE PAGO\n", ESC_POS.BOLD_OFF);

  if (hayAnticipo) {
    comandos.push(
      filaDosColumnas(
        "ANTICIPO APLICADO",
        formatearDineroEscPos(montoAnticipoAplicado),
      ),
    );
  }

  if (Array.isArray(dataenv?.formas_pago) && dataenv.formas_pago.length > 0) {
    if (dataenv.formas_pago.length > 1) {
      comandos.push(filaDosColumnas("MODALIDAD", "MIXTO"));
    }
    for (const fp of dataenv.formas_pago) {
      comandos.push(
        filaDosColumnas(
          limpiarTexto(fp?.metodo, "PAGO").toUpperCase(),
          formatearDineroEscPos(Number(fp?.monto) || 0),
        ),
      );
    }
  } else if (saldoPagadoHoy > 0) {
    comandos.push(
      filaDosColumnas(
        limpiarTexto(dataenv?.tipo_de_pago, "EFECTIVO").toUpperCase(),
        formatearDineroEscPos(saldoPagadoHoy),
      ),
    );
  } else if (hayAnticipo) {
    comandos.push(filaDosColumnas("SALDO PAGADO HOY", formatearDineroEscPos(0)));
  }

  if (vuelto > 0) {
    comandos.push(
      filaDosColumnas("CAMBIO / VUELTO", formatearDineroEscPos(vuelto)),
    );
  }

  comandos.push(
    separador("-"),
    ESC_POS.ALIGN_CENTER,
    `${piePagina}\n`,
    "SoftCreate POS\n",
    "\n\n\n",
    ESC_POS.CUT_PARTIAL_FEED,
  );

  return comandos;
}

export function construirComandosTicketPruebaEscPos(empresa = {}) {
  const nombreEmpresa = limpiarTexto(
    empresa?.nombre || empresa?.nombre_empresa,
    "SOFTCREATE POS",
  ).toUpperCase();
  const ahora = new Date();
  const fechaStr = ahora.toLocaleDateString("es-CO");
  const horaStr = ahora.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return [
    ESC_POS.INIT,
    ESC_POS.CODEPAGE_CP858,
    ESC_POS.ALIGN_CENTER,
    ESC_POS.BOLD_ON,
    ESC_POS.DOUBLE_ON,
    `${nombreEmpresa}\n`,
    ESC_POS.DOUBLE_OFF,
    "PRUEBA DE IMPRESIÓN DIRECTA\n",
    ESC_POS.BOLD_OFF,
    separador("="),
    ESC_POS.ALIGN_LEFT,
    filaDosColumnas("SERVICIO:", "QZ TRAY ESC/POS RAW"),
    filaDosColumnas("ANCHO:", "80MM (48 COLUMNAS)"),
    filaDosColumnas("FECHA:", `${fechaStr} ${horaStr}`),
    separador("-"),
    "Prueba español: áéíóú ÁÉÍÓÚ ñÑ üÜ ¿¡ °\n",
    separador("-"),
    ESC_POS.ALIGN_CENTER,
    ESC_POS.BOLD_ON,
    "IMPRESORA LISTA PARA FACTURAR\n",
    ESC_POS.BOLD_OFF,
    "SoftCreate POS\n",
    "\n\n\n",
    ESC_POS.CUT_PARTIAL_FEED,
  ];
}

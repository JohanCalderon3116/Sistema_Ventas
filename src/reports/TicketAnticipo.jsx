import {
  ConvertirMayusculas,
  FormatearNumeroDinero,
  prepararLogoTicket,
} from "../utils/Conversiones";
import createPdf from "../utils/CreatePdf";

const ANCHO_PAGINA = 204.09;
const MARGEN_IZQ = 6;
const MARGEN_DER = 18;
const MARGEN_SUP = 5;
const MARGEN_INF = 6;
const ANCHO_UTIL = ANCHO_PAGINA - MARGEN_IZQ - MARGEN_DER;
const NEGRO = "#000000";

const limpiarTexto = (valor, fallback = "-") => {
  if (valor === null || valor === undefined) return fallback;
  const texto = String(valor).trim();
  if (!texto || texto === "-") return fallback;
  return texto;
};

const lineaPunteada = (margin = [0, 4, 0, 4]) => ({
  canvas: [
    {
      type: "line",
      x1: 0,
      y1: 0,
      x2: ANCHO_UTIL,
      y2: 0,
      lineWidth: 0.8,
      lineColor: NEGRO,
      dash: { length: 2, space: 2 },
    },
  ],
  margin,
});

const filaInfo = (label, valor) => [
  { text: label, style: "tInfoLabel" },
  { text: `${valor}`, style: "tInfoValue", alignment: "right" },
];

const TicketAnticipo = async (output, data) => {
  const esDevolucion = `${data?.tipo || ""}`.toLowerCase() === "devolucion";
  const titulo = esDevolucion
    ? "COMPROBANTE DE DEVOLUCIÓN DE ANTICIPO"
    : "COMPROBANTE DE ANTICIPO";
  const etiquetaMonto = esDevolucion ? "MONTO DEVUELTO" : "MONTO RECIBIDO";
  const currency = data?.currency || "COP";
  const iso = data?.iso || "CO";

  const formatoDinero = (val) =>
    FormatearNumeroDinero(Number(val) || 0, currency, iso);

  let logoempresa = null;
  if (data?.logo && data.logo !== "-") {
    try {
      const resultado = await prepararLogoTicket(data.logo);
      if (resultado && resultado.startsWith("data:image")) {
        logoempresa = resultado;
      }
    } catch (e) {
      console.warn(e);
    }
  }

  const nombreEmpresa = ConvertirMayusculas(
    limpiarTexto(data?.nombre_empresa || data?.nombre, "EMPRESA"),
  );
  const direccionEmpresa = limpiarTexto(data?.direccion_empresa, "");
  const paisEmpresa = limpiarTexto(data?.pais, "");
  const telefonoEmpresa = limpiarTexto(data?.telefono, "");

  const datosEmpresaSubtitulo = [
    direccionEmpresa || null,
    telefonoEmpresa ? `TEL: ${telefonoEmpresa}` : null,
    paisEmpresa ? ConvertirMayusculas(paisEmpresa) : null,
  ].filter(Boolean);

  const content = [
    ...(logoempresa
      ? [
          {
            image: logoempresa,
            fit: [108, 44],
            alignment: "center",
            margin: [0, 0, 0, 3],
          },
        ]
      : []),
    {
      text: nombreEmpresa,
      style: "empresaNombre",
      margin: [0, 0, 0, 1],
    },
    ...datosEmpresaSubtitulo.map((linea, idx) => ({
      text: linea,
      style: "empresaDato",
      margin: [0, 0, 0, idx === datosEmpresaSubtitulo.length - 1 ? 4 : 0.5],
    })),
    {
      table: {
        widths: ["*"],
        body: [
          [
            {
              text: titulo,
              style: "comprobanteTipo",
              alignment: "center",
              margin: [2, 4, 2, 4],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: () => 1,
        hLineColor: () => NEGRO,
        vLineColor: () => NEGRO,
        paddingLeft: () => 2,
        paddingRight: () => 2,
        paddingTop: () => 0,
        paddingBottom: () => 0,
      },
      margin: [0, 0, 0, 4],
    },
    {
      table: {
        widths: [58, "*"],
        body: [
          filaInfo("FECHA:", limpiarTexto(data?.fecha)),
          filaInfo(
            "CLIENTE:",
            ConvertirMayusculas(limpiarTexto(data?.cliente)),
          ),
          filaInfo(
            "MÉTODO:",
            ConvertirMayusculas(limpiarTexto(data?.metodo_pago, "EFECTIVO")),
          ),
          ...(data?.usuario
            ? [
                filaInfo(
                  "CAJERO:",
                  ConvertirMayusculas(limpiarTexto(data.usuario)),
                ),
              ]
            : []),
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingTop: () => 1.5,
        paddingBottom: () => 1.5,
        paddingLeft: () => 0,
        paddingRight: () => 0,
      },
    },
    lineaPunteada(),
    {
      text: etiquetaMonto,
      style: "seccionTitulo",
      alignment: "center",
    },
    {
      text: formatoDinero(data?.monto),
      style: "montoGrande",
      alignment: "center",
      margin: [0, 2, 0, 2],
    },
    lineaPunteada(),
    {
      table: {
        widths: ["*", "auto"],
        body: [
          filaInfo("SALDO ANTERIOR", formatoDinero(data?.saldo_anterior)),
          filaInfo("NUEVO SALDO A FAVOR", formatoDinero(data?.saldo_nuevo)),
        ],
      },
      layout: {
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingTop: () => 1.5,
        paddingBottom: () => 1.5,
        paddingLeft: () => 0,
        paddingRight: () => 0,
      },
    },
    ...(limpiarTexto(data?.observacion, "")
      ? [
          lineaPunteada(),
          { text: "OBSERVACIÓN", style: "seccionTitulo", margin: [0, 0, 0, 2] },
          { text: limpiarTexto(data?.observacion), style: "tInfoValue" },
        ]
      : []),
    lineaPunteada([0, 5, 0, 3]),
    {
      text: "SoftCreate POS - Control de Anticipos",
      style: "footerText",
      alignment: "center",
    },
  ];

  const styles = {
    empresaNombre: {
      fontSize: 10,
      bold: true,
      color: NEGRO,
      alignment: "center",
    },
    empresaDato: {
      fontSize: 7.2,
      bold: true,
      alignment: "center",
      color: NEGRO,
    },
    comprobanteTipo: {
      fontSize: 8.2,
      bold: true,
      color: NEGRO,
      alignment: "center",
    },
    seccionTitulo: {
      fontSize: 7.2,
      bold: true,
      color: NEGRO,
    },
    montoGrande: {
      fontSize: 14,
      bold: true,
      color: NEGRO,
    },
    tInfoLabel: {
      fontSize: 7.4,
      bold: true,
      color: NEGRO,
    },
    tInfoValue: {
      fontSize: 7.4,
      bold: true,
      color: NEGRO,
    },
    footerText: {
      fontSize: 6.8,
      bold: true,
      color: NEGRO,
    },
  };

  return await createPdf(
    {
      pageSize: { width: ANCHO_PAGINA, height: "auto" },
      pageMargins: [MARGEN_IZQ, MARGEN_SUP, MARGEN_DER, MARGEN_INF],
      defaultStyle: { color: NEGRO, bold: true },
      content,
      styles,
    },
    output,
  );
};

export default TicketAnticipo;

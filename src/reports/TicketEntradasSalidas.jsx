import { FormatearNumeroDinero, urlToBase64 } from "../utils/Conversiones";
import createPdf from "../utils/CreatePdf";
import { resolverTituloMovimientoCaja } from "../utils/ticketMovimientoHelper";

const ANCHO_PAGINA = 204.09;
const MARGEN = 4;
const ANCHO_UTIL = ANCHO_PAGINA - MARGEN * 2;
const NEGRO = "#000000";

const linea = (margin = [0, 3, 0, 3]) => ({
  canvas: [
    {
      type: "line",
      x1: 0,
      y1: 0,
      x2: ANCHO_UTIL,
      y2: 0,
      lineWidth: 1,
      lineColor: NEGRO,
      dash: { length: 2, space: 2 },
    },
  ],
  margin,
});

const fila = (label, value) => ({
  columns: [
    { text: label, style: "label", width: 58 },
    { text: value, style: "valor", alignment: "right", width: "*" },
  ],
  margin: [0, 1, 0, 1],
});

const TicketEntradasSalidas = async (output, data) => {
  const tipoNorm = String(data?.tipo || "")
    .trim()
    .toLowerCase();
  const titulo =
    data?.titulo ||
    (tipoNorm === "ingreso"
      ? "ENTRADA DE CAJA"
      : tipoNorm === "salida"
        ? "SALIDA DE CAJA"
        : resolverTituloMovimientoCaja(tipoNorm));
  const currency = data?.currency || "COP";
  const iso = data?.iso || "CO";

  let logoempresa = null;
  if (data?.logo && data.logo !== "-") {
    try {
      const resultado = await urlToBase64(data.logo);
      if (resultado && resultado.startsWith("data:image")) {
        logoempresa = resultado;
      } else {
        console.warn("Logo con formato inválido, se omite del ticket");
      }
    } catch (e) {
      console.warn("No se pudo cargar el logo, se omite en el ticket:", e);
    }
  }

  const content = [
    ...(logoempresa
      ? [
          {
            image: logoempresa,
            fit: [45, 45],
            alignment: "center",
            margin: [0, 0, 0, 3],
          },
        ]
      : []),
    ...(data?.nombre_empresa
      ? [{ text: `${data.nombre_empresa}`, style: "empresaNombre" }]
      : []),
    ...(data?.direccion_empresa
      ? [{ text: `${data.direccion_empresa}`, style: "empresaDato" }]
      : []),
    ...(data?.pais ? [{ text: `${data.pais}`, style: "empresaDato" }] : []),
    linea(),
    {
      text: titulo,
      fontSize: 12,
      bold: true,
      color: NEGRO,
      alignment: "center",
      characterSpacing: 1,
    },
    {
      text: "MOVIMIENTO DE CAJA",
      fontSize: 6.5,
      bold: true,
      alignment: "center",
      color: NEGRO,
      margin: [0, 1, 0, 3],
    },
    fila("FECHA Y HORA", `${data?.fecha || "-"}`),
    ...(data?.usuario ? [fila("CAJERO", `${data.usuario}`)] : []),
    ...(data?.sucursal ? [fila("SUCURSAL", `${data.sucursal}`)] : []),
    ...(data?.caja ? [fila("CAJA", `${data.caja}`)] : []),
    fila("MÉTODO", `${data?.metodo_pago || "Efectivo"}`),
    linea(),
    {
      text: "MONTO",
      style: "label",
      alignment: "center",
    },
    {
      text: FormatearNumeroDinero(Number(data?.monto) || 0, currency, iso),
      alignment: "center",
      bold: true,
      color: NEGRO,
      fontSize: 16,
      margin: [0, 0, 0, 2],
    },
    linea(),
    { text: "DESCRIPCIÓN / MOTIVO", style: "label", margin: [0, 0, 0, 2] },
    { text: `${data?.motivo || "-"}`, style: "valor" },
    linea([0, 6, 0, 2]),
    {
      text: "COMPROBANTE INTERNO - MOVIMIENTO DE CAJA",
      fontSize: 6,
      bold: true,
      alignment: "center",
      color: NEGRO,
    },
  ];

  const styles = {
    empresaNombre: {
      fontSize: 9,
      bold: true,
      alignment: "center",
      color: NEGRO,
      margin: [0, 0, 0, 1],
    },
    empresaDato: {
      fontSize: 7.5,
      bold: true,
      alignment: "center",
      color: NEGRO,
    },
    label: { fontSize: 7.2, bold: true, color: NEGRO },
    valor: { fontSize: 7.8, bold: true, color: NEGRO },
  };

  const response = await createPdf(
    {
      pageSize: { width: ANCHO_PAGINA, height: "auto" },
      pageOrientation: "portrait",
      pageMargins: [MARGEN, MARGEN, MARGEN, MARGEN],
      defaultStyle: { color: NEGRO, bold: true },
      content,
      styles,
    },
    output,
  );

  return response;
};

export default TicketEntradasSalidas;

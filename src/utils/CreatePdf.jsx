let pdfRuntimePromise = null;
let printJSCache = null;

const cargarPdfRuntime = () => {
  if (!pdfRuntimePromise) {
    pdfRuntimePromise = Promise.all([
      import("pdfmake/build/pdfmake"),
      import("./ticketFonts.js"),
    ])
      .then(([pdfMakeMod, fontsMod]) => {
        const pdfMake = pdfMakeMod?.default?.createPdf
          ? pdfMakeMod.default
          : pdfMakeMod?.default?.default || pdfMakeMod;
        const { TICKET_FONTS_DEF, TICKET_FONTS_VFS, TICKET_FONT_NAME } =
          fontsMod;

        if (typeof pdfMake.addVirtualFileSystem === "function") {
          pdfMake.addVirtualFileSystem(TICKET_FONTS_VFS);
        } else {
          pdfMake.vfs = { ...(pdfMake.vfs || {}), ...TICKET_FONTS_VFS };
        }

        if (typeof pdfMake.addFonts === "function") {
          pdfMake.addFonts(TICKET_FONTS_DEF);
        } else {
          pdfMake.fonts = { ...(pdfMake.fonts || {}), ...TICKET_FONTS_DEF };
        }

        return { pdfMake, TICKET_FONT_NAME };
      })
      .catch((error) => {
        pdfRuntimePromise = null;
        throw error;
      });
  }
  return pdfRuntimePromise;
};

const cargarPrintJS = async () => {
  if (!printJSCache) {
    const mod = await import("print-js");
    printJSCache = mod?.default || mod;
  }
  return printJSCache;
};

const ALTO_MAXIMO_HOJA_TERMICA = 595.28;

const clonarNodoPdf = (valor) => {
  if (Array.isArray(valor)) {
    return valor.map(clonarNodoPdf);
  }
  if (valor && typeof valor === "object") {
    const copia = {};
    for (const clave of Object.keys(valor)) {
      copia[clave] = clonarNodoPdf(valor[clave]);
    }
    return copia;
  }
  return valor;
};

const medirAltoDocumento = (pdfMake, docDefinition) => {
  try {
    const docMedicion = clonarNodoPdf(docDefinition);
    const instancia = pdfMake.createPdf(docMedicion);
    let altoCalculado = 0;
    instancia._createDoc({}, (pdfKitDoc) => {
      altoCalculado = pdfKitDoc?.page?.height || 0;
    });
    return altoCalculado;
  } catch {
    return 0;
  }
};

const createPdf = async (props, output = "print") => {
  try {
    const { pdfMake, TICKET_FONT_NAME } = await cargarPdfRuntime();
    const {
      pageSize = {
        width: 204.09,
        height: "auto",
      },
      pageMargins = [6, 5, 18, 6],
      pageOrientation = "portrait",
      defaultStyle = {},
      info = {},
      styles = {},
      content,
    } = props;

    let pageSizeFinal = pageSize;
    const defaultStyleFinal = {
      ...defaultStyle,
      font: defaultStyle?.font || TICKET_FONT_NAME,
    };

    const docDefinitionBase = {
      pageSize: pageSizeFinal,
      pageMargins,
      pageOrientation,
      defaultStyle: defaultStyleFinal,
      info,
      styles,
      content,
    };

    if (
      pageSize &&
      typeof pageSize === "object" &&
      pageSize.height === "auto"
    ) {
      const altoTotal = medirAltoDocumento(pdfMake, docDefinitionBase);
      if (altoTotal > ALTO_MAXIMO_HOJA_TERMICA) {
        pageSizeFinal = {
          width: pageSize.width,
          height: ALTO_MAXIMO_HOJA_TERMICA,
        };
      }
    }

    const docDefinition = {
      ...docDefinitionBase,
      pageSize: pageSizeFinal,
    };

    if (output === "b64") {
      return await new Promise((resolve, reject) => {
        try {
          const pdfMakeCreatePdf = pdfMake.createPdf(docDefinition);
          pdfMakeCreatePdf.getBase64((data) => {
            resolve({
              success: true,
              content: data,
              message: "Archivo generado correctamente",
            });
          });
        } catch (error) {
          reject({
            success: false,
            content: null,
            message: error?.message ?? "No se pude generar el proceso",
          });
        }
      });
    }

    if (output === "print") {
      const printJS = await cargarPrintJS();
      return await new Promise((resolve, reject) => {
        try {
          const pdfMakeCreatePdf = pdfMake.createPdf(docDefinition);
          pdfMakeCreatePdf.getBase64((data) => {
            printJS({
              printable: data,
              type: "pdf",
              base64: true,
            });
            resolve({
              success: true,
              content: null,
              message: "Documnero enviado a impresion",
            });
          });
        } catch (error) {
          reject({
            success: false,
            content: null,
            message: error?.message ?? "No se pude generar el proceso",
          });
        }
      });
    }

    throw {
      success: false,
      content: null,
      message: "Debes enviar tipo de salida",
    };
  } catch (error) {
    if (error && typeof error === "object" && "success" in error) {
      throw error;
    }
    throw {
      success: false,
      content: null,
      message: error?.message ?? "No se pude generar el proceso",
    };
  }
};

export default createPdf;

import qz from "qz-tray";
import { configurarFirmaQZ } from "./qzSecurity.js";
import { comandosAHexEscPos } from "./escposTicket.js";

let firmaConfigurada = false;
let promesaConexionActiva = null;

function asegurarFirmaQZ() {
  if (!firmaConfigurada) {
    configurarFirmaQZ();
    firmaConfigurada = true;
  }
}

export async function conectarQZ(timeoutMs = 5000, qzClient = qz) {
  asegurarFirmaQZ();
  if (qzClient.websocket.isActive()) {
    return true;
  }

  if (promesaConexionActiva && qzClient === qz) {
    return promesaConexionActiva;
  }

  const conectarConTimeout = new Promise((resolve, reject) => {
    let finalizado = false;
    const timer = setTimeout(() => {
      if (!finalizado) {
        finalizado = true;
        reject(new Error("Tiempo agotado al conectar con QZ Tray"));
      }
    }, timeoutMs);

    Promise.resolve(qzClient.websocket.connect({ retries: 1, delay: 1 }))
      .then(() => {
        if (!finalizado) {
          finalizado = true;
          clearTimeout(timer);
          resolve(true);
        }
      })
      .catch((error) => {
        if (!finalizado) {
          finalizado = true;
          clearTimeout(timer);
          reject(error);
        }
      });
  });

  if (qzClient === qz) {
    promesaConexionActiva = conectarConTimeout.finally(() => {
      promesaConexionActiva = null;
    });
    return promesaConexionActiva;
  }

  return conectarConTimeout;
}

export async function verificarConexionQZ(timeoutMs = 3500, qzClient = qz) {
  try {
    await conectarQZ(timeoutMs, qzClient);
    return { conectado: true, error: null };
  } catch (error) {
    return {
      conectado: false,
      error: error?.message || "QZ Tray no está conectado",
    };
  }
}

export async function listarImpresorasQZ(qzClient = qz) {
  await conectarQZ(5000, qzClient);
  const impresoras = await qzClient.printers.find();
  const lista = Array.isArray(impresoras) ? impresoras : [];
  return lista
    .map((nombre) => String(nombre || "").trim())
    .filter(Boolean)
    .map((name) => ({ id: name, name }));
}

export async function imprimirRawDirectoQZ(
  printerName,
  commandsArray,
  qzClient = qz,
) {
  const nombreImpresora = String(printerName || "").trim();
  if (
    !nombreImpresora ||
    nombreImpresora === "-" ||
    nombreImpresora === "Seleccione una impresora"
  ) {
    throw new Error("No hay una impresora térmica válida configurada");
  }

  await conectarQZ(5000, qzClient);

  const listaComandos = Array.isArray(commandsArray)
    ? commandsArray
    : [commandsArray];

  if (listaComandos.length === 0) {
    throw new Error("No hay comandos ESC/POS para imprimir");
  }

  const yaEsRawObjeto = listaComandos.every(
    (item) => item && typeof item === "object" && item.type === "raw",
  );

  const payload = yaEsRawObjeto
    ? listaComandos
    : [
        {
          type: "raw",
          format: "command",
          flavor: "hex",
          data: comandosAHexEscPos(listaComandos),
        },
      ];

  const config = qzClient.configs.create(nombreImpresora, {
    encoding: "CP858",
  });
  await qzClient.print(config, payload);
  return true;
}

export async function imprimirPdfDirectoQZ(
  printerName,
  base64Pdf,
  qzClient = qz,
) {
  const nombreImpresora = String(printerName || "").trim();
  if (
    !nombreImpresora ||
    nombreImpresora === "-" ||
    nombreImpresora === "Seleccione una impresora"
  ) {
    throw new Error("No hay una impresora térmica válida configurada");
  }

  const limpio = String(base64Pdf || "")
    .replace(/^data:application\/pdf;base64,/i, "")
    .trim();
  if (!limpio) {
    throw new Error("No se generó el contenido PDF del ticket");
  }

  await conectarQZ(5000, qzClient);

  const config = qzClient.configs.create(nombreImpresora, {
    colorType: "blackwhite",
    margins: 0,
    scaleContent: true,
    rasterize: true,
    orientation: "portrait",
  });

  await qzClient.print(config, [
    {
      type: "pixel",
      format: "pdf",
      flavor: "base64",
      data: limpio,
    },
  ]);

  return true;
}

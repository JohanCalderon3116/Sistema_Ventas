import { comandosAHexEscPos } from "./escposTicket.js";

let qzCache = null;
let firmaConfigurada = false;
let promesaConexionActiva = null;

export async function obtenerQzClient() {
  if (!qzCache) {
    const mod = await import("qz-tray");
    qzCache = mod?.default || mod;
  }
  return qzCache;
}

async function asegurarFirmaQZ(qzClient) {
  if (!firmaConfigurada) {
    const { configurarFirmaQZ } = await import("./qzSecurity.js");
    await configurarFirmaQZ(qzClient);
    firmaConfigurada = true;
  }
}

export async function conectarQZ(timeoutMs = 5000, qzClient) {
  const usarClientePorDefecto = !qzClient;
  const cliente = qzClient || (await obtenerQzClient());

  if (usarClientePorDefecto) {
    await asegurarFirmaQZ(cliente);
  }

  if (cliente.websocket.isActive()) {
    return true;
  }

  if (promesaConexionActiva && usarClientePorDefecto) {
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

    Promise.resolve(cliente.websocket.connect({ retries: 1, delay: 1 }))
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

  if (usarClientePorDefecto) {
    promesaConexionActiva = conectarConTimeout.finally(() => {
      promesaConexionActiva = null;
    });
    return promesaConexionActiva;
  }

  return conectarConTimeout;
}

export async function verificarConexionQZ(timeoutMs = 3500, qzClient) {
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

export async function listarImpresorasQZ(qzClient) {
  await conectarQZ(5000, qzClient);
  const cliente = qzClient || (await obtenerQzClient());
  const impresoras = await cliente.printers.find();
  const lista = Array.isArray(impresoras) ? impresoras : [];
  return lista
    .map((nombre) => String(nombre || "").trim())
    .filter(Boolean)
    .map((name) => ({ id: name, name }));
}

export async function imprimirRawDirectoQZ(
  printerName,
  commandsArray,
  qzClient,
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
  const cliente = qzClient || (await obtenerQzClient());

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

  const config = cliente.configs.create(nombreImpresora, {
    encoding: "CP858",
  });
  await cliente.print(config, payload);
  return true;
}

export async function imprimirPdfDirectoQZ(printerName, base64Pdf, qzClient) {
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
  const cliente = qzClient || (await obtenerQzClient());

  const config = cliente.configs.create(nombreImpresora, {
    colorType: "blackwhite",
    margins: 0,
    scaleContent: true,
    rasterize: true,
    orientation: "portrait",
  });

  await cliente.print(config, [
    {
      type: "pixel",
      format: "pdf",
      flavor: "base64",
      data: limpio,
    },
  ]);

  return true;
}

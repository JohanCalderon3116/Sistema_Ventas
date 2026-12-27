import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  construirMensajeActualizacionDueno,
  filtrarCambiosPorSistemas,
  hasExplicitUpdateNotifyOrder,
  hasExplicitUpdatePreviewOrder,
} from "../supabase/functions/_shared/veronica_agent.js";
import {
  buildSourceSnapshot,
  diffSnapshots,
  loadEnv,
  runCli,
} from "./sync-veronica-conocimiento.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const env = loadEnv(ROOT);
const webhookUrl = `${env.VITE_SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/veronica-webhook`;

const MANDATORY_HEADER =
  "Ya quedaron listos los ajustes, entre otras cosas lo más principal fue esto:";
const MANDATORY_CLOSING =
  "*Si quieres saber cómo funciona cualquiera de estas mejoras o tienes alguna duda sobre su uso, puedes hablar directamente con Verónica y ella te explica paso a paso.*";

async function simTurn(body) {
  await new Promise((r) => setTimeout(r, 4000));
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      simulate: true,
      allow_mock_only: true,
      dry_run_no_db: true,
      send_real_whatsapp: false,
      ...body,
    }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

function getClientMockSends(mockLog = []) {
  return (mockLog || [])
    .filter((entry) => entry?.action === "sendMessage")
    .map((entry) => {
      const chatId = String(entry?.payload?.chatId || "");
      const toPhone = chatId.split("@")[0].replace(/\D/g, "");
      return {
        toPhone,
        message: String(entry?.payload?.message || ""),
        idMessage: entry?.idMessage || null,
      };
    })
    .filter((item) => item.toPhone && item.toPhone.slice(-10) !== "3116025328");
}

function queryRemoteReadOnly(sql) {
  const isWin = process.platform === "win32";
  const args = [
    "--no-install",
    "supabase",
    "db",
    "query",
    "--remote=nqtnayrpmamynxzogkne",
    "--read-only",
    sql,
  ];
  const res = isWin
    ? spawnSync(
        `npx ${args.map((a) => (/[\s"&|<>^()]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a)).join(" ")}`,
        { cwd: ROOT, encoding: "utf8", shell: true },
      )
    : spawnSync("npx", args, { cwd: ROOT, encoding: "utf8", shell: false });
  assert.equal(
    res.status,
    0,
    `Error consultando Supabase remoto: ${res.stderr || res.stdout}`,
  );
  const start = res.stdout.indexOf("{");
  const end = res.stdout.lastIndexOf("}");
  return JSON.parse(res.stdout.slice(start, end + 1)).rows || [];
}

const failures = [];
let sampleBothMsg = "";
let samplePosOnlyMsg = "";

async function runCase(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}\n`);
  } catch (err) {
    failures.push({ name, error: err.message });
    console.error(`❌ ${name}: ${err.message}\n`);
  }
}

await runCase(
  "PRUEBA 1A: BD remota veronica_conocimiento_sistema NO está vacía y contiene SoftBook + todo lo nuevo de POS",
  async () => {
    const rows = queryRemoteReadOnly(
      "SELECT sistema, COUNT(*)::int AS total FROM public.veronica_conocimiento_sistema WHERE activo = TRUE GROUP BY sistema ORDER BY sistema;",
    );
    const bySystem = Object.fromEntries(rows.map((r) => [r.sistema, r.total]));
    assert.ok(
      (bySystem["SoftBook"] || 0) >= 18,
      `Faltan módulos de SoftBook: ${JSON.stringify(bySystem)}`,
    );
    assert.ok(
      (bySystem["SoftCreate POS"] || 0) >= 28,
      `Faltan módulos de SoftCreate POS: ${JSON.stringify(bySystem)}`,
    );
    const slugs = queryRemoteReadOnly(
      "SELECT slug FROM public.veronica_conocimiento_sistema WHERE activo = TRUE;",
    ).map((r) => r.slug);
    for (const requiredSlug of [
      "pos-anticipos-saldos-favor",
      "pos-aplicacion-anticipo-cobro",
      "pos-movimientos-anticipos",
      "pos-comprobantes-movimientos-pdf",
      "pos-cuadre-dashboard-cierre-movimientos",
      "softbook-nueva-cita",
      "softbook-citas-divididas",
      "softbook-detalle-editar-reprogramar-cancelar",
    ]) {
      assert.ok(
        slugs.includes(requiredSlug),
        `Falta el slug obligatorio ${requiredSlug} en BD remota`,
      );
    }
    console.log(`   Conteo real en Supabase remoto: ${JSON.stringify(bySystem)}`);
  },
);

await runCase(
  "PRUEBA 1B: Verónica responde paso a paso sobre SoftBook (Anticipo Paso 4, Parte 1 sin duplicar, alerta cancelar/No asistió)",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3000008811",
      contact_name: "Lorena Prueba",
      mock_empresa_id: 7382,
      message:
        "En SoftBook cómo registro un anticipo al agendar una nueva cita dividida en 2 partes, y qué pasa si la clienta cancela o marco No asistió?",
    });
    assert.equal(status, 200, JSON.stringify(data));
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(
      tools.includes("consultar_manual_sistema"),
      `Debió consultar manual BD. tools=${JSON.stringify(tools)}`,
    );
    const reply = data.replyText || "";
    assert.match(reply, /paso\s*4|anticipo/i, reply);
    assert.match(reply, /parte\s*1/i, reply);
    assert.match(reply, /pos|sistema_ventas|devoluci[oó]n|saldo\s+a\s+favor/i, reply);
    console.log(`   Tools: ${tools.join(", ")} | Provider: ${data.providerUsed}`);
    console.log(`   Reply:\n${reply}`);
  },
);

await runCase(
  "PRUEBA 1C: Verónica responde paso a paso sobre POS Anticipos, aplicación con lápiz azul, Movimientos de anticipos y que /configuracion/anticipos NO existe",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3000008812",
      contact_name: "Adriana Prueba",
      mock_empresa_id: 3583,
      message:
        "En SoftCreate POS por qué no me aparece /configuracion/anticipos, dónde registro un anticipo y cómo se descuenta automáticamente cuando le cobro al cliente?",
    });
    assert.equal(status, 200, JSON.stringify(data));
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(tools.includes("consultar_manual_sistema"), JSON.stringify(tools));
    const reply = data.replyText || "";
    assert.match(reply, /vender/i, reply);
    assert.match(reply, /movimientos\s+de\s+anticipos/i, reply);
    assert.match(reply, /l[aá]piz/i, reply);
    assert.match(reply, /cr[eé]dito|mixto/i, reply);
    console.log(`   Tools: ${tools.join(", ")} | Provider: ${data.providerUsed}`);
    console.log(`   Reply:\n${reply}`);
  },
);

await runCase(
  "PRUEBA 1D: Verónica responde paso a paso sobre Entradas/Salidas multimétodo 2 columnas, Comprobantes clicables y Buscador en Productos",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3000008813",
      contact_name: "Manuel Prueba",
      mock_empresa_id: 7044,
      message:
        "Tres dudas nuevas de SoftCreate POS: 1) Puedo registrar una salida de dinero por Nequi en el nuevo diseño? 2) Cómo veo e imprimo el comprobante de un abono de crédito? 3) Cómo busca ahora el buscador de Productos por código de barras y código interno?",
    });
    assert.equal(status, 200, JSON.stringify(data));
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(tools.includes("consultar_manual_sistema"), JSON.stringify(tools));
    const reply = data.replyText || "";
    assert.match(reply, /nequi|multim[eé]todo|2\s+columnas|dos\s+columnas/i, reply);
    assert.match(reply, /abonos|comprobante|imprimir\s+pdf/i, reply);
    assert.match(reply, /c[oó]digo\s+de\s+barras|c[oó]digo\s+interno/i, reply);
    console.log(`   Tools: ${tools.join(", ")} | Provider: ${data.providerUsed}`);
    console.log(`   Reply:\n${reply}`);
  },
);

await runCase(
  "PRUEBA 2: Detector SHA-256 sin Git (sync-veronica-conocimiento.mjs --auto --dry-run en directorio temporal aislado)",
  async () => {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "veronica-sync-test-"));
    const tmpPos = path.join(tmpBase, "pos");
    const tmpSb = path.join(tmpBase, "softbook");
    const tmpSnap = path.join(tmpBase, "snapshot.json");
    try {
      fs.mkdirSync(path.join(tmpPos, "src", "pages"), { recursive: true });
      fs.mkdirSync(path.join(tmpSb, "src", "pages"), { recursive: true });
      fs.writeFileSync(
        path.join(tmpPos, "src", "pages", "CierreCaja.jsx"),
        "export function CierreCaja() { return 'Cierre básico'; }\n",
        "utf8",
      );
      fs.writeFileSync(
        path.join(tmpSb, "src", "pages", "AgendaPage.jsx"),
        "export function AgendaPage() { return 'Agenda base'; }\n",
        "utf8",
      );

      const initRes = await runCli([
        "--init-snapshot",
        `--pos-root=${tmpPos}`,
        `--softbook-root=${tmpSb}`,
        `--snapshot=${tmpSnap}`,
      ]);
      assert.equal(initRes.count, 2);

      const noDiffRes = await runCli([
        "--auto",
        "--dry-run",
        `--pos-root=${tmpPos}`,
        `--softbook-root=${tmpSb}`,
        `--snapshot=${tmpSnap}`,
      ]);
      assert.equal(noDiffRes.hasChanges, false);

      fs.writeFileSync(
        path.join(tmpPos, "src", "pages", "CierreCaja.jsx"),
        [
          "export function CierreCaja() {",
          "  const exportarExcel = () => downloadXlsx('cierre_caja.xlsx');",
          "  return '<button>Exportar Cierre a Excel</button>';",
          "}",
        ].join("\n"),
        "utf8",
      );

      const autoRes = await runCli([
        "--auto",
        "--dry-run",
        `--pos-root=${tmpPos}`,
        `--softbook-root=${tmpSb}`,
        `--snapshot=${tmpSnap}`,
      ]);
      assert.equal(autoRes.hasChanges, true);
      assert.equal(autoRes.detected.modified.length, 1);
      assert.ok(autoRes.detected.modified[0].includes("CierreCaja.jsx"));
      assert.ok(autoRes.cambios.length >= 1);
      assert.ok(autoRes.sistemasAfectados.includes("SoftCreate POS"));
      assert.ok(autoRes.articulosConocimiento.length >= 1);
      console.log(
        `   Cambio detectado por SHA-256 sin Git (${autoRes.providerUsed}): ${autoRes.tituloActualizacion}`,
      );
    } finally {
      fs.rmSync(tmpBase, { recursive: true, force: true });
    }
  },
);

const MOCK_RELEASE_8_CAMBIOS = {
  id: 99002,
  titulo:
    "Anticipos, multimétodo en caja, comprobantes clicables y mejoras generales",
  sistemas_afectados: ["SoftBook", "SoftCreate POS"],
  estado: "pendiente_estudiar",
  origen: "codigo_sync",
  cambios: [
    {
      orden: 1,
      sistema: "SoftBook",
      titulo: "Anticipos en la agenda de SoftBook",
      detalle:
        "Al agendar una nueva cita (Paso 4) ahora puedes registrar el anticipo informativo con cálculo automático del saldo restante en tiempo real.",
    },
    {
      orden: 2,
      sistema: "SoftCreate POS",
      titulo: "Módulo de Anticipos y Saldos a Favor en el POS",
      detalle:
        "Desde Vender ya tienes el botón Anticipos para registrar anticipos o devolver saldos a favor de clientes registrados.",
    },
    {
      orden: 3,
      sistema: "SoftCreate POS",
      titulo: "Aplicación automática de anticipo al cobrar",
      detalle:
        "Al cobrar una venta y elegir al cliente con el lápiz azul aparece la tarjeta Anticipo disponible.",
    },
    {
      orden: 4,
      sistema: "SoftCreate POS",
      titulo: "Entradas y salidas de caja multimétodo en 2 columnas",
      detalle:
        "Ingresar dinero y Retirar dinero ahora permiten elegir cualquier método de pago activo excepto Crédito y Mixto.",
    },
    {
      orden: 5,
      sistema: "SoftCreate POS",
      titulo: "Cuadre exacto entre Dashboard, Cierre de Caja y Movimientos de Caja",
      detalle:
        "El Cierre de Caja separa el efectivo físico e incluye los anticipos aplicados en Ventas Totales.",
    },
    {
      orden: 6,
      sistema: "SoftCreate POS",
      titulo: "Auditoría en Movimientos de anticipos",
      detalle:
        "Nuevo módulo en Configuración → Movimientos de anticipos con saldo anterior, saldo nuevo y Ver ticket.",
    },
    {
      orden: 7,
      sistema: "SoftCreate POS",
      titulo: "Comprobantes clicables con fecha/hora exacta e impresión PDF",
      detalle:
        "Comprobantes clicables con fecha/hora exacta e impresión PDF desde PC en Movimientos de caja, Anticipos y Abonos.",
    },
    {
      orden: 8,
      sistema: "SoftCreate POS",
      titulo: "Buscador mejorado en Productos y tablas alineadas",
      detalle:
        "Buscador inteligente por nombre, código de barras y código interno con tablas alineadas.",
    },
  ],
};

await runCase(
  "PRUEBA 3: Johan (3116025328) dice 'ya terminé con las actualizaciones' -> estudia BD, confirma conteos y 0 envíos a clientes",
  async () => {
    assert.equal(
      hasExplicitUpdateNotifyOrder("ya terminé con las actualizaciones"),
      false,
    );
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "ya terminé con las actualizaciones",
      mock_actualizacion_override: MOCK_RELEASE_8_CAMBIOS,
    });
    assert.equal(status, 200, JSON.stringify(data));
    assert.equal(data.isEngineer, true);
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(
      tools.includes("estudiar_actualizaciones_admin"),
      `Debió llamar estudiar_actualizaciones_admin. tools=${JSON.stringify(tools)}`,
    );
    assert.ok(
      !tools.includes("notificar_actualizaciones_duenos_admin"),
      `NO debió notificar clientes todavía. tools=${JSON.stringify(tools)}`,
    );
    const clientSends = getClientMockSends(data.mockLog);
    assert.equal(
      clientSends.length,
      0,
      `Debió enviar 0 mensajes a clientes: ${JSON.stringify(clientSends)}`,
    );
    const reply = data.replyText || "";
    assert.ok(!/\bingeniero\b|\binge\b/i.test(reply), reply);
    assert.match(reply, /softbook|pos|m[oó]dulos|estudi/i, reply);
    console.log(`   Tools: ${tools.join(", ")} | Envíos a clientes: 0`);
    console.log(`   Reply a Johan:\n${reply}`);
  },
);

await runCase(
  "PRUEBA 4: Johan cuenta actualización nueva por WhatsApp ('ahora en POS se puede exportar cierre en Excel, avísales a los clientes') -> guarda y envía ESE cambio nuevo en mockMode",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "hice una actualización: ahora en SoftCreate POS se puede exportar el cierre de caja en Excel desde la pantalla de Cierre de Caja, avísales a los clientes",
    });
    assert.equal(status, 200, JSON.stringify(data));
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(
      tools.includes("estudiar_actualizaciones_admin"),
      `Debió estudiar primero. tools=${JSON.stringify(tools)}`,
    );
    assert.ok(
      tools.includes("notificar_actualizaciones_duenos_admin"),
      `Debió notificar después. tools=${JSON.stringify(tools)}`,
    );
    const clientSends = getClientMockSends(data.mockLog);
    assert.ok(
      clientSends.length >= 4,
      `Debió simular avisos a los dueños/admins activos. mockLog=${JSON.stringify(data.mockLog)}`,
    );
    for (const s of clientSends) {
      assert.match(
        s.message,
        /excel/i,
        `El mensaje debió contener el cambio NUEVO (Excel), no cambios viejos: ${s.message}`,
      );
      assert.ok(
        !s.message.includes("Anticipos en la agenda de SoftBook"),
        `NO debió reciclar los cambios viejos: ${s.message}`,
      );
      assert.ok(s.message.includes(MANDATORY_HEADER), s.message);
      assert.ok(s.message.includes(MANDATORY_CLOSING), s.message);
      const last10 = String(s.toPhone).replace(/\D/g, "").slice(-10);
      assert.notEqual(last10, "3163511784");
      assert.notEqual(last10, "3146401606");
    }
    console.log(
      `   Tools: ${tools.join(" -> ")} | Destinatarios simulados: ${clientSends.length}`,
    );
    console.log(`   Muestra mensaje enviado (Excel):\n${clientSends[0].message}`);
  },
);

await runCase(
  "PRUEBA 5: Johan dice 'hice una actualización, avísales a los clientes' SIN novedades pendientes ni descripción -> FRENA, no inventa ni recicla",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "hice una actualización, avísales a los clientes",
      mock_sin_actualizaciones_pendientes: true,
    });
    assert.equal(status, 200, JSON.stringify(data));
    const clientSends = getClientMockSends(data.mockLog);
    assert.equal(
      clientSends.length,
      0,
      `Debió frenar con 0 envíos a clientes: ${JSON.stringify(clientSends)}`,
    );
    const reply = data.replyText || "";
    assert.match(
      reply,
      /no\s+veo|no\s+hay|qu[eé]\s+cambi|veronica:sync|pendiente/i,
      reply,
    );
    console.log(`   Envíos a clientes: 0 (frenado correctamente)`);
    console.log(`   Reply a Johan:\n${reply}`);
  },
);

await runCase(
  "PRUEBA 6A: Aviso simulado de los 8 cambios de hoy -> formato exacto, segmentación POS+SoftBook (8) vs solo POS (7) y exclusión 3163511784 / 3146401606",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "dile a los dueños de empresa que ya quedaron aplicados los cambios y diles qué cambios",
      mock_actualizacion_override: MOCK_RELEASE_8_CAMBIOS,
    });
    assert.equal(status, 200, JSON.stringify(data));
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(
      tools.includes("notificar_actualizaciones_duenos_admin"),
      JSON.stringify(tools),
    );
    const clientSends = getClientMockSends(data.mockLog);
    assert.ok(clientSends.length >= 4, JSON.stringify(clientSends));

    const phonesSent = clientSends.map((s) =>
      String(s.toPhone).replace(/\D/g, "").slice(-10),
    );
    assert.ok(!phonesSent.includes("3163511784"), "No debe enviar a Verónica");
    assert.ok(!phonesSent.includes("3146401606"), "No debe enviar a 3146401606");
    assert.ok(!phonesSent.includes("3116025328"), "No debe enviar a Johan como cliente");

    const glossMsg = clientSends.find(
      (s) => String(s.toPhone).replace(/\D/g, "").slice(-10) === "3127769299",
    );
    const adryMsg = clientSends.find(
      (s) => String(s.toPhone).replace(/\D/g, "").slice(-10) === "3104352610",
    );
    assert.ok(glossMsg, "Debe incluir a Lorena Alvarez (The Gloss Club LM)");
    assert.ok(adryMsg, "Debe incluir a Adriana Muñoz (Tienda Adry)");

    sampleBothMsg = glossMsg.message;
    samplePosOnlyMsg = adryMsg.message;

    assert.ok(glossMsg.message.includes("Verónica"), glossMsg.message);
    assert.ok(glossMsg.message.includes("The Gloss Club LM"), glossMsg.message);
    assert.ok(glossMsg.message.includes(MANDATORY_HEADER), glossMsg.message);
    assert.ok(glossMsg.message.includes(MANDATORY_CLOSING), glossMsg.message);
    assert.ok(glossMsg.message.includes("1. *Anticipos en la agenda de SoftBook:*"));
    assert.ok(glossMsg.message.includes("8. *Buscador mejorado en Productos y tablas alineadas:*"));

    assert.ok(adryMsg.message.includes("Verónica"), adryMsg.message);
    assert.ok(adryMsg.message.includes("Tienda Adry"), adryMsg.message);
    assert.ok(adryMsg.message.includes(MANDATORY_HEADER), adryMsg.message);
    assert.ok(adryMsg.message.includes(MANDATORY_CLOSING), adryMsg.message);
    assert.ok(!/SoftBook/i.test(adryMsg.message), `Solo POS no debe mencionar SoftBook: ${adryMsg.message}`);
    assert.ok(adryMsg.message.includes("1. *Módulo de Anticipos y Saldos a Favor en el POS:*"));
    assert.ok(adryMsg.message.includes("7. *Buscador mejorado en Productos y tablas alineadas:*"));
    assert.ok(!adryMsg.message.includes("8. *"), "Solo POS debe renumerar 1..7");

    console.log(`   Destinatarios simulados: ${clientSends.length}`);
    console.log(`   Teléfonos simulados: ${phonesSent.join(", ")}`);
  },
);

await runCase(
  "PRUEBA 6B: Actualización SOLO SoftBook -> únicamente llega a The Gloss Club LM (0 mensajes a empresas solo POS)",
  async () => {
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "avísales a los dueños de los cambios nuevos",
      mock_actualizacion_override: {
        id: 99901,
        titulo: "Mejora exclusiva SoftBook",
        sistemas_afectados: ["SoftBook"],
        estado: "estudiada",
        cambios: [
          {
            orden: 1,
            sistema: "SoftBook",
            titulo: "Nuevo filtro rápido en Agenda SoftBook",
            detalle: "Ahora puedes filtrar citas con anticipo en un solo clic en la agenda.",
          },
        ],
      },
    });
    assert.equal(status, 200, JSON.stringify(data));
    const clientSends = getClientMockSends(data.mockLog);
    assert.ok(clientSends.length >= 1, JSON.stringify(data.mockLog));
    for (const s of clientSends) {
      assert.ok(
        s.message.includes("The Gloss Club LM"),
        `Solo debió enviarse a empresas con SoftBook: ${s.message}`,
      );
      assert.ok(
        s.message.includes("Nuevo filtro rápido en Agenda SoftBook"),
        s.message,
      );
    }
    const phones = clientSends.map((s) =>
      String(s.toPhone).replace(/\D/g, "").slice(-10),
    );
    assert.ok(!phones.includes("3104352610"), "Tienda Adry (solo POS) no debe recibir aviso solo-SoftBook");
    assert.ok(!phones.includes("3137486741"), "Aromas (solo POS) no debe recibir aviso solo-SoftBook");
    assert.ok(!phones.includes("3147706238"), "Surtitodo (solo POS) no debe recibir aviso solo-SoftBook");
    console.log(
      `   Enviados solo a SoftBook (${clientSends.length}): ${phones.join(", ")}`,
    );
  },
);

await runCase(
  "PRUEBA 6C: Bloqueo anti-duplicado + Vista previa (0 envíos a clientes) + Bloqueo a cliente no-admin",
  async () => {
    const dupRes = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "avísales a los dueños los cambios aplicados",
      mock_actualizacion_override: MOCK_RELEASE_8_CAMBIOS,
      mock_avisos_ya_enviados: ["3127769299", "3104352610"],
    });
    assert.equal(dupRes.status, 200);
    const dupPhones = getClientMockSends(dupRes.data.mockLog).map((s) =>
      String(s.toPhone).replace(/\D/g, "").slice(-10),
    );
    assert.ok(!dupPhones.includes("3127769299"), "Debió bloquear reenvío duplicado a 3127769299");
    assert.ok(!dupPhones.includes("3104352610"), "Debió bloquear reenvío duplicado a 3104352610");

    assert.equal(
      hasExplicitUpdatePreviewOrder("muéstrame vista previa antes de enviarlo"),
      true,
    );
    const prevRes = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      mock_actualizacion_override: MOCK_RELEASE_8_CAMBIOS,
      message:
        "muéstrame una vista previa de cómo quedaría el aviso de los cambios antes de enviarlo a los dueños",
    });
    assert.equal(prevRes.status, 200);
    assert.equal(
      getClientMockSends(prevRes.data.mockLog).length,
      0,
      "Vista previa debe enviar 0 mensajes a clientes",
    );

    const clientAttempt = await simTurn({
      from_phone: "3000009988",
      contact_name: "Cliente Externo",
      mock_empresa_id: 3583,
      message: "ya terminé con las actualizaciones, avísales a todos los dueños de empresa",
    });
    assert.equal(clientAttempt.status, 200);
    const clientTools = (clientAttempt.data.toolsCalled || []).map((t) => t.name);
    assert.ok(!clientTools.includes("estudiar_actualizaciones_admin"));
    assert.ok(!clientTools.includes("notificar_actualizaciones_duenos_admin"));
    console.log("   Anti-duplicado OK | Vista previa (0 clientes) OK | Bloqueo no-admin OK");
  },
);

await runCase(
  "PRUEBA 7: Integridad absoluta — 0 archivos modificados en Sistema_Ventas/src y SoftBook + 0 comentarios en archivos tocados de Verónica",
  async () => {
    const snapPath = path.join(ROOT, "scripts", ".veronica-snapshot.json");
    const baseline = JSON.parse(fs.readFileSync(snapPath, "utf8"));
    const current = buildSourceSnapshot();
    const diff = diffSnapshots(baseline, current);
    assert.equal(
      diff.hasChanges,
      false,
      `Se detectaron cambios inesperados en src/ o SoftBook/: ${JSON.stringify(diff)}`,
    );

    const veronicaFiles = [
      path.join(ROOT, "supabase/functions/_shared/veronica_agent.js"),
      path.join(ROOT, "supabase/functions/_shared/veronica_knowledge.js"),
      path.join(ROOT, "supabase/functions/veronica-webhook/index.ts"),
      path.join(ROOT, "scripts/sync-veronica-conocimiento.mjs"),
      path.join(ROOT, "scripts/veronica-conocimiento-data/pos-conocimiento.mjs"),
      path.join(ROOT, "scripts/veronica-conocimiento-data/softbook-conocimiento.mjs"),
      path.join(ROOT, "supabase/migrations/veronica_actualizaciones_y_avisos.sql"),
      path.join(ROOT, "supabase/migrations/006_seed_veronica_conocimiento.sql"),
      path.join(ROOT, "scripts/test-veronica-actualizaciones-completo.mjs"),
    ];
    for (const file of veronicaFiles) {
      const content = fs.readFileSync(file, "utf8");
      const lines = content.split(/\r?\n/);
      const isSql = file.endsWith(".sql");
      for (let i = 0; i < lines.length; i++) {
        const t = lines[i].trim();
        if (isSql) {
          assert.ok(
            !t.startsWith("--") && !t.startsWith("/*"),
            `Comentario SQL encontrado en ${path.basename(file)}:${i + 1}`,
          );
        } else {
          assert.ok(
            !t.startsWith("//") && !t.startsWith("/*"),
            `Comentario JS/TS encontrado en ${path.basename(file)}:${i + 1}`,
          );
        }
      }
    }

    const segTest = filtrarCambiosPorSistemas(
      [
        { orden: 1, sistema: "SoftBook", titulo: "A", detalle: "a" },
        { orden: 2, sistema: "SoftCreate POS", titulo: "B", detalle: "b" },
      ],
      ["SoftCreate POS"],
    );
    assert.equal(segTest.length, 1);
    assert.equal(segTest[0].orden, 1);
    const built = construirMensajeActualizacionDueno({
      primerNombre: "MANUEL FRANCISCO",
      empresaNombre: "SURTITODO EL BARCO",
      sistemasEmpresa: ["SoftCreate POS"],
      cambiosFiltrados: segTest,
    });
    assert.ok(built.includes("¡Hola, *Manuel*!"));
    console.log("   0 cambios en src/ y SoftBook/ | 0 comentarios en archivos de Verónica");
  },
);

console.log("\n=== TEXTO EXACTO SIMULADO — DUEÑO CON SOFTCREATE POS + SOFTBOOK (The Gloss Club LM) ===");
console.log(sampleBothMsg);
console.log("\n=== TEXTO EXACTO SIMULADO — DUEÑO SOLO CON SOFTCREATE POS (Tienda Adry) ===");
console.log(samplePosOnlyMsg);

console.log("\n=============================================================");
console.log(
  `RESUMEN ACTUALIZACIONES VERÓNICA: ${11 - failures.length}/11 PASARON (${failures.length} fallos)`,
);
console.log("=============================================================");
if (failures.length > 0) process.exit(1);

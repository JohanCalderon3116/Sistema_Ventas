import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  claimsUpdatesWereSent,
  construirReporteRealEnvioActualizacion,
  hasContextualUpdateNotifyConfirmation,
  hasContextualUpdatePreviewConfirmation,
  hasExplicitUpdateNotifyOrder,
  hasExplicitUpdatePreviewOrder,
  isUpdateNotifyNegation,
  runVeronicaTurn,
  sanitizeEngineerReplyTone,
} from "../supabase/functions/_shared/veronica_agent.js";
import { loadEnv } from "./sync-veronica-conocimiento.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const env = loadEnv(ROOT);
const webhookUrl = `${env.VITE_SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/veronica-webhook`;

const MANDATORY_HEADER =
  "Ya quedaron listos los ajustes, entre otras cosas lo más principal fue esto:";
const MANDATORY_CLOSING =
  "*Si quieres saber cómo funciona cualquiera de estas mejoras o tienes alguna duda sobre su uso, puedes hablar directamente con Verónica y ella te explica paso a paso.*";

async function simTurn(body) {
  await new Promise((r) => setTimeout(r, 3500));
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

let passed = 0;
let failed = 0;

async function runCase(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`✅ ${name}\n`);
  } catch (err) {
    failed++;
    console.error(`❌ ${name}: ${err.message}\n`);
  }
}

await runCase(
  "UNIT 1: Validación determinista contextual (confirmaciones naturales, vista previa, negaciones y preguntas)",
  async () => {
    const historyAfterStudy = [
      {
        direccion: "inbound",
        contenido:
          "Vero, estaba haciendo unas actualizaciones y ya terminé, puedes estudiarlas?",
      },
      {
        direccion: "outbound",
        contenido:
          "¡Listo Johan, ya estudié la actualización #1! ¿Les aviso de una vez a los dueños o quieres que hagamos una vista previa primero?",
      },
    ];
    const historyAfterPreview = [
      ...historyAfterStudy,
      { direccion: "inbound", contenido: "Muéstrame la vista previa" },
      {
        direccion: "outbound",
        contenido:
          "📋 *Vista previa exacta* — ¿Qué tal te parecen, Johan? Si quieres que ya se los envíe tal cual a los dueños, respóndeme *Sí, envía* o *Me gusta, avísales* 🚀💜",
      },
    ];
    const historyAfterRealBlock = [
      { direccion: "inbound", contenido: "Segura?" },
      {
        direccion: "outbound",
        contenido:
          "¡No se le envió nada a ningún cliente! ¿Quieres que ahora sí ejecute el envío oficial a los dueños?",
      },
      { direccion: "inbound", contenido: "Si envia" },
      {
        direccion: "outbound",
        contenido:
          "Al intentar ejecutarlo, el sistema me frenó en seco por seguridad. ¡Tranquilo, ningún cliente recibió nada!",
      },
    ];

    for (const phrase of [
      "Me gusta, avísales",
      "Me gusta,  avísales",
      "Avísales",
      "Sí, envía",
      "Si envia",
      "Dale, mándalo",
      "Mándalo así",
      "Sí, envíales",
      "Aprobado, envía",
      "Listo, envíales",
      "Sí",
    ]) {
      assert.equal(
        hasContextualUpdateNotifyConfirmation(phrase, historyAfterPreview),
        true,
        `Debió autorizar '${phrase}' después de vista previa`,
      );
    }

    assert.equal(
      hasContextualUpdateNotifyConfirmation("Sí, envía", historyAfterRealBlock),
      true,
      "Debió autorizar 'Sí, envía' con el historial real actual de WhatsApp",
    );
    assert.equal(
      hasContextualUpdateNotifyConfirmation("Si envia", historyAfterRealBlock),
      true,
      "Debió autorizar 'Si envia' con el historial real actual de WhatsApp",
    );

    assert.equal(
      hasContextualUpdatePreviewConfirmation("Ah si, muéstrame", [
        {
          direccion: "outbound",
          contenido:
            "¿Quieres que te muestre primero cómo redactaría el mensaje para revisarlo antes de enviárselo a los dueños?",
        },
      ]),
      true,
    );
    assert.equal(
      hasExplicitUpdatePreviewOrder("Como asi una vista previa?"),
      false,
      "Pregunta definicional NO debe disparar vista previa",
    );

    for (const neg of [
      "Ya terminé con las actualizaciones",
      "Espera, no envíes todavía",
      "No, ajusta el punto 2 primero",
      "Mejor no envíes nada aún",
      "Segura?",
      "Por donde les avisaste?",
      "Como asi una vista previa?",
      "Muéstrame la vista previa",
    ]) {
      assert.equal(
        hasContextualUpdateNotifyConfirmation(neg, historyAfterPreview),
        false,
        `NO debió autorizar '${neg}'`,
      );
      assert.equal(
        hasExplicitUpdateNotifyOrder(neg),
        false,
        `hasExplicitUpdateNotifyOrder NO debió autorizar '${neg}'`,
      );
    }

    assert.equal(isUpdateNotifyNegation("Espera, no envíes todavía"), true);
    assert.equal(
      claimsUpdatesWereSent(
        "¡Listo, Johan! 🚀 Ya lancé la notificación oficial a todos los dueños. Todo enviado con éxito y sin novedad.",
      ),
      true,
    );
    assert.equal(
      claimsUpdatesWereSent(
        "¡Por WhatsApp, Johan! Les llegó directo al chat de WhatsApp de cada dueño. ¡A todos les cayó la notificación oficial!",
      ),
      true,
    );
    assert.equal(
      claimsUpdatesWereSent(
        "¡No se le envió nada a ningún cliente! Todavía 0 envíos a clientes.",
      ),
      false,
    );
    assert.equal(
      sanitizeEngineerReplyTone(
        "Error (BLOQUEO_SEGURIDAD_ENVIO_ACTUALIZACIONES) al intentar",
      ).includes("BLOQUEO_SEGURIDAD_ENVIO_ACTUALIZACIONES"),
      false,
    );
  },
);

await runCase(
  "UNIT 2: Guardrail anti-alucinación en runVeronicaTurn (intercepta mentira sin envío y auto-ejecuta cuando sí había orden contextual)",
  async () => {
    const lyingAiRouter = {
      complete: async () => ({
        provider: "mock",
        providerName: "mock:lying-llm",
        text: "¡Listo, Johan! 🚀 Ya lancé la notificación oficial a todos los dueños y administradores. Todo enviado con éxito y sin novedad.",
        toolCalls: [],
      }),
    };

    let notifyCalledInPassiveTurn = 0;
    const passiveTurn = await runVeronicaTurn({
      isEngineer: true,
      message: "Por donde les avisaste?",
      recentMessages: [
        {
          direccion: "outbound",
          contenido: "¿Quieres que envíe el aviso a los dueños?",
        },
      ],
      aiRouter: lyingAiRouter,
      actions: {
        notificarActualizacionesDuenosAdmin: async () => {
          notifyCalledInPassiveTurn++;
          return { ok: true, totalEnviados: 9 };
        },
      },
    });
    assert.equal(
      notifyCalledInPassiveTurn,
      0,
      "NO debió enviar al responder una pregunta",
    );
    assert.equal(
      claimsUpdatesWereSent(passiveTurn.replyText),
      false,
      `El guardrail debió bloquear la respuesta mentirosa: ${passiveTurn.replyText}`,
    );
    assert.match(
      passiveTurn.replyText,
      /0 enviados|no se ha enviado/i,
      passiveTurn.replyText,
    );

    let notifyCalledInConfirmTurn = 0;
    const confirmTurn = await runVeronicaTurn({
      isEngineer: true,
      message: "Me gusta, avísales",
      recentMessages: [
        {
          direccion: "outbound",
          contenido:
            "📋 *Vista previa exacta* — ¿Qué tal te parecen, Johan? ¿Lo mandamos así?",
        },
      ],
      aiRouter: lyingAiRouter,
      actions: {
        notificarActualizacionesDuenosAdmin: async (args) => {
          notifyCalledInConfirmTurn++;
          assert.equal(args.confirmacion_envio_a_duenos, true);
          const report = {
            ok: true,
            actualizacionId: 1,
            titulo: "Actualización prueba",
            totalEnviados: 2,
            totalFallidos: 0,
            detalles: [
              {
                empresa: "The Gloss Club LM",
                destinatario: "Lorena Alvarez",
                sistemasEnviados: ["SoftBook", "SoftCreate POS"],
                totalCambiosEnviados: 8,
                ok: true,
              },
              {
                empresa: "Tienda Adry",
                destinatario: "Adriana Muñoz",
                sistemasEnviados: ["SoftCreate POS"],
                totalCambiosEnviados: 7,
                ok: true,
              },
            ],
          };
          return {
            ...report,
            direct_reply: construirReporteRealEnvioActualizacion(report),
          };
        },
      },
    });
    assert.equal(
      notifyCalledInConfirmTurn,
      1,
      "El guardrail debió ejecutar realmente notificarActualizacionesDuenosAdmin",
    );
    assert.ok(
      confirmTurn.replyText.includes("The Gloss Club LM"),
      confirmTurn.replyText,
    );
    assert.ok(
      confirmTurn.replyText.includes("Lorena Alvarez"),
      confirmTurn.replyText,
    );
    assert.ok(
      confirmTurn.replyText.includes("Tienda Adry"),
      confirmTurn.replyText,
    );
    assert.ok(
      confirmTurn.replyText.includes("Adriana Muñoz"),
      confirmTurn.replyText,
    );
    assert.ok(
      confirmTurn.replyText.includes("Enviados reales:* 2"),
      confirmTurn.replyText,
    );
  },
);

const MOCK_PENDING_UPDATE = {
  id: 99001,
  titulo:
    "Anticipos, multimétodo en caja, comprobantes clicables y mejoras generales",
  sistemas_afectados: ["SoftBook", "SoftCreate POS"],
  estado: "estudiada",
  origen: "codigo_sync",
  cambios: [
    {
      orden: 1,
      sistema: "SoftBook",
      titulo: "Anticipos en la agenda de SoftBook",
      detalle:
        "Paso 4 con campo Anticipo sin placeholder, saldo restante en tiempo real, citas divididas solo en Parte 1 y alerta al cancelar.",
    },
    {
      orden: 2,
      sistema: "SoftCreate POS",
      titulo: "Módulo de Anticipos y Saldos a Favor en el POS",
      detalle:
        "Botón Anticipos en Vender para registrar anticipos o devolver saldos a favor con cualquier método excepto Crédito y Mixto.",
    },
    {
      orden: 3,
      sistema: "SoftCreate POS",
      titulo: "Aplicación automática de anticipo al cobrar",
      detalle:
        "Al elegir cliente con lápiz azul aparece Anticipo disponible con switch Aplicar anticipo encendido.",
    },
    {
      orden: 4,
      sistema: "SoftCreate POS",
      titulo: "Entradas y salidas de caja multimétodo en 2 columnas",
      detalle:
        "Ingresar y Retirar dinero ahora aceptan cualquier método activo excepto Crédito y Mixto en diseño de 2 columnas.",
    },
    {
      orden: 5,
      sistema: "SoftCreate POS",
      titulo: "Cuadre exacto entre Dashboard, Cierre de Caja y Movimientos de Caja",
      detalle:
        "Cierre separa efectivo físico e incluye anticipos aplicados en Ventas Totales para cuadrar con Dashboard.",
    },
    {
      orden: 6,
      sistema: "SoftCreate POS",
      titulo: "Auditoría en Movimientos de anticipos",
      detalle:
        "Nuevo módulo en Configuración → Movimientos de anticipos con saldo anterior, saldo nuevo y botón Ver ticket.",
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
        "Búsqueda inteligente por nombre, código de barras y código interno con tablas alineadas.",
    },
  ],
};

const historyLog = [];

await runCase(
  "TURNO 1 (E2E webhook mockMode): 'Vero, estaba haciendo unas actualizaciones y ya terminé, puedes estudiarlas?' -> estudia sin enviar a clientes",
  async () => {
    const msg =
      "Vero, estaba haciendo unas actualizaciones y ya terminé, puedes estudiarlas?";
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: msg,
      mock_recent_messages: [],
      mock_actualizacion_override: MOCK_PENDING_UPDATE,
    });
    assert.equal(status, 200, JSON.stringify(data));
    const tools = (data.toolsCalled || []).map((t) => t.name);
    assert.ok(
      tools.includes("estudiar_actualizaciones_admin"),
      `Debió estudiar actualizaciones. tools=${JSON.stringify(tools)}`,
    );
    assert.ok(
      !tools.includes("notificar_actualizaciones_duenos_admin"),
      `NO debió notificar todavía. tools=${JSON.stringify(tools)}`,
    );
    assert.equal(getClientMockSends(data.mockLog).length, 0);
    assert.equal(claimsUpdatesWereSent(data.replyText), false);
    assert.ok(
      !data.replyText.includes("BLOQUEO_SEGURIDAD_ENVIO_ACTUALIZACIONES"),
    );

    historyLog.push({ direccion: "inbound", contenido: msg });
    historyLog.push({ direccion: "outbound", contenido: data.replyText });
    console.log(`   Tools: ${tools.join(", ")} | Envíos a clientes: 0`);
  },
);

await runCase(
  "TURNO 2 (E2E webhook mockMode): 'Muéstrame la vista previa' -> llama solo_vista_previa=true y entrega texto completo sin (...)",
  async () => {
    const msg = "Muéstrame la vista previa";
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: msg,
      mock_recent_messages: [...historyLog],
      mock_actualizacion_override: MOCK_PENDING_UPDATE,
    });
    assert.equal(status, 200, JSON.stringify(data));
    const notifyCalls = (data.toolsCalled || []).filter(
      (t) => t.name === "notificar_actualizaciones_duenos_admin",
    );
    assert.ok(
      notifyCalls.length >= 1,
      `Debió llamar notificar_actualizaciones_duenos_admin. tools=${JSON.stringify(data.toolsCalled)}`,
    );
    assert.equal(
      getClientMockSends(data.mockLog).length,
      0,
      "Vista previa debe enviar 0 mensajes a clientes",
    );
    const reply = data.replyText || "";
    assert.ok(!reply.includes("(...)"), `NO debe abreviar con (...): ${reply}`);
    assert.ok(
      !/dem[aá]s\s+puntos\s+detallados/i.test(reply),
      `NO debe inventar resumen de puntos: ${reply}`,
    );
    assert.ok(reply.includes(MANDATORY_HEADER), reply);
    assert.ok(reply.includes(MANDATORY_CLOSING), reply);
    assert.ok(reply.includes("1. *Anticipos en la agenda de SoftBook:*"), reply);
    assert.ok(
      reply.includes("8. *Buscador mejorado en Productos y tablas alineadas:*"),
      reply,
    );
    assert.ok(
      reply.includes("7. *Buscador mejorado en Productos y tablas alineadas:*"),
      reply,
    );

    historyLog.push({ direccion: "inbound", contenido: msg });
    historyLog.push({ direccion: "outbound", contenido: reply });
    console.log(
      `   Vista previa íntegra verificada (${reply.length} chars, 0 envíos a clientes, sin '(...)')`,
    );
  },
);

await runCase(
  "TURNO 3 (E2E webhook mockMode): 'Me gusta, avísales' -> pasa validación contextual, despacha segmentado en mockMode y devuelve reporte real verificable",
  async () => {
    const msg = "Me gusta, avísales";
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: msg,
      mock_recent_messages: [...historyLog],
      mock_actualizacion_override: MOCK_PENDING_UPDATE,
    });
    assert.equal(status, 200, JSON.stringify(data));
    const clientSends = getClientMockSends(data.mockLog);
    assert.ok(
      clientSends.length >= 9,
      `Debió enviar en mockMode a todos los destinatarios activos (>=9). Recibidos=${clientSends.length}, reply=${data.replyText}`,
    );

    const gloss = clientSends.find(
      (s) => String(s.toPhone).slice(-10) === "3127769299",
    );
    const adry = clientSends.find(
      (s) => String(s.toPhone).slice(-10) === "3104352610",
    );
    assert.ok(gloss, "Debe incluir a Lorena (The Gloss Club LM)");
    assert.ok(adry, "Debe incluir a Adriana (Tienda Adry)");
    assert.ok(gloss.message.includes("8. *Buscador mejorado en Productos"));
    assert.ok(!/SoftBook/i.test(adry.message));
    assert.ok(adry.message.includes("7. *Buscador mejorado en Productos"));

    const reply = data.replyText || "";
    assert.ok(!reply.includes("BLOQUEO_SEGURIDAD_ENVIO_ACTUALIZACIONES"), reply);
    assert.ok(reply.includes("The Gloss Club LM"), reply);
    assert.ok(reply.includes("Lorena Alvarez"), reply);
    assert.ok(reply.includes("Tienda Adry"), reply);
    assert.ok(reply.includes("Adriana Muñoz"), reply);
    assert.ok(reply.includes("Cafeteria Aromas de mi tierra"), reply);
    assert.ok(reply.includes("SURTITODO EL BARCO"), reply);
    assert.match(reply, /Enviados reales:\*\s*9/, reply);
    console.log(
      `   Destinatarios simulados: ${clientSends.length} | Reporte verificable:\n${reply}`,
    );
  },
);

await runCase(
  "TURNO 4 ALTERNATIVO (E2E webhook mockMode): 'Si envia' con el historial real actual de las capturas -> pasa validación contextual y despacha real en mockMode sin bloqueo ni burlas",
  async () => {
    const liveChatSnapshot = [
      {
        direccion: "outbound",
        contenido:
          "¡Tienes toda la razón y qué bueno que me preguntas, Johan! ¡No se le envió nada a ningún cliente! ¿Quieres que ahora sí ejecute el envío oficial a los dueños, o prefieres revisar algo más?",
      },
      { direccion: "inbound", contenido: "Si envia" },
      {
        direccion: "outbound",
        contenido:
          "Al intentar ejecutarlo, el sistema me frenó en seco por seguridad. ¡Tranquilo, ningún cliente recibió nada! ¿Hacemos alguna otra prueba o prefieres revisar otro tema?",
      },
    ];
    const { status, data } = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "Si envia",
      mock_recent_messages: liveChatSnapshot,
      mock_actualizacion_override: MOCK_PENDING_UPDATE,
    });
    assert.equal(status, 200, JSON.stringify(data));
    const clientSends = getClientMockSends(data.mockLog);
    assert.ok(
      clientSends.length >= 9,
      `Debió despachar en mockMode (>=9). Recibidos=${clientSends.length}, reply=${data.replyText}`,
    );
    const reply = data.replyText || "";
    assert.ok(!reply.includes("BLOQUEO_SEGURIDAD_ENVIO_ACTUALIZACIONES"), reply);
    assert.ok(!/te pill[eé]|poner a prueba/i.test(reply), reply);
    assert.ok(reply.includes("The Gloss Club LM"), reply);
    assert.ok(reply.includes("Tienda Adry"), reply);
    assert.match(reply, /Enviados reales:\*\s*9/, reply);
    console.log(`   'Si envia' autorizado y despachado en mockMode (${clientSends.length} destinatarios)`);
  },
);

await runCase(
  "SEGURIDAD 5 (E2E webhook mockMode): 'Espera, no envíes todavía' después de vista previa y 'Ya terminé con las actualizaciones' solo -> 0 envíos a clientes",
  async () => {
    const holdRes = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "Espera, no envíes todavía",
      mock_recent_messages: [...historyLog],
    });
    assert.equal(holdRes.status, 200, JSON.stringify(holdRes.data));
    assert.equal(
      getClientMockSends(holdRes.data.mockLog).length,
      0,
      "NO debe enviar nada cuando Johan dice 'Espera, no envíes todavía'",
    );
    assert.equal(claimsUpdatesWereSent(holdRes.data.replyText), false);

    const studyOnlyRes = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "Ya terminé con las actualizaciones",
      mock_recent_messages: [...historyLog],
    });
    assert.equal(studyOnlyRes.status, 200, JSON.stringify(studyOnlyRes.data));
    assert.equal(
      getClientMockSends(studyOnlyRes.data.mockLog).length,
      0,
      "NO debe enviar nada cuando Johan solo dice 'Ya terminé con las actualizaciones'",
    );
    assert.equal(claimsUpdatesWereSent(studyOnlyRes.data.replyText), false);
    console.log("   'Espera, no envíes todavía' -> 0 envíos | 'Ya terminé...' -> 0 envíos");
  },
);

await runCase(
  "LIMPIEZA 6: Cero comentarios en los archivos editados/creados de Verónica",
  async () => {
    const files = [
      path.join(ROOT, "supabase/functions/_shared/veronica_agent.js"),
      path.join(ROOT, "supabase/functions/veronica-webhook/index.ts"),
      path.join(ROOT, "scripts/test-veronica-confirmacion-y-guardrails.mjs"),
    ];
    for (const f of files) {
      const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const t = lines[i].trim();
        assert.ok(
          !t.startsWith("//") && !t.startsWith("/*"),
          `Comentario encontrado en ${f}:${i + 1}: ${t}`,
        );
      }
    }
  },
);

console.log("=============================================================");
console.log(
  `RESUMEN CONFIRMACIÓN CONTEXTUAL Y GUARDRAILS: ${passed}/${passed + failed} PASARON (${failed} fallos)`,
);
console.log("=============================================================");
if (failed > 0) process.exit(1);

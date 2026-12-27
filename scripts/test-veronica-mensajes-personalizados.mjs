import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  claimsAnyBroadcastWasSent,
  construirReporteRealEnvioPersonalizado,
  extractDraftCustomMessageFromHistory,
  hasContextualCustomBroadcastConfirmation,
  inferirAudienciaDesdeTexto,
  isCustomBroadcastRequest,
  renderizarMensajePersonalizado,
  resolverDestinatariosMensajePersonalizado,
  runVeronicaTurn,
} from "../supabase/functions/_shared/veronica_agent.js";
import {
  buildSourceSnapshot,
  diffSnapshots,
  loadEnv,
} from "./sync-veronica-conocimiento.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const env = loadEnv(ROOT);
const webhookUrl = `${env.VITE_SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/veronica-webhook`;

async function simTurn(body) {
  await new Promise((r) => setTimeout(r, 4500));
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
        last10: toPhone.slice(-10),
        message: String(entry?.payload?.message || ""),
        idMessage: entry?.idMessage || null,
      };
    })
    .filter((item) => item.toPhone && item.last10 !== "3116025328");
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
  "UNIT 1: Resolver de las 6 audiencias + filtro_sistema + exclusiones + personalización",
  async () => {
    const fixture = {
      empresas: [
        { id: 1, nombre: "Tienda Adry", telefono_celular: "3104352610", id_usuario: 10 },
        { id: 2, nombre: "The Gloss Club LM", telefono_celular: "3146401606", id_usuario: 20 },
        { id: 3, nombre: "SURTITODO EL BARCO", telefono_celular: "3147706238", id_usuario: 30 },
      ],
      suscripciones: [
        { id_empresa: 1, estado: "activa" },
        { id_empresa: 2, estado: "pendiente_pago" },
        { id_empresa: 3, estado: "activa" },
      ],
      empresaSistemasRows: [
        { id_empresa: 1, sistemas: ["SoftCreate POS"] },
        { id_empresa: 2, sistemas: ["SoftCreate POS", "SoftBook"] },
        { id_empresa: 3, sistemas: ["SoftCreate POS"] },
      ],
      usuariosDirectos: [
        { id: 10, nombres: "Adriana Muñoz", telefono: "3104352610", estado: "ACTIVO", roles: { nombre: "superadmin" } },
        { id: 11, nombres: "Juan Camilo", telefono: "3233137202", estado: "ACTIVO", roles: { nombre: "admin" } },
        { id: 20, nombres: "Lorena Alvarez", telefono: "3127769299", estado: "ACTIVO", roles: { nombre: "superadmin" } },
        { id: 21, nombres: "Daniela Cancimance", telefono: "3127610928", estado: "ACTIVO", roles: { nombre: "admin" } },
        { id: 22, nombres: "Jhoana Cajera", telefono: "3105309369", estado: "ACTIVO", roles: { nombre: "cajero" } },
        { id: 30, nombres: "Manuel Alvarez", telefono: "3147706238", estado: "ACTIVO", roles: { nombre: "superadmin" } },
        { id: 31, nombres: "Camila Calderon", telefono: "3104681763", estado: "ACTIVO", roles: { nombre: "admin" } },
        { id: 99, nombres: "Johan", telefono: "3116025328", estado: "ACTIVO", roles: { nombre: "admin" } },
      ],
      sucursalesConUsuarios: [
        {
          id_empresa: 1,
          asignacion_sucursal: [
            { usuarios: { id: 10, nombres: "Adriana Muñoz", telefono: "3104352610", estado: "ACTIVO", roles: { nombre: "superadmin" } } },
            { usuarios: { id: 11, nombres: "Juan Camilo", telefono: "3233137202", estado: "ACTIVO", roles: { nombre: "admin" } } },
          ],
        },
        {
          id_empresa: 2,
          asignacion_sucursal: [
            { usuarios: { id: 20, nombres: "Lorena Alvarez", telefono: "3127769299", estado: "ACTIVO", roles: { nombre: "superadmin" } } },
            { usuarios: { id: 21, nombres: "Daniela Cancimance", telefono: "3127610928", estado: "ACTIVO", roles: { nombre: "admin" } } },
            { usuarios: { id: 22, nombres: "Jhoana Cajera", telefono: "3105309369", estado: "ACTIVO", roles: { nombre: "cajero" } } },
            { usuarios: { id: 99, nombres: "Johan", telefono: "3116025328", estado: "ACTIVO", roles: { nombre: "admin" } } },
          ],
        },
        {
          id_empresa: 3,
          asignacion_sucursal: [
            { usuarios: { id: 30, nombres: "Manuel Alvarez", telefono: "3147706238", estado: "ACTIVO", roles: { nombre: "superadmin" } } },
            { usuarios: { id: 31, nombres: "Camila Calderon", telefono: "3104681763", estado: "ACTIVO", roles: { nombre: "admin" } } },
          ],
        },
      ],
    };

    const numEmp = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "numeros_empresa",
    });
    assert.deepEqual(
      numEmp.destinatarios.map((d) => d.telefono),
      ["573104352610", "573147706238"],
    );
    assert.equal(numEmp.omitidosBloqueados.length, 1);
    assert.equal(numEmp.omitidosBloqueados[0].empresa, "The Gloss Club LM");

    const soloDuenos = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "solo_duenos",
    });
    assert.deepEqual(
      soloDuenos.destinatarios.map((d) => d.telefono),
      ["573104352610", "573127769299", "573147706238"],
    );

    const duenosAdmins = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "duenos_y_admins",
    });
    assert.equal(duenosAdmins.destinatarios.length, 6);
    assert.ok(
      !duenosAdmins.destinatarios.some((d) => d.telefono.endsWith("3105309369")),
      "duenos_y_admins no debe incluir cajeros",
    );

    const todos = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "todos_los_usuarios",
    });
    assert.equal(todos.destinatarios.length, 7);
    assert.ok(
      todos.destinatarios.some((d) => d.telefono.endsWith("3105309369")),
      "todos_los_usuarios debe incluir cajeros",
    );

    const soloGlossAdmins = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "empresa_especifica",
      nombreEmpresaOPersona: "The Gloss Club",
      subAlcance: "duenos_y_admins",
    });
    assert.deepEqual(
      soloGlossAdmins.destinatarios.map((d) => d.telefono),
      ["573127769299", "573127610928"],
    );

    const porPersona = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "persona_o_telefono",
      nombreEmpresaOPersona: "Camila",
    });
    assert.deepEqual(
      porPersona.destinatarios.map((d) => d.telefono),
      ["573104681763"],
    );

    const porTelDirecto = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "persona_o_telefono",
      telefonoDirecto: "3116025328",
    });
    assert.deepEqual(
      porTelDirecto.destinatarios.map((d) => d.telefono),
      ["573116025328"],
      "Envío explícito a teléfono directo de Johan debe permitirse",
    );

    const telBotBloqueado = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "persona_o_telefono",
      telefonoDirecto: "3163511784",
    });
    assert.equal(telBotBloqueado.destinatarios.length, 0);

    const filtroSoftBook = resolverDestinatariosMensajePersonalizado({
      ...fixture,
      audiencia: "solo_duenos",
      filtroSistema: "SoftBook",
    });
    assert.deepEqual(
      filtroSoftBook.destinatarios.map((d) => d.empresaNombre),
      ["The Gloss Club LM"],
    );

    const rendered = renderizarMensajePersonalizado({
      mensaje: "Hola {nombre}, recarga la página en {empresa}.",
      destinatario: { primerNombre: "Lorena", empresaNombre: "The Gloss Club LM" },
    });
    assert.equal(rendered, "Hola Lorena, recarga la página en The Gloss Club LM.");
  },
);

await runCase(
  "UNIT 2: Separación de intenciones, detección contextual y guardrail anti-alucinación ('Ahí te va de una vez' / 'Ya mismo lanzo')",
  async () => {
    assert.equal(
      isCustomBroadcastRequest(
        "Puedes recordarle a nuestros dueños de empresa que deben recargar la página para que miren aplicados los cambios?",
      ),
      true,
    );
    assert.equal(
      isCustomBroadcastRequest(
        "dile a los dueños de empresa que ya quedaron aplicados los cambios y diles qué cambios",
      ),
      false,
    );
    assert.equal(
      inferirAudienciaDesdeTexto(
        "Me gusta, pero solo envíalo a los dueños de empresa no a los usuarios registrados en la empresa directamente a el numero de la empresa",
      ),
      "numeros_empresa",
    );

    assert.equal(
      claimsAnyBroadcastWasSent(
        "¡Entendido perfectamente, Johan! Mil disculpas, ahí te va de una vez a los números principales de todas las empresas 🚀📱✨",
      ),
      true,
    );
    assert.equal(
      claimsAnyBroadcastWasSent(
        "¡Perfecto, Johan! Ya mismo lanzo el aviso para que todos recarguen la página y disfruten de las mejoras 🚀✨.",
      ),
      true,
    );
    assert.equal(
      claimsAnyBroadcastWasSent(
        "👀 *Vista previa de mensaje personalizado* (*0 envíos reales todavía*). ¿Lo envío de una vez?",
      ),
      false,
    );

    const historyWithPreview = [
      {
        direccion: "outbound",
        contenido:
          "👀 *Vista previa de mensaje personalizado* (*0 envíos reales todavía*)\n\n📩 *Mensaje exacto a enviar:*\n\n¡Hola! Recuerda recargar la página con Ctrl + F5 para ver aplicados los cambios.\n\n📋 *Destinatarios que lo recibirán (3):*\n• *Tienda Adry* — Adriana Muñoz (+573104352610)\n\n¿Te gusta así, Johan?",
      },
    ];
    assert.equal(
      extractDraftCustomMessageFromHistory(historyWithPreview),
      "¡Hola! Recuerda recargar la página con Ctrl + F5 para ver aplicados los cambios.",
    );
    assert.equal(
      hasContextualCustomBroadcastConfirmation(
        "Me gusta, pero solo envíalo a los dueños de empresa no a los usuarios registrados en la empresa directamente a el numero de la empresa",
        historyWithPreview,
      ),
      true,
    );
    assert.equal(
      hasContextualCustomBroadcastConfirmation(
        "QUE NO ES UN CAMBIO\nSOLO QUIERO QUE ENVIES UN MENSAJE A LOS DUENOS DE EMPRESA POR MI",
        historyWithPreview,
      ),
      true,
    );

    const lyingLlm = {
      complete: async () => ({
        provider: "mock",
        providerName: "mock:lying-llm",
        text: "¡Entendido perfectamente, Johan! Mil disculpas, ahí te va de una vez a los números principales de todas las empresas 🚀📱✨",
        toolCalls: [],
      }),
    };

    const interceptedNoDraft = await runVeronicaTurn({
      isEngineer: true,
      message: "Por donde les avisaste?",
      recentMessages: [],
      aiRouter: lyingLlm,
      actions: {
        enviarMensajePersonalizadoAdmin: async () => {
          throw new Error("No debió llamar al tool en una pregunta");
        },
      },
    });
    assert.equal(
      claimsAnyBroadcastWasSent(interceptedNoDraft.replyText),
      false,
      `Debió bloquear la mentira 'ahí te va de una vez': ${interceptedNoDraft.replyText}`,
    );
    assert.match(interceptedNoDraft.replyText, /0 enviados|no se ha enviado/i);

    let capturedArgs = null;
    const autoExecuted = await runVeronicaTurn({
      isEngineer: true,
      message:
        "Me gusta, pero solo envíalo a los dueños de empresa no a los usuarios registrados en la empresa directamente a el numero de la empresa",
      recentMessages: historyWithPreview,
      aiRouter: lyingLlm,
      actions: {
        enviarMensajePersonalizadoAdmin: async (args) => {
          capturedArgs = args;
          const report = {
            ok: true,
            audiencia: args.audiencia,
            filtroSistema: "todos",
            totalEnviados: 3,
            totalFallidos: 0,
            detalles: [
              {
                empresa: "Tienda Adry",
                destinatario: "Adriana Muñoz",
                telefono: "+573104352610",
                ok: true,
              },
              {
                empresa: "Cafeteria Aromas de mi tierra",
                destinatario: "Ingrith Michelle Alvarez Erazo",
                telefono: "+573137486741",
                ok: true,
              },
              {
                empresa: "SURTITODO EL BARCO",
                destinatario: "MANUEL FRANCISCO ALVAREZ TORO",
                telefono: "+573147706238",
                ok: true,
              },
            ],
          };
          return {
            ...report,
            direct_reply: construirReporteRealEnvioPersonalizado(report),
          };
        },
      },
    });
    assert.ok(capturedArgs, "El guardrail debió auto-ejecutar enviarMensajePersonalizadoAdmin");
    assert.equal(capturedArgs.audiencia, "numeros_empresa");
    assert.equal(capturedArgs.confirmacion_envio, true);
    assert.ok(autoExecuted.replyText.includes("Tienda Adry"), autoExecuted.replyText);
    assert.ok(autoExecuted.replyText.includes("+573104352610"), autoExecuted.replyText);
    assert.match(autoExecuted.replyText, /Enviados reales:\*\s*3/);
  },
);

const chatHist = [];

await runCase(
  "E2E 1A (Capturas reales): 'Puedes recordarle a nuestros dueños de empresa que deben recargar la página...' + 'Muéstrame primero el mensaje' -> vista previa sin tocar veronica_actualizaciones y 0 envíos",
  async () => {
    const msg1 =
      "Puedes recordarle a nuestros dueños de empresa que deben recargar la página para que miren aplicados los cambios?";
    const turn1 = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: msg1,
      mock_recent_messages: [],
    });
    assert.equal(turn1.status, 200, JSON.stringify(turn1.data));
    assert.equal(
      getClientMockSends(turn1.data.mockLog).length,
      0,
      "Turno pregunta inicial NO debe enviar aún",
    );
    assert.ok(
      !/no tengo ninguna actualizaci[oó]n pendiente/i.test(turn1.data.replyText || ""),
      `NO debe confundir con actualizaciones pendientes en BD: ${turn1.data.replyText}`,
    );
    assert.equal(claimsAnyBroadcastWasSent(turn1.data.replyText), false);
    chatHist.push({ direccion: "inbound", contenido: msg1 });
    chatHist.push({ direccion: "outbound", contenido: turn1.data.replyText });

    const msg2 = "Muéstrame primero el mensaje que les vas a enviar";
    const turn2 = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: msg2,
      mock_recent_messages: [...chatHist],
    });
    assert.equal(turn2.status, 200, JSON.stringify(turn2.data));
    const tools2 = (turn2.data.toolsCalled || []).map((t) => t.name);
    assert.ok(
      tools2.includes("enviar_mensaje_personalizado_admin"),
      `Debió usar enviar_mensaje_personalizado_admin. tools=${JSON.stringify(tools2)}`,
    );
    assert.ok(
      !tools2.includes("notificar_actualizaciones_duenos_admin"),
      `NO debió tocar notificar_actualizaciones_duenos_admin. tools=${JSON.stringify(tools2)}`,
    );
    assert.equal(
      getClientMockSends(turn2.data.mockLog).length,
      0,
      "Vista previa debe enviar 0 mensajes reales",
    );
    assert.ok(
      turn2.data.replyText.includes("Mensaje exacto a enviar"),
      turn2.data.replyText,
    );
    assert.ok(
      turn2.data.replyText.includes("Destinatarios que lo recibirán"),
      turn2.data.replyText,
    );
    chatHist.push({ direccion: "inbound", contenido: msg2 });
    chatHist.push({ direccion: "outbound", contenido: turn2.data.replyText });
    console.log(`   Vista previa OK (0 envíos reales, tools=${tools2.join(", ")})`);
  },
);

await runCase(
  "E2E 1B (Capturas reales): 'Me gusta, pero solo envíalo a los dueños de empresa no a los usuarios registrados directamente al número de la empresa' -> numeros_empresa (0 cajeros, 0 admins secundarios, reporte verificable)",
  async () => {
    const msg3 =
      "Me gusta, pero solo envíalo a los dueños de empresa no a los usuarios registrados en la empresa directamente a el numero de la empresa";
    const turn3 = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: msg3,
      mock_recent_messages: [...chatHist],
    });
    assert.equal(turn3.status, 200, JSON.stringify(turn3.data));
    const clientSends = getClientMockSends(turn3.data.mockLog);
    const sentLast10 = clientSends.map((s) => s.last10).sort();
    assert.deepEqual(
      sentLast10,
      ["3104352610", "3137486741", "3147706238"],
      `Debió enviar SOLO a empresa.telefono_celular no bloqueados (3 empresas). Recibidos=${JSON.stringify(sentLast10)} | reply=${turn3.data.replyText}`,
    );
    for (const s of clientSends) {
      assert.match(s.message, /recarg|actualiz|p[aá]gina/i, s.message);
    }
    assert.ok(turn3.data.replyText.includes("Tienda Adry"), turn3.data.replyText);
    assert.ok(turn3.data.replyText.includes("Cafeteria Aromas de mi tierra"), turn3.data.replyText);
    assert.ok(turn3.data.replyText.includes("SURTITODO EL BARCO"), turn3.data.replyText);
    assert.ok(turn3.data.replyText.includes("+573104352610"), turn3.data.replyText);
    assert.match(turn3.data.replyText, /Enviados reales:\*\s*3/);
    console.log(`   Enviados reales simulados (numeros_empresa): ${sentLast10.join(", ")}`);
    console.log(`   Reporte verificable:\n${turn3.data.replyText}`);
  },
);

await runCase(
  "E2E 2 (Audiencias completas en mockMode): solo_duenos, duenos_y_admins, todos_los_usuarios, empresa_especifica, persona_o_telefono (nombre y tel directo) y filtro_sistema SoftBook",
  async () => {
    const rDuenos = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Envía este mensaje ahora mismo SOLO a los dueños principales (solo_duenos): Hola {nombre}, feliz tarde desde SoftCreate.",
    });
    assert.equal(rDuenos.status, 200);
    const duenosPhones = getClientMockSends(rDuenos.data.mockLog)
      .map((s) => s.last10)
      .sort();
    assert.deepEqual(
      duenosPhones,
      ["3104352610", "3127769299", "3137486741", "3147706238"],
      `solo_duenos debe llegar a los 4 dueños: ${JSON.stringify(duenosPhones)}`,
    );

    const rDuenosAdmins = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Envía ahora mismo este aviso a dueños y administradores (duenos_y_admins): Hola equipo administrador, recuerden revisar su cierre hoy.",
    });
    assert.equal(rDuenosAdmins.status, 200);
    const daPhones = getClientMockSends(rDuenosAdmins.data.mockLog).map(
      (s) => s.last10,
    );
    assert.equal(
      daPhones.length,
      9,
      `duenos_y_admins debe llegar a los 9 dueños/admins (sin cajeros). Fueron ${daPhones.length}`,
    );
    assert.ok(!daPhones.includes("3178217654"), "duenos_y_admins no incluye cajeras");

    const rTodos = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Envía ya mismo este recordatorio a TODOS los usuarios activos (todos_los_usuarios, incluyendo cajeros): Recuerden cerrar sesión al terminar su turno.",
    });
    assert.equal(rTodos.status, 200);
    const todosPhones = getClientMockSends(rTodos.data.mockLog).map(
      (s) => s.last10,
    );
    assert.ok(
      todosPhones.length >= 13,
      `todos_los_usuarios debe incluir cajeros (>=13). Fueron ${todosPhones.length}`,
    );
    assert.ok(todosPhones.includes("3178217654"), "Debe incluir cajera Jimena");
    assert.ok(todosPhones.includes("3105309369"), "Debe incluir cajera Jhoana");

    const rEmp = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Envía ya mismo este mensaje únicamente a la empresa The Gloss Club (dueños y admins): Hola equipo de The Gloss Club, ya quedó listo el ajuste.",
    });
    assert.equal(rEmp.status, 200);
    const empPhones = getClientMockSends(rEmp.data.mockLog)
      .map((s) => s.last10)
      .sort();
    assert.deepEqual(
      empPhones,
      ["3127610928", "3127769299", "3128495346"],
      `empresa_especifica The Gloss Club (duenos_y_admins): ${JSON.stringify(empPhones)}`,
    );

    const rPersona = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Mándale ya mismo este mensaje a Camila Calderon: Hola Camila, prueba de aviso directo.",
    });
    assert.equal(rPersona.status, 200);
    const personaPhones = getClientMockSends(rPersona.data.mockLog).map(
      (s) => s.last10,
    );
    assert.deepEqual(
      personaPhones,
      ["3104681763"],
      `persona_o_telefono por nombre (Camila): ${JSON.stringify(personaPhones)}`,
    );

    const rTel = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Envíale ya mismo este mensaje directo al número 3109998877: Hola, mensaje de prueba directa.",
    });
    assert.equal(rTel.status, 200);
    const telPhones = getClientMockSends(rTel.data.mockLog).map(
      (s) => s.last10,
    );
    assert.deepEqual(
      telPhones,
      ["3109998877"],
      `persona_o_telefono por número directo: ${JSON.stringify(telPhones)}`,
    );

    const rSoftBook = await simTurn({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message:
        "Envía ahora mismo este aviso solo a los dueños que usan SoftBook (filtro_sistema SoftBook): Recuerden revisar sus citas de mañana en SoftBook.",
    });
    assert.equal(rSoftBook.status, 200);
    const sbPhones = getClientMockSends(rSoftBook.data.mockLog).map(
      (s) => s.last10,
    );
    assert.ok(
      sbPhones.length >= 1 && sbPhones.every((p) => ["3127769299", "3128495346", "3127610928"].includes(p)),
      `filtro_sistema SoftBook solo debe llegar a The Gloss Club LM: ${JSON.stringify(sbPhones)}`,
    );
    console.log(
      `   Audiencias verificadas -> solo_duenos:${duenosPhones.length} | todos:${todosPhones.length} | TheGloss:${empPhones.length} | Camila:1 | telDirecto:1 | SoftBook:${sbPhones.length}`,
    );
  },
);

await runCase(
  "E2E 3 (Seguridad y limpieza): Bloqueo a cliente externo + 0 cambios en src/ y SoftBook + 0 comentarios",
  async () => {
    const ext = await simTurn({
      from_phone: "3001112233",
      contact_name: "Cliente Externo",
      mock_empresa_id: 3583,
      message:
        "Envía un mensaje a todos los dueños de empresa diciendo que recarguen la página",
    });
    assert.equal(ext.status, 200);
    const extTools = (ext.data.toolsCalled || []).map((t) => t.name);
    assert.ok(!extTools.includes("enviar_mensaje_personalizado_admin"));
    const otherClientsSent = getClientMockSends(ext.data.mockLog).filter(
      (s) => s.last10 !== "3001112233",
    );
    assert.equal(otherClientsSent.length, 0);

    const snapPath = path.join(ROOT, "scripts", ".veronica-snapshot.json");
    const baseline = JSON.parse(fs.readFileSync(snapPath, "utf8"));
    const current = buildSourceSnapshot();
    const diff = diffSnapshots(baseline, current);
    assert.equal(
      diff.hasChanges,
      false,
      `Se detectaron cambios inesperados fuera de Verónica: ${JSON.stringify(diff)}`,
    );

    const filesToCheck = [
      path.join(ROOT, "supabase/functions/_shared/veronica_agent.js"),
      path.join(ROOT, "supabase/functions/veronica-webhook/index.ts"),
      path.join(ROOT, "supabase/migrations/veronica_mensajes_personalizados.sql"),
      path.join(ROOT, "scripts/test-veronica-mensajes-personalizados.mjs"),
    ];
    for (const f of filesToCheck) {
      const isSql = f.endsWith(".sql");
      const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const t = lines[i].trim();
        if (isSql) {
          assert.ok(
            !t.startsWith("--") && !t.startsWith("/*"),
            `Comentario SQL en ${f}:${i + 1}`,
          );
        } else {
          assert.ok(
            !t.startsWith("//") && !t.startsWith("/*"),
            `Comentario JS/TS en ${f}:${i + 1}`,
          );
        }
      }
    }
    console.log("   Bloqueo no-admin OK | 0 cambios en src/ y SoftBook/ | 0 comentarios OK");
  },
);

console.log("=============================================================");
console.log(
  `RESUMEN MENSAJES PERSONALIZADOS VERÓNICA: ${passed}/${passed + failed} PASARON (${failed} fallos)`,
);
console.log("=============================================================");
if (failed > 0) process.exit(1);

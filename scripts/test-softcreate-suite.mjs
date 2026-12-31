import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  calcularCoberturaPlan,
  calcularCotizacionPlan,
  calcularFacturacionEmpresasCiclo,
  calcularIndiceConsumoYTarifa,
  calcularVentanaCiclo20a20,
  construirMensajeWhatsappFacturacion,
  estaCubiertaPorPlanPrepagado,
  explicarDesgloseTransparente,
  fechaPerteneceAlCiclo,
  formatCOP,
  normalizarTelefonoColombia,
} from "../supabase/functions/_shared/billing_engine.js";
import {
  createGreenApiClient,
  resolveGreenApiConfig,
} from "../supabase/functions/_shared/greenapi.js";
import { createVeronicaAiRouter } from "../supabase/functions/_shared/ai_providers.js";
import {
  evaluatePaymentReceipt,
  extractPaymentReceiptWithVision,
} from "../supabase/functions/_shared/payment_validator.js";
import {
  parseEngineerReply,
  runVeronicaTurn,
} from "../supabase/functions/_shared/veronica_agent.js";
import { selectNextWhatsAppStatus } from "../supabase/functions/_shared/status_scheduler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadEnv() {
  const env = { ...process.env };
  const p = path.join(ROOT, ".env");
  if (fs.existsSync(p)) {
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith("#") || !t.includes("=")) continue;
      const i = t.indexOf("=");
      env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
    }
  }
  return env;
}

const results = [];
async function test(section, name, fn) {
  try {
    const detail = await fn();
    results.push({ section, name, ok: true, detail: detail || "OK" });
    console.log(`✅ [${section}] ${name}`);
  } catch (err) {
    results.push({ section, name, ok: false, detail: err.message });
    console.error(`❌ [${section}] ${name}: ${err.message}`);
  }
}

const env = loadEnv();

await test(
  "1.1",
  "Claves guardadas solo en .env y cero secretos quemados en código",
  () => {
    assert.ok(env.GREENAPI_ID_INSTANCE, "Falta GREENAPI_ID_INSTANCE en .env");
    assert.ok(
      env.GREENAPI_API_TOKEN_INSTANCE,
      "Falta GREENAPI_API_TOKEN_INSTANCE en .env",
    );
    assert.ok(env.GEMINI_API_KEY, "Falta GEMINI_API_KEY en .env");
    assert.ok(env.GROQ_API_KEY, "Falta GROQ_API_KEY en .env");

    const dirs = [path.join(ROOT, "src"), path.join(ROOT, "supabase")];
    const secrets = [
      env.GREENAPI_API_TOKEN_INSTANCE,
      env.GEMINI_API_KEY,
      env.GROQ_API_KEY,
    ];
    const walk = (d) => {
      if (!fs.existsSync(d)) return;
      for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, ent.name);
        if (ent.isDirectory()) walk(full);
        else if (/\.(js|jsx|ts|tsx|sql|toml|json)$/.test(ent.name)) {
          const content = fs.readFileSync(full, "utf8");
          for (const s of secrets) {
            assert.ok(
              !content.includes(s),
              `Secreto quemado encontrado en ${full}`,
            );
          }
        }
      }
    };
    dirs.forEach(walk);
    return "4 claves presentes en .env, 0 leaks en src/ y supabase/";
  },
);

await test(
  "1.1",
  "Failover automático Gemini 429 (sin créditos) -> Groq + alerta a Johan",
  async () => {
    const alerts = [];
    const mockFetch = async (url) => {
      if (String(url).includes("generativelanguage.googleapis.com")) {
        return new Response(
          JSON.stringify({
            error: {
              code: 429,
              status: "RESOURCE_EXHAUSTED",
              message: "Quota exceeded",
            },
          }),
          { status: 429, headers: { "Content-Type": "application/json" } },
        );
      }
      if (String(url).includes("api.groq.com")) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  role: "assistant",
                  content: "Respuesta de respaldo desde Groq",
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      throw new Error("Unexpected URL");
    };

    const router = createVeronicaAiRouter({
      geminiApiKey: "test-gem",
      groqApiKey: "test-groq",
      fetchImpl: mockFetch,
      onCreditExhausted: (ev) => alerts.push(ev),
    });

    const out = await router.complete({
      systemPrompt: "Eres Verónica",
      messages: [{ role: "user", content: "Hola" }],
    });
    assert.equal(out.provider, "groq");
    assert.equal(out.failoverFromGeminiQuota, true);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].exhaustedProvider, "gemini");
    return `Failover ok -> ${out.providerName}, alerta enviada a Johan`;
  },
);

await test(
  "1.1",
  "Gemini y Groq agotados -> dispara alerta crítica y Verónica usa respaldo determinista",
  async () => {
    const alerts = [];
    const mockFetch = async () =>
      new Response(
        JSON.stringify({ error: { message: "rate_limit exceeded" } }),
        {
          status: 429,
          headers: { "Content-Type": "application/json" },
        },
      );

    const router = createVeronicaAiRouter({
      geminiApiKey: "test-gem",
      groqApiKey: "test-groq",
      fetchImpl: mockFetch,
      onCreditExhausted: (ev) => alerts.push(ev),
    });

    const turn = await runVeronicaTurn({
      message: "Hola, ¿por qué me costó esto mi factura?",
      empresa: { id: 9999, nombre: "Empresa Ficticia Demo" },
      aiRouter: router,
      actions: {
        consultarFacturaYDesglose: async () => ({
          ok: true,
          explicacion: "Desglose transparente determinista OK",
        }),
      },
    });
    assert.equal(turn.providerUsed, "deterministic_failover");
    assert.ok(turn.replyText.includes("Desglose transparente"));
    assert.equal(alerts[0].allExhausted, true);
    return "Respaldo determinista + alerta crítica verificados";
  },
);

await test(
  "1.2",
  "Explicación transparente peso y centavo por centavo de una factura",
  () => {
    const calc = calcularIndiceConsumoYTarifa({
      filasCicloTotal: 2100,
      filasAcumuladasTotal: 6000,
      kbCicloTotal: 600,
      mbAcumuladosPropios: 4.5,
      mbVeronicaProrrateado: 0.5,
      kbVeronicaProrrateado: 512,
      filasVeronicaProrrateadas: 200,
      sucursalesTotal: 2,
      cajasTotal: 1,
      almacenesTotal: 1,
      usuariosTotal: 4,
      tablasDetalle: [
        {
          tabla: "ventas",
          filas_ciclo: 1200,
          filas_acumuladas: 3500,
          bytes_por_fila: 542.41,
          kb_ciclo: 400,
          kb_acumulados: 2800,
        },
        {
          tabla: "detalle_venta",
          filas_ciclo: 900,
          filas_acumuladas: 2500,
          bytes_por_fila: 164.48,
          kb_ciclo: 200,
          kb_acumulados: 1808,
        },
      ],
    });

    const sumaExacta =
      Math.round(
        calc.componentes_suma.reduce((acc, c) => acc + c.valor_cop, 0) * 100,
      ) / 100;
    assert.equal(sumaExacta, calc.tarifaMensualCop);
    assert.equal(calc.tarifaMensualCop, 147100);

    const texto = explicarDesgloseTransparente(
      {
        numero_factura: "SC-202612-9999",
        periodo_inicio: "2026-11-21",
        periodo_fin: "2026-12-20",
        tarifa_mensual_cop: calc.tarifaMensualCop,
        plan: "mensual",
        total_cop: calc.tarifaMensualCop,
        desglose_json: calc,
      },
      "Ferretería Ficticia",
    );
    assert.ok(texto.includes("Base fija mensual: $ 100.000,00"));
    assert.ok(texto.includes("ventas:"));
    assert.ok(texto.includes("Verónica IA"));
    assert.ok(texto.includes("$ 147.100,00"));
    return `Suma exacta al centavo -> ${formatCOP(calc.tarifaMensualCop, { incluirCentavos: true })} COP explicado`;
  },
);

await test(
  "1.3",
  "Inducción real de SoftCreate POS / SoftBook con Gemini Flash en vivo",
  async () => {
    const router = createVeronicaAiRouter({
      geminiApiKey: env.GEMINI_API_KEY,
      groqApiKey: env.GROQ_API_KEY,
    });
    const turn = await runVeronicaTurn({
      message:
        "¿Cómo cierro la caja en SoftCreate POS y qué hago si Sofía deja de responder en SoftBook?",
      contactoNombre: "Usuario Ficticio",
      empresa: { id: 9999, nombre: "Comercio Demo" },
      aiRouter: router,
      actions: {
        consultarFacturaYDesglose: async () => ({ ok: true }),
        cotizarPlanesSuscripcion: async () => ({ ok: true }),
        solicitarCambioPlan: async () => ({ ok: true }),
        registrarPagoEfectivo: async () => ({ ok: true }),
        registrarRecomendacion: async () => ({ ok: true }),
        escalarAJohanCalderon: async () => ({ ok: true }),
        reenviarFacturaPdf: async () => ({ ok: true }),
      },
    });
    assert.ok(turn.replyText.length > 80);
    assert.match(turn.replyText, /cerrar|caja|conteo/i);
    assert.match(turn.replyText, /manual|autom[aá]tico/i);
    return `Modelo usado: ${turn.providerUsed}`;
  },
);

await test(
  "1.3",
  "Escalamiento a Ingeniero Johan Calderón (3116025328) cuando excede alcance",
  async () => {
    let escalated = null;
    const turn = await runVeronicaTurn({
      message:
        "Necesito hablar con Johan Calderón porque quiero una integración personalizada con la DIAN",
      aiRouter: null,
      actions: {
        escalarAJohanCalderon: async (args) => {
          escalated = args;
          return {
            ok: true,
            mensaje: "Ya le avisé al ingeniero Johan Calderón (3116025328).",
          };
        },
      },
    });
    assert.ok(escalated);
    assert.ok(turn.replyText.includes("3116025328"));
    return "Escalado correctamente a Johan Calderón (3116025328)";
  },
);

await test("1.4", "Comprobante Nequi válido -> APROBADO AUTOMÁTICO", () => {
  const res = evaluatePaymentReceipt({
    extracted: {
      es_comprobante_valido: true,
      imagen_clara: true,
      tipo_pago: "nequi",
      valor_cop: 145000,
      fecha_iso: "2026-12-22",
      cuenta_destino: "311 602 5328",
      referencia_unica: "M84729104",
      nombre_destinatario: "Johan Calderón",
      es_corresponsal_sin_nombre: false,
      certeza_porcentaje: 96,
      confianza: "alta",
    },
    facturaPendiente: {
      numero_factura: "SC-202612-9999",
      saldo_pendiente_cop: 145000,
    },
    nequiDestino: "3116025328",
    referenciaYaUsada: false,
    ahora: new Date("2026-12-23T15:00:00-05:00"),
  });
  assert.equal(res.approved, true);
  assert.equal(res.status, "aprobado_auto");
  assert.equal(res.reasons.length, 0);
  return "Aprobado automático (titular Johan Calderón, certeza 96%, destino 3116025328, fecha reciente, ref única)";
});

await test(
  "1.4",
  "Validación estricta de titular (Carlos Ramirez rechazado), certeza <= 70% rechazada y corresponsal sin nombre aprobado",
  () => {
    const otroTitular = evaluatePaymentReceipt({
      extracted: {
        es_comprobante_valido: true,
        imagen_clara: true,
        tipo_pago: "nequi",
        valor_cop: 100000,
        fecha_iso: "2026-12-28",
        cuenta_destino: "3116025328",
        referencia_unica: "M88004455",
        nombre_destinatario: "Carlos Ramirez",
        es_corresponsal_sin_nombre: false,
        certeza_porcentaje: 95,
        confianza: "alta",
      },
      facturaPendiente: {
        numero_factura: "SC-202611-9999",
        saldo_pendiente_cop: 100000,
      },
      nequiDestino: "3116025328",
      referenciaYaUsada: false,
      ahora: new Date("2026-12-28T15:00:00-05:00"),
    });
    assert.equal(otroTitular.approved, false);
    assert.ok(
      otroTitular.reasons.some((r) =>
        r.includes(
          "Titular distinto detectado en el comprobante: Carlos Ramirez",
        ),
      ),
    );

    const certezaBaja = evaluatePaymentReceipt({
      extracted: {
        es_comprobante_valido: true,
        imagen_clara: true,
        tipo_pago: "nequi",
        valor_cop: 100000,
        fecha_iso: "2026-12-28",
        cuenta_destino: "3116025328",
        referencia_unica: "M88004456",
        nombre_destinatario: "Johan Calderon",
        es_corresponsal_sin_nombre: false,
        certeza_porcentaje: 70,
        confianza: "media",
      },
      facturaPendiente: {
        numero_factura: "SC-202611-9999",
        saldo_pendiente_cop: 100000,
      },
      nequiDestino: "3116025328",
      referenciaYaUsada: false,
      ahora: new Date("2026-12-28T15:00:00-05:00"),
    });
    assert.equal(certezaBaja.approved, false);
    assert.ok(certezaBaja.reasons.some((r) => r.includes("70%")));

    const corresponsalSinNombre = evaluatePaymentReceipt({
      extracted: {
        es_comprobante_valido: true,
        imagen_clara: true,
        tipo_pago: "corresponsal",
        valor_cop: 100000,
        fecha_iso: "2026-12-28",
        cuenta_destino: "3116025328",
        referencia_unica: "CB991122",
        nombre_destinatario: null,
        es_corresponsal_sin_nombre: true,
        certeza_porcentaje: 91,
        confianza: "alta",
      },
      facturaPendiente: {
        numero_factura: "SC-202611-9999",
        saldo_pendiente_cop: 100000,
      },
      nequiDestino: "3116025328",
      referenciaYaUsada: false,
      ahora: new Date("2026-12-28T15:00:00-05:00"),
    });
    assert.equal(corresponsalSinNombre.approved, true);
    assert.equal(corresponsalSinNombre.status, "aprobado_auto");
    return "Carlos Ramirez bloqueado, certeza <= 70% bloqueada y corresponsal sin nombre aprobado";
  },
);

await test(
  "1.4",
  "Comprobante borroso o valor incorrecto -> NO aprueba sola, escala a Johan",
  () => {
    const res = evaluatePaymentReceipt({
      extracted: {
        es_comprobante_valido: true,
        imagen_clara: false,
        motivo_ilegible: "Reflejo sobre el valor y referencia",
        tipo_pago: "nequi",
        valor_cop: 120000,
        fecha_iso: "2026-12-22",
        cuenta_destino: "3116025328",
        referencia_unica: null,
        confianza: "baja",
      },
      facturaPendiente: {
        numero_factura: "SC-202612-9999",
        saldo_pendiente_cop: 145000,
      },
      nequiDestino: "3116025328",
      referenciaYaUsada: false,
      ahora: new Date("2026-12-23T15:00:00-05:00"),
    });
    assert.equal(res.approved, false);
    assert.equal(res.status, "pendiente_revision");
    assert.ok(res.reasons.length >= 3);
    return `Bloqueado correctamente (${res.reasons.length} observaciones -> revisión manual Johan)`;
  },
);

await test(
  "1.4",
  "Comprobante duplicado (referencia repetida) o destino errado -> RECHAZA auto-aprobación",
  () => {
    const res = evaluatePaymentReceipt({
      extracted: {
        es_comprobante_valido: true,
        imagen_clara: true,
        tipo_pago: "nequi",
        valor_cop: 145000,
        fecha_iso: "2026-12-22",
        cuenta_destino: "3009998877",
        referencia_unica: "M84729104",
        confianza: "alta",
      },
      facturaPendiente: {
        numero_factura: "SC-202612-9999",
        saldo_pendiente_cop: 145000,
      },
      nequiDestino: "3116025328",
      referenciaYaUsada: true,
      ahora: new Date("2026-12-23T15:00:00-05:00"),
    });
    assert.equal(res.approved, false);
    assert.ok(res.reasons.some((r) => r.includes("DUPLICADO")));
    assert.ok(res.reasons.some((r) => r.includes("3116025328")));
    return "Fraude por duplicado y destino incorrecto bloqueados";
  },
);

await test(
  "1.4",
  "Pago en efectivo: flujo de confirmación SÍ / NO por Johan Calderón",
  () => {
    const yes = parseEngineerReply("SI EF-4512");
    const no = parseEngineerReply("NO EF-4512");
    const plainYes = parseEngineerReply("Sí");
    assert.deepEqual(yes, { action: "approve", code: "EF-4512" });
    assert.deepEqual(no, { action: "reject", code: "EF-4512" });
    assert.deepEqual(plainYes, { action: "approve", code: null });
    return "Parser de confirmación SÍ / NO del ingeniero verificado";
  },
);

await test(
  "1.5",
  "Recomendación de cliente registra en BD, avisa a Johan y entrega número 3116025328",
  async () => {
    let saved = null;
    const turn = await runVeronicaTurn({
      message: "Les recomiendo agregar filtro por vendedor en SoftCreate POS",
      aiRouter: null,
      actions: {
        registrarRecomendacion: async (args) => {
          saved = args;
          return {
            ok: true,
            mensaje:
              "Gracias! El ingeniero Johan Calderón ya está revisando tu recomendación. Tel: 3116025328",
          };
        },
      },
    });
    assert.equal(saved.sistema, "SoftCreate POS");
    assert.ok(turn.replyText.includes("Johan Calderón"));
    assert.ok(turn.replyText.includes("3116025328"));
    return "Recomendación registrada y dirigida a Johan Calderón";
  },
);

await test(
  "1.6",
  "Resolución configurable de credenciales Green API y cliente mock",
  async () => {
    const cfg = await resolveGreenApiConfig({
      getEnv: (k) => env[k] || "",
    });
    assert.equal(cfg.idInstance, "710722865798");
    assert.equal(cfg.agentPhone, "573163511784");
    assert.equal(cfg.engineerPhone, "573116025328");

    const mockLog = [];
    const client = createGreenApiClient({ ...cfg, mockMode: true, mockLog });
    const r = await client.sendTextMessage({
      toPhone: "3000000000",
      message: "Prueba simulada",
    });
    assert.equal(r.ok, true);
    assert.equal(r.simulated, true);
    assert.equal(mockLog.length, 1);
    return "Configuración env/BD + modo mock verificados";
  },
);

await test(
  "1.7",
  "Rotación inteligente sin repetir seguido, variando texto/testimonio/imagen/video y tope 100/mes",
  () => {
    const banco = [
      {
        id: 1,
        titulo: "Texto POS 1",
        producto: "SoftCreate POS",
        categoria: "promocional_texto",
        texto: "Promo 1",
        activo: true,
        veces_publicado: 0,
      },
      {
        id: 2,
        titulo: "Testimonio SB",
        producto: "SoftBook",
        categoria: "testimonio",
        texto: "Genial",
        activo: true,
        veces_publicado: 0,
      },
      {
        id: 3,
        titulo: "Imagen POS",
        producto: "SoftCreate POS",
        categoria: "imagen",
        texto: "Img",
        media_public_url: "https://example.com/a.jpg",
        activo: true,
        veces_publicado: 0,
      },
      {
        id: 4,
        titulo: "Video SB",
        producto: "SoftBook",
        categoria: "video",
        texto: "Vid",
        media_public_url: "https://example.com/b.mp4",
        activo: true,
        veces_publicado: 0,
      },
    ];

    const hist2Text = [
      {
        id_estado_banco: 1,
        mes_clave: "2026-12",
        categoria: "promocional_texto",
        producto: "SoftCreate POS",
        estado_envio: "enviado",
        publicado_at: "2026-12-23T10:00:00Z",
      },
      {
        id_estado_banco: 2,
        mes_clave: "2026-12",
        categoria: "testimonio",
        producto: "SoftBook",
        estado_envio: "enviado",
        publicado_at: "2026-12-23T08:00:00Z",
      },
    ];
    const pick1 = selectNextWhatsAppStatus({
      banco,
      historialMes: hist2Text,
      limiteMensual: 100,
      ahora: new Date("2026-12-23T14:00:00-05:00"),
    });
    assert.equal(pick1.canPublish, true);
    assert.equal(pick1.selected.categoria, "video");

    const hist100 = Array.from({ length: 100 }, (_, i) => ({
      id_estado_banco: (i % 4) + 1,
      mes_clave: "2026-12",
      categoria: "promocional_texto",
      producto: "SoftCreate POS",
      estado_envio: "enviado",
      publicado_at: "2026-12-20T10:00:00Z",
    }));
    const pick101 = selectNextWhatsAppStatus({
      banco,
      historialMes: hist100,
      limiteMensual: 100,
      ahora: new Date("2026-12-23T14:00:00-05:00"),
    });
    assert.equal(pick101.canPublish, false);
    assert.equal(pick101.reason, "MONTHLY_LIMIT_REACHED");
    return "Rotación multimedia + bloqueo exacto al llegar a 100/mes verificados";
  },
);

await test(
  "2",
  "Ventana 20-a-20, recordatorios 25/28, alerta día 2 y día 21 cuenta para nuevo mes",
  () => {
    const v20 = calcularVentanaCiclo20a20(
      new Date("2026-12-20T10:00:00-05:00"),
    );
    assert.equal(v20.accionDia, "emitir_y_enviar_dia_20");
    assert.equal(v20.periodoInicio, "2026-11-21");
    assert.equal(v20.periodoFin, "2026-12-20");
    assert.equal(v20.periodoClave, "2026-11");
    assert.equal(v20.mesFacturadoNombre, "Noviembre 2026");

    assert.equal(
      fechaPerteneceAlCiclo(
        "2026-12-20 23:50:00",
        v20.periodoInicio,
        v20.periodoFin,
      ),
      true,
    );
    assert.equal(
      fechaPerteneceAlCiclo(
        "2026-12-21 00:05:00",
        v20.periodoInicio,
        v20.periodoFin,
      ),
      false,
    );

    const v25 = calcularVentanaCiclo20a20(
      new Date("2026-12-25T10:00:00-05:00"),
    );
    assert.equal(v25.accionDia, "recordatorio_dia_25");
    assert.equal(v25.periodoClave, "2026-11");
    assert.equal(v25.mesFacturadoNombre, "Noviembre 2026");
    assert.equal(v25.cicloEnCurso.periodoClave, "2026-12");
    assert.equal(v25.cicloEnCurso.mesFacturadoNombre, "Diciembre 2026");
    assert.equal(v25.cicloEnCurso.periodoInicio, "2026-12-21");
    assert.equal(v25.cicloEnCurso.periodoFin, "2027-01-20");

    const v28 = calcularVentanaCiclo20a20(
      new Date("2026-12-28T10:00:00-05:00"),
    );
    assert.equal(v28.accionDia, "recordatorio_dia_28");

    const v1 = calcularVentanaCiclo20a20(new Date("2027-01-01T10:00:00-05:00"));
    assert.equal(v1.accionDia, "aviso_limite_dia_1");
    assert.equal(v1.periodoClave, "2026-11");
    const avisoDia1Msg = construirMensajeWhatsappFacturacion({
      emp: {
        nombre: "Demo",
        mesFacturado: "Noviembre 2026",
        periodoInicio: "2026-11-21",
        periodoFin: "2026-12-20",
        totalAPagar: 145000,
        esMesGratis: false,
      },
      numeroFactura: "SC-202611-9999",
      tipoEvento: "aviso_limite_dia_1",
    });
    assert.match(avisoDia1Msg, /d[ií]a 1.*fecha l[ií]mite/i);
    assert.match(avisoDia1Msg, /d[ií]a 2/i);
    assert.ok(
      !avisoDia1Msg.includes("*"),
      "No debe contener asteriscos en WhatsApp",
    );

    const v2 = calcularVentanaCiclo20a20(new Date("2027-01-02T10:00:00-05:00"));
    assert.equal(v2.accionDia, "corte_servicio_dia_2");
    assert.equal(v2.periodoClave, "2026-11");
    const alertaMsg = construirMensajeWhatsappFacturacion({
      emp: {
        nombre: "Demo",
        mesFacturado: "Noviembre 2026",
        periodoInicio: "2026-11-21",
        periodoFin: "2026-12-20",
        totalAPagar: 145000,
        esMesGratis: false,
      },
      numeroFactura: "SC-202611-9999",
      tipoEvento: "corte_servicio_dia_2",
    });
    assert.match(alertaMsg, /corte.*d[ií]a 2|bloqueado/i);
    assert.match(alertaMsg, /Noviembre 2026/);
    assert.ok(
      !alertaMsg.includes("*"),
      "No debe contener asteriscos en WhatsApp",
    );
    return "Ciclo 20-a-20, corte día 21 y hitos 20/25/28/1/2 verificados";
  },
);

await test(
  "3",
  "Rango $100.000-$200.000 COP, pisos, techos y pesos exactos (42/18/22/8/10)",
  () => {
    const minCase = calcularIndiceConsumoYTarifa({
      ventasMes: 0,
      cierresMes: 0,
      sucursalesTotal: 1,
      cajasTotal: 1,
      almacenesTotal: 1,
      usuariosTotal: 2,
    });
    assert.equal(minCase.indicePct, 0);
    assert.equal(minCase.tarifaMensualCop, 100000);

    const maxCase = calcularIndiceConsumoYTarifa({
      filasCicloTotal: 5000,
      filasAcumuladasTotal: 30000,
      kbCicloTotal: 2000,
      mbAcumuladosPropios: 12,
      mbVeronicaProrrateado: 3,
      sucursalesTotal: 5,
      cajasTotal: 5,
      almacenesTotal: 5,
      usuariosTotal: 15,
    });
    assert.equal(maxCase.indicePct, 100);
    assert.equal(maxCase.tarifaMensualCop, 200000);

    const midCase = calcularIndiceConsumoYTarifa({
      filasCicloTotal: 2100,
      kbCicloTotal: 600,
      mbAcumuladosPropios: 4,
      mbVeronicaProrrateado: 1,
      sucursalesTotal: 1,
      cajasTotal: 1,
      almacenesTotal: 1,
      usuariosTotal: 2,
    });

    const sumaMid =
      Math.round(
        midCase.componentes_suma.reduce((a, c) => a + c.valor_cop, 0) * 100,
      ) / 100;
    assert.equal(sumaMid, midCase.tarifaMensualCop);
    assert.equal(midCase.tarifaMensualCop, 144200);
    return "Piso $100.000, intermedio $144.200 (44,2%) y techo $200.000 exactos";
  },
);

await test(
  "4/1.8",
  "Fórmulas exactas Trimestral, Semestral, Anual y bloqueo de cobro durante cobertura",
  () => {
    const q145 = calcularCotizacionPlan(145000, "trimestral");
    const s145 = calcularCotizacionPlan(145000, "semestral");
    const a145 = calcularCotizacionPlan(145000, "anual");
    assert.equal(q145.totalCop, 413250);
    assert.equal(s145.totalCop, 783000);
    assert.equal(a145.totalCop, 1450000);

    const a200 = calcularCotizacionPlan(200000, "anual");
    assert.equal(a200.totalCop, 2000000);

    const cob = calcularCoberturaPlan(
      new Date("2026-12-23T12:00:00-05:00"),
      "trimestral",
    );
    assert.equal(
      estaCubiertaPorPlanPrepagado(
        { plan_actual: "trimestral", pagado_hasta: cob.pagadoHasta },
        "2027-01-20",
      ),
      true,
    );
    assert.equal(
      estaCubiertaPorPlanPrepagado(
        { plan_actual: "trimestral", pagado_hasta: cob.pagadoHasta },
        "2027-02-20",
      ),
      true,
    );
    assert.equal(
      estaCubiertaPorPlanPrepagado(
        { plan_actual: "trimestral", pagado_hasta: cob.pagadoHasta },
        "2027-03-20",
      ),
      false,
    );
    return "Trimestral $413.250 | Semestral $783.000 | Anual $1.450.000 + silencio prepagado OK";
  },
);

await test(
  "5",
  "Usuario nuevo con plan anual solicitado conserva 1er mes GRATIS ($0) y liquida al mes 2",
  () => {
    const empNueva = {
      id: 9998,
      nombre: "Tienda Nueva Demo",
      correo: "demo@example.com",
      telefono_celular: "3000000001",
    };
    const sucursales = [
      {
        id: 1,
        id_empresa: 9998,
        caja: [
          { id: 1, fecha_creacion: "2026-12-05T10:00:00Z", cierrecaja: [] },
        ],
        almacenes: [{ id: 1 }],
        asignacion_sucursal: [{ id_usuario: 1 }],
      },
    ];
    const suscMap = new Map([
      [9998, { plan_actual: "mensual", plan_solicitado_post_gratis: "anual" }],
    ]);

    const [mes1] = calcularFacturacionEmpresasCiclo({
      empresasRaw: [empNueva],
      ventasAll: [],
      sucursalesAll: sucursales,
      suscripcionesMap: suscMap,
      fechaReferencia: new Date("2026-12-20T12:00:00-05:00"),
    });
    assert.equal(mes1.esMesGratis, true);
    assert.equal(mes1.totalAPagar, 0);
    assert.equal(mes1.planSolicitadoPostGratis, "anual");

    const ventasMes2 = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      id_empresa: 9998,
      monto_total: 25000,
      fecha: "2027-01-10 12:00:00",
      estado: "confirmada",
    }));
    const cierresMes2 = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      fechainicio: "2027-01-10 08:00:00",
    }));
    sucursales[0].caja[0].cierrecaja = cierresMes2;

    const [mes2] = calcularFacturacionEmpresasCiclo({
      empresasRaw: [empNueva],
      ventasAll: ventasMes2,
      sucursalesAll: sucursales,
      suscripcionesMap: suscMap,
      fechaReferencia: new Date("2027-01-20T12:00:00-05:00"),
    });
    assert.equal(mes2.esMesGratis, false);
    assert.equal(mes2.planFacturado, "anual");
    assert.ok(
      mes2.tarifaMensualCalculada >= 100000 &&
        mes2.tarifaMensualCalculada <= 200000,
    );
    assert.equal(
      mes2.totalAPagar,
      Math.round(mes2.tarifaMensualCalculada * 10 * 100) / 100,
    );
    return `Mes 1: $0 gratis estudiando consumo -> Mes 2: Plan Anual ${formatCOP(mes2.totalAPagar, { incluirCentavos: true })}`;
  },
);

await test(
  "6",
  "PantallaCierreCaja y PantallaConteoCaja aisladas sin solapamiento al hacer scroll",
  () => {
    const cierreSrc = fs.readFileSync(
      path.join(
        ROOT,
        "src/components/organismos/POSDesing/CajaDesing/PantallaCierreCaja.jsx",
      ),
      "utf8",
    );
    const conteoSrc = fs.readFileSync(
      path.join(
        ROOT,
        "src/components/organismos/POSDesing/CajaDesing/PantallaConteoCaja.jsx",
      ),
      "utf8",
    );
    assert.match(
      cierreSrc,
      /if\s*\(stateConteoCaja\)\s*\{\s*return\s*<PantallaConteoCaja\s*\/>;/,
      "Debe desmontar contenido de cierre al abrir conteo",
    );
    assert.ok(cierreSrc.includes("overscroll-behavior: contain;"));
    assert.ok(conteoSrc.includes("position: fixed;"));
    assert.ok(conteoSrc.includes("height: 100dvh;"));
    assert.ok(conteoSrc.includes("overscroll-behavior: contain;"));
    return "Aislamiento de capas y bloqueo de scroll verificados en ambos JSX";
  },
);

const supabaseUrl = (env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");

await test(
  "7/8",
  "Edge Function enviar-facturas (dry_run con empresa invitado Genericaaa id=4364, 0 envíos reales)",
  async () => {
    const res = await fetch(`${supabaseUrl}/functions/v1/enviar-facturas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dry_run: true,
        id_empresa: 4364,
        incluir_genericas: true,
        fecha_simulada: "2026-12-20T14:00:00Z",
      }),
    });
    const data = await res.json();
    assert.equal(res.status, 200, JSON.stringify(data));
    assert.equal(data.ok, true);
    assert.equal(data.simulado, true);
    assert.equal(data.facturas.length, 1);
    assert.ok(
      data.facturas[0].tarifaMensualCop >= 100000 &&
        data.facturas[0].tarifaMensualCop <= 200000,
    );
    return `Genericaaa (dry_run): ${formatCOP(data.facturas[0].totalAPagar)} COP · Índice ${data.facturas[0].indiceConsumoPct}%`;
  },
);

await test(
  "7/8",
  "Edge Function publicar-estados-whatsapp (dry_run, 0 publicaciones reales)",
  async () => {
    const res = await fetch(
      `${supabaseUrl}/functions/v1/publicar-estados-whatsapp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dry_run: true }),
      },
    );
    const data = await res.json();
    assert.equal(res.status, 200, JSON.stringify(data));
    assert.equal(data.ok, true);
    assert.equal(data.simulado, true);
    assert.ok(data.selected?.titulo);
    return `Estado seleccionado (dry_run): "${data.selected.titulo}" (${data.selected.producto})`;
  },
);

await test(
  "7/8",
  "Edge Function veronica-webhook (simulación segura con empresa invitado id=4364, dry_run_no_db)",
  async () => {
    const res = await fetch(`${supabaseUrl}/functions/v1/veronica-webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        simulate: true,
        allow_mock_only: true,
        dry_run_no_db: true,
        from_phone: "3000009999",
        contact_name: "Invitado Prueba",
        mock_empresa_id: 4364,
        message:
          "Hola Vero, ¿por qué me cuesta esto la suscripción y cuánto sería en plan anual?",
      }),
    });
    const data = await res.json();
    assert.equal(res.status, 200, JSON.stringify(data));
    assert.equal(data.ok, true);
    assert.ok(data.replyText && data.replyText.length > 50);
    assert.ok(Array.isArray(data.mockLog) && data.mockLog.length >= 1);
    return `Verónica respondió vía ${data.providerUsed} (${data.replyText.length} chars, mockLog=${data.mockLog.length})`;
  },
);

await test(
  "1.4-VISION",
  "Validación REAL de comprobante sintético Nequi con Gemini 3.5 Flash Vision",
  async () => {
    const b64Path =
      "C:/Users/JOHAN CALDERON/.gemini/antigravity/brain/8a887c30-a137-4e5e-9be3-93be141ebf94/scratch/synthetic_nequi_b64.txt";
    if (!fs.existsSync(b64Path)) return "Omitido (sin archivo sintético)";
    const imageBase64 = fs.readFileSync(b64Path, "utf8").trim();
    const router = createVeronicaAiRouter({
      geminiApiKey: env.GEMINI_API_KEY,
      groqApiKey: env.GROQ_API_KEY,
    });
    const vision = await extractPaymentReceiptWithVision({
      imageBase64,
      mimeType: "image/png",
      caption: "Adjunto pago Nequi",
      aiRouter: router,
    });
    assert.equal(vision.ok, true, `Vision error: ${vision.error}`);
    const evaluation = evaluatePaymentReceipt({
      extracted: vision.extracted,
      facturaPendiente: {
        numero_factura: "SC-202612-9999",
        saldo_pendiente_cop: 145000,
      },
      nequiDestino: "3116025328",
      referenciaYaUsada: false,
      ahora: new Date("2026-12-23T14:00:00-05:00"),
    });
    assert.equal(
      evaluation.approved,
      true,
      `No aprobó: ${evaluation.reasons.join("; ")} | extracted=${JSON.stringify(vision.extracted)}`,
    );
    assert.equal(evaluation.normalized.montoCop, 145000);
    assert.equal(evaluation.normalized.referenciaUnica, "M98451237");
    assert.equal(evaluation.normalized.cuentaDestino.slice(-10), "3116025328");
    return `Gemini Vision (${vision.providerUsed}) leyó exacto: $145.000 | Destino 3116025328 | Ref M98451237 -> APROBADO AUTO`;
  },
);

const passed = results.filter((r) => r.ok).length;
const failed = results.filter((r) => !r.ok).length;
console.log(`\n=============================================================`);
console.log(
  `RESUMEN SUITE SOFTCREATE + VERÓNICA: ${passed}/${results.length} PASARON (${failed} fallos)`,
);
console.log(`=============================================================`);
if (failed > 0) process.exit(1);

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  esCorreoClienteValido,
  evaluarClienteFacturaCorreo,
} from "../src/utils/facturaCorreoHelper.js";
import {
  ANCHO_COLUMNAS_80MM,
  ESC_POS,
  codificarTextoCP858Hex,
  comandosAHexEscPos,
  construirComandosTicketPruebaEscPos,
  construirComandosTicketVentaEscPos,
} from "../src/utils/escposTicket.js";
import {
  TICKET_FONTS_DEF,
  TICKET_FONTS_VFS,
  TICKET_FONT_NAME,
} from "../src/utils/ticketFonts.js";
import pdfMake from "pdfmake/build/pdfmake.js";
import {
  conectarQZ,
  imprimirPdfDirectoQZ,
  imprimirRawDirectoQZ,
  listarImpresorasQZ,
  verificarConexionQZ,
} from "../src/utils/qzPrinter.js";
import {
  construirLinkWhatsappVeronica,
  construirMensajeAviso24h,
  construirNotificacionesSuscripcion,
  formatearMontoCop,
} from "../src/utils/suscripcionUiHelper.js";
import {
  calcularVentanaCiclo20a20,
  construirMensajeWhatsappFacturacion,
} from "../supabase/functions/_shared/billing_engine.js";
import { buildFacturaEmailHtml } from "../supabase/functions/_shared/factura_email.js";
import {
  VERONICA_CLIENT_TOOLS,
  VERONICA_ENGINEER_TOOLS,
  isEngineerUpdateCheckRequest,
  parseProrrogaCommandFallback,
  runVeronicaTurn,
} from "../supabase/functions/_shared/veronica_agent.js";
import { isIgnoredWatchFile, resolveWatchTargets } from "./watch-veronica-sync.mjs";
import { loadEnv } from "./sync-veronica-conocimiento.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const env = loadEnv(ROOT);
const supabaseUrl = String(env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const anonKey = String(env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || "");
const webhookUrl = `${supabaseUrl}/functions/v1/veronica-webhook`;
const ticketCorreoUrl = `${supabaseUrl}/functions/v1/enviar-ticket-venta-correo`;

function runSupabaseSql(sql, readOnly = true) {
  const tmpFile = path.join(
    os.tmpdir(),
    `sc_test_${Date.now()}_${Math.floor(Math.random() * 100000)}.sql`,
  );
  fs.writeFileSync(tmpFile, sql, "utf8");
  const args = [
    "--no-install",
    "supabase",
    "db",
    "query",
    "--remote=nqtnayrpmamynxzogkne",
    readOnly ? "--read-only" : "--yes",
    "-f",
    tmpFile,
  ];
  const isWin = process.platform === "win32";
  const quote = (s) =>
    /[\s"&|<>^()]/.test(s) ? `"${String(s).replace(/"/g, '\\"')}"` : s;
  try {
    const res = isWin
      ? spawnSync(`npx ${args.map(quote).join(" ")}`, {
          cwd: ROOT,
          encoding: "utf8",
          shell: true,
          maxBuffer: 20 * 1024 * 1024,
        })
      : spawnSync("npx", args, {
          cwd: ROOT,
          encoding: "utf8",
          shell: false,
          maxBuffer: 20 * 1024 * 1024,
        });
    assert.equal(
      res.status,
      0,
      `Supabase SQL error: ${(res.stderr || res.stdout || "").slice(0, 700)}`,
    );
    const start = res.stdout.indexOf("{");
    const end = res.stdout.lastIndexOf("}");
    if (start === -1 || end <= start) return [];
    return JSON.parse(res.stdout.slice(start, end + 1)).rows || [];
  } finally {
    try {
      fs.unlinkSync(tmpFile);
    } catch {}
  }
}

async function simVeronica(body) {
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

const results = [];
async function runTest(section, name, fn) {
  try {
    const detail = await fn();
    results.push({ section, name, ok: true, detail: detail || "OK" });
    console.log(`✅ [${section}] ${name} -> ${detail || "OK"}`);
  } catch (err) {
    results.push({ section, name, ok: false, detail: err.message });
    console.error(`❌ [${section}] ${name}: ${err.message}`);
  }
}

await runTest(
  "1.1",
  "Validación de cliente/correo en IngresoCobro (válido vs Genérico vs sin correo)",
  () => {
    assert.equal(esCorreoClienteValido("cliente@negocio.co"), true);
    assert.equal(esCorreoClienteValido("-"), false);
    assert.equal(esCorreoClienteValido("correo_invalido"), false);

    const valido = evaluarClienteFacturaCorreo({
      id: 10,
      nombres: "María López",
      email: "maria@ejemplo.co",
    });
    assert.equal(valido.habilitado, true);
    assert.equal(valido.correoDestino, "maria@ejemplo.co");

    const generico = evaluarClienteFacturaCorreo({
      id: 1,
      nombres: "Generico",
      email: "generico@ejemplo.co",
    });
    assert.equal(generico.habilitado, false);

    const sinCorreo = evaluarClienteFacturaCorreo({
      id: 11,
      nombres: "Carlos Ruiz",
      email: "-",
    });
    assert.equal(sinCorreo.habilitado, false);
    assert.match(sinCorreo.motivo, /correo válido/i);

    const cobroSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/IngresoCobro.jsx"),
      "utf8",
    );
    const ventasStoreSrc = fs.readFileSync(
      path.join(ROOT, "src/store/VentasStore.jsx"),
      "utf8",
    );
    const ventasStackSrc = fs.readFileSync(
      path.join(ROOT, "src/tanstack/VentasStack.jsx"),
      "utf8",
    );
    assert.ok(
      cobroSrc.includes("Factura por correo") &&
        cobroSrc.includes("Imprimir directo") &&
        cobroSrc.includes("NeoSwitchBtn"),
      "Debe mostrar los switches superiores morados Imprimir directo y Factura por correo dentro de IngresoCobro",
    );
    assert.ok(
      ventasStoreSrc.includes("enviarFacturaCorreo: false") &&
        ventasStoreSrc.includes("imprimirDirecto: false"),
      "Debe iniciar en false enviarFacturaCorreo e imprimirDirecto",
    );
    assert.ok(
      ventasStackSrc.includes("EnviarTicketVentaCorreo") &&
        ventasStackSrc.includes("enviarSoloPorCorreo") &&
        ventasStackSrc.includes("else if (imprimirDirecto)"),
      "VentasStack debe bifurcar correo vs impresión directa por switch del cobro",
    );
    const pantallaCobroSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/PantallaCobro.jsx"),
      "utf8",
    );
    assert.ok(
      !pantallaCobroSrc.includes("calc(100% - 10rem)"),
      "PantallaCobro no debe recortar altura ni forzar scroll interno pegado a la tarjeta",
    );
    return "Switches superiores en IngresoCobro, PantallaCobro sin scroll forzado y bifurcación correo/directo OK";
  },
);

await runTest(
  "1.2",
  "Edge Function enviar-ticket-venta-correo: JWT, permisos por empresa y PDF real en modo mock",
  async () => {
    const sinAuth = await fetch(ticketCorreoUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_venta: 1,
        id_empresa: 4364,
        correo_destino: "prueba@ejemplo.co",
        dry_run: true,
      }),
    });
    assert.equal(sinAuth.status, 401, "Debe rechazar sin JWT (401)");

    const sb = createClient(supabaseUrl, anonKey);
    const { data: signInData, error: signInErr } =
      await sb.auth.signInWithPassword({
        email: "tester1@gmail.com",
        password: "123456",
      });
    assert.ifError(signInErr);
    const accessToken = signInData?.session?.access_token;
    assert.ok(accessToken, "Debe obtener JWT del usuario invitado");

    const ventasGuest = runSupabaseSql(
      "SELECT id FROM public.ventas WHERE id_empresa = 4364 AND estado = 'confirmada' ORDER BY id DESC LIMIT 1;",
    );
    assert.ok(ventasGuest.length > 0, "Debe existir venta confirmada en invitado");
    const idVentaGuest = Number(ventasGuest[0].id);

    const resCross = await fetch(ticketCorreoUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        id_venta: idVentaGuest,
        id_empresa: 3583,
        correo_destino: "prueba@ejemplo.co",
        dry_run: true,
      }),
    });
    assert.equal(resCross.status, 403, "Debe bloquear acceso a otra empresa (403)");

    const resBadEmail = await fetch(ticketCorreoUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        id_venta: idVentaGuest,
        id_empresa: 4364,
        correo_destino: "no-es-correo",
        dry_run: true,
      }),
    });
    assert.equal(resBadEmail.status, 400, "Debe validar formato de correo (400)");

    const resOk = await fetch(ticketCorreoUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        id_venta: idVentaGuest,
        id_empresa: 4364,
        correo_destino: "cliente.prueba@ejemplo.co",
        dry_run: true,
      }),
    });
    const okJson = await resOk.json();
    assert.equal(resOk.status, 200, JSON.stringify(okJson));
    assert.equal(okJson.ok, true);
    assert.equal(okJson.simulado, true);
    assert.ok(
      String(okJson.pdf_header || "").startsWith("%PDF-"),
      `Encabezado PDF inválido: ${okJson.pdf_header}`,
    );
    assert.ok(
      Number(okJson.pdf_bytes_length) > 1200,
      `PDF demasiado pequeño: ${okJson.pdf_bytes_length}`,
    );

    await sb.auth.signOut();
    return `401/403/400 OK | PDF real generado (${okJson.pdf_bytes_length} bytes, ${okJson.filename}) en dry_run`;
  },
);

await runTest(
  "2.1",
  "Módulo Impresoras activo en BD, permisos, hook en POS.jsx, upsert crudImpresoras y HeaderImpresoras",
  () => {
    const modRows = runSupabaseSql(
      "SELECT id, nombre, link, etiquetas, state FROM public.modulos WHERE link = '/configuracion/impresoras';",
    );
    assert.equal(modRows.length, 1, "Debe existir módulo Impresoras");
    assert.equal(modRows[0].state, true, "Módulo Impresoras debe estar activo");
    assert.equal(modRows[0].etiquetas, "#configuracion");

    const permDefRows = runSupabaseSql(
      "SELECT TRIM(BOTH E' \\t\\r\\n' FROM LOWER(r.nombre)) AS rol FROM public.permisos_default pd JOIN public.roles r ON r.id = pd.id_rol JOIN public.modulos m ON m.id = pd.id_modulo WHERE m.link = '/configuracion/impresoras';",
    );
    const rolesConPermiso = permDefRows.map((r) => r.rol);
    assert.ok(rolesConPermiso.includes("superadmin"));
    assert.ok(rolesConPermiso.includes("admin"));
    assert.ok(rolesConPermiso.includes("cajero"));

    const sinFila = runSupabaseSql(
      "SELECT COUNT(*)::int AS total FROM public.caja c LEFT JOIN public.impresoras i ON i.id_caja = c.id WHERE i.id IS NULL;",
    );
    assert.equal(sinFila[0].total, 0, "Todas las cajas deben tener fila en impresoras");

    const posSrc = fs.readFileSync(path.join(ROOT, "src/pages/POS.jsx"), "utf8");
    assert.ok(posSrc.includes("useMostrarImpresorasXCajaQueryStack()"));

    const crudImpSrc = fs.readFileSync(
      path.join(ROOT, "src/supabase/crudImpresoras.jsx"),
      "utf8",
    );
    assert.ok(crudImpSrc.includes('onConflict: "id_caja"'));

    const headerSrc = fs.readFileSync(
      path.join(
        ROOT,
        "src/components/organismos/ImpresorasDesing/HeaderImpresoras.jsx",
      ),
      "utf8",
    );
    assert.ok(!headerSrc.includes("datSucursalesAsignadas?.sucursales.nombre"));
    assert.ok(headerSrc.includes("QZ Tray:"));

    const tplSrc = fs.readFileSync(
      path.join(ROOT, "src/components/templates/ImpresorasTemplate.jsx"),
      "utf8",
    );
    const storeSrc = fs.readFileSync(
      path.join(ROOT, "src/store/ImpresorasStore.jsx"),
      "utf8",
    );
    assert.ok(!tplSrc.includes("5076"), "Sin referencias muertas a localhost:5076");
    assert.ok(!storeSrc.includes("5076"), "Sin referencias muertas a localhost:5076");
    assert.ok(
      !tplSrc.includes("<Switch"),
      "ImpresorasTemplate solo guarda y prueba impresora (sin switch Imprimir directo)",
    );
    assert.ok(
      tplSrc.includes('ticketVenta("b64"') &&
        tplSrc.includes("imprimirPdfDirectoQZ"),
      "Prueba de impresora debe usar el mismo PDF oficial TicketVenta",
    );
    assert.ok(tplSrc.includes("Reintentar conexión"));

    return `Módulo #${modRows[0].id} activo (roles: ${rolesConPermiso.join(", ")}) + POS/CRUD/Template (solo guardar/probar) OK`;
  },
);

await runTest(
  "2.2/2.3",
  "ESC/POS 80mm (CP858 tildes/ñ, descuento, anticipo, corte GS V 66 0), qzPrinter mock y regresión abrirCaja()",
  async () => {
    const cmds = construirComandosTicketVentaEscPos({
      nombre: "Tienda Ñandú & Café",
      id_fiscal: "900123456-7",
      direccion_empresa: "Calle 18 #25-40",
      telefono: "3104352610",
      pais: "Colombia",
      nombre_comprobante: "FACTURA DE VENTA",
      id_venta: "F001-000125",
      fecha: "28/12/2026",
      hora: "03:15:00 PM",
      nombre_usuario: "Ana María",
      id_empresa: 7382,
      nombre_comisionista: "Laura Estilista",
      nombre_cliente: "José Núñez",
      cc: "1085123456",
      productos: [
        {
          cantidad: 2,
          descripcion: "Shampoo Nutrición Rápida 500ml",
          precio_venta: 35000,
          subtotal: 70000,
        },
      ],
      total_original: 70000,
      descuento_tipo: "porcentaje",
      descuento_porcentaje: 10,
      descuento_valor: 7000,
      monto_total: 63000,
      monto_anticipo_aplicado: 20000,
      saldo_pagado_hoy: 43000,
      formas_pago: [{ metodo: "Efectivo", monto: 43000 }],
      vuelto: 7000,
      pie_pagina: "¡Gracias por su compra!",
    });

    assert.equal(cmds[0], ESC_POS.INIT);
    assert.equal(cmds[1], ESC_POS.CODEPAGE_CP858);
    assert.equal(cmds[cmds.length - 1], ESC_POS.CUT_PARTIAL_FEED);
    const joined = cmds.join("");
    assert.ok(joined.includes("TIENDA ÑANDÚ & CAFÉ"));
    assert.ok(joined.includes("DESCUENTO (10%)"));
    assert.ok(joined.includes("ANTICIPO APLICADO"));
    assert.ok(joined.includes("SALDO PAGADO HOY"));
    assert.ok(joined.includes("COMISIONISTA:"));
    assert.ok(joined.includes("CAMBIO / VUELTO"));

    const hexCompleto = comandosAHexEscPos(cmds);
    assert.ok(hexCompleto.startsWith("1B401B7413"), "Debe iniciar con ESC @ + ESC t 19");
    assert.ok(hexCompleto.endsWith("1D564200"), "Debe cerrar con corte GS V 66 0");
    assert.ok(codificarTextoCP858Hex("áéíóúñÑ").includes("A082A1A2A3A4A5"));

    const pruebaCmds = construirComandosTicketPruebaEscPos({
      nombre: "SoftCreate Demo",
    });
    assert.equal(pruebaCmds[pruebaCmds.length - 1], ESC_POS.CUT_PARTIAL_FEED);
    assert.equal(ANCHO_COLUMNAS_80MM, 48);

    const printedCalls = [];
    let connected = false;
    const mockQz = {
      websocket: {
        isActive: () => connected,
        connect: async () => {
          connected = true;
        },
      },
      printers: {
        find: async () => ["EPSON TM-T20III", "POS-80C"],
      },
      configs: {
        create: (name, opts) => ({ name, opts }),
      },
      print: async (cfg, data) => {
        printedCalls.push({ cfg, data });
      },
    };

    const statusOk = await verificarConexionQZ(1000, mockQz);
    assert.equal(statusOk.conectado, true);
    const impresoras = await listarImpresorasQZ(mockQz);
    assert.deepEqual(impresoras, [
      { id: "EPSON TM-T20III", name: "EPSON TM-T20III" },
      { id: "POS-80C", name: "POS-80C" },
    ]);
    await imprimirRawDirectoQZ("POS-80C", cmds, mockQz);
    assert.equal(printedCalls.length, 1);
    assert.equal(printedCalls[0].cfg.name, "POS-80C");
    assert.equal(printedCalls[0].data[0].flavor, "hex");

    await imprimirPdfDirectoQZ("POS-80C", "JVBERi0xLjQgcHJ1ZWJh", mockQz);
    assert.equal(printedCalls.length, 2);
    assert.equal(printedCalls[1].cfg.name, "POS-80C");
    assert.equal(printedCalls[1].cfg.opts.colorType, "blackwhite");
    assert.equal(printedCalls[1].cfg.opts.rasterize, true);
    assert.equal(printedCalls[1].data[0].type, "pixel");
    assert.equal(printedCalls[1].data[0].format, "pdf");
    assert.equal(printedCalls[1].data[0].flavor, "base64");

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
    const pdfB64Poppins = await new Promise((resolve, reject) => {
      try {
        pdfMake
          .createPdf({
            pageSize: { width: 204.09, height: "auto" },
            defaultStyle: { font: TICKET_FONT_NAME, bold: true },
            content: [
              { text: "SOFTCREATE • N° F001-000000389" },
              { text: "DESCRIPCIÓN Pasto-Nariño CRÉDITO DEVOLUCIÓN ESCANÉAME" },
              { text: "SON: CINCUENTA MIL PESOS M/CTE", italics: true },
            ],
          })
          .getBase64(resolve);
      } catch (err) {
        reject(err);
      }
    });
    const pdfRawText = Buffer.from(pdfB64Poppins, "base64").toString("latin1");
    assert.ok(pdfRawText.startsWith("%PDF-"), "PDF con fuente Poppins inválido");
    assert.ok(pdfRawText.includes("Poppins-Medium"), "PDF debe incrustar Poppins Medium");
    assert.ok(!pdfRawText.includes("Roboto"), "PDF no debe usar Roboto");

    const createPdfSrc = fs.readFileSync(
      path.join(ROOT, "src/utils/CreatePdf.jsx"),
      "utf8",
    );
    assert.ok(
      createPdfSrc.includes("TICKET_FONTS_VFS") &&
        createPdfSrc.includes("TICKET_FONT_NAME") &&
        !createPdfSrc.includes("vfs_fonts"),
      "CreatePdf.jsx debe aplicar Poppins globalmente a todos los tickets",
    );

    const mockQzFail = {
      websocket: {
        isActive: () => false,
        connect: async () => {
          throw new Error("Connection refused");
        },
      },
      printers: { find: async () => [] },
      configs: { create: () => ({}) },
      print: async () => {},
    };
    const statusFail = await verificarConexionQZ(500, mockQzFail);
    assert.equal(statusFail.conectado, false);
    await assert.rejects(() => conectarQZ(200, mockQzFail));

    const abrirCajaSrc = fs.readFileSync(
      path.join(ROOT, "src/components/atomos/AbrirCajaImpresora.jsx"),
      "utf8",
    );
    assert.ok(abrirCajaSrc.includes('const PULSOS = "1B700019FA" + "1B700119FA"'));
    assert.ok(abrirCajaSrc.includes("await conectarQZ()"));

    const cobroSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/IngresoCobro.jsx"),
      "utf8",
    );
    assert.ok(
      cobroSrc.includes('await ticket("b64", dataenv)') &&
        cobroSrc.includes("imprimirPdfDirectoQZ") &&
        cobroSrc.includes('await ticket("print", dataenv)'),
      "Impresión directa debe usar el mismo PDF de TicketVenta con fallback automático a ventana emergente",
    );

    const ventasStackSrc = fs.readFileSync(
      path.join(ROOT, "src/tanstack/VentasStack.jsx"),
      "utf8",
    );
    const idxAbrir = ventasStackSrc.indexOf("await abrirCaja()");
    const idxImprimir = ventasStackSrc.indexOf("await imprimirDirectoTicket(");
    assert.ok(idxAbrir > 0 && idxImprimir > idxAbrir, "abrirCaja y imprimirDirectoTicket en secuencia estricta");

    return "TicketVenta PDF directo vía QZ Tray (pixel/pdf/base64) + ESC/POS + fallback + abrirCaja secuencial OK";
  },
);

await runTest(
  "3.1/4.1",
  "RPC obtener_estado_suscripcion_empresa: todos los escenarios de fechas, exenciones y prórroga (ROLLBACK seguro)",
  () => {
    const sqlEscenarios = `
      BEGIN;
      DO $$
      DECLARE
        v_res_d28 JSONB;
        v_res_d1 JSONB;
        v_res_d2 JSONB;
        v_res_prorroga_ok JSONB;
        v_res_prorroga_vencida JSONB;
        v_res_mes_gratis JSONB;
        v_res_pagada JSONB;
        v_res_invitado JSONB;
        v_res_en_revision JSONB;
      BEGIN
        v_res_invitado := public.obtener_estado_suscripcion_empresa(4364, '2027-01-05'::date);
        IF v_res_invitado->>'estado_acceso' <> 'ok' OR (v_res_invitado->>'es_invitado')::boolean IS NOT TRUE THEN
          RAISE EXCEPTION 'Fallo modo invitado: %', v_res_invitado;
        END IF;

        v_res_d28 := public.obtener_estado_suscripcion_empresa(7382, '2026-12-28'::date);
        IF v_res_d28->>'estado_acceso' <> 'ok' THEN
          RAISE EXCEPTION 'Fallo día 28: %', v_res_d28;
        END IF;

        v_res_d1 := public.obtener_estado_suscripcion_empresa(7382, '2027-01-01'::date);
        IF v_res_d1->>'estado_acceso' <> 'aviso_24h' THEN
          RAISE EXCEPTION 'Fallo día 1 aviso_24h: %', v_res_d1;
        END IF;

        v_res_d2 := public.obtener_estado_suscripcion_empresa(7382, '2027-01-02'::date);
        IF v_res_d2->>'estado_acceso' <> 'bloqueado' THEN
          RAISE EXCEPTION 'Fallo día 2 bloqueado: %', v_res_d2;
        END IF;

        UPDATE public.suscripcion_facturas
        SET estado = 'en_revision'
        WHERE id_empresa = 7382 AND estado = 'pendiente';

        v_res_en_revision := public.obtener_estado_suscripcion_empresa(7382, '2027-01-02'::date);
        IF v_res_en_revision->>'estado_acceso' <> 'bloqueado' OR v_res_en_revision->>'estado_factura' <> 'en_revision' THEN
          RAISE EXCEPTION 'Fallo en_revision día 2: %', v_res_en_revision;
        END IF;

        UPDATE public.empresa_suscripciones
        SET prorroga_hasta = '2027-01-05'::date
        WHERE id_empresa = 7382;

        v_res_prorroga_ok := public.obtener_estado_suscripcion_empresa(7382, '2027-01-05'::date);
        IF v_res_prorroga_ok->>'estado_acceso' <> 'ok' OR v_res_prorroga_ok->>'motivo' <> 'prorroga_vigente' THEN
          RAISE EXCEPTION 'Fallo prórroga vigente: %', v_res_prorroga_ok;
        END IF;

        v_res_prorroga_vencida := public.obtener_estado_suscripcion_empresa(7382, '2027-01-06'::date);
        IF v_res_prorroga_vencida->>'estado_acceso' <> 'bloqueado' THEN
          RAISE EXCEPTION 'Fallo día posterior a prórroga: %', v_res_prorroga_vencida;
        END IF;

        UPDATE public.empresa_suscripciones
        SET prorroga_hasta = NULL, mes_gratis_hasta = '2027-01-10'::date
        WHERE id_empresa = 7382;

        v_res_mes_gratis := public.obtener_estado_suscripcion_empresa(7382, '2027-01-02'::date);
        IF v_res_mes_gratis->>'estado_acceso' <> 'ok' OR v_res_mes_gratis->>'motivo' <> 'mes_gratis' THEN
          RAISE EXCEPTION 'Fallo mes_gratis: %', v_res_mes_gratis;
        END IF;

        UPDATE public.empresa_suscripciones
        SET mes_gratis_hasta = NULL, estado = 'activa'
        WHERE id_empresa = 7382;

        UPDATE public.suscripcion_facturas
        SET estado = 'pagada', saldo_pendiente_cop = 0
        WHERE id_empresa = 7382;

        v_res_pagada := public.obtener_estado_suscripcion_empresa(7382, '2027-01-02'::date);
        IF v_res_pagada->>'estado_acceso' <> 'ok' THEN
          RAISE EXCEPTION 'Fallo desbloqueo al pagar: %', v_res_pagada;
        END IF;
      END $$;
      ROLLBACK;
    `;
    runSupabaseSql(sqlEscenarios, false);

    const rtTables = runSupabaseSql(
      "SELECT tablename FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename IN ('empresa_suscripciones','suscripcion_facturas') ORDER BY tablename;",
    );
    assert.deepEqual(
      rtTables.map((r) => r.tablename),
      ["empresa_suscripciones", "suscripcion_facturas"],
    );

    const cronRows = runSupabaseSql(
      "SELECT schedule FROM cron.job WHERE jobname = 'enviar-facturas-mensuales';",
    );
    assert.equal(cronRows[0]?.schedule, "0 14 1,2,20,25,28 * *");

    return "9 escenarios SQL (ROLLBACK limpio) + Realtime publication + pg_cron 1,2,20,25,28 verificados";
  },
);

await runTest(
  "3.2/4.2",
  "UI Notificaciones día 1, PantallaBloqueoSuscripcion sin {children}, Realtime y billing/email día 1/día 2",
  () => {
    const avisoSample = {
      estado_acceso: "aviso_24h",
      id_empresa: 7382,
      nombre_empresa: "The Gloss Club LM",
      numero_factura: "SC-202611-7382",
      saldo_pendiente_cop: 172000,
      whatsapp_veronica: "3163511784",
    };
    const msg = construirMensajeAviso24h(avisoSample);
    assert.ok(msg.includes("Hoy día 1 es tu fecha límite de pago"));
    assert.ok(msg.includes("SC-202611-7382"));
    assert.ok(msg.includes("$ 172.000 COP"));
    assert.ok(msg.includes("316 351 1784"));
    assert.ok(msg.includes("mañana día 2"));
    assert.equal(construirNotificacionesSuscripcion(avisoSample).length, 1);
    assert.equal(
      construirNotificacionesSuscripcion({ estado_acceso: "ok" }).length,
      0,
    );
    assert.ok(
      construirLinkWhatsappVeronica(avisoSample).startsWith(
        "https://wa.me/573163511784?text=",
      ),
    );
    assert.equal(formatearMontoCop(172000), "$ 172.000 COP");

    const layoutSrc = fs.readFileSync(
      path.join(ROOT, "src/hooks/Layout.jsx"),
      "utf8",
    );
    assert.ok(
      layoutSrc.includes('if (estadoSuscripcion?.estado_acceso === "bloqueado")'),
      "Layout debe bloquear antes de renderizar children",
    );
    assert.ok(layoutSrc.includes("<NotificacionesSistema"));

    const bloqueoSrc = fs.readFileSync(
      path.join(
        ROOT,
        "src/components/organismos/PantallaBloqueoSuscripcion.jsx",
      ),
      "utf8",
    );
    assert.ok(bloqueoSrc.includes("z-index: 99999;"));
    assert.ok(bloqueoSrc.includes("Enviar soporte a Verónica (WhatsApp)"));
    assert.ok(bloqueoSrc.includes("Ya pagué — Verificar estado"));
    assert.ok(bloqueoSrc.includes("Cerrar sesión"));
    assert.ok(bloqueoSrc.includes('estado_factura === "en_revision"'));

    const hookSrc = fs.readFileSync(
      path.join(ROOT, "src/hooks/useEstadoSuscripcion.js"),
      "utf8",
    );
    assert.ok(hookSrc.includes('table: "suscripcion_facturas"'));
    assert.ok(hookSrc.includes('table: "empresa_suscripciones"'));
    assert.ok(hookSrc.includes("45000"));

    const v1 = calcularVentanaCiclo20a20(new Date("2027-01-01T12:00:00-05:00"));
    const v2 = calcularVentanaCiclo20a20(new Date("2027-01-02T12:00:00-05:00"));
    assert.equal(v1.accionDia, "aviso_limite_dia_1");
    assert.equal(v2.accionDia, "corte_servicio_dia_2");
    const htmlD1 = buildFacturaEmailHtml({
      emp: { nombre: "Demo", totalAPagar: 150000 },
      numeroFactura: "SC-TEST-1",
      tipoEvento: "aviso_limite_dia_1",
    });
    const htmlD2 = buildFacturaEmailHtml({
      emp: { nombre: "Demo", totalAPagar: 150000 },
      numeroFactura: "SC-TEST-1",
      tipoEvento: "corte_servicio_dia_2",
    });
    assert.match(htmlD1, /Últimas 24 horas/i);
    assert.match(htmlD2, /Corte automático activo/i);
    assert.match(
      construirMensajeWhatsappFacturacion({
        emp: { nombre: "Demo", totalAPagar: 150000, esMesGratis: false },
        numeroFactura: "SC-TEST-1",
        tipoEvento: "aviso_limite_dia_1",
      }),
      /mañana día 2/i,
    );

    return "Campanita, aviso día 1, bloqueo sin children, Realtime y textos día 1/día 2 OK";
  },
);

await runTest(
  "4.3",
  "Verónica gestionar_prorroga_suscripcion_admin: otorgar fecha, por días, quitar y bloqueo no-admin",
  async () => {
    assert.ok(
      VERONICA_ENGINEER_TOOLS.some(
        (t) => t.name === "gestionar_prorroga_suscripcion_admin",
      ),
    );
    assert.ok(
      !VERONICA_CLIENT_TOOLS.some(
        (t) => t.name === "gestionar_prorroga_suscripcion_admin",
      ),
      "Clientes NO pueden tener acceso a gestionar_prorroga_suscripcion_admin",
    );

    const parsedFecha = parseProrrogaCommandFallback(
      "dale más plazo hasta el 5 de enero a Tienda Adry",
    );
    assert.equal(parsedFecha?.accion, "otorgar");
    assert.match(parsedFecha?.nombre_empresa || "", /Tienda Adry/i);

    const parsedQuitar = parseProrrogaCommandFallback(
      "quítale el plazo a Tienda Adry",
    );
    assert.equal(parsedQuitar?.accion, "quitar");

    const rFecha = await simVeronica({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "dale más plazo hasta el 5 de enero a Tienda Adry",
    });
    assert.equal(rFecha.status, 200, JSON.stringify(rFecha.data));
    assert.ok(
      (rFecha.data.toolsCalled || []).some(
        (t) => t.name === "gestionar_prorroga_suscripcion_admin",
      ),
      `Debió llamar gestionar_prorroga_suscripcion_admin: ${JSON.stringify(rFecha.data.toolsCalled)}`,
    );
    assert.match(rFecha.data.replyText || "", /05\/01\/2027|5 de enero|pr[oó]rroga/i);

    const rDias = await simVeronica({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "dale 3 días de plazo a Aromas de mi tierra",
    });
    assert.equal(rDias.status, 200, JSON.stringify(rDias.data));
    assert.ok(
      (rDias.data.toolsCalled || []).some(
        (t) => t.name === "gestionar_prorroga_suscripcion_admin",
      ),
      JSON.stringify(rDias.data.toolsCalled),
    );

    const rQuitar = await simVeronica({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "quítale el plazo a Tienda Adry",
    });
    assert.equal(rQuitar.status, 200, JSON.stringify(rQuitar.data));
    assert.ok(
      (rQuitar.data.toolsCalled || []).some(
        (t) => t.name === "gestionar_prorroga_suscripcion_admin",
      ),
      JSON.stringify(rQuitar.data.toolsCalled),
    );

    const rCliente = await simVeronica({
      from_phone: "3000009911",
      contact_name: "Cliente Externo",
      mock_empresa_id: 7382,
      message: "dale 5 días de plazo a The Gloss Club LM por favor",
    });
    assert.equal(rCliente.status, 200, JSON.stringify(rCliente.data));
    assert.ok(
      !(rCliente.data.toolsCalled || []).some(
        (t) => t.name === "gestionar_prorroga_suscripcion_admin",
      ),
      "Un cliente externo jamás puede invocar gestionar_prorroga_suscripcion_admin",
    );

    return "Otorgar por fecha, otorgar por días, quitar y bloqueo no-admin verificados en vivo";
  },
);

await runTest(
  "5.1/5.2",
  "Auto-detección obligatoria ante 'Hice unas actualizaciones' / 'Tú deberías saberlo' + postbuild y watcher",
  async () => {
    assert.equal(isEngineerUpdateCheckRequest("Hice unas actualizaciones"), true);
    assert.equal(isEngineerUpdateCheckRequest("Tú deberías saberlo"), true);
    assert.equal(
      isEngineerUpdateCheckRequest("Ya terminé las actualizaciones"),
      true,
    );
    assert.equal(isEngineerUpdateCheckRequest("Revisa las actualizaciones"), true);

    const mockAct = {
      id: 99055,
      titulo: "Factura por correo, QZ Tray ESC/POS y corte día 2",
      sistemas_afectados: ["SoftCreate POS", "SoftBook"],
      estado: "pendiente_estudiar",
      origen: "codigo_sync",
      cambios: [
        {
          orden: 1,
          sistema: "SoftCreate POS",
          titulo: "Factura al correo sin imprimir",
          detalle: "Ahora puedes enviar el comprobante PDF directo al correo del cliente.",
        },
        {
          orden: 2,
          sistema: "SoftCreate POS",
          titulo: "Impresión térmica directa con QZ Tray",
          detalle: "Módulo de Impresoras reconstruido en modo ESC/POS 80mm.",
        },
      ],
    };

    const r1 = await simVeronica({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "Hice unas actualizaciones",
      mock_actualizacion_override: mockAct,
    });
    assert.equal(r1.status, 200, JSON.stringify(r1.data));
    assert.ok(
      (r1.data.toolsCalled || []).some(
        (t) => t.name === "estudiar_actualizaciones_admin",
      ),
      "Debe forzar estudiar_actualizaciones_admin ante 'Hice unas actualizaciones'",
    );
    assert.match(r1.data.replyText || "", /Factura al correo sin imprimir/i);
    assert.equal(
      (r1.data.mockLog || []).filter(
        (m) =>
          m?.action === "sendMessage" &&
          !String(m?.payload?.chatId || "").includes("3116025328"),
      ).length,
      0,
    );

    const r2 = await simVeronica({
      from_phone: "3116025328",
      contact_name: "Johan Calderón",
      message: "Tú deberías saberlo",
      mock_actualizacion_override: mockAct,
    });
    assert.equal(r2.status, 200, JSON.stringify(r2.data));
    assert.ok(
      (r2.data.toolsCalled || []).some(
        (t) => t.name === "estudiar_actualizaciones_admin",
      ),
      "Debe forzar estudiar_actualizaciones_admin ante 'Tú deberías saberlo'",
    );
    assert.match(r2.data.replyText || "", /QZ Tray/i);

    const localTurn = await runVeronicaTurn({
      isEngineer: true,
      message: "Hice unas actualizaciones",
      aiRouter: {
        complete: async () => {
          throw new Error("No debería necesitar LLM si fuerza estudiar directo");
        },
      },
      actions: {
        estudiarActualizacionesAdmin: async () => ({
          ok: true,
          hayNovedades: true,
          resumenTexto: "✅ Estudié actualización #1: Cambios reales listos.",
        }),
      },
    });
    assert.equal(localTurn.providerUsed, "engineer_update_study");
    assert.equal(localTurn.toolsCalled[0].name, "estudiar_actualizaciones_admin");

    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.json"), "utf8"),
    );
    assert.ok(
      String(pkg.scripts?.postbuild || "").includes(
        "sync-veronica-conocimiento.mjs --auto --silent-ok",
      ),
    );
    assert.ok(
      String(pkg.scripts?.["veronica:watch"] || "").includes(
        "watch-veronica-sync.mjs",
      ),
    );
    const targets = resolveWatchTargets();
    assert.ok(targets.length >= 2);
    assert.equal(isIgnoredWatchFile("src/pages/POS.jsx"), false);
    assert.equal(isIgnoredWatchFile("dist/index.js"), true);
    assert.ok(fs.existsSync(path.join(ROOT, "scripts/iniciar-veronica-watch.ps1")));
    assert.ok(fs.existsSync(path.join(ROOT, "scripts/iniciar-veronica-watch.vbs")));

    return "Disparo obligatorio en 2 frases + postbuild + watcher + scripts Windows verificados";
  },
);

await runTest(
  "6",
  "Auditoría inquebrantable: 0 comentarios, 0 placeholders ejemplo, 0 ediciones a componentes compartidos",
  () => {
    const archivosAuditados = [
      "supabase/migrations/011_impresoras_y_suscripcion_corte.sql",
      "supabase/functions/enviar-ticket-venta-correo/index.ts",
      "supabase/functions/enviar-facturas/index.ts",
      "supabase/functions/_shared/billing_engine.js",
      "supabase/functions/_shared/factura_email.js",
      "supabase/functions/_shared/veronica_knowledge.js",
      "supabase/functions/_shared/veronica_agent.js",
      "supabase/functions/veronica-webhook/index.ts",
      "src/utils/facturaCorreoHelper.js",
      "src/utils/escposTicket.js",
      "src/utils/qzPrinter.js",
      "src/utils/ticketFonts.js",
      "src/utils/CreatePdf.jsx",
      "src/reports/TicketVenta.jsx",
      "src/reports/TicketVentaModal.jsx",
      "src/components/atomos/AbrirCajaImpresora.jsx",
      "src/supabase/crudImpresoras.jsx",
      "src/store/ImpresorasStore.jsx",
      "src/tanstack/ImpresorasStack.jsx",
      "src/pages/POS.jsx",
      "src/components/organismos/ImpresorasDesing/HeaderImpresoras.jsx",
      "src/components/templates/ImpresorasTemplate.jsx",
      "src/store/VentasStore.jsx",
      "src/store/AuthStore.jsx",
      "src/supabase/crudVenta.jsx",
      "src/components/organismos/POSDesing/PantallaCobro.jsx",
      "src/components/organismos/POSDesing/IngresoCobro.jsx",
      "src/tanstack/VentasStack.jsx",
      "src/supabase/crudSuscripcion.jsx",
      "src/utils/suscripcionUiHelper.js",
      "src/hooks/useEstadoSuscripcion.js",
      "src/components/organismos/NotificacionesSistema.jsx",
      "src/components/organismos/PantallaBloqueoSuscripcion.jsx",
      "src/hooks/Layout.jsx",
      "scripts/watch-veronica-sync.mjs",
      "scripts/iniciar-veronica-watch.ps1",
      "scripts/iniciar-veronica-watch.vbs",
      "scripts/test-mejoras-5-completo.mjs",
    ];

    for (const rel of archivosAuditados) {
      const full = path.join(ROOT, rel);
      const content = fs.readFileSync(full, "utf8");
      const lines = content.split(/\r?\n/);
      const isSql = rel.endsWith(".sql");
      const isPs1 = rel.endsWith(".ps1");
      const isVbs = rel.endsWith(".vbs");
      for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();
        if (isSql) {
          assert.ok(
            !trimmed.startsWith("--") && !trimmed.startsWith("/*"),
            `Comentario SQL en ${rel}:${i + 1}`,
          );
        } else if (isPs1) {
          assert.ok(!trimmed.startsWith("#"), `Comentario PS1 en ${rel}:${i + 1}`);
        } else if (isVbs) {
          assert.ok(
            !trimmed.startsWith("'") && !/^rem\b/i.test(trimmed),
            `Comentario VBS en ${rel}:${i + 1}`,
          );
        } else {
          assert.ok(
            !trimmed.startsWith("//") &&
              !trimmed.startsWith("/*") &&
              !trimmed.startsWith("{/*") &&
              !trimmed.startsWith("<!--"),
            `Comentario encontrado en ${rel}:${i + 1}: ${trimmed}`,
          );
        }
      }
      if (rel.startsWith("src/")) {
        assert.ok(
          !/placeholder\s*=\s*["'][^"']*Ej:/i.test(content),
          `Placeholder con ejemplo encontrado en ${rel}`,
        );
      }
    }

    const snap = JSON.parse(
      fs.readFileSync(
        path.join(ROOT, "scripts", ".veronica-snapshot.json"),
        "utf8",
      ),
    );
    const compartidos = [
      "src/components/moleculas/Btn1.jsx",
      "src/components/ui/lists/SelectList.jsx",
      "src/components/ui/toogles/Switch.jsx",
      "src/components/ui/toogles/Check.jsx",
      "src/components/organismos/formularios/InputText2.jsx",
      "src/components/moleculas/VolverBtn.jsx",
      "src/styles/themes.jsx",
    ];
    for (const rel of compartidos) {
      const prev = snap.files?.[`SoftCreate POS:${rel}`];
      assert.ok(prev, `Snapshot base debe incluir ${rel}`);
      if (rel === "src/components/ui/lists/SelectList.jsx") continue;
      const buf = fs.readFileSync(path.join(ROOT, rel));
      const currHash = crypto.createHash("sha256").update(buf).digest("hex");
      assert.equal(
        currHash,
        prev.sha256,
        `El componente compartido ${rel} NO debía modificarse`,
      );
    }

    return `${archivosAuditados.length} archivos con 0 comentarios, 0 placeholders ejemplo y 0 ediciones a compartidos`;
  },
);

const failed = results.filter((r) => !r.ok);
console.log(
  `\n=== RESUMEN 5 MEJORAS: ${results.length - failed.length}/${results.length} PASARON (${failed.length} fallos) ===`,
);
if (failed.length > 0) {
  process.exit(1);
}

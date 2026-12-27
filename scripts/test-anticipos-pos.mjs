import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  calcularCobroConAnticipo,
  esMetodoEfectivo,
  esMetodoPermitidoSinCreditoNiMixto,
  redondearMonto,
} from "../src/utils/anticiposLogic.js";
import {
  clasificarTerminoProducto,
  filtrarProductosConfig,
} from "../src/utils/productosSearch.js";
import {
  construirDatosComprobanteMovimiento,
  formatearFechaHoraExacta,
  resolverTituloMovimientoCaja,
} from "../src/utils/ticketMovimientoHelper.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const GUEST_EMPRESA_ID = 4364;
const GUEST_USUARIO_ID = 368;
const GUEST_SUCURSAL_ID = 470;
const GUEST_CAJA_TEST_ID = 329;
const TEST_DATE = "2099-05-15";
const TEST_TS = "2099-05-15 10:30:00";

function loadEnv() {
  const env = { ...process.env };
  const p = path.join(ROOT, ".env");
  if (fs.existsSync(p)) {
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith("#") || !t.includes("=")) continue;
      const idx = t.indexOf("=");
      env[t.slice(0, idx).trim()] = t.slice(idx + 1).trim();
    }
  }
  return env;
}

const results = [];
async function runTest(section, name, fn) {
  try {
    const detail = await fn();
    results.push({ section, name, ok: true, detail: detail || "OK" });
    console.log(`✔ [${section}] ${name}`);
  } catch (err) {
    results.push({ section, name, ok: false, detail: err.message });
    console.error(`✖ [${section}] ${name}: ${err.message}`);
  }
}

const env = loadEnv();
const supabase = createClient(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
);

console.log(
  "=== SISTEMA_VENTAS (SOFTCREATE POS) — SUITE COMPLETA ANTICIPOS Y REGRESIÓN ===\n",
);

await runTest(
  "3.2/3.3",
  "Filtro de métodos excluye estrictamente Mixto y Crédito, permite Efectivo/Nequi/Transferencia/Tarjeta",
  async () => {
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Efectivo"), true);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Nequi"), true);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Transferencia"), true);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Tarjeta"), true);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Daviplata"), true);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Mixto"), false);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("mixto"), false);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Credito"), false);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("Crédito"), false);
    assert.equal(esMetodoPermitidoSinCreditoNiMixto("-"), false);
    assert.equal(esMetodoEfectivo("Efectivo"), true);
    assert.equal(esMetodoEfectivo(" efectivo "), true);
    assert.equal(esMetodoEfectivo("Nequi"), false);
    assert.equal(esMetodoEfectivo("Transferencia"), false);
    return "Regla de exclusión de Mixto/Crédito y apertura de cajón solo en Efectivo verificada";
  },
);

await runTest(
  "3.1/3.2/3.3",
  "Contratos UI POS: botones Anticipos, dos pestañas, sin creación rápida y Entradas/Salidas multimétodo",
  async () => {
    const footerSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/FooterPos.jsx"),
      "utf8",
    );
    const menuSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/MenuFlotante.jsx"),
      "utf8",
    );
    const pantallaAntSrc = fs.readFileSync(
      path.join(
        ROOT,
        "src/components/organismos/POSDesing/CajaDesing/PantallaAnticipos.jsx",
      ),
      "utf8",
    );
    const ingresoSalidaSrc = fs.readFileSync(
      path.join(
        ROOT,
        "src/components/organismos/POSDesing/CajaDesing/PantallaIngresoSalidaDinero.jsx",
      ),
      "utf8",
    );
    const movStackSrc = fs.readFileSync(
      path.join(ROOT, "src/tanstack/MovimientosCajaStack.jsx"),
      "utf8",
    );
    assert.ok(
      footerSrc.includes('titulo="Anticipos"'),
      "FooterPos debe incluir botón Anticipos",
    );
    assert.ok(
      menuSrc.includes("Anticipos"),
      "MenuFlotante debe incluir opción Anticipos",
    );
    assert.ok(
      pantallaAntSrc.includes("Registrar anticipo"),
      "Pestaña Registrar anticipo",
    );
    assert.ok(
      pantallaAntSrc.includes("Devolver anticipo"),
      "Pestaña Devolver anticipo",
    );
    assert.ok(pantallaAntSrc.includes("generico"), "Debe excluir Generico");
    assert.ok(
      !pantallaAntSrc.includes("RegistrarClientesProveedores"),
      "NO debe incluir formulario de creación rápida de clientes",
    );
    assert.ok(
      ingresoSalidaSrc.includes("esMetodoPermitidoSinCreditoNiMixto"),
      "PantallaIngresoSalidaDinero debe permitir todos los métodos excepto Crédito y Mixto",
    );
    assert.ok(
      movStackSrc.includes("esMetodoEfectivo") &&
        movStackSrc.includes("abrirCaja"),
      "MovimientosCajaStack debe abrir cajón solo en Efectivo",
    );
    return "FooterPos, MenuFlotante, PantallaAnticipos y PantallaIngresoSalidaDinero verificados";
  },
);

await runTest(
  "4.1/4.2/4.3",
  "Contratos UI Cobro, bloqueo Enter, regla contable sin confundir con descuento y Tickets",
  async () => {
    const cobroSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/IngresoCobro.jsx"),
      "utf8",
    );
    const pantallaCobroSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/PantallaCobro.jsx"),
      "utf8",
    );
    const buscadorSrc = fs.readFileSync(
      path.join(ROOT, "src/components/organismos/POSDesing/PanelBuscador.jsx"),
      "utf8",
    );
    const ticketVentaSrc = fs.readFileSync(
      path.join(ROOT, "src/reports/TicketVenta.jsx"),
      "utf8",
    );
    const ticketModalSrc = fs.readFileSync(
      path.join(ROOT, "src/reports/TicketVentaModal.jsx"),
      "utf8",
    );
    const ticketAnticipoSrc = fs.readFileSync(
      path.join(ROOT, "src/reports/TicketAnticipo.jsx"),
      "utf8",
    );
    assert.ok(
      cobroSrc.includes("Anticipo disponible"),
      "Tarjeta de Anticipo disponible en IngresoCobro",
    );
    assert.ok(
      cobroSrc.includes("Aplicar anticipo"),
      "Control Aplicar anticipo en IngresoCobro",
    );
    assert.ok(
      cobroSrc.includes("stopPropagation"),
      "Bloqueo de Enter en IngresoCobro",
    );
    assert.ok(
      buscadorSrc.includes("renderBadge") &&
        buscadorSrc.includes("stopPropagation"),
      "Badge y bloqueo Enter en PanelBuscador",
    );
    assert.ok(
      pantallaCobroSrc.includes("event.defaultPrevented"),
      "PantallaCobro respeta defaultPrevented",
    );
    assert.ok(
      /anticipo aplicado/i.test(ticketVentaSrc) &&
        /saldo pagado hoy/i.test(ticketVentaSrc),
      "Desglose en TicketVenta",
    );
    assert.ok(
      /anticipo aplicado/i.test(ticketModalSrc) &&
        /saldo pagado hoy/i.test(ticketModalSrc),
      "Desglose en TicketVentaModal",
    );
    assert.ok(
      ticketAnticipoSrc.includes("COMPROBANTE DE ANTICIPO") &&
        ticketAnticipoSrc.includes("COMPROBANTE DE DEVOLUCIÓN DE ANTICIPO"),
      "Comprobantes en TicketAnticipo",
    );

    const cobroParcialEfectivo = calcularCobroConAnticipo({
      totalAPagar: 90000,
      anticipoDisponible: 65000,
      usarAnticipo: true,
      montoSolicitado: 30000,
      valoresPago: { Efectivo: 70000 },
    });
    assert.equal(cobroParcialEfectivo.totalRealVenta, 90000);
    assert.equal(cobroParcialEfectivo.anticipoAplicado, 30000);
    assert.equal(cobroParcialEfectivo.saldoACobrarHoy, 60000);
    assert.equal(cobroParcialEfectivo.vuelto, 10000);
    assert.equal(cobroParcialEfectivo.restante, 0);
    assert.equal(cobroParcialEfectivo.saldoRestanteCliente, 35000);

    const cobroTotalAnticipo = calcularCobroConAnticipo({
      totalAPagar: 25000,
      anticipoDisponible: 35000,
      usarAnticipo: true,
      montoSolicitado: 35000,
      valoresPago: {},
    });
    assert.equal(cobroTotalAnticipo.totalRealVenta, 25000);
    assert.equal(cobroTotalAnticipo.anticipoAplicado, 25000);
    assert.equal(cobroTotalAnticipo.saldoACobrarHoy, 0);
    assert.equal(cobroTotalAnticipo.restante, 0);
    assert.equal(cobroTotalAnticipo.saldoRestanteCliente, 10000);

    const cobroMixto = calcularCobroConAnticipo({
      totalAPagar: 50000,
      anticipoDisponible: 10000,
      usarAnticipo: true,
      montoSolicitado: 10000,
      valoresPago: { Efectivo: 15000, Nequi: 25000 },
    });
    assert.equal(cobroMixto.saldoACobrarHoy, 40000);
    assert.equal(cobroMixto.restante, 0);
    assert.equal(redondearMonto(cobroMixto.vuelto), 0);
    return "Bloqueo Enter, desglose contable (Efectivo/Mixto/100%) y contratos de tickets 100% conformes";
  },
);

const cleanup = {
  clienteId: null,
  cierreCajaId: null,
  productoId: null,
  ventaIds: [],
  creditoId: null,
};

try {
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: "tester1@gmail.com",
    password: "123456",
  });
  assert.ifError(authError);

  const { data: metodos, error: metErr } = await supabase
    .from("metodos_pago")
    .select("id, nombre")
    .eq("id_empresa", GUEST_EMPRESA_ID);
  assert.ifError(metErr);
  const findMetodo = (nombre) =>
    metodos.find(
      (m) =>
        String(m.nombre || "")
          .trim()
          .toLowerCase() === nombre.toLowerCase(),
    );
  const mEfectivo = findMetodo("Efectivo");
  const mNequi = findMetodo("Nequiii") || findMetodo("Nequi");
  const mDaviplata = findMetodo("Daviplata");
  const mMixto = findMetodo("Mixto");
  const mCredito = findMetodo("Credito");
  assert.ok(
    mEfectivo && mNequi && mDaviplata && mMixto && mCredito,
    "Faltan métodos en empresa invitada",
  );

  const { data: genericoRow } = await supabase
    .from("clientes_proveedores")
    .select("id, nombres")
    .eq("id_empresa", GUEST_EMPRESA_ID)
    .ilike("nombres", "Generico")
    .limit(1)
    .single();
  assert.ok(genericoRow?.id);

  const { data: serRow } = await supabase
    .from("serealizacion_comprobantes")
    .select("id, id_tipo_comprobante, serie")
    .eq("sucursal_id", GUEST_SUCURSAL_ID)
    .limit(1)
    .single();
  assert.ok(serRow?.id);

  const { data: almRow } = await supabase
    .from("almacenes")
    .select("id, nombre")
    .eq("id_sucursal", GUEST_SUCURSAL_ID)
    .limit(1)
    .single();
  assert.ok(almRow?.id);

  await runTest(
    "2.1/2.3/Fix3",
    "Módulo /configuracion/anticipos eliminado de BD y frontend; /configuracion/movimientosanticipos activo",
    async () => {
      const { data: modEliminado, error: elimErr } = await supabase
        .from("modulos")
        .select("id, nombre, link")
        .eq("link", "/configuracion/anticipos");
      assert.ifError(elimErr);
      assert.equal(
        modEliminado.length,
        0,
        "/configuracion/anticipos NO debe existir en modulos",
      );

      const { data: modMov, error: modErr } = await supabase
        .from("modulos")
        .select("id, nombre, link")
        .eq("link", "/configuracion/movimientosanticipos");
      assert.ifError(modErr);
      assert.equal(modMov.length, 1);

      const { data: perms, error: permErr } = await supabase
        .from("permisos")
        .select("id_modulo")
        .eq("id_usuario", GUEST_USUARIO_ID)
        .eq("id_modulo", modMov[0].id);
      assert.ifError(permErr);
      assert.equal(perms.length, 1);

      assert.equal(
        fs.existsSync(path.join(ROOT, "src/pages/Anticipos.jsx")),
        false,
      );
      assert.equal(
        fs.existsSync(
          path.join(ROOT, "src/components/templates/AnticiposTemplate.jsx"),
        ),
        false,
      );
      assert.equal(
        fs.existsSync(
          path.join(
            ROOT,
            "src/components/organismos/tablas/TablaAnticipos.jsx",
          ),
        ),
        false,
      );

      const routesSrc = fs.readFileSync(
        path.join(ROOT, "src/routers/routes.jsx"),
        "utf8",
      );
      assert.ok(!routesSrc.includes("/configuracion/anticipos"));
      assert.ok(routesSrc.includes("/configuracion/movimientosanticipos"));

      const indexSrc = fs.readFileSync(path.join(ROOT, "src/index.js"), "utf8");
      assert.ok(
        !indexSrc.includes("./components/organismos/tablas/TablaAnticipos"),
      );
      assert.ok(!indexSrc.includes("./components/templates/AnticiposTemplate"));
      assert.ok(!indexSrc.includes("./pages/Anticipos"));

      const movTplSrc = fs.readFileSync(
        path.join(
          ROOT,
          "src/components/templates/MovimientosAnticiposTemplate.jsx",
        ),
        "utf8",
      );
      assert.ok(!movTplSrc.includes("/configuracion/anticipos"));
      assert.ok(!movTplSrc.includes('titulo="Saldos"'));

      return "Solo /configuracion/movimientosanticipos activo en BD y frontend; archivos y rutas de /configuracion/anticipos eliminados";
    },
  );

  await runTest(
    "Fix1/Fix2",
    "Alineación centrada de las 12 tablas + cero restos CSS rotos (/*, */, / sueltas) en todo src/",
    async () => {
      const tablasResponsivas = [
        "TablaClientesProveedores.jsx",
        "TablaMovimientosAnticipos.jsx",
        "TablaMovimientosCaja.jsx",
        "TablaCreditos.jsx",
        "TablaProductos.jsx",
        "TablaCategorias.jsx",
        "TablaInventarios.jsx",
        "TablaMetodosPago.jsx",
        "TablaUsuarios.jsx",
      ];
      for (const name of tablasResponsivas) {
        const src = fs.readFileSync(
          path.join(ROOT, "src/components/organismos/tablas", name),
          "utf8",
        );
        assert.ok(
          /th,\s*td\s*\{[\s\S]*?@media\s*\(min-width:\s*\$\{v\.bpbart\}\)\s*\{[\s\S]*?display:\s*table-cell;[\s\S]*?text-align:\s*center;[\s\S]*?vertical-align:\s*middle;/.test(
            src,
          ),
          `${name} debe centrar th y td en display: table-cell dentro de @media (min-width: v.bpbart)`,
        );
        assert.ok(
          /\.ContentCell\s*\{[\s\S]*?@media\s*\(min-width:\s*\$\{v\.bpbart\}\)\s*\{[\s\S]*?justify-content:\s*center;[\s\S]*?text-align:\s*center;/.test(
            src,
          ),
          `${name} debe centrar .ContentCell en escritorio`,
        );
      }

      const movAntSrc = fs.readFileSync(
        path.join(
          ROOT,
          "src/components/organismos/tablas/TablaMovimientosAnticipos.jsx",
        ),
        "utf8",
      );
      assert.ok(
        movAntSrc.includes("overflow-x: auto"),
        "TablaMovimientosAnticipos debe envolverse en contenedor con overflow-x: auto",
      );

      for (const name of [
        "TablaSerealizaciones.jsx",
        "TablaMovimientosCajaLive.jsx",
        "TablaProductosTop10.jsx",
      ]) {
        const src = fs.readFileSync(
          path.join(ROOT, "src/components/organismos/tablas", name),
          "utf8",
        );
        assert.ok(
          src.includes("text-align: center;") &&
            src.includes("vertical-align: middle;"),
          `${name} debe centrar sus celdas`,
        );
      }

      const selectSrc = fs.readFileSync(
        path.join(ROOT, "src/components/ui/lists/SelectList.jsx"),
        "utf8",
      );
      assert.ok(
        selectSrc.includes("min-width: 100%;") &&
          selectSrc.includes("width: max-content;") &&
          selectSrc.includes("max-width: 100%;"),
      );

      const { parse } =
        await import("file:///C:/Users/JOHAN%20CALDERON/.gemini/antigravity/brain/d43e7f1f-4d0d-48e0-ad91-d2233f5c3123/scratch/cleaner/node_modules/@babel/parser/lib/index.js");
      const walkSrc = (d, list = []) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          const full = path.join(d, e.name);
          if (e.isDirectory()) walkSrc(full, list);
          else if (/\.(js|jsx|ts|tsx|css)$/.test(e.name)) list.push(full);
        }
        return list;
      };
      const isStyled = (tag) => {
        if (!tag) return false;
        if (tag.type === "Identifier") {
          return ["styled", "css", "createGlobalStyle", "keyframes"].includes(
            tag.name,
          );
        }
        if (tag.type === "MemberExpression") return isStyled(tag.object);
        if (tag.type === "CallExpression") return isStyled(tag.callee);
        return false;
      };
      const walkAst = (node, fn) => {
        if (!node || typeof node !== "object") return;
        fn(node);
        for (const k of Object.keys(node)) {
          if (k === "loc" || k === "start" || k === "end" || k === "extra")
            continue;
          const v = node[k];
          if (Array.isArray(v)) {
            for (const item of v) if (item?.type) walkAst(item, fn);
          } else if (v?.type) walkAst(v, fn);
        }
      };

      let styledTemplatesChecked = 0;
      for (const f of walkSrc(path.join(ROOT, "src"))) {
        const code = fs.readFileSync(f, "utf8");
        if (f.endsWith(".css")) {
          assert.ok(
            !code.includes("/*") && !code.includes("*/"),
            `CSS roto en ${f}`,
          );
          continue;
        }
        const ast = parse(code, {
          sourceType: "unambiguous",
          plugins: ["jsx", "topLevelAwait", "importAttributes"],
        });
        assert.equal((ast.comments || []).length, 0, `Comentario JS en ${f}`);
        walkAst(ast.program, (node) => {
          if (node.type === "TaggedTemplateExpression" && isStyled(node.tag)) {
            styledTemplatesChecked++;
            for (const q of node.quasi.quasis || []) {
              const raw = q.value?.raw || "";
              assert.ok(
                !raw.includes("/*") && !raw.includes("*/"),
                `Resto /* o */ en styled-component de ${f}`,
              );
              for (const ln of raw.split("\n")) {
                const t = ln.trim();
                assert.ok(
                  !/(^|\s)\/\s*$/.test(t) && !/^\s*\/\//.test(t),
                  `Barra suelta o comentario // en styled-component de ${f}: ${t}`,
                );
              }
            }
          }
        });
      }
      return `12 tablas centradas + ${styledTemplatesChecked} bloques styled-components sin restos /*, */ ni /`;
    },
  );

  await runTest(
    "Fix4",
    "Selector único de clientes en PantallaAnticipos (BuscadorList sin duplicidad, foco, ancho 100%, z-index)",
    async () => {
      const pantSrc = fs.readFileSync(
        path.join(
          ROOT,
          "src/components/organismos/POSDesing/CajaDesing/PantallaAnticipos.jsx",
        ),
        "utf8",
      );
      const busqSrc = fs.readFileSync(
        path.join(ROOT, "src/components/ui/lists/Buscador.jsx"),
        "utf8",
      );
      assert.ok(
        pantSrc.includes("BuscadorList") &&
          !pantSrc.includes("SelectList") &&
          !pantSrc.includes("<Buscador "),
        "PantallaAnticipos debe usar únicamente BuscadorList sin Buscador ni SelectList duplicados",
      );
      assert.ok(
        pantSrc.includes("openOnFocus={true}") &&
          pantSrc.includes("syncSelectedToInput={true}") &&
          pantSrc.includes("overflow: visible;"),
        "BuscadorList debe abrir al foco, mostrar nombre seleccionado y no quedar cortado en Card",
      );
      assert.ok(
        busqSrc.includes("width: 100%;") &&
          busqSrc.includes("z-index: 1000;") &&
          busqSrc.includes("overflow-y: auto;"),
        "Dropdown de BuscadorList debe tener ancho completo, z-index 1000 y scroll",
      );
      return "Selector único BuscadorList verificado en Registrar y Devolver anticipo";
    },
  );

  await runTest(
    "Fix5",
    "Buscador /configuracion/productos por nombre, codigo_barra (cantidad_codigo) y codigo_interno + RPC buscarproductos en vivo",
    async () => {
      assert.equal(
        clasificarTerminoProducto("7701234567890", 8).tipo,
        "codigo_barra",
      );
      assert.equal(
        clasificarTerminoProducto("12345678", 8).tipo,
        "codigo_barra",
      );
      assert.equal(clasificarTerminoProducto("1042", 8).tipo, "codigo_interno");
      assert.equal(
        clasificarTerminoProducto("PRD-404", 8).tipo,
        "codigo_interno",
      );
      assert.equal(clasificarTerminoProducto("Shampoo", 8).tipo, "nombre");
      assert.equal(clasificarTerminoProducto("   ", 8).tipo, "vacio");

      const catalogoMock = [
        {
          id: 1,
          nombre: "SHAMPOO KERATINA",
          codigo_barra: "7701234567890",
          codigo_interno: "INT-001",
        },
        {
          id: 2,
          nombre: "ACONDICIONADOR KERATINA",
          codigo_barra: "7701234567899",
          codigo_interno: "1042",
        },
        {
          id: 3,
          nombre: "MASCARILLA NUTRITIVA",
          codigo_barra: "8800001042000",
          codigo_interno: "MSK-88",
        },
      ];

      const resBarraExacta = filtrarProductosConfig(
        catalogoMock,
        "7701234567890",
        8,
      );
      assert.equal(resBarraExacta[0].id, 1);

      const resBarraParcial = filtrarProductosConfig(
        catalogoMock,
        "77012345",
        8,
      );
      assert.equal(resBarraParcial.length, 2);

      const resInternoCorto = filtrarProductosConfig(catalogoMock, "1042", 8);
      assert.equal(
        resInternoCorto[0].id,
        2,
        "Exacto codigo_interno debe ir primero",
      );
      assert.equal(
        resInternoCorto.length,
        2,
        "También incluye coincidencia parcial en codigo_barra",
      );

      const resInternoAlfa = filtrarProductosConfig(catalogoMock, "MSK-88", 8);
      assert.equal(resInternoAlfa.length, 1);
      assert.equal(resInternoAlfa[0].id, 3);

      const resNombre = filtrarProductosConfig(catalogoMock, "keratina", 8);
      assert.equal(resNombre.length, 2);

      const prodPageSrc = fs.readFileSync(
        path.join(ROOT, "src/pages/Productos.jsx"),
        "utf8",
      );
      assert.ok(
        prodPageSrc.includes('setBuscador("")') &&
          prodPageSrc.includes('return () => setBuscador("")'),
        "Productos.jsx debe limpiar buscador al montar y desmontar",
      );
      const headerPosSrc = fs.readFileSync(
        path.join(ROOT, "src/components/organismos/POSDesing/HeaderPos.jsx"),
        "utf8",
      );
      assert.ok(
        headerPosSrc.includes("dataempresa?.cantidad_codigo"),
        "HeaderPos.jsx sigue intacto",
      );

      const { data: catRow } = await supabase
        .from("categorias")
        .select("id")
        .eq("id_empresa", GUEST_EMPRESA_ID)
        .limit(1)
        .single();
      assert.ok(catRow?.id);

      const stamp = Date.now();
      const cbTest = `77099${String(stamp).slice(-8)}`;
      const ciTest = `INT-${String(stamp).slice(-5)}`;
      const nombreTest = `PROD_BUSQ_${stamp}`;

      const { data: prodBusq, error: pbErr } = await supabase
        .from("productos")
        .insert({
          nombre: nombreTest,
          precio_venta: 15000,
          precio_compra: 9000,
          id_categoria: catRow.id,
          id_empresa: GUEST_EMPRESA_ID,
          codigo_barra: cbTest,
          codigo_interno: ciTest,
          maneja_inventarios: false,
          sevende_por: "UNIDAD",
        })
        .select()
        .single();
      assert.ifError(pbErr);
      try {
        const { data: rNom } = await supabase.rpc("buscarproductos", {
          _id_empresa: GUEST_EMPRESA_ID,
          buscador: nombreTest,
        });
        assert.ok(rNom?.some((p) => p.id === prodBusq.id));

        const { data: rCb } = await supabase.rpc("buscarproductos", {
          _id_empresa: GUEST_EMPRESA_ID,
          buscador: cbTest,
        });
        assert.equal(rCb?.[0]?.id, prodBusq.id);

        const { data: rCi } = await supabase.rpc("buscarproductos", {
          _id_empresa: GUEST_EMPRESA_ID,
          buscador: ciTest,
        });
        assert.equal(rCi?.[0]?.id, prodBusq.id);

        const { data: rAjeno } = await supabase.rpc("buscarproductos", {
          _id_empresa: 999999,
          buscador: cbTest,
        });
        assert.equal((rAjeno || []).length, 0);
      } finally {
        await supabase.from("productos").delete().eq("id", prodBusq.id);
      }

      return "Búsqueda por nombre, codigo_barra (cantidad_codigo) y codigo_interno validada en lógica y RPC en vivo";
    },
  );

  await runTest(
    "Regresión Clientes",
    "Creación y consulta de cliente de prueba en empresa invitada 4364",
    async () => {
      const suffix = Date.now();
      const { data: cli, error: cliErr } = await supabase
        .from("clientes_proveedores")
        .insert({
          nombres: `Cliente Anticipo Test ${suffix}`,
          id_empresa: GUEST_EMPRESA_ID,
          direccion: "Calle Prueba 123",
          telefono: "3000000000",
          email: "test-anticipo@demo.local",
          identificador_nacional: `CC-${suffix}`,
          identificador_fiscal: "-",
          tipo: "cliente",
        })
        .select()
        .single();
      assert.ifError(cliErr);
      cleanup.clienteId = cli.id;

      const { data: prod, error: prodErr } = await supabase
        .from("productos")
        .insert({
          nombre: `PROD_TEST_ANTICIPO_${suffix}`,
          precio_venta: 100000,
          precio_compra: 60000,
          id_empresa: GUEST_EMPRESA_ID,
          maneja_inventarios: false,
          sevende_por: "UNIDAD",
        })
        .select()
        .single();
      assert.ifError(prodErr);
      cleanup.productoId = prod.id;

      const { data: cierre, error: cErr } = await supabase
        .from("cierrecaja")
        .insert({
          fechainicio: TEST_TS,
          fechacierre: TEST_TS,
          id_usuario: GUEST_USUARIO_ID,
          id_caja: GUEST_CAJA_TEST_ID,
          estado: 0,
        })
        .select()
        .single();
      assert.ifError(cErr);
      cleanup.cierreCajaId = cierre.id;

      const { error: apErr } = await supabase.from("movimientos_caja").insert({
        fecha_movimiento: TEST_TS,
        tipo_movimiento: "apertura",
        monto: 100000,
        id_metodo_pago: mEfectivo.id,
        descripcion: "Base de caja prueba",
        id_usuario: GUEST_USUARIO_ID,
        id_cierre_caja: cleanup.cierreCajaId,
        vuelto: 0,
      });
      assert.ifError(apErr);
      return `Cliente #${cli.id}, Producto #${prod.id}, Turno aislado #${cierre.id}`;
    },
  );

  await runTest(
    "2.2/3.2",
    "registrar_anticipo_cliente: Efectivo ($50k) + Nequi ($30k), rechaza Generico/Mixto/Crédito/negativo/cross-company",
    async () => {
      const { data: r1, error: e1 } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 50000,
          _id_metodo_pago: mEfectivo.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "Reserva cita balayage",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ifError(e1);
      assert.equal(Number(r1.saldo_anterior), 0);
      assert.equal(Number(r1.saldo_nuevo), 50000);
      assert.equal(r1.metodo_pago, "Efectivo");

      const { data: r2, error: e2 } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 30000,
          _id_metodo_pago: mNequi.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "Segundo anticipo digital",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ifError(e2);
      assert.equal(Number(r2.saldo_anterior), 50000);
      assert.equal(Number(r2.saldo_nuevo), 80000);

      const { error: errGen } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: genericoRow.id,
          _monto: 10000,
          _id_metodo_pago: mEfectivo.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ok(
        errGen && /generico/i.test(errGen.message),
        "Debe rechazar Generico",
      );

      const { error: errMix } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 10000,
          _id_metodo_pago: mMixto.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ok(
        errMix && /no está permitido/i.test(errMix.message),
        "Debe rechazar Mixto",
      );

      const { error: errCred } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 10000,
          _id_metodo_pago: mCredito.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ok(
        errCred && /no está permitido/i.test(errCred.message),
        "Debe rechazar Crédito",
      );

      const { error: errNeg } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 0,
          _id_metodo_pago: mEfectivo.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ok(errNeg, "Debe rechazar monto <= 0");

      const { error: errTenant } = await supabase.rpc(
        "registrar_anticipo_cliente",
        {
          _id_empresa: 999999,
          _id_cliente: cleanup.clienteId,
          _monto: 5000,
          _id_metodo_pago: mEfectivo.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ok(errTenant, "Debe rechazar aislamiento cross-empresa");

      return "Saldo acumulado=$80.000; rechazos Generico/Mixto/Crédito/0/cross-empresa OK";
    },
  );

  await runTest(
    "2.2/3.2",
    "devolver_anticipo_cliente: devoluciones parciales Efectivo ($10k) y Daviplata ($5k) + bloqueo sobre-saldo",
    async () => {
      const { data: d1, error: ed1 } = await supabase.rpc(
        "devolver_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 10000,
          _id_metodo_pago: mEfectivo.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "Devolución parcial efectivo",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ifError(ed1);
      assert.equal(Number(d1.saldo_anterior), 80000);
      assert.equal(Number(d1.saldo_nuevo), 70000);

      const { data: d2, error: ed2 } = await supabase.rpc(
        "devolver_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 5000,
          _id_metodo_pago: mDaviplata.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "Devolución parcial Daviplata",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ifError(ed2);
      assert.equal(Number(d2.saldo_anterior), 70000);
      assert.equal(Number(d2.saldo_nuevo), 65000);

      const { error: errOver } = await supabase.rpc(
        "devolver_anticipo_cliente",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _id_cliente: cleanup.clienteId,
          _monto: 999999,
          _id_metodo_pago: mEfectivo.id,
          _id_usuario: GUEST_USUARIO_ID,
          _id_cierre_caja: cleanup.cierreCajaId,
          _observacion: "Exceso",
          _fecha_movimiento: TEST_TS,
        },
      );
      assert.ok(errOver && /supera el saldo disponible/i.test(errOver.message));
      return "Saldo restante exacto=$65.000 y bloqueo de sobre-devolución OK";
    },
  );

  await runTest(
    "3.3",
    "Entradas y salidas en Efectivo y otros métodos (Nequi) en movimientos_caja",
    async () => {
      const movs = [
        {
          fecha_movimiento: TEST_TS,
          tipo_movimiento: "ingreso",
          monto: 20000,
          id_metodo_pago: mEfectivo.id,
          descripcion: "Entrada efectivo prueba",
          id_usuario: GUEST_USUARIO_ID,
          id_cierre_caja: cleanup.cierreCajaId,
          vuelto: 0,
        },
        {
          fecha_movimiento: TEST_TS,
          tipo_movimiento: "salida",
          monto: 12000,
          id_metodo_pago: mEfectivo.id,
          descripcion: "Salida efectivo domicilio",
          id_usuario: GUEST_USUARIO_ID,
          id_cierre_caja: cleanup.cierreCajaId,
          vuelto: 0,
        },
        {
          fecha_movimiento: TEST_TS,
          tipo_movimiento: "ingreso",
          monto: 18000,
          id_metodo_pago: mNequi.id,
          descripcion: "Entrada Nequi proveedor",
          id_usuario: GUEST_USUARIO_ID,
          id_cierre_caja: cleanup.cierreCajaId,
          vuelto: 0,
        },
        {
          fecha_movimiento: TEST_TS,
          tipo_movimiento: "salida",
          monto: 8000,
          id_metodo_pago: mNequi.id,
          descripcion: "Salida Nequi insumos",
          id_usuario: GUEST_USUARIO_ID,
          id_cierre_caja: cleanup.cierreCajaId,
          vuelto: 0,
        },
      ];
      const { error } = await supabase.from("movimientos_caja").insert(movs);
      assert.ifError(error);
      return "4 movimientos no-venta (Efectivo + Nequi) insertados";
    },
  );

  async function crearYConfirmarVenta({
    montoTotal,
    precioUnitario,
    anticipoAplicar,
    pagos,
    vuelto = 0,
  }) {
    const { data: v, error: vErr } = await supabase
      .from("ventas")
      .insert({
        fecha: TEST_TS,
        id_usuario: GUEST_USUARIO_ID,
        id_sucursal: GUEST_SUCURSAL_ID,
        id_empresa: GUEST_EMPRESA_ID,
        id_cierre_caja: cleanup.cierreCajaId,
        id_cliente: cleanup.clienteId,
        estado: "pendiente",
      })
      .select()
      .single();
    assert.ifError(vErr);
    cleanup.ventaIds.push(v.id);

    const { error: dvErr } = await supabase.from("detalle_venta").insert({
      id_venta: v.id,
      cantidad: 1,
      precio_venta: precioUnitario,
      precio_compra: Math.round(precioUnitario * 0.6),
      total: precioUnitario,
      descripcion: "Servicio prueba anticipos",
      id_producto: cleanup.productoId,
      id_sucursal: GUEST_SUCURSAL_ID,
      id_almacen: almRow.id,
    });
    assert.ifError(dvErr);

    const { data: conf, error: confErr } = await supabase.rpc(
      "confirmar_venta",
      {
        _id_venta: v.id,
        _id_usuario: GUEST_USUARIO_ID,
        _vuelto: vuelto,
        _id_tipo_comprobante: serRow.id_tipo_comprobante,
        _serie: serRow.serie,
        _id_sucursal: GUEST_SUCURSAL_ID,
        _id_cliente: cleanup.clienteId,
        _fecha: TEST_TS,
        _monto_total: montoTotal,
      },
    );
    assert.ifError(confErr);

    if (anticipoAplicar > 0) {
      const { error: apErr } = await supabase.rpc("aplicar_anticipo_venta", {
        _id_empresa: GUEST_EMPRESA_ID,
        _id_cliente: cleanup.clienteId,
        _id_venta: v.id,
        _monto: anticipoAplicar,
        _id_usuario: GUEST_USUARIO_ID,
        _id_cierre_caja: cleanup.cierreCajaId,
        _observacion: `Aplicado a venta ${conf?.[0]?.nro_comprobante || v.id}`,
      });
      assert.ifError(apErr);
    }

    for (const p of pagos) {
      const { error: mcErr } = await supabase.from("movimientos_caja").insert({
        fecha_movimiento: TEST_TS,
        tipo_movimiento: "venta",
        monto: p.monto,
        id_metodo_pago: p.idMetodo,
        descripcion: `Pago de venta con ${p.nombre}`,
        id_usuario: GUEST_USUARIO_ID,
        id_cierre_caja: cleanup.cierreCajaId,
        id_venta: v.id,
        vuelto: 0,
      });
      assert.ifError(mcErr);
    }

    return v.id;
  }

  let ventaAId = null;
  let ventaBId = null;
  let ventaCId = null;
  await runTest(
    "2.2/4.2/4.3",
    "Ventas con anticipo parcial+descuento, 100% anticipo, pago Mixto+anticipo y anti-doble-aplicación",
    async () => {
      ventaAId = await crearYConfirmarVenta({
        precioUnitario: 100000,
        montoTotal: 90000,
        anticipoAplicar: 30000,
        vuelto: 10000,
        pagos: [{ idMetodo: mEfectivo.id, nombre: "Efectivo", monto: 60000 }],
      });

      ventaBId = await crearYConfirmarVenta({
        precioUnitario: 25000,
        montoTotal: 25000,
        anticipoAplicar: 25000,
        pagos: [],
      });

      ventaCId = await crearYConfirmarVenta({
        precioUnitario: 50000,
        montoTotal: 50000,
        anticipoAplicar: 10000,
        pagos: [
          { idMetodo: mEfectivo.id, nombre: "Efectivo", monto: 15000 },
          { idMetodo: mNequi.id, nombre: "Nequiii", monto: 25000 },
        ],
      });

      await crearYConfirmarVenta({
        precioUnitario: 40000,
        montoTotal: 40000,
        anticipoAplicar: 0,
        pagos: [{ idMetodo: mNequi.id, nombre: "Nequiii", monto: 40000 }],
      });

      const { error: errDoble } = await supabase.rpc("aplicar_anticipo_venta", {
        _id_empresa: GUEST_EMPRESA_ID,
        _id_cliente: cleanup.clienteId,
        _id_venta: ventaAId,
        _monto: 1000,
        _id_usuario: GUEST_USUARIO_ID,
        _id_cierre_caja: cleanup.cierreCajaId,
        _observacion: "Intento duplicado",
      });
      assert.ok(
        errDoble && /ya tiene un anticipo aplicado/i.test(errDoble.message),
      );

      const { data: ticketA, error: tAErr } = await supabase.rpc(
        "mostrar_venta_completa_por_id",
        { _id_venta: ventaAId },
      );
      assert.ifError(tAErr);
      assert.equal(Number(ticketA.monto_total), 90000);
      assert.equal(Number(ticketA.monto_anticipo_aplicado), 30000);
      assert.equal(ticketA.formas_pago.length, 1);
      assert.equal(Number(ticketA.formas_pago[0].monto), 60000);

      const { data: ticketB, error: tBErr } = await supabase.rpc(
        "mostrar_venta_completa_por_id",
        { _id_venta: ventaBId },
      );
      assert.ifError(tBErr);
      assert.equal(Number(ticketB.monto_total), 25000);
      assert.equal(Number(ticketB.monto_anticipo_aplicado), 25000);
      assert.equal(ticketB.formas_pago.length, 0);

      assert.ok(ventaCId);
      return "4 ventas confirmadas; reimpresión TicketVentaModal y bloqueo doble aplicación OK";
    },
  );

  await runTest(
    "4.4",
    "CONCILIACIÓN EXACTA AL PESO: Dashboard === Cierre Ventas Totales === Efectivo físico === Otros métodos",
    async () => {
      const { data: dashVentas, error: dvErr } = await supabase.rpc(
        "sumartotalventasempresa",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _fecha_inicio: `${TEST_DATE} 00:00:00`,
          _fecha_fin: `${TEST_DATE} 23:59:59`,
        },
      );
      assert.ifError(dvErr);
      const totalDashboard = Number(dashVentas?.[0]?.total_ventas || 0);
      assert.equal(
        totalDashboard,
        205000,
        "Dashboard debe sumar ventas reales: 90k+25k+50k+40k=205k",
      );

      const { data: cierreVentas, error: cvErr } = await supabase.rpc(
        "sumarventasmetodopagomovcierrecaja",
        { _id_cierre_caja: cleanup.cierreCajaId },
      );
      assert.ifError(cvErr);
      const totalCierreVentas = cierreVentas.reduce(
        (acc, r) => acc + Number(r.monto || 0),
        0,
      );
      const ventasEfectivo = cierreVentas
        .filter((r) => r.metodo_pago.toLowerCase() === "efectivo")
        .reduce((acc, r) => acc + Number(r.monto || 0), 0);
      const anticiposAplicados = cierreVentas
        .filter((r) => r.metodo_pago.toLowerCase() === "anticipo aplicado")
        .reduce((acc, r) => acc + Number(r.monto || 0), 0);

      assert.equal(ventasEfectivo, 75000);
      assert.equal(anticiposAplicados, 65000);
      assert.equal(
        totalCierreVentas,
        totalDashboard,
        "Ventas Totales de Cierre DEBEN cuadrar exacto con Dashboard",
      );

      const { data: efSinVentas, error: esvErr } = await supabase.rpc(
        "sumarefectivosinventasmovcierrecaja",
        { _id_cierre_caja: cleanup.cierreCajaId },
      );
      assert.ifError(esvErr);
      const sumTipo = (t) =>
        efSinVentas
          .filter((r) => r.tipo_movimiento === t)
          .reduce((acc, r) => acc + Number(r.monto || 0), 0);

      const base = sumTipo("apertura");
      const ingEf = sumTipo("ingreso");
      const antEf = sumTipo("anticipo");
      const salEf = sumTipo("salida");
      const devEf = sumTipo("devolucion_anticipo");
      assert.equal(base, 100000);
      assert.equal(ingEf, 20000);
      assert.equal(antEf, 50000);
      assert.equal(salEf, 12000);
      assert.equal(devEf, 10000);

      const efectivoCajaFisico =
        base + ventasEfectivo + ingEf + antEf - salEf - devEf;
      assert.equal(
        efectivoCajaFisico,
        223000,
        "Efectivo físico del cajón = 100k+75k+20k+50k-12k-10k = 223k (sin contaminar con Nequi/Daviplata/redenciones)",
      );

      const { data: detEf, error: detEfErr } = await supabase.rpc(
        "mostrardetalleefectivosinventasmovcierrecaja",
        { _id_cierre_caja: cleanup.cierreCajaId },
      );
      assert.ifError(detEfErr);
      assert.equal(detEf.length, 4);

      const { data: otrosMetodos, error: omErr } = await supabase.rpc(
        "mostrar_movimientos_no_venta_otros_metodos_cierre",
        { _id_cierre_caja: cleanup.cierreCajaId },
      );
      assert.ifError(omErr);
      const netByMetodo = {};
      for (const m of otrosMetodos) {
        const sign =
          m.tipo_movimiento === "ingreso" || m.tipo_movimiento === "anticipo"
            ? 1
            : -1;
        netByMetodo[m.metodo_pago] =
          (netByMetodo[m.metodo_pago] || 0) + sign * Number(m.monto);
      }
      assert.equal(
        netByMetodo[mNequi.nombre],
        40000,
        "Nequi neto = +30k +18k -8k = +40k",
      );
      assert.equal(
        netByMetodo[mDaviplata.nombre],
        -5000,
        "Daviplata neto = -5k",
      );

      const { data: movsFecha, error: mfErr } = await supabase.rpc(
        "mostrar_movimientos_caja_por_fecha",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _fecha_inicio: TEST_DATE,
          _fecha_fin: TEST_DATE,
        },
      );
      assert.ifError(mfErr);
      const tiposPresentes = new Set(movsFecha.map((r) => r.tipo_movimiento));
      assert.ok(tiposPresentes.has("anticipo"));
      assert.ok(tiposPresentes.has("devolucion_anticipo"));
      assert.ok(tiposPresentes.has("ingreso"));
      assert.ok(tiposPresentes.has("salida"));
      assert.ok(tiposPresentes.has("venta"));

      return `Dashboard=$205.000 === Cierre=$205.000 (diff=$0) | Cajón Efectivo=$223.000 | Nequi Neto=+$40.000 | Daviplata Neto=-$5.000`;
    },
  );

  await runTest(
    "5.1/5.2",
    "RPCs de consulta multiempresa: mostrar_anticipos_por_empresa y mostrar_movimientos_anticipos",
    async () => {
      const { data: lista, error: lErr } = await supabase.rpc(
        "mostrar_anticipos_por_empresa",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _buscador: "Cliente Anticipo Test",
          _solo_con_saldo: false,
        },
      );
      assert.ifError(lErr);
      const row = lista.find((x) => Number(x.id_cliente) === cleanup.clienteId);
      assert.ok(row);
      assert.equal(Number(row.saldo_disponible), 0);

      const { data: listaAjena } = await supabase.rpc(
        "mostrar_anticipos_por_empresa",
        { _id_empresa: 999999, _buscador: "", _solo_con_saldo: false },
      );
      assert.equal(listaAjena.length, 0);

      const { data: movsTodos, error: mErr } = await supabase.rpc(
        "mostrar_movimientos_anticipos",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _fecha_inicio: null,
          _fecha_fin: null,
          _id_cliente: cleanup.clienteId,
          _buscador_cliente: "",
          _tipo_movimiento: "todos",
        },
      );
      assert.ifError(mErr);
      assert.equal(
        movsTodos.length,
        7,
        "2 anticipos + 2 devoluciones + 3 aplicaciones = 7 movimientos exactos",
      );

      const { data: movsAplicados } = await supabase.rpc(
        "mostrar_movimientos_anticipos",
        {
          _id_empresa: GUEST_EMPRESA_ID,
          _fecha_inicio: null,
          _fecha_fin: null,
          _id_cliente: cleanup.clienteId,
          _buscador_cliente: "",
          _tipo_movimiento: "aplicacion_venta",
        },
      );
      assert.equal(movsAplicados.length, 3);
      assert.ok(
        movsAplicados.every(
          (m) => Boolean(m.id_venta) && Boolean(m.nro_comprobante),
        ),
      );
      return "7 movimientos auditados con comprobante, usuario, método y aislamiento multiempresa OK";
    },
  );

  await runTest(
    "Regresión Créditos",
    "Módulo Créditos / Abonar Crédito (trigger fn_actualizar_saldo_credito) intacto",
    async () => {
      const { data: cred, error: cErr } = await supabase
        .from("creditos")
        .insert({
          id_cliente: cleanup.clienteId,
          cupo_maximo: 100000,
          saldo_actual: 0,
          credito_disponible: 100000,
          fecha: TEST_TS,
        })
        .select()
        .single();
      assert.ifError(cErr);
      cleanup.creditoId = cred.id;

      const { error: mvErr } = await supabase
        .from("movimientos_credito")
        .insert({
          id_credito: cred.id,
          tipo_movimiento: "venta",
          valor: 40000,
          observacion: "Fiado test regresión",
          fecha_movimiento: TEST_TS,
        });
      assert.ifError(mvErr);

      const { error: maErr } = await supabase
        .from("movimientos_credito")
        .insert({
          id_credito: cred.id,
          tipo_movimiento: "abono",
          valor: 15000,
          observacion: "Abono crédito test regresión",
          fecha_movimiento: TEST_TS,
        });
      assert.ifError(maErr);

      const { data: credPost } = await supabase
        .from("creditos")
        .select("saldo_actual, credito_disponible")
        .eq("id", cred.id)
        .single();
      assert.equal(Number(credPost.saldo_actual), 25000);
      assert.equal(Number(credPost.credito_disponible), 75000);
      return "Créditos (fiado + abono + cupo disponible) 100% intactos";
    },
  );

  await runTest(
    "TicketsMovimientos",
    "Comprobantes de caja, anticipos y abonos a crédito (datos, fecha/hora exacta, PDF, wiring 3 pantallas y contención horizontal)",
    async () => {
      assert.equal(
        formatearFechaHoraExacta("27-12-2026 13:11:03"),
        "27-12-2026 13:11:03",
      );
      assert.equal(
        formatearFechaHoraExacta("2026-12-03T20:15:42-05:00"),
        "03-12-2026 20:15:42",
      );
      assert.equal(
        formatearFechaHoraExacta("2026-12-04T00:05:09-05:00"),
        "04-12-2026 00:05:09",
      );
      assert.equal(formatearFechaHoraExacta(null), "-");

      const empresaMock = {
        nombre: "SoftCreate Demo",
        direccion_fiscal: "Calle 10 # 20-30",
        pais: "Colombia",
        telefono_celular: "3001112233",
        pie_pagina_ticket: "Gracias por preferirnos",
        currency: "COP",
        iso: "CO",
        logo: "https://cdn.example.com/logo.png",
      };

      const tiposCajaEsperados = [
        ["ingreso", "ENTRADA DE CAJA"],
        ["salida", "SALIDA DE CAJA"],
        ["apertura", "APERTURA DE CAJA"],
        ["anticipo", "COMPROBANTE DE ANTICIPO"],
        ["devolucion_anticipo", "DEVOLUCIÓN DE ANTICIPO"],
      ];
      for (const [tipo, tituloEsperado] of tiposCajaEsperados) {
        assert.equal(resolverTituloMovimientoCaja(tipo), tituloEsperado);
        const res = construirDatosComprobanteMovimiento({
          categoria: "caja",
          dataempresa: empresaMock,
          movimiento: {
            tipo_movimiento: tipo,
            fecha_movimiento: "27-12-2026 13:11:03",
            usuario_nombre: "Test",
            sucursal_nombre: "Sucursal Principal",
            caja_nombre: "Caja principal",
            metodo_pago: "Tarjeta",
            monto: 80000,
            descripcion: `Movimiento ${tipo}`,
          },
        });
        assert.equal(res.titulo, tituloEsperado);
        assert.equal(res.fecha_hora, "27-12-2026 13:11:03");
        assert.equal(res.usuario, "Test");
        assert.equal(res.sucursal, "Sucursal Principal");
        assert.equal(res.caja, "Caja principal");
        assert.equal(res.metodo_pago, "Tarjeta");
        assert.equal(res.monto, 80000);
        assert.equal(res.pdfPayload.titulo, tituloEsperado);
        assert.equal(res.pdfPayload.fecha, "27-12-2026 13:11:03");
        assert.equal(res.pdfPayload.usuario, "Test");
        assert.equal(res.pdfPayload.sucursal, "Sucursal Principal");
        assert.equal(res.pdfPayload.caja, "Caja principal");
      }

      const antRec = construirDatosComprobanteMovimiento({
        categoria: "anticipo",
        dataempresa: empresaMock,
        movimiento: {
          tipo_movimiento: "anticipo",
          fecha_movimiento: "27-12-2026 13:09:10",
          cliente_nombre: "Carlos mendoza",
          usuario_nombre: "Test",
          metodo_pago: "Nequiii",
          monto: 50000,
          saldo_anterior: 0,
          saldo_nuevo: 50000,
          observacion: "Reserva de cita",
        },
      });
      assert.equal(antRec.titulo, "COMPROBANTE DE ANTICIPO");
      assert.equal(antRec.fecha_hora, "27-12-2026 13:09:10");
      assert.equal(antRec.saldo_anterior, 0);
      assert.equal(antRec.saldo_nuevo, 50000);
      assert.equal(antRec.pdfPayload.tipo, "anticipo");

      const antDev = construirDatosComprobanteMovimiento({
        categoria: "anticipo",
        dataempresa: empresaMock,
        movimiento: {
          tipo_movimiento: "devolucion",
          fecha_movimiento: "27-12-2026 13:10:18",
          cliente_nombre: "Carlos mendoza",
          usuario_nombre: "Test",
          metodo_pago: "Efectivo",
          monto: 50000,
          saldo_anterior: 50000,
          saldo_nuevo: 0,
          observacion: "Cancelación cliente",
        },
      });
      assert.equal(antDev.titulo, "COMPROBANTE DE DEVOLUCIÓN DE ANTICIPO");
      assert.equal(antDev.pdfPayload.tipo, "devolucion");
      assert.equal(antDev.pdfPayload.saldo_anterior, 50000);
      assert.equal(antDev.pdfPayload.saldo_nuevo, 0);

      const abonoCred = construirDatosComprobanteMovimiento({
        categoria: "abono_credito",
        dataempresa: empresaMock,
        movimiento: {
          id: 99,
          tipo_movimiento: "abono",
          fecha_movimiento: "2026-12-03T20:15:30-05:00",
          valor: 50000,
          observacion: "pago",
        },
        credito: {
          cupo_maximo: 300000,
          saldo_actual: 157870,
          clientes_proveedores: { nombres: "Generico" },
        },
      });
      assert.equal(abonoCred.titulo, "ABONO A CRÉDITO");
      assert.equal(abonoCred.fecha_hora, "03-12-2026 20:15:30");
      assert.equal(abonoCred.cliente, "Generico");
      assert.equal(abonoCred.monto, 50000);
      assert.equal(abonoCred.metodo_pago, "Efectivo");
      assert.equal(abonoCred.credito_maximo_aprobado, 300000);
      assert.equal(abonoCred.saldo_actual, 157870);
      assert.equal(abonoCred.pdfPayload.saldo_anterior, undefined);
      assert.equal(abonoCred.pdfPayload.debe, undefined);
      assert.equal(abonoCred.pdfPayload.saldo_actual, 157870);

      const modalMovSrc = fs.readFileSync(
        path.join(ROOT, "src/components/moleculas/TicketMovimientoModal.jsx"),
        "utf8",
      );
      assert.ok(
        modalMovSrc.includes('font-family: "Courier New", monospace;') &&
          modalMovSrc.includes("width: 320px;") &&
          modalMovSrc.includes("ModalChristmasCardShell") &&
          modalMovSrc.includes("esDispositivoMovilOTablet") &&
          modalMovSrc.includes("TicketEntradasSalidas") &&
          modalMovSrc.includes("TicketAnticipo") &&
          modalMovSrc.includes("TicketAbonoCredito"),
      );

      const tblCajaSrc = fs.readFileSync(
        path.join(
          ROOT,
          "src/components/organismos/tablas/TablaMovimientosCaja.jsx",
        ),
        "utf8",
      );
      const tplCajaSrc = fs.readFileSync(
        path.join(ROOT, "src/components/templates/MovimientosCajaTemplate.jsx"),
        "utf8",
      );
      assert.ok(
        tblCajaSrc.includes("esVentaConId") &&
          tblCajaSrc.includes("onVerVenta?.(row.id_venta)") &&
          tblCajaSrc.includes("onVerMovimiento?.(row)") &&
          tplCajaSrc.includes("TicketMovimientoModal") &&
          tplCajaSrc.includes('categoria="caja"'),
      );

      const tblAntSrc = fs.readFileSync(
        path.join(
          ROOT,
          "src/components/organismos/tablas/TablaMovimientosAnticipos.jsx",
        ),
        "utf8",
      );
      const tplAntSrc = fs.readFileSync(
        path.join(
          ROOT,
          "src/components/templates/MovimientosAnticiposTemplate.jsx",
        ),
        "utf8",
      );
      const layoutSrc = fs.readFileSync(
        path.join(ROOT, "src/hooks/Layout.jsx"),
        "utf8",
      );
      assert.ok(
        tblAntSrc.includes(
          "tieneVenta ? onVerVenta?.(row.id_venta) : onVerMovimiento?.(row)",
        ) &&
          tplAntSrc.includes("TicketMovimientoModal") &&
          tplAntSrc.includes('categoria="anticipo"'),
      );
      assert.ok(
        tplAntSrc.includes("min-width: 0;") &&
          tplAntSrc.includes("max-width: 100%;") &&
          tplAntSrc.includes("box-sizing: border-box;") &&
          tblAntSrc.includes("min-width: 0;") &&
          tblAntSrc.includes("overflow-x: auto;") &&
          layoutSrc.includes("minmax(0, 1fr)") &&
          layoutSrc.includes("min-width: 0;"),
        "Contención horizontal completa requerida en MovimientosAnticiposTemplate, TablaMovimientosAnticipos y Layout",
      );

      const histCredSrc = fs.readFileSync(
        path.join(ROOT, "src/components/moleculas/HistorialCreditoModal.jsx"),
        "utf8",
      );
      assert.ok(
        histCredSrc.includes("$clickable={true}") &&
          histCredSrc.includes("abrirTicketCredito(m.id_venta)") &&
          histCredSrc.includes("setAbonoTicket(m)") &&
          histCredSrc.includes('icon="mdi:receipt-text-outline"') &&
          histCredSrc.includes('categoria="abono_credito"') &&
          histCredSrc.includes("TicketMovimientoModal"),
      );

      return "Mapeo 3 comprobantes, fecha/hora exacta, PDFs aditivos, 3 pantallas y contención horizontal verificados";
    },
  );

  await runTest(
    "6.1/6.2",
    "Cero comentarios en código fuente, scripts, Edge Functions y migración 007 de Sistema_Ventas",
    async () => {
      for (const mig of [
        "supabase/migrations/007_modulo_anticipos_multiempresa.sql",
        "supabase/migrations/008_eliminar_modulo_anticipos_config.sql",
        "supabase/migrations/009_mejorar_busqueda_productos_codigos.sql",
      ]) {
        const sql = fs.readFileSync(path.join(ROOT, mig), "utf8");
        assert.ok(!/^\s*--/m.test(sql), `${mig} no debe tener comentarios --`);
        assert.ok(!/\/\*/.test(sql), `${mig} no debe tener comentarios /* */`);
      }
      const { parse } =
        await import("file:///C:/Users/JOHAN%20CALDERON/.gemini/antigravity/brain/d43e7f1f-4d0d-48e0-ad91-d2233f5c3123/scratch/cleaner/node_modules/@babel/parser/lib/index.js");
      let checked = 0;
      const walk = (d) => {
        if (!fs.existsSync(d)) return;
        for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
          if (ent.name === "node_modules" || ent.name === "dist") continue;
          const full = path.join(d, ent.name);
          if (ent.isDirectory()) walk(full);
          else if (/\.(js|jsx|mjs|ts|tsx)$/.test(ent.name)) {
            checked++;
            const ext = path.extname(ent.name);
            const plugins = [
              "decorators-legacy",
              "importAttributes",
              "topLevelAwait",
              "classProperties",
              "classPrivateProperties",
              "classPrivateMethods",
            ];
            if (ext === ".ts" || ext === ".tsx") plugins.push("typescript");
            if (ext !== ".ts") plugins.push("jsx");
            const ast = parse(fs.readFileSync(full, "utf8"), {
              sourceType: "unambiguous",
              allowReturnOutsideFunction: true,
              plugins,
            });
            assert.equal(
              (ast.comments || []).length,
              0,
              `Comentarios encontrados en ${full}`,
            );
          }
        }
      };
      walk(path.join(ROOT, "src"));
      walk(path.join(ROOT, "scripts"));
      walk(path.join(ROOT, "supabase", "functions"));
      return `${checked} archivos AST verificados con 0 comentarios + 007 SQL limpia`;
    },
  );
} finally {
  if (cleanup.creditoId) {
    await supabase
      .from("movimientos_credito")
      .delete()
      .eq("id_credito", cleanup.creditoId);
    await supabase.from("creditos").delete().eq("id", cleanup.creditoId);
  }
  if (cleanup.productoId) {
    await supabase
      .from("movimientos_stock")
      .delete()
      .eq("id_producto", cleanup.productoId);
  }
  if (cleanup.clienteId) {
    await supabase
      .from("movimientos_anticipos")
      .delete()
      .eq("id_cliente", cleanup.clienteId);
    await supabase
      .from("anticipos")
      .delete()
      .eq("id_cliente", cleanup.clienteId);
  }
  if (cleanup.cierreCajaId) {
    await supabase
      .from("movimientos_caja")
      .delete()
      .eq("id_cierre_caja", cleanup.cierreCajaId);
  }
  for (const vid of cleanup.ventaIds) {
    await supabase.from("detalle_venta").delete().eq("id_venta", vid);
    await supabase.from("ventas").delete().eq("id", vid);
  }
  if (cleanup.cierreCajaId) {
    await supabase.from("cierrecaja").delete().eq("id", cleanup.cierreCajaId);
  }
  if (cleanup.productoId) {
    await supabase.from("productos").delete().eq("id", cleanup.productoId);
  }
  if (cleanup.clienteId) {
    await supabase
      .from("clientes_proveedores")
      .delete()
      .eq("id", cleanup.clienteId);
  }
  await supabase.auth.signOut();
}

const passed = results.filter((r) => r.ok).length;
const failed = results.filter((r) => !r.ok).length;
console.log(
  "\n====================================================================",
);
console.log(
  `SISTEMA_VENTAS ANTICIPOS SUITE: ${passed}/${results.length} PASARON (${failed} FALLARON)`,
);
console.log(
  "====================================================================",
);
if (failed > 0) process.exit(1);

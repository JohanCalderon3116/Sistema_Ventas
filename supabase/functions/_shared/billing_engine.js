// =============================================================================
// Motor de Facturación SoftCreate POS (20-a-20, Índice de Consumo 0-100%,
// Piso $100.000 - Techo $250.000 COP, Planes Mensual/Trimestral/Semestral/Anual)
// Compatible con Deno (Supabase Edge Functions) y Node.js (pruebas automatizadas).
// =============================================================================

export const MIN_TARIFA_COP = 100000;
export const MAX_TARIFA_COP = 250000;
export const RANGO_TARIFA_COP = MAX_TARIFA_COP - MIN_TARIFA_COP; // 150.000 COP
export const DIAS_MES_GRATIS = 30;
export const NEQUI_DESTINO_DEFAULT = "3116025328";
export const TELEFONO_VERONICA_DEFAULT = "3163511784";

export const INDICADORES_CONSUMO = {
  ventas: {
    key: "ventas",
    tabla: "ventas",
    label: "Ventas del mes",
    estandar: 250,
    baseIncluida: 0,
    peso: 0.45,
    pesoPct: 45,
    unidad: "ventas / mes",
  },
  cierres: {
    key: "cierres",
    tabla: "cierrecaja",
    label: "Cierres de caja",
    estandar: 50,
    baseIncluida: 0,
    peso: 0.3,
    pesoPct: 30,
    unidad: "cierres / mes",
  },
  sucursales: {
    key: "sucursales",
    tabla: "sucursales",
    label: "Sucursales extra",
    estandar: 2,
    baseIncluida: 1,
    peso: 0.1,
    pesoPct: 10,
    unidad: "adicionales (3 en total)",
  },
  cajas: {
    key: "cajas",
    tabla: "caja",
    label: "Cajas extra",
    estandar: 2,
    baseIncluida: 1,
    peso: 0.07,
    pesoPct: 7,
    unidad: "adicionales (3 en total)",
  },
  almacenes: {
    key: "almacenes",
    tabla: "almacenes",
    label: "Almacenes extra",
    estandar: 2,
    baseIncluida: 1,
    peso: 0.04,
    pesoPct: 4,
    unidad: "adicionales (3 en total)",
  },
  usuarios: {
    key: "usuarios",
    tabla: "usuarios",
    label: "Usuarios extra",
    estandar: 4,
    baseIncluida: 2,
    peso: 0.04,
    pesoPct: 4,
    unidad: "adicionales (6 en total)",
  },
};

export const PLANES_SUSCRIPCION = {
  mensual: {
    key: "mensual",
    nombre: "Mensual",
    meses: 1,
    descuentoPct: 0,
    etiquetaDescuento: "Sin descuento",
    formulaDescripcion: "M x 1",
    calcularTotal: (m) => Math.round(Number(m) || 0),
  },
  trimestral: {
    key: "trimestral",
    nombre: "Trimestral (3 meses)",
    meses: 3,
    descuentoPct: 5,
    etiquetaDescuento: "5% de descuento",
    formulaDescripcion: "M x 3 x 0.95",
    calcularTotal: (m) => Math.round((Number(m) || 0) * 3 * 0.95),
  },
  semestral: {
    key: "semestral",
    nombre: "Semestral (6 meses)",
    meses: 6,
    descuentoPct: 10,
    etiquetaDescuento: "10% de descuento",
    formulaDescripcion: "M x 6 x 0.90",
    calcularTotal: (m) => Math.round((Number(m) || 0) * 6 * 0.9),
  },
  anual: {
    key: "anual",
    nombre: "Anual (12 meses)",
    meses: 12,
    descuentoPct: 16.7,
    etiquetaDescuento: "16,7% de descuento (pagas 10 meses)",
    formulaDescripcion: "M x 10",
    calcularTotal: (m) => Math.round((Number(m) || 0) * 10),
  },
};

export function sanitizePdfText(input) {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/[\u00A0\u202F\u2007]/g, " ")
    .replace(/[•·]/g, "-")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatCOP(value) {
  const num = Math.round(Number(value) || 0);
  const isNegative = num < 0;
  const absNum = Math.abs(num);
  const withThousands = absNum
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "- " : ""}$ ${withThousands}`;
}

export function formatDateOnly(value) {
  if (!value) return "No registrada";
  const raw = String(value).trim();
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  const d = new Date(raw.includes("T") ? raw : raw.replace(" ", "T"));
  if (isNaN(d.getTime())) return sanitizePdfText(raw);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

export const MESES_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function nombreMesFacturado(year, month) {
  const m = MESES_ES[Math.max(0, Math.min(11, Number(month) - 1))] || "Mes";
  return `${m} ${year}`;
}

export function normalizarTelefonoColombia(raw) {
  if (!raw || raw === "-") return "";
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 10) return "";
  if (digits.length === 10 && digits.startsWith("3")) {
    return `57${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("57")) {
    return digits;
  }
  return digits;
}

export function obtenerFechaColombia(fecha = new Date()) {
  const bogotaTime = new Date(fecha.getTime() - 5 * 60 * 60 * 1000);
  const year = bogotaTime.getUTCFullYear();
  const month = bogotaTime.getUTCMonth() + 1;
  const day = bogotaTime.getUTCDate();
  const hour = bogotaTime.getUTCHours();
  const minute = bogotaTime.getUTCMinutes();
  const pad = (n) => String(n).padStart(2, "0");
  return {
    year,
    month,
    day,
    hour,
    minute,
    fechaStr: `${year}-${pad(month)}-${pad(day)}`,
    mesClave: `${year}-${pad(month)}`,
    horaStr: `${pad(hour)}:${pad(minute)}`,
  };
}

function formatYmd(year, month, day) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

function shiftYearMonth(year, month, deltaMonths) {
  const idx = year * 12 + (month - 1) + deltaMonths;
  const newYear = Math.floor(idx / 12);
  const newMonth = ((idx % 12) + 12) % 12 + 1;
  return { year: newYear, month: newMonth };
}

/**
 * Calcula la ventana del ciclo de facturación 20-a-20 en zona horaria Colombia (UTC-5):
 * - Corte el día 20 de cada mes: cuenta actividad desde el día 21 del mes anterior
 *   (00:00:00 COT) hasta el día 20 del mes actual (23:59:59 COT).
 * - Desde el día 21 ya cuenta para el NUEVO mes (siguiente ciclo).
 * - Días 25 y 28: reenvía la misma factura del corte día 20 si aún está pendiente.
 * - Día 2 del mes siguiente: alerta de suspensión para el día 3 si la factura del
 *   corte día 20 anterior sigue pendiente.
 */
export function calcularVentanaCiclo20a20(fecha = new Date()) {
  const co = obtenerFechaColombia(fecha);
  let corteYear = co.year;
  let corteMonth = co.month;
  let accionDia = "consulta";

  if (co.day === 20) {
    accionDia = "emitir_y_enviar_dia_20";
  } else if (co.day === 25) {
    accionDia = "recordatorio_dia_25";
  } else if (co.day === 28) {
    accionDia = "recordatorio_dia_28";
  } else if (co.day === 2) {
    accionDia = "alerta_suspension_dia_2";
    const prev = shiftYearMonth(co.year, co.month, -1);
    corteYear = prev.year;
    corteMonth = prev.month;
  } else if (co.day < 20) {
    // Entre día 1 y 19 el último corte cerrado fue el 20 del mes anterior
    const prev = shiftYearMonth(co.year, co.month, -1);
    corteYear = prev.year;
    corteMonth = prev.month;
  }

  const inicioMes = shiftYearMonth(corteYear, corteMonth, -1);
  const vencMes = shiftYearMonth(corteYear, corteMonth, 1);

  const periodoInicio = formatYmd(inicioMes.year, inicioMes.month, 21);
  const periodoFin = formatYmd(corteYear, corteMonth, 20);
  const fechaVencimiento = formatYmd(vencMes.year, vencMes.month, 1);
  // El corte del día 20 cobra el mes anterior (ej. 21 Nov - 20 Dic => Noviembre 2026 -> clave '2026-11')
  const periodoClave = `${inicioMes.year}-${String(inicioMes.month).padStart(2, "0")}`;
  const mesFacturadoNombre = nombreMesFacturado(inicioMes.year, inicioMes.month);

  // Ciclo en curso (desde el 21 en adelante ya cuenta para el nuevo mes con el algoritmo nuevo)
  const enCursoFinMes = co.day >= 21
    ? shiftYearMonth(co.year, co.month, 1)
    : { year: co.year, month: co.month };
  const enCursoInicioMes = shiftYearMonth(enCursoFinMes.year, enCursoFinMes.month, -1);

  return {
    fechaHoyColombia: co.fechaStr,
    diaMes: co.day,
    accionDia,
    periodoClave,
    mesFacturadoNombre,
    periodoInicio,
    periodoFin,
    fechaVencimiento,
    periodoInicioIso: `${periodoInicio}T00:00:00-05:00`,
    periodoFinIso: `${periodoFin}T23:59:59-05:00`,
    cicloEnCurso: {
      periodoClave: `${enCursoInicioMes.year}-${String(enCursoInicioMes.month).padStart(2, "0")}`,
      mesFacturadoNombre: nombreMesFacturado(enCursoInicioMes.year, enCursoInicioMes.month),
      periodoInicio: formatYmd(enCursoInicioMes.year, enCursoInicioMes.month, 21),
      periodoFin: formatYmd(enCursoFinMes.year, enCursoFinMes.month, 20),
    },
  };
}

export function fechaPerteneceAlCiclo(rawFecha, periodoInicio, periodoFin) {
  if (!rawFecha) return false;
  const s = String(rawFecha).trim();
  const ymd = s.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
    return ymd >= periodoInicio && ymd <= periodoFin;
  }
  const d = new Date(s.includes("T") ? s : s.replace(" ", "T"));
  if (isNaN(d.getTime())) return false;
  const co = obtenerFechaColombia(d);
  return co.fechaStr >= periodoInicio && co.fechaStr <= periodoFin;
}

/**
 * Calcula el Índice de Consumo I (0% a 100%) y la tarifa mensual ($100.000 a $250.000 COP)
 * siguiendo exactamente la fórmula de las imágenes:
 *   Total = 100.000 + (150.000 * I), redondeado a miles.
 */
export function calcularIndiceConsumoYTarifa({
  ventasMes = 0,
  cierresMes = 0,
  sucursalesTotal = 1,
  cajasTotal = 1,
  almacenesTotal = 1,
  usuariosTotal = 1,
} = {}) {
  const vMes = Math.max(0, Number(ventasMes) || 0);
  const cMes = Math.max(0, Number(cierresMes) || 0);
  const sucTot = Math.max(1, Number(sucursalesTotal) || 1);
  const cajTot = Math.max(1, Number(cajasTotal) || 1);
  const almTot = Math.max(1, Number(almacenesTotal) || 1);
  const usrTot = Math.max(1, Number(usuariosTotal) || 1);

  const sucExtra = Math.max(0, sucTot - INDICADORES_CONSUMO.sucursales.baseIncluida);
  const cajExtra = Math.max(0, cajTot - INDICADORES_CONSUMO.cajas.baseIncluida);
  const almExtra = Math.max(0, almTot - INDICADORES_CONSUMO.almacenes.baseIncluida);
  const usrExtra = Math.max(0, usrTot - INDICADORES_CONSUMO.usuarios.baseIncluida);

  const detalleIndicadores = [
    {
      ...INDICADORES_CONSUMO.ventas,
      valorTotal: vMes,
      valorMedido: vMes,
      ratio: Math.min(1, vMes / INDICADORES_CONSUMO.ventas.estandar),
    },
    {
      ...INDICADORES_CONSUMO.cierres,
      valorTotal: cMes,
      valorMedido: cMes,
      ratio: Math.min(1, cMes / INDICADORES_CONSUMO.cierres.estandar),
    },
    {
      ...INDICADORES_CONSUMO.sucursales,
      valorTotal: sucTot,
      valorMedido: sucExtra,
      ratio: Math.min(1, sucExtra / INDICADORES_CONSUMO.sucursales.estandar),
    },
    {
      ...INDICADORES_CONSUMO.cajas,
      valorTotal: cajTot,
      valorMedido: cajExtra,
      ratio: Math.min(1, cajExtra / INDICADORES_CONSUMO.cajas.estandar),
    },
    {
      ...INDICADORES_CONSUMO.almacenes,
      valorTotal: almTot,
      valorMedido: almExtra,
      ratio: Math.min(1, almExtra / INDICADORES_CONSUMO.almacenes.estandar),
    },
    {
      ...INDICADORES_CONSUMO.usuarios,
      valorTotal: usrTot,
      valorMedido: usrExtra,
      ratio: Math.min(1, usrExtra / INDICADORES_CONSUMO.usuarios.estandar),
    },
  ].map((item) => {
    const porcentajeEstandar = Math.round(item.ratio * 1000) / 10;
    const aporteIndice = item.ratio * item.peso;
    const aporteIndicePct = Math.round(aporteIndice * 1000) / 10;
    const aporteCopExacto = Math.round(RANGO_TARIFA_COP * aporteIndice);
    return {
      key: item.key,
      tabla: item.tabla,
      label: item.label,
      unidad: item.unidad,
      baseIncluida: item.baseIncluida,
      estandar: item.estandar,
      pesoPct: item.pesoPct,
      valorTotal: item.valorTotal,
      valorMedido: item.valorMedido,
      porcentajeEstandar,
      aporteIndice,
      aporteIndicePct,
      aporteCopExacto,
    };
  });

  const indiceDecimal = Math.max(
    0,
    Math.min(
      1,
      detalleIndicadores.reduce((acc, it) => acc + it.aporteIndice, 0),
    ),
  );
  const indicePct = Math.round(indiceDecimal * 1000) / 10;
  const adicionalExacto = RANGO_TARIFA_COP * indiceDecimal;
  const adicionalRedondeado = Math.round(adicionalExacto / 1000) * 1000;
  const tarifaMensualCop = Math.min(
    MAX_TARIFA_COP,
    Math.max(MIN_TARIFA_COP, MIN_TARIFA_COP + adicionalRedondeado),
  );

  let nivelFlujo = "Básico / Inicial";
  if (indicePct >= 75) {
    nivelFlujo = "Alto Volumen";
  } else if (indicePct >= 45) {
    nivelFlujo = "Flujo Comercial Medio-Alto";
  } else if (indicePct >= 20) {
    nivelFlujo = "Flujo Comercial Moderado";
  }

  return {
    pisoCop: MIN_TARIFA_COP,
    techoCop: MAX_TARIFA_COP,
    rangoCop: RANGO_TARIFA_COP,
    indiceDecimal,
    indicePct,
    adicionalRedondeado,
    tarifaMensualCop,
    nivelFlujo,
    indicadores: detalleIndicadores,
    metricas: {
      ventasMes: vMes,
      cierresMes: cMes,
      sucursalesTotal: sucTot,
      sucursalesExtra: sucExtra,
      cajasTotal: cajTot,
      cajasExtra: cajExtra,
      almacenesTotal: almTot,
      almacenesExtra: almExtra,
      usuariosTotal: usrTot,
      usuariosExtra: usrExtra,
    },
    formulaTexto: `Total = $100.000 + ($150.000 x ${indicePct}%) = ${formatCOP(tarifaMensualCop)} COP`,
  };
}

export function normalizarPlanKey(raw) {
  const s = String(raw || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (/anual|ano|12\s*mes/.test(s)) return "anual";
  if (/semest|6\s*mes/.test(s)) return "semestral";
  if (/trimest|3\s*mes/.test(s)) return "trimestral";
  if (/mensual|1\s*mes|mes/.test(s)) return "mensual";
  return null;
}

/**
 * Calcula cotización exacta de un plan sobre la tarifa mensual M:
 * - Mensual: M
 * - Trimestral (-5%): M * 3 * 0.95
 * - Semestral (-10%): M * 6 * 0.90
 * - Anual (-16,7%): M * 10
 */
export function calcularCotizacionPlan(tarifaMensualM, planKey = "mensual") {
  const plan = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const m = Math.min(
    MAX_TARIFA_COP,
    Math.max(MIN_TARIFA_COP, Math.round(Number(tarifaMensualM) || MIN_TARIFA_COP)),
  );
  const subtotalSinDescuento = m * plan.meses;
  const totalCop = plan.calcularTotal(m);
  const descuentoCop = Math.max(0, subtotalSinDescuento - totalCop);
  const equivalenteMensual = Math.round(totalCop / plan.meses);

  return {
    planKey: plan.key,
    planNombre: plan.nombre,
    meses: plan.meses,
    tarifaMensualM: m,
    subtotalSinDescuento,
    descuentoPct: plan.descuentoPct,
    descuentoCop,
    totalCop,
    equivalenteMensual,
    formulaDescripcion: plan.formulaDescripcion,
    etiquetaDescuento: plan.etiquetaDescuento,
  };
}

export function calcularTodasLasCotizaciones(tarifaMensualM) {
  return {
    mensual: calcularCotizacionPlan(tarifaMensualM, "mensual"),
    trimestral: calcularCotizacionPlan(tarifaMensualM, "trimestral"),
    semestral: calcularCotizacionPlan(tarifaMensualM, "semestral"),
    anual: calcularCotizacionPlan(tarifaMensualM, "anual"),
  };
}

/**
 * Calcula la fecha hasta la cual queda cubierta una empresa al pagar un plan
 * (mensual=1, trimestral=3, semestral=6, anual=12 meses) y su próximo corte día 20.
 */
export function calcularCoberturaPlan(fechaBase = new Date(), planKey = "mensual") {
  const plan = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const co = obtenerFechaColombia(fechaBase);
  const target = shiftYearMonth(co.year, co.month, plan.meses);
  // Si el pago cubre N meses, el próximo corte será el día 20 del mes destino
  const proximoCorte = formatYmd(target.year, target.month, 20);
  // pagado_hasta cubre hasta el día 19 del mes del próximo corte (para que el día 20 ya genere nueva factura)
  const pagadoHasta = formatYmd(target.year, target.month, 19);
  return {
    planKey: plan.key,
    meses: plan.meses,
    pagadoHasta,
    proximoCorte,
  };
}

export function estaCubiertaPorPlanPrepagado(suscripcion, fechaCorteStr) {
  if (!suscripcion?.pagado_hasta) return false;
  if (suscripcion.plan_actual === "mensual") return false;
  return String(suscripcion.pagado_hasta).slice(0, 10) >= String(fechaCorteStr).slice(0, 10);
}

/**
 * Calcula métricas y facturación de todas las empresas para el ciclo 20-a-20.
 */
export function calcularFacturacionEmpresasCiclo({
  empresasRaw = [],
  ventasAll = [],
  sucursalesAll = [],
  suscripcionesMap = new Map(),
  fechaReferencia = new Date(),
}) {
  const ventana = calcularVentanaCiclo20a20(fechaReferencia);

  return empresasRaw.map((emp) => {
    const idEmp = Number(emp.id);
    const susc = suscripcionesMap.get(idEmp) || null;

    const ventasEmpresaTodas = ventasAll.filter(
      (v) => Number(v.id_empresa) === idEmp && v.estado !== "pendiente",
    );
    const ventasCiclo = ventasEmpresaTodas.filter((v) =>
      fechaPerteneceAlCiclo(v.fecha, ventana.periodoInicio, ventana.periodoFin),
    );

    const sucursalesEmp = sucursalesAll.filter(
      (s) => Number(s.id_empresa) === idEmp,
    );
    const cajasEmp = sucursalesEmp.flatMap((s) =>
      Array.isArray(s.caja) ? s.caja : [],
    );
    const almacenesEmp = sucursalesEmp.flatMap((s) =>
      Array.isArray(s.almacenes) ? s.almacenes : [],
    );
    const cierresTodos = cajasEmp.flatMap((c) =>
      Array.isArray(c.cierrecaja) ? c.cierrecaja : [],
    );
    const cierresCiclo = cierresTodos.filter((ci) =>
      fechaPerteneceAlCiclo(
        ci.fechainicio || ci.fechacierre,
        ventana.periodoInicio,
        ventana.periodoFin,
      ),
    );

    // Contar usuarios únicos asignados a las sucursales de la empresa
    const userIds = new Set();
    let telefonoRespaldo = "";
    for (const s of sucursalesEmp) {
      const asignaciones = Array.isArray(s.asignacion_sucursal)
        ? s.asignacion_sucursal
        : [];
      for (const asig of asignaciones) {
        if (asig?.id_usuario) userIds.add(Number(asig.id_usuario));
        if (!telefonoRespaldo) {
          const tel = normalizarTelefonoColombia(asig?.usuarios?.telefono);
          if (tel) telefonoRespaldo = tel;
        }
      }
    }

    // Determinar fecha de creación más antigua confiable
    const fechasCandidatas = [];
    if (susc?.fecha_inicio_servicio) {
      const t = new Date(`${susc.fecha_inicio_servicio}T00:00:00-05:00`).getTime();
      if (!isNaN(t)) fechasCandidatas.push(t);
    }
    for (const c of cajasEmp) {
      if (c?.fecha_creacion) {
        const t = new Date(c.fecha_creacion).getTime();
        if (!isNaN(t)) fechasCandidatas.push(t);
      }
    }
    for (const ci of cierresTodos) {
      if (ci?.fechainicio) {
        const t = new Date(
          String(ci.fechainicio).includes("T")
            ? ci.fechainicio
            : String(ci.fechainicio).replace(" ", "T"),
        ).getTime();
        if (!isNaN(t)) fechasCandidatas.push(t);
      }
    }
    for (const v of ventasEmpresaTodas) {
      if (v?.fecha) {
        const t = new Date(
          String(v.fecha).includes("T")
            ? v.fecha
            : String(v.fecha).replace(" ", "T"),
        ).getTime();
        if (!isNaN(t)) fechasCandidatas.push(t);
      }
    }

    const minTimestamp =
      fechasCandidatas.length > 0
        ? Math.min(...fechasCandidatas)
        : fechaReferencia.getTime();
    const fechaCreacionDate = new Date(minTimestamp);
    const diffMs = Math.max(0, fechaReferencia.getTime() - minTimestamp);
    const diasAntiguedad = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const esMesGratis = diasAntiguedad < DIAS_MES_GRATIS;

    const calculo = calcularIndiceConsumoYTarifa({
      ventasMes: ventasCiclo.length,
      cierresMes: cierresCiclo.length,
      sucursalesTotal: Math.max(1, sucursalesEmp.length),
      cajasTotal: Math.max(1, cajasEmp.length),
      almacenesTotal: Math.max(1, almacenesEmp.length),
      usuariosTotal: Math.max(1, userIds.size),
    });

    const planActual = susc?.plan_actual || "mensual";
    const planSolicitadoPostGratis = susc?.plan_solicitado_post_gratis || null;
    const planParaCotizar =
      !esMesGratis && planSolicitadoPostGratis && planActual === "mensual"
        ? planSolicitadoPostGratis
        : planActual;

    const cotizacion = calcularCotizacionPlan(
      calculo.tarifaMensualCop,
      planParaCotizar,
    );

    const descuentoMesGratis = esMesGratis ? calculo.tarifaMensualCop : 0;
    const totalAPagar = esMesGratis ? 0 : cotizacion.totalCop;
    const descuentoCop = esMesGratis ? descuentoMesGratis : cotizacion.descuentoCop;
    const descuentoPct = esMesGratis ? 100 : cotizacion.descuentoPct;

    const telefonoEmpresa = normalizarTelefonoColombia(emp.telefono_celular);
    const telefono = telefonoEmpresa || telefonoRespaldo;

    return {
      id: idEmp,
      nombre: emp.nombre || "Empresa Registrada",
      correo: emp.correo || "",
      telefono,
      tieneTelefonoEmpresa: Boolean(telefonoEmpresa),
      id_fiscal: emp.id_fiscal || "Consumidor Final",
      fechaCreacionIso: obtenerFechaColombia(fechaCreacionDate).fechaStr,
      fechaCreacionStr: formatDateOnly(obtenerFechaColombia(fechaCreacionDate).fechaStr),
      diasAntiguedad,
      esMesGratis,
      planActual,
      planSolicitadoPostGratis,
      planFacturado: esMesGratis ? "mensual" : cotizacion.planKey,
      mesesCubiertos: esMesGratis ? 1 : cotizacion.meses,
      cubiertaPorPlanPrepagado: estaCubiertaPorPlanPrepagado(
        susc,
        ventana.periodoFin,
      ),
      pagadoHasta: susc?.pagado_hasta || null,
      periodoClave: ventana.periodoClave,
      mesFacturado: ventana.mesFacturadoNombre,
      periodoInicio: ventana.periodoInicio,
      periodoFin: ventana.periodoFin,
      fechaVencimiento: ventana.fechaVencimiento,
      ventasCount: calculo.metricas.ventasMes,
      cierresCount: calculo.metricas.cierresMes,
      sucursalesCount: calculo.metricas.sucursalesTotal,
      cajasCount: calculo.metricas.cajasTotal,
      almacenesCount: calculo.metricas.almacenesTotal,
      usuariosCount: calculo.metricas.usuariosTotal,
      indiceConsumoPct: calculo.indicePct,
      nivelFlujo: calculo.nivelFlujo,
      tarifaMensualCalculada: calculo.tarifaMensualCop,
      descuentoPct,
      descuentoCop,
      descuentoMesGratis,
      totalAPagar,
      desglose: {
        ...calculo,
        mesFacturadoNombre: ventana.mesFacturadoNombre,
        cotizacionPlan: cotizacion,
        planSolicitadoPostGratis,
        periodoInicio: ventana.periodoInicio,
        periodoFin: ventana.periodoFin,
      },
    };
  });
}

/**
 * Explica de forma 100% transparente el costo de una factura (Punto 1.2).
 */
export function explicarDesgloseTransparente(factura, nombreEmpresa = "") {
  const d = factura?.desglose_json || factura?.desglose || {};
  const indicadores = Array.isArray(d.indicadores) ? d.indicadores : [];
  const pIni = formatDateOnly(factura?.periodo_inicio || d.periodoInicio);
  const pFin = formatDateOnly(factura?.periodo_fin || d.periodoFin);
  const mesFacturado =
    factura?.mes_facturado || d.mesFacturadoNombre || factura?.periodo_clave || "Período actual";
  const tarifaM = Number(factura?.tarifa_mensual_cop ?? d.tarifaMensualCop ?? 100000);
  const indicePct = d.indicePct ?? 0;
  const planKey = factura?.plan || "mensual";
  const planInfo = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const totalCop = Number(factura?.total_cop ?? tarifaM);

  if (d.metodo_calculo === "transicion_dic20_legacy") {
    const lineasLegacy = [
      `📊 Transparencia de tu factura ${factura?.numero_factura || ""}${nombreEmpresa ? ` (${nombreEmpresa})` : ""}`,
      `🗓️ Mes facturado: ${mesFacturado} (período ${pIni} al ${pFin})`,
      "",
      "Esta factura fue emitida y enviada a tu correo el 20/12/2026 con el método anterior de cierre de mes (rango $ 150.000 a $ 250.000 COP) y corresponde al pago vigente hasta el día 1:",
      `• Clasificación medida el 20/12/2026: ${d.nivelFlujo || "Flujo comercial"}`,
    ];
    if (d.ventasLegacy !== undefined) {
      lineasLegacy.push(
        `• Actividad registrada en esa factura: ${d.ventasLegacy} ventas | ${d.productosLegacy ?? 0} productos | ${d.cierresLegacy ?? 0} turnos de caja`,
      );
    }
    lineasLegacy.push(
      `• TOTAL A PAGAR (${mesFacturado}): ${formatCOP(totalCop)} COP`,
      "",
      "✨ Buena noticia para tu próximo ciclo: desde el 21/12/2026 ya está corriendo el nuevo Índice de Consumo (rango desde $ 100.000 hasta $ 250.000 COP) que se reflejará en tu factura del mes de Diciembre 2026 (corte 20/01/2027).",
    );
    return lineasLegacy.join("\n");
  }

  const lineas = [
    `📊 Transparencia de tu factura ${factura?.numero_factura || ""}${nombreEmpresa ? ` (${nombreEmpresa})` : ""}`,
    `🗓️ Mes facturado: ${mesFacturado} (período medido ${pIni} al ${pFin}, ciclo 20 a 20)`,
    "",
    "Tu tarifa mensual se calcula con el Índice de Consumo (0% a 100%) sobre el rango de $ 100.000 (piso) a $ 250.000 (techo):",
  ];

  for (const ind of indicadores) {
    const detalleBase = ind.baseIncluida > 0
      ? `${ind.valorTotal} en total (${ind.baseIncluida} base + ${ind.valorMedido} extra de ${ind.estandar})`
      : `${ind.valorMedido} de ${ind.estandar}`;
    lineas.push(
      `• ${ind.label} (peso ${ind.pesoPct}%): ${detalleBase} → ${ind.porcentajeEstandar}% del estándar → aporta ${ind.aporteIndicePct}%`,
    );
  }

  lineas.push(
    "",
    `🧮 Índice total (I): ${indicePct}%`,
    `💵 Tarifa mensual (M): $ 100.000 + ($ 150.000 × ${indicePct}%) = ${formatCOP(tarifaM)} COP (redondeado a miles)`,
  );

  if (factura?.es_mes_gratis) {
    lineas.push(
      `🎁 Beneficio Primer Mes Gratis (-100%): - ${formatCOP(tarifaM)} COP`,
      `✅ TOTAL A PAGAR: $ 0 COP`,
    );
  } else if (planKey !== "mensual") {
    lineas.push(
      `📦 Plan seleccionado: ${planInfo.nombre} (${planInfo.etiquetaDescuento})`,
      `📉 Fórmula del plan: ${planInfo.formulaDescripcion}`,
      `✅ TOTAL A PAGAR: ${formatCOP(totalCop)} COP`,
    );
  } else {
    lineas.push(`✅ TOTAL A PAGAR: ${formatCOP(totalCop)} COP`);
  }

  return lineas.join("\n");
}

export function construirMensajeWhatsappFacturacion({
  emp,
  numeroFactura,
  tipoEvento = "emitir_y_enviar_dia_20",
  nequiDestino = NEQUI_DESTINO_DEFAULT,
}) {
  const pIni = formatDateOnly(emp.periodoInicio);
  const pFin = formatDateOnly(emp.periodoFin);
  const mesFacturado =
    emp.mesFacturado || emp.desglose?.mesFacturadoNombre || "Período mensual";
  const planInfo = PLANES_SUSCRIPCION[emp.planFacturado || "mensual"] || PLANES_SUSCRIPCION.mensual;
  const esTransicionLegacy = emp.desglose?.metodo_calculo === "transicion_dic20_legacy";

  if (emp.esMesGratis) {
    const extraPlanNuevo = emp.planSolicitadoPostGratis && emp.planSolicitadoPostGratis !== "mensual"
      ? `\n📌 Plan solicitado tras tu mes gratis: ${PLANES_SUSCRIPCION[emp.planSolicitadoPostGratis]?.nombre || emp.planSolicitadoPostGratis}. Al finalizar tu primer mes gratuito te enviaremos el valor exacto con tu descuento aplicado según tu consumo real.`
      : "";
    return [
      `SOFTCREATE POS — FACTURA MES DE ${mesFacturado.toUpperCase()} 📄✨`,
      `Hola, ${emp.nombre} 👋 Soy Verónica (Vero), tu asistente virtual de SoftCreate.`,
      "",
      `Adjunto el resumen en PDF correspondiente al mes de ${mesFacturado} (período ${pIni} al ${pFin}, factura ${numeroFactura}).`,
      "",
      "🎁 BENEFICIO PRIMER MES GRATIS:",
      `Como tu empresa inició el ${emp.fechaCreacionStr}, este primer mes es 100% GRATIS.`,
      `• Consumo estimado del mes (${emp.indiceConsumoPct}%): ${formatCOP(emp.tarifaMensualCalculada)} COP`,
      `• Descuento de bienvenida (-100%): - ${formatCOP(emp.descuentoMesGratis)} COP`,
      "• TOTAL A PAGAR ESTE MES: $ 0 COP ✅",
      extraPlanNuevo,
      "",
      "Si tienes dudas de cómo usar SoftCreate POS o quieres conocer nuestros planes con descuento (Trimestral -5%, Semestral -10%, Anual -16,7%), escríbeme por aquí 💜",
    ]
      .filter((l) => l !== "")
      .join("\n");
  }

  if (tipoEvento === "alerta_suspension_dia_2") {
    return [
      "⚠️ AVISO IMPORTANTE — RIESGO DE SUSPENSIÓN MAÑANA DÍA 3 ⚠️",
      "",
      `Hola, ${emp.nombre} 👋 Te escribe Verónica (Vero) de SoftCreate.`,
      `A la fecha (día 2 del mes) aún no registramos el pago de tu factura ${numeroFactura} correspondiente al mes de ${mesFacturado} (${pIni} al ${pFin}).`,
      "",
      `• Saldo pendiente: ${formatCOP(emp.totalAPagar)} COP`,
      "• Aviso de corte: Si no registramos tu comprobante hoy, el servicio presentará suspensión el día 3.",
      "",
      "🏦 MEDIOS DE PAGO AUTORIZADOS:",
      `• Nequi / Corresponsal: ${nequiDestino}`,
      "• Efectivo: Pago presencial (escríbeme aquí los datos para confirmarlo con Johan Calderón)",
      "",
      "📸 Envíame la foto de tu comprobante por este mismo chat para validarlo al instante y enviarte tu factura con sello de PAGADO. Si ya pagaste o tienes alguna duda sobre el valor, respóndeme aquí mismo.",
    ].join("\n");
  }

  const encabezado =
    tipoEvento === "recordatorio_dia_28"
      ? `⏰ SEGUNDO RECORDATORIO DE PAGO — MES DE ${mesFacturado.toUpperCase()} (DÍA 28)`
      : tipoEvento === "recordatorio_dia_25"
        ? `🔔 RECORDATORIO DE FACTURA PENDIENTE — MES DE ${mesFacturado.toUpperCase()} (DÍA 25)`
        : tipoEvento === "cambio_plan"
          ? `🔄 FACTURA POR CAMBIO A PLAN ${planInfo.nombre.toUpperCase()} (PAGO HOY)`
          : `📅 FACTURA DE SUSCRIPCIÓN — MES DE ${mesFacturado.toUpperCase()}`;

  const detallePlan =
    emp.planFacturado && emp.planFacturado !== "mensual"
      ? [
          `• Plan: ${planInfo.nombre} (${planInfo.etiquetaDescuento})`,
          `• Base mensual (M): ${formatCOP(emp.tarifaMensualCalculada)} COP`,
          `• Ahorro aplicado: - ${formatCOP(emp.descuentoCop)} COP`,
        ]
      : esTransicionLegacy
        ? [
            `• Mes facturado: ${mesFacturado} (factura emitida el 20/12/2026)`,
            `• Clasificación: ${emp.desglose?.nivelFlujo || "Flujo comercial"}`,
          ]
        : [
            `• Plan: Mensual (${emp.nivelFlujo} · Índice ${emp.indiceConsumoPct}%)`,
          ];

  const lineaActividad = esTransicionLegacy
    ? "✨ Nota: Esta corresponde a tu factura de Noviembre 2026 ya enviada el 20/12. Desde el 21/12/2026 ya aplica el nuevo Índice de Consumo ($ 100.000 a $ 250.000) para el próximo corte."
    : `📊 Resumen de actividad: ${emp.ventasCount} ventas | ${emp.cierresCount} cierres | ${emp.sucursalesCount} suc. | ${emp.cajasCount} caja(s) | ${emp.almacenesCount} alm. | ${emp.usuariosCount} usuario(s).`;

  return [
    `SOFTCREATE POS — FACTURA MES DE ${mesFacturado.toUpperCase()} 📄`,
    encabezado,
    "",
    `Hola, ${emp.nombre} 👋 Soy Verónica (Vero) de SoftCreate.`,
    `Adjunto en PDF tu factura ${numeroFactura} correspondiente al mes de ${mesFacturado} (${pIni} al ${pFin}).`,
    "",
    "💰 RESUMEN DE COBRO:",
    ...detallePlan,
    `• TOTAL A PAGAR: ${formatCOP(emp.totalAPagar)} COP`,
    "• Fecha límite de pago: Día 1 del mes (aviso de corte el día 2)",
    "",
    lineaActividad,
    "",
    "🏦 MEDIOS DE PAGO AUTORIZADOS:",
    `• Nequi / Corresponsal: ${nequiDestino}`,
    "• Efectivo: Entrega personal (avísame aquí para validarlo con Johan Calderón)",
    "",
    "📸 Cuando realices el pago, envíame la foto del comprobante por este chat para validarlo automáticamente y enviarte tu factura con sello PAGADO.",
    "💬 ¿Quieres saber exactamente por qué te costó este valor o ahorrar hasta 16,7% cambiando a plan Trimestral, Semestral o Anual? Pregúntame aquí mismo.",
  ].join("\n");
}

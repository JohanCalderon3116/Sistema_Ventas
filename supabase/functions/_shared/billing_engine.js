export const MIN_TARIFA_COP = 100000;
export const MAX_TARIFA_COP = 200000;
export const RANGO_TARIFA_COP = MAX_TARIFA_COP - MIN_TARIFA_COP;
export const DIAS_MES_GRATIS = 30;
export const NEQUI_DESTINO_DEFAULT = "3116025328";
export const TELEFONO_VERONICA_DEFAULT = "3163511784";

export const COSTOS_OPERACION_DEFAULT = {
  piso_tarifa_cop: 100000,
  techo_tarifa_cop: 200000,
  costo_antigravity_cop: 20000,
  costo_datos_bd_cop: 90000,
  greenapi_instancias: 2,
  greenapi_costo_usd_instancia: 12,
  trm_usd_cop: 4500,
  costo_greenapi_cop: 108000,
  horas_diarias_ingeniero: 5,
  dias_habiles_mes: 22,
  valor_hora_ingeniero_cop: 25000,
  empresas_objetivo_escala: 25,
  capacidad_bd_mb: 500,
  tolerancia_redondeo_pago_cop: 100,
  estandar_filas_ciclo: 4200,
  estandar_kb_ciclo: 1200,
  estandar_mb_acumulado: 10,
  estandar_mb_veronica: 2.5,
};

export const INDICADORES_CONSUMO = {
  actividad_ciclo: {
    key: "actividad_ciclo",
    label: "Actividad en todas las tablas del ciclo",
    estandar: COSTOS_OPERACION_DEFAULT.estandar_filas_ciclo,
    peso: 0.42,
    pesoPct: 42,
    unidad: "filas / ciclo",
  },
  peso_kb_ciclo: {
    key: "peso_kb_ciclo",
    label: "Peso real de datos del ciclo",
    estandar: COSTOS_OPERACION_DEFAULT.estandar_kb_ciclo,
    peso: 0.18,
    pesoPct: 18,
    unidad: "KB / ciclo",
  },
  almacenamiento_acumulado: {
    key: "almacenamiento_acumulado",
    label: "Almacenamiento acumulado en BD",
    estandar: COSTOS_OPERACION_DEFAULT.estandar_mb_acumulado,
    peso: 0.22,
    pesoPct: 22,
    unidad: "MB totales",
  },
  cuota_veronica: {
    key: "cuota_veronica",
    label: "Cuota compartida de Verónica IA",
    estandar: COSTOS_OPERACION_DEFAULT.estandar_mb_veronica,
    peso: 0.08,
    pesoPct: 8,
    unidad: "MB prorrateados",
  },
  estructura_extra: {
    key: "estructura_extra",
    label: "Estructura operativa extra",
    estandar: 1,
    peso: 0.1,
    pesoPct: 10,
    unidad: "índice operativo",
    pesosSub: {
      sucursales: { baseIncluida: 1, factor: 0.35 },
      cajas: { baseIncluida: 1, factor: 0.25 },
      almacenes: { baseIncluida: 1, factor: 0.2 },
      usuarios: { baseIncluida: 2, factor: 0.05 },
    },
  },
};

export function round2(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const sign = n < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(n) + 1e-9) * 100)) / 100;
}

export function round4(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const sign = n < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(n) + 1e-11) * 10000)) / 10000;
}

export function formatNumeroEsCo(value, decimales = 2) {
  const n = Number(value);
  const safe = Number.isFinite(n) ? n : 0;
  const dec = Math.max(0, Math.min(6, Number(decimales) || 0));
  const factor = 10 ** dec;
  const sign = safe < 0 ? -1 : 1;
  const roundedInt = Math.round((Math.abs(safe) + 1e-11) * factor);
  const entero = Math.floor(roundedInt / factor);
  const frac = roundedInt % factor;
  const miles = entero.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const prefix = sign < 0 && roundedInt > 0 ? "-" : "";
  if (dec === 0) return `${prefix}${miles}`;
  return `${prefix}${miles},${String(frac).padStart(dec, "0")}`;
}

export function normalizarCostosOperacion(raw = {}) {
  const src = raw && typeof raw === "object" ? raw : {};
  const num = (key, fallback) => {
    const v = Number(src[key]);
    return Number.isFinite(v) && v >= 0 ? v : fallback;
  };
  const pos = (key, fallback) => {
    const v = Number(src[key]);
    return Number.isFinite(v) && v > 0 ? v : fallback;
  };

  const piso = round2(
    pos("piso_tarifa_cop", COSTOS_OPERACION_DEFAULT.piso_tarifa_cop),
  );
  const techo = round2(
    Math.max(
      piso,
      pos("techo_tarifa_cop", COSTOS_OPERACION_DEFAULT.techo_tarifa_cop),
    ),
  );
  const antigravity = round2(
    num(
      "costo_antigravity_cop",
      COSTOS_OPERACION_DEFAULT.costo_antigravity_cop,
    ),
  );
  const datosBd = round2(
    num("costo_datos_bd_cop", COSTOS_OPERACION_DEFAULT.costo_datos_bd_cop),
  );
  const instancias = Math.max(
    1,
    Math.round(
      pos("greenapi_instancias", COSTOS_OPERACION_DEFAULT.greenapi_instancias),
    ),
  );
  const usdInst = round2(
    num(
      "greenapi_costo_usd_instancia",
      COSTOS_OPERACION_DEFAULT.greenapi_costo_usd_instancia,
    ),
  );
  const trm = round2(pos("trm_usd_cop", COSTOS_OPERACION_DEFAULT.trm_usd_cop));
  const greenApiCalc = round2(instancias * usdInst * trm);
  const greenApiRaw = Number(src.costo_greenapi_cop);
  const greenApi =
    Number.isFinite(greenApiRaw) && greenApiRaw > 0
      ? round2(greenApiRaw)
      : greenApiCalc;

  return {
    piso_tarifa_cop: piso,
    techo_tarifa_cop: techo,
    costo_antigravity_cop: antigravity,
    costo_datos_bd_cop: datosBd,
    greenapi_instancias: instancias,
    greenapi_costo_usd_instancia: usdInst,
    trm_usd_cop: trm,
    costo_greenapi_cop: greenApi,
    horas_diarias_ingeniero: round2(
      pos(
        "horas_diarias_ingeniero",
        COSTOS_OPERACION_DEFAULT.horas_diarias_ingeniero,
      ),
    ),
    dias_habiles_mes: Math.max(
      1,
      Math.round(
        pos("dias_habiles_mes", COSTOS_OPERACION_DEFAULT.dias_habiles_mes),
      ),
    ),
    valor_hora_ingeniero_cop: round2(
      pos(
        "valor_hora_ingeniero_cop",
        COSTOS_OPERACION_DEFAULT.valor_hora_ingeniero_cop,
      ),
    ),
    empresas_objetivo_escala: Math.max(
      1,
      Math.round(
        pos(
          "empresas_objetivo_escala",
          COSTOS_OPERACION_DEFAULT.empresas_objetivo_escala,
        ),
      ),
    ),
    capacidad_bd_mb: round2(
      pos("capacidad_bd_mb", COSTOS_OPERACION_DEFAULT.capacidad_bd_mb),
    ),
    tolerancia_redondeo_pago_cop: round2(
      num(
        "tolerancia_redondeo_pago_cop",
        COSTOS_OPERACION_DEFAULT.tolerancia_redondeo_pago_cop,
      ),
    ),
    estandar_filas_ciclo: round2(
      pos(
        "estandar_filas_ciclo",
        COSTOS_OPERACION_DEFAULT.estandar_filas_ciclo,
      ),
    ),
    estandar_kb_ciclo: round2(
      pos("estandar_kb_ciclo", COSTOS_OPERACION_DEFAULT.estandar_kb_ciclo),
    ),
    estandar_mb_acumulado: round2(
      pos(
        "estandar_mb_acumulado",
        COSTOS_OPERACION_DEFAULT.estandar_mb_acumulado,
      ),
    ),
    estandar_mb_veronica: round2(
      pos(
        "estandar_mb_veronica",
        COSTOS_OPERACION_DEFAULT.estandar_mb_veronica,
      ),
    ),
  };
}

export const PLANES_SUSCRIPCION = {
  mensual: {
    key: "mensual",
    nombre: "Mensual",
    meses: 1,
    descuentoPct: 0,
    etiquetaDescuento: "Sin descuento",
    formulaDescripcion: "M x 1",
    calcularTotal: (m) => round2(Number(m) || 0),
  },
  trimestral: {
    key: "trimestral",
    nombre: "Trimestral (3 meses)",
    meses: 3,
    descuentoPct: 5,
    etiquetaDescuento: "5% de descuento",
    formulaDescripcion: "M x 3 x 0.95",
    calcularTotal: (m) => round2((Number(m) || 0) * 3 * 0.95),
  },
  semestral: {
    key: "semestral",
    nombre: "Semestral (6 meses)",
    meses: 6,
    descuentoPct: 10,
    etiquetaDescuento: "10% de descuento",
    formulaDescripcion: "M x 6 x 0.90",
    calcularTotal: (m) => round2((Number(m) || 0) * 6 * 0.9),
  },
  anual: {
    key: "anual",
    nombre: "Anual (12 meses)",
    meses: 12,
    descuentoPct: 16.7,
    etiquetaDescuento: "16,7% de descuento (pagas 10 meses)",
    formulaDescripcion: "M x 10",
    calcularTotal: (m) => round2((Number(m) || 0) * 10),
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

export function formatCOP(value, { incluirCentavos = false } = {}) {
  const num = round2(value);
  const isNegative = num < 0;
  const absNum = Math.abs(num);
  const totalCentavos = Math.round((absNum + 1e-9) * 100);
  const pesos = Math.floor(totalCentavos / 100);
  const centavos = totalCentavos % 100;
  const withThousands = pesos.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const suffix =
    incluirCentavos || centavos > 0
      ? `,${String(centavos).padStart(2, "0")}`
      : "";
  return `${isNegative && totalCentavos > 0 ? "- " : ""}$ ${withThousands}${suffix}`;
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
  const newMonth = (((idx % 12) + 12) % 12) + 1;
  return { year: newYear, month: newMonth };
}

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
  } else if (co.day === 1) {
    accionDia = "aviso_limite_dia_1";
    const prev = shiftYearMonth(co.year, co.month, -1);
    corteYear = prev.year;
    corteMonth = prev.month;
  } else if (co.day === 2) {
    accionDia = "corte_servicio_dia_2";
    const prev = shiftYearMonth(co.year, co.month, -1);
    corteYear = prev.year;
    corteMonth = prev.month;
  } else if (co.day < 20) {
    const prev = shiftYearMonth(co.year, co.month, -1);
    corteYear = prev.year;
    corteMonth = prev.month;
  }

  const inicioMes = shiftYearMonth(corteYear, corteMonth, -1);
  const vencMes = shiftYearMonth(corteYear, corteMonth, 1);

  const periodoInicio = formatYmd(inicioMes.year, inicioMes.month, 21);
  const periodoFin = formatYmd(corteYear, corteMonth, 20);
  const fechaVencimiento = formatYmd(vencMes.year, vencMes.month, 1);

  const periodoClave = `${inicioMes.year}-${String(inicioMes.month).padStart(2, "0")}`;
  const mesFacturadoNombre = nombreMesFacturado(
    inicioMes.year,
    inicioMes.month,
  );

  const enCursoFinMes =
    co.day >= 21
      ? shiftYearMonth(co.year, co.month, 1)
      : { year: co.year, month: co.month };
  const enCursoInicioMes = shiftYearMonth(
    enCursoFinMes.year,
    enCursoFinMes.month,
    -1,
  );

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
      mesFacturadoNombre: nombreMesFacturado(
        enCursoInicioMes.year,
        enCursoInicioMes.month,
      ),
      periodoInicio: formatYmd(
        enCursoInicioMes.year,
        enCursoInicioMes.month,
        21,
      ),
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

function distribuirProporcionalExacto(items, weightFn, totalTargetCop) {
  const target = round2(totalTargetCop);
  if (!Array.isArray(items) || items.length === 0 || target <= 0) {
    return items.map(() => 0);
  }
  const weights = items.map((it) => Math.max(0, Number(weightFn(it)) || 0));
  const sumW = weights.reduce((a, b) => a + b, 0);
  if (sumW <= 0) return items.map(() => 0);

  const alloc = weights.map((w) => round2((w / sumW) * target));
  const sumAlloc = round2(alloc.reduce((a, b) => a + b, 0));
  const diff = round2(target - sumAlloc);
  if (diff !== 0) {
    let bestIdx = 0;
    for (let i = 1; i < weights.length; i++) {
      if (weights[i] > weights[bestIdx]) bestIdx = i;
    }
    alloc[bestIdx] = round2(Math.max(0, alloc[bestIdx] + diff));
  }
  return alloc;
}

export function calcularIndiceConsumoYTarifa({
  ventasMes = 0,
  cierresMes = 0,
  sucursalesTotal = 1,
  cajasTotal = 1,
  almacenesTotal = 1,
  usuariosTotal = 1,
  metricasBdEmpresa = null,
  veronicaCompartida = null,
  costosOperacion = null,
  empresasActivasCount = 4,
  bdTotalMb = 0,
  filasCicloTotal: filasCicloDirecto = undefined,
  filasAcumuladasTotal: filasAcumDirecto = undefined,
  kbCicloTotal: kbCicloDirecto = undefined,
  mbAcumuladosPropios: mbPropiosDirecto = undefined,
  mbVeronicaProrrateado: mbVeroDirecto = undefined,
  kbVeronicaProrrateado: kbVeroDirecto = undefined,
  filasVeronicaProrrateadas: filasVeroDirecto = undefined,
  tablasDetalle: tablasDetalleDirecto = undefined,
} = {}) {
  const cfg = normalizarCostosOperacion(costosOperacion);
  const nEmpresasActivas = Math.max(
    1,
    Math.round(Number(empresasActivasCount) || 1),
  );

  const pisoCop = cfg.piso_tarifa_cop;
  const techoCop = cfg.techo_tarifa_cop;
  const rangoCop = round2(Math.max(0, techoCop - pisoCop));

  const hasBdEmpresa = Boolean(
    metricasBdEmpresa && typeof metricasBdEmpresa === "object",
  );
  const est = hasBdEmpresa ? metricasBdEmpresa.estructura || {} : {};

  const sucTot = Math.max(1, Number(est.sucursales ?? sucursalesTotal) || 1);
  const cajTot = Math.max(1, Number(est.cajas ?? cajasTotal) || 1);
  const almTot = Math.max(1, Number(est.almacenes ?? almacenesTotal) || 1);
  const usrTot = Math.max(1, Number(est.usuarios ?? usuariosTotal) || 1);

  const sucExtra = Math.max(0, sucTot - 1);
  const cajExtra = Math.max(0, cajTot - 1);
  const almExtra = Math.max(0, almTot - 1);
  const usrExtra = Math.max(0, usrTot - 2);

  const vMes = Math.max(
    0,
    Number(
      hasBdEmpresa ? (metricasBdEmpresa.ventas_ciclo ?? ventasMes) : ventasMes,
    ) || 0,
  );
  const cMes = Math.max(
    0,
    Number(
      hasBdEmpresa
        ? (metricasBdEmpresa.cierres_ciclo ?? cierresMes)
        : cierresMes,
    ) || 0,
  );

  let filasCicloTotal = 0;
  let filasAcumuladasTotal = 0;
  let kbCicloTotal = 0;
  let mbAcumuladosPropios = 0;
  let mbVeronicaProrrateado = 0;
  let kbVeronicaProrrateado = 0;
  let filasVeronicaProrrateadas = 0;
  let tablasRaw = [];

  if (hasBdEmpresa) {
    filasCicloTotal = Math.max(
      0,
      Number(metricasBdEmpresa.filas_ciclo_total) || 0,
    );
    filasAcumuladasTotal = Math.max(
      0,
      Number(metricasBdEmpresa.filas_acumuladas_total) || 0,
    );
    kbCicloTotal = round2(
      Math.max(0, Number(metricasBdEmpresa.kb_ciclo_total) || 0),
    );
    mbAcumuladosPropios = round4(
      Math.max(0, Number(metricasBdEmpresa.mb_acumulados_propios) || 0),
    );
    mbVeronicaProrrateado = round4(
      Math.max(
        0,
        Number(
          metricasBdEmpresa.mb_veronica_prorrateado ??
            veronicaCompartida?.mb_por_empresa ??
            0,
        ) || 0,
      ),
    );
    kbVeronicaProrrateado = round2(
      Math.max(
        0,
        Number(
          metricasBdEmpresa.kb_veronica_prorrateado ??
            veronicaCompartida?.kb_por_empresa ??
            mbVeronicaProrrateado * 1024,
        ) || 0,
      ),
    );
    filasVeronicaProrrateadas = round2(
      Math.max(
        0,
        Number(
          metricasBdEmpresa.filas_veronica_prorrateadas ??
            veronicaCompartida?.filas_por_empresa ??
            0,
        ) || 0,
      ),
    );
    tablasRaw = Array.isArray(metricasBdEmpresa.tablas)
      ? metricasBdEmpresa.tablas
      : [];
  } else if (filasCicloDirecto !== undefined || kbCicloDirecto !== undefined) {
    filasCicloTotal = Math.max(0, Number(filasCicloDirecto) || 0);
    filasAcumuladasTotal = Math.max(
      filasCicloTotal,
      Number(filasAcumDirecto) || 0,
    );
    kbCicloTotal = round2(Math.max(0, Number(kbCicloDirecto) || 0));
    mbAcumuladosPropios = round4(Math.max(0, Number(mbPropiosDirecto) || 0));
    mbVeronicaProrrateado = round4(Math.max(0, Number(mbVeroDirecto) || 0));
    kbVeronicaProrrateado = round2(
      Math.max(0, Number(kbVeroDirecto ?? mbVeronicaProrrateado * 1024) || 0),
    );
    filasVeronicaProrrateadas = round2(
      Math.max(0, Number(filasVeroDirecto) || 0),
    );
    tablasRaw = Array.isArray(tablasDetalleDirecto) ? tablasDetalleDirecto : [];
  } else {
    filasCicloTotal = vMes + cMes;
    filasAcumuladasTotal = filasCicloTotal + sucTot + cajTot + almTot + usrTot;
    const kbVentas = round2((vMes * 542.41) / 1024);
    const kbCierres = round2((cMes * 268.93) / 1024);
    kbCicloTotal = round2(kbVentas + kbCierres);
    mbAcumuladosPropios = round4(kbCicloTotal / 1024);
    mbVeronicaProrrateado = 0;
    kbVeronicaProrrateado = 0;
    filasVeronicaProrrateadas = 0;
    tablasRaw = [
      {
        tabla: "ventas",
        filas_ciclo: vMes,
        filas_acumuladas: vMes,
        bytes_por_fila: 542.41,
        kb_ciclo: kbVentas,
        kb_acumulados: kbVentas,
      },
      {
        tabla: "cierrecaja",
        filas_ciclo: cMes,
        filas_acumuladas: cMes,
        bytes_por_fila: 268.93,
        kb_ciclo: kbCierres,
        kb_acumulados: kbCierres,
      },
    ];
  }

  const mbAcumuladosTotal = round4(mbAcumuladosPropios + mbVeronicaProrrateado);

  const ratio1 = Math.min(
    1,
    Math.max(0, filasCicloTotal / cfg.estandar_filas_ciclo),
  );
  const ratio2 = Math.min(1, Math.max(0, kbCicloTotal / cfg.estandar_kb_ciclo));
  const ratio3 = Math.min(
    1,
    Math.max(0, mbAcumuladosTotal / cfg.estandar_mb_acumulado),
  );
  const ratio4 = Math.min(
    1,
    Math.max(0, mbVeronicaProrrateado / cfg.estandar_mb_veronica),
  );
  const ratio5 = Math.min(
    1,
    Math.max(
      0,
      sucExtra * 0.35 + cajExtra * 0.25 + almExtra * 0.2 + usrExtra * 0.05,
    ),
  );

  const base = round2(pisoCop);
  const c1 = round2(ratio1 * rangoCop * 0.42);
  const c2 = round2(ratio2 * rangoCop * 0.18);
  const c3 = round2(ratio3 * rangoCop * 0.22);
  const c4 = round2(ratio4 * rangoCop * 0.08);
  const c5 = round2(ratio5 * rangoCop * 0.1);

  const adicionalExacto = round2(c1 + c2 + c3 + c4 + c5);
  const tarifaMensualCop = Math.min(
    techoCop,
    Math.max(pisoCop, round2(base + c1 + c2 + c3 + c4 + c5)),
  );
  const indiceDecimal = rangoCop > 0 ? round4(adicionalExacto / rangoCop) : 0;
  const indicePct = round2(indiceDecimal * 100);

  let nivelFlujo = "Básico / Inicial";
  if (indicePct >= 75) {
    nivelFlujo = "Alto Volumen";
  } else if (indicePct >= 45) {
    nivelFlujo = "Flujo Comercial Medio-Alto";
  } else if (indicePct >= 20) {
    nivelFlujo = "Flujo Comercial Moderado";
  }

  const costoInfraMes = round2(
    cfg.costo_antigravity_cop + cfg.costo_datos_bd_cop + cfg.costo_greenapi_cop,
  );
  const costoInfraPorEmpresaActual = round2(costoInfraMes / nEmpresasActivas);
  const horasMes = round2(cfg.horas_diarias_ingeniero * cfg.dias_habiles_mes);
  const costoHorasIngenieriaMes = round2(
    horasMes * cfg.valor_hora_ingeniero_cop,
  );
  const costoTotalEcosistema = round2(costoInfraMes + costoHorasIngenieriaMes);
  const costoBaseEscala25 = round2(
    costoTotalEcosistema / cfg.empresas_objetivo_escala,
  );
  const datosRefEmpresa = Math.max(1, filasCicloTotal);
  const costoInfraPorDato = round4(
    costoInfraPorEmpresaActual / datosRefEmpresa,
  );
  const costoHoraRepartidoPorEmpresaEscala = round2(
    costoHorasIngenieriaMes / cfg.empresas_objetivo_escala,
  );
  const costoHoraRepartidoPorDato = round4(
    costoHoraRepartidoPorEmpresaEscala / datosRefEmpresa,
  );
  const costoPorMbCapacidad = round4(
    cfg.costo_datos_bd_cop / cfg.capacidad_bd_mb,
  );
  const costoPorKbCapacidad = round4(
    cfg.costo_datos_bd_cop / (cfg.capacidad_bd_mb * 1024),
  );

  const costosAuditoria = {
    antigravity_cop: cfg.costo_antigravity_cop,
    datos_bd_cop: cfg.costo_datos_bd_cop,
    greenapi_instancias: cfg.greenapi_instancias,
    greenapi_costo_usd_instancia: cfg.greenapi_costo_usd_instancia,
    trm_usd_cop: cfg.trm_usd_cop,
    greenapi_cop: cfg.costo_greenapi_cop,
    costo_infraestructura_mes_cop: costoInfraMes,
    empresas_activas_actuales: nEmpresasActivas,
    costo_infra_por_empresa_actual_cop: costoInfraPorEmpresaActual,
    horas_diarias_ingeniero: cfg.horas_diarias_ingeniero,
    dias_habiles_mes: cfg.dias_habiles_mes,
    horas_mes: horasMes,
    valor_hora_cop: cfg.valor_hora_ingeniero_cop,
    costo_horas_ingenieria_mes_cop: costoHorasIngenieriaMes,
    costo_total_ecosistema_cop: costoTotalEcosistema,
    empresas_objetivo_escala: cfg.empresas_objetivo_escala,
    costo_base_escala_25_empresas_cop: costoBaseEscala25,
    capacidad_bd_mb: cfg.capacidad_bd_mb,
    bd_total_mb: round4(Number(bdTotalMb) || 0),
    costo_infra_por_dato_cop: costoInfraPorDato,
    costo_hora_repartido_por_dato_cop: costoHoraRepartidoPorDato,
    costo_por_mb_capacidad_cop: costoPorMbCapacidad,
    costo_por_kb_capacidad_cop: costoPorKbCapacidad,
  };

  const tablasLimpias = tablasRaw.map((t) => ({
    tabla: String(t.tabla || ""),
    filas_ciclo: Math.max(0, Number(t.filas_ciclo) || 0),
    filas_acumuladas: Math.max(0, Number(t.filas_acumuladas) || 0),
    bytes_por_fila: round4(Number(t.bytes_por_fila) || 0),
    kb_ciclo: round2(Number(t.kb_ciclo) || 0),
    kb_acumulados: round2(Number(t.kb_acumulados) || 0),
  }));

  const allocC1 = distribuirProporcionalExacto(
    tablasLimpias,
    (t) => t.filas_ciclo,
    c1,
  );
  const allocC2 = distribuirProporcionalExacto(
    tablasLimpias,
    (t) => t.kb_ciclo,
    c2,
  );
  const proporcionPropioC3 =
    mbAcumuladosTotal > 0 ? mbAcumuladosPropios / mbAcumuladosTotal : 0;
  const c3Propio = round2(c3 * proporcionPropioC3);
  const allocC3 = distribuirProporcionalExacto(
    tablasLimpias,
    (t) => t.kb_acumulados,
    c3Propio,
  );

  const desglosePorTabla = tablasLimpias.map((t, idx) => ({
    ...t,
    costo_filas_ciclo_cop: allocC1[idx],
    costo_kb_ciclo_cop: allocC2[idx],
    costo_acumulado_cop: allocC3[idx],
    costo_estimado_cop: round2(allocC1[idx] + allocC2[idx]),
  }));

  const componentesSuma = [
    {
      key: "base_fija",
      label: "Base fija mensual",
      consumo_texto: "Plataforma, soporte y mantenimiento base",
      peso_pct: 0,
      ratio_pct: 100,
      valor_cop: base,
    },
    {
      key: "actividad_ciclo",
      label: "Actividad del ciclo en BD",
      consumo_texto: `${formatNumeroEsCo(filasCicloTotal, 0)} de ${formatNumeroEsCo(cfg.estandar_filas_ciclo, 0)} filas`,
      peso_pct: 42,
      ratio_pct: round2(ratio1 * 100),
      valor_cop: c1,
    },
    {
      key: "peso_kb_ciclo",
      label: "Peso real de datos del ciclo",
      consumo_texto: `${formatNumeroEsCo(kbCicloTotal, 2)} de ${formatNumeroEsCo(cfg.estandar_kb_ciclo, 0)} KB`,
      peso_pct: 18,
      ratio_pct: round2(ratio2 * 100),
      valor_cop: c2,
    },
    {
      key: "almacenamiento_acumulado",
      label: "Almacenamiento acumulado en BD",
      consumo_texto: `${formatNumeroEsCo(mbAcumuladosTotal, 2)} de ${formatNumeroEsCo(cfg.estandar_mb_acumulado, 0)} MB`,
      peso_pct: 22,
      ratio_pct: round2(ratio3 * 100),
      valor_cop: c3,
    },
    {
      key: "cuota_veronica",
      label: "Cuota compartida de Verónica IA",
      consumo_texto: `${formatNumeroEsCo(kbVeronicaProrrateado, 2)} KB (${formatNumeroEsCo(filasVeronicaProrrateadas, 0)} filas / ${nEmpresasActivas} emp.)`,
      peso_pct: 8,
      ratio_pct: round2(ratio4 * 100),
      valor_cop: c4,
    },
    {
      key: "estructura_extra",
      label: "Estructura operativa extra",
      consumo_texto: `${sucExtra} suc., ${cajExtra} caja(s), ${almExtra} alm., ${usrExtra} usr. extra`,
      peso_pct: 10,
      ratio_pct: round2(ratio5 * 100),
      valor_cop: c5,
    },
  ];

  const indicadores = componentesSuma.slice(1).map((comp) => ({
    key: comp.key,
    label: comp.label,
    consumoTexto: comp.consumo_texto,
    pesoPct: comp.peso_pct,
    porcentajeEstandar: comp.ratio_pct,
    aporteIndicePct: round2((comp.valor_cop / (rangoCop || 100000)) * 100),
    aporteCopExacto: comp.valor_cop,
  }));

  return {
    metodo_calculo: "consumo_real_bd_v2",
    pisoCop,
    techoCop,
    rangoCop,
    indiceDecimal,
    indicePct,
    adicionalExacto,
    tarifaMensualCop,
    nivelFlujo,
    componentes_suma: componentesSuma,
    indicadores,
    desglose_por_tabla: desglosePorTabla,
    veronica_kb_prorrateado: kbVeronicaProrrateado,
    veronica_mb_prorrateado: mbVeronicaProrrateado,
    veronica_filas_prorrateadas: filasVeronicaProrrateadas,
    empresas_activas_count: nEmpresasActivas,
    costos_operacion: costosAuditoria,
    estandares_usados: {
      estandar_filas_ciclo: cfg.estandar_filas_ciclo,
      estandar_kb_ciclo: cfg.estandar_kb_ciclo,
      estandar_mb_acumulado: cfg.estandar_mb_acumulado,
      estandar_mb_veronica: cfg.estandar_mb_veronica,
    },
    metricas: {
      ventasMes: vMes,
      cierresMes: cMes,
      filasCicloTotal,
      filasAcumuladasTotal,
      kbCicloTotal,
      mbAcumuladosPropios,
      mbVeronicaProrrateado,
      mbAcumuladosTotal,
      sucursalesTotal: sucTot,
      sucursalesExtra: sucExtra,
      cajasTotal: cajTot,
      cajasExtra: cajExtra,
      almacenesTotal: almTot,
      almacenesExtra: almExtra,
      usuariosTotal: usrTot,
      usuariosExtra: usrExtra,
    },
    formulaTexto: `M = ${formatCOP(base, { incluirCentavos: true })} + ${formatCOP(c1, { incluirCentavos: true })} + ${formatCOP(c2, { incluirCentavos: true })} + ${formatCOP(c3, { incluirCentavos: true })} + ${formatCOP(c4, { incluirCentavos: true })} + ${formatCOP(c5, { incluirCentavos: true })} = ${formatCOP(tarifaMensualCop, { incluirCentavos: true })} COP`,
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

export function calcularCotizacionPlan(tarifaMensualM, planKey = "mensual") {
  const plan = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const m = Math.min(
    MAX_TARIFA_COP,
    Math.max(MIN_TARIFA_COP, round2(Number(tarifaMensualM) || MIN_TARIFA_COP)),
  );
  const subtotalSinDescuento = round2(m * plan.meses);
  const totalCop = plan.calcularTotal(m);
  const descuentoCop = round2(Math.max(0, subtotalSinDescuento - totalCop));
  const equivalenteMensual = round2(totalCop / plan.meses);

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

export function calcularCoberturaPlan(
  fechaBase = new Date(),
  planKey = "mensual",
) {
  const plan = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const co = obtenerFechaColombia(fechaBase);
  const target = shiftYearMonth(co.year, co.month, plan.meses);

  const proximoCorte = formatYmd(target.year, target.month, 20);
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
  return (
    String(suscripcion.pagado_hasta).slice(0, 10) >=
    String(fechaCorteStr).slice(0, 10)
  );
}

export function calcularFacturacionEmpresasCiclo({
  empresasRaw = [],
  ventasAll = [],
  sucursalesAll = [],
  suscripcionesMap = new Map(),
  metricasBd = null,
  costosOperacion = null,
  fechaReferencia = new Date(),
}) {
  const ventana = calcularVentanaCiclo20a20(fechaReferencia);
  const bdEmpMap = new Map();
  if (Array.isArray(metricasBd?.empresas)) {
    for (const item of metricasBd.empresas) {
      if (item?.id_empresa) bdEmpMap.set(Number(item.id_empresa), item);
    }
  }
  const costosResueltos =
    costosOperacion || metricasBd?.costos_operacion || null;
  const empresasActivasCount =
    Number(metricasBd?.empresas_activas_count) ||
    Math.max(1, empresasRaw.length);

  return empresasRaw.map((emp) => {
    const idEmp = Number(emp.id);
    const susc = suscripcionesMap.get(idEmp) || null;
    const empBd = bdEmpMap.get(idEmp) || null;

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

    const fechasCandidatas = [];
    if (susc?.fecha_inicio_servicio) {
      const t = new Date(
        `${susc.fecha_inicio_servicio}T00:00:00-05:00`,
      ).getTime();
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
      metricasBdEmpresa: empBd,
      veronicaCompartida: metricasBd?.veronica_compartida || null,
      costosOperacion: costosResueltos,
      empresasActivasCount,
      bdTotalMb: Number(metricasBd?.bd_total_mb || 0),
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
    const descuentoCop = esMesGratis
      ? descuentoMesGratis
      : cotizacion.descuentoCop;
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
      fechaCreacionStr: formatDateOnly(
        obtenerFechaColombia(fechaCreacionDate).fechaStr,
      ),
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
      filasCicloCount: calculo.metricas.filasCicloTotal,
      kbCicloTotal: calculo.metricas.kbCicloTotal,
      mbAcumuladosTotal: calculo.metricas.mbAcumuladosTotal,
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

export function explicarDesgloseTransparente(factura, nombreEmpresa = "") {
  const d = factura?.desglose_json || factura?.desglose || {};
  const pIni = formatDateOnly(factura?.periodo_inicio || d.periodoInicio);
  const pFin = formatDateOnly(factura?.periodo_fin || d.periodoFin);
  const mesFacturado =
    factura?.mes_facturado ||
    d.mesFacturadoNombre ||
    factura?.periodo_clave ||
    "Período actual";
  const tarifaM = round2(
    factura?.tarifa_mensual_cop ?? d.tarifaMensualCop ?? MIN_TARIFA_COP,
  );
  const planKey = factura?.plan || "mensual";
  const planInfo = PLANES_SUSCRIPCION[planKey] || PLANES_SUSCRIPCION.mensual;
  const totalCop = round2(factura?.total_cop ?? tarifaM);

  if (d.metodo_calculo === "transicion_dic20_legacy") {
    const lineasLegacy = [
      `📊 Transparencia de tu factura ${factura?.numero_factura || ""}${nombreEmpresa ? ` (${nombreEmpresa})` : ""}`,
      `🗓️ Mes facturado: ${mesFacturado} (período ${pIni} al ${pFin})`,
      "",
      "Esta factura fue emitida y enviada el 20/12/2026 con el cierre de transición anterior y corresponde al período facturado:",
      `• Clasificación medida el 20/12/2026: ${d.nivelFlujo || "Flujo comercial"}`,
    ];
    if (d.ventasLegacy !== undefined) {
      lineasLegacy.push(
        `• Actividad registrada en esa factura: ${d.ventasLegacy} ventas | ${d.productosLegacy ?? 0} productos | ${d.cierresLegacy ?? 0} turnos de caja`,
      );
    }
    lineasLegacy.push(
      `• TOTAL FACTURA (${mesFacturado}): ${formatCOP(totalCop, { incluirCentavos: true })} COP`,
      "",
      "✨ Buena noticia para tu próximo ciclo: desde el 21/12/2026 ya rige el nuevo rango de $ 100.000 a $ 200.000 COP calculado al centavo sobre el consumo real de todas las tablas de base de datos.",
    );
    return lineasLegacy.join("\n");
  }

  const componentes = Array.isArray(d.componentes_suma)
    ? d.componentes_suma
    : [];
  const tablas = Array.isArray(d.desglose_por_tabla)
    ? d.desglose_por_tabla
    : [];
  const costos = d.costos_operacion || {};
  const metricas = d.metricas || {};
  const correccion = d.correccion_factura || null;

  const lineas = [
    `📊 Transparencia exacta de tu factura ${factura?.numero_factura || ""}${nombreEmpresa ? ` (${nombreEmpresa})` : ""}`,
    `🗓️ Mes facturado: ${mesFacturado} (ciclo real medido del ${pIni} al ${pFin})`,
    "💡 Nuevo rango oficial SoftCreate POS: desde $ 100.000,00 hasta $ 200.000,00 COP, calculado al centavo según el consumo real de tu negocio en la base de datos.",
  ];

  if (correccion?.aplicada) {
    lineas.push(
      `✨ Corrección favorable aplicada: antes ${formatCOP(correccion.total_anterior_cop, { incluirCentavos: true })} → ahora ${formatCOP(correccion.total_nuevo_cop, { incluirCentavos: true })} (ahorras ${formatCOP(correccion.ahorro_cop, { incluirCentavos: true })} COP).`,
    );
  }

  const tablasActivas = tablas
    .filter((t) => Number(t.filas_ciclo) > 0 || Number(t.filas_acumuladas) > 0)
    .sort(
      (a, b) =>
        Number(b.filas_ciclo) - Number(a.filas_ciclo) ||
        Number(b.kb_acumulados) - Number(a.kb_acumulados),
    );

  if (tablasActivas.length > 0) {
    lineas.push("", "1️⃣ Consumo real en tus tablas de base de datos:");
    const principales = tablasActivas.slice(0, 8);
    for (const t of principales) {
      const costoParte =
        Number(t.costo_estimado_cop) > 0
          ? ` → aporte ciclo ${formatCOP(t.costo_estimado_cop, { incluirCentavos: true })}`
          : "";
      lineas.push(
        `• ${t.tabla}: ${formatNumeroEsCo(t.filas_ciclo, 0)} filas en el ciclo (${formatNumeroEsCo(t.kb_ciclo, 2)} KB) | ${formatNumeroEsCo(t.filas_acumuladas, 0)} acumuladas (${formatNumeroEsCo(t.kb_acumulados, 2)} KB)${costoParte}`,
      );
    }
    if (tablasActivas.length > 8) {
      const resto = tablasActivas.slice(8);
      const restoFilasCiclo = resto.reduce(
        (a, r) => a + Number(r.filas_ciclo || 0),
        0,
      );
      const restoFilasAcum = resto.reduce(
        (a, r) => a + Number(r.filas_acumuladas || 0),
        0,
      );
      const restoKbAcum = resto.reduce(
        (a, r) => a + Number(r.kb_acumulados || 0),
        0,
      );
      lineas.push(
        `• Otras ${resto.length} tablas del sistema: ${formatNumeroEsCo(restoFilasCiclo, 0)} filas ciclo | ${formatNumeroEsCo(restoFilasAcum, 0)} acumuladas (${formatNumeroEsCo(restoKbAcum, 2)} KB)`,
      );
    }
  }

  const veroKb = Number(d.veronica_kb_prorrateado ?? 0);
  const veroFilas = Number(d.veronica_filas_prorrateadas ?? 0);
  const nEmp = Number(
    d.empresas_activas_count ?? costos.empresas_activas_actuales ?? 4,
  );
  lineas.push(
    "",
    "2️⃣ Cuota prorrateada de las tablas compartidas de Verónica IA:",
    `• Tu cuota (${1}/${nEmp} de empresas activas): ${formatNumeroEsCo(veroKb, 2)} KB y ${formatNumeroEsCo(veroFilas, 0)} registros compartidos (conocimiento, historial WhatsApp, validaciones y facturas).`,
  );

  const cAnti = Number(
    costos.antigravity_cop ?? COSTOS_OPERACION_DEFAULT.costo_antigravity_cop,
  );
  const cBd = Number(
    costos.datos_bd_cop ?? COSTOS_OPERACION_DEFAULT.costo_datos_bd_cop,
  );
  const cGreen = Number(
    costos.greenapi_cop ?? COSTOS_OPERACION_DEFAULT.costo_greenapi_cop,
  );
  const cInfra = Number(
    costos.costo_infraestructura_mes_cop ?? cAnti + cBd + cGreen,
  );
  const gInst = Number(
    costos.greenapi_instancias ?? COSTOS_OPERACION_DEFAULT.greenapi_instancias,
  );
  const gUsd = Number(
    costos.greenapi_costo_usd_instancia ??
      COSTOS_OPERACION_DEFAULT.greenapi_costo_usd_instancia,
  );
  const horasMes = Number(costos.horas_mes ?? 110);
  const valorHora = Number(costos.valor_hora_cop ?? 25000);
  const costoMb = Number(costos.costo_por_mb_capacidad_cop ?? 180);
  const costoDato = Number(costos.costo_infra_por_dato_cop ?? 0);

  lineas.push(
    "",
    "3️⃣ Referencia transparente de costos reales del ecosistema:",
    `• Infraestructura mensual: Antigravity ${formatCOP(cAnti)} + Base de datos ~${formatCOP(cBd)} + Green API (${gInst}x$${formatNumeroEsCo(gUsd, 0)} USD) ~${formatCOP(cGreen)} = ${formatCOP(cInfra)}/mes.`,
    `• Ingeniería y soporte: ${formatNumeroEsCo(horasMes, 0)} h/mes a ${formatCOP(valorHora)}/h repartidas a escala entre empresas activas (costo ref. BD: ${formatCOP(costoMb)}/MB · infra por dato de tu ciclo: ${formatCOP(costoDato, { incluirCentavos: true })}).`,
  );

  if (componentes.length >= 6) {
    const byKey = new Map(componentes.map((c) => [c.key, c]));
    const vBase = round2(byKey.get("base_fija")?.valor_cop ?? MIN_TARIFA_COP);
    const vAct = round2(byKey.get("actividad_ciclo")?.valor_cop ?? 0);
    const vKb = round2(byKey.get("peso_kb_ciclo")?.valor_cop ?? 0);
    const vMb = round2(byKey.get("almacenamiento_acumulado")?.valor_cop ?? 0);
    const vVero = round2(byKey.get("cuota_veronica")?.valor_cop ?? 0);
    const vEst = round2(byKey.get("estructura_extra")?.valor_cop ?? 0);
    const sumaM = round2(vBase + vAct + vKb + vMb + vVero + vEst);

    const filasCiclo = Number(metricas.filasCicloTotal ?? 0);
    const kbCiclo = Number(metricas.kbCicloTotal ?? 0);
    const mbTotal = Number(metricas.mbAcumuladosTotal ?? 0);
    const sucEx = Number(metricas.sucursalesExtra ?? 0);
    const cajEx = Number(metricas.cajasExtra ?? 0);
    const almEx = Number(metricas.almacenesExtra ?? 0);
    const usrEx = Number(metricas.usuariosExtra ?? 0);

    lineas.push(
      "",
      "4️⃣ Suma exacta línea por línea al centavo:",
      `• Base fija mensual: ${formatCOP(vBase, { incluirCentavos: true })}`,
      `• + Actividad del ciclo (${formatNumeroEsCo(filasCiclo, 0)} filas en todas las tablas): ${formatCOP(vAct, { incluirCentavos: true })}`,
      `• + Peso real de datos del ciclo (${formatNumeroEsCo(kbCiclo, 2)} KB): ${formatCOP(vKb, { incluirCentavos: true })}`,
      `• + Almacenamiento acumulado en BD (${formatNumeroEsCo(mbTotal, 2)} MB): ${formatCOP(vMb, { incluirCentavos: true })}`,
      `• + Cuota compartida de Verónica IA (${formatNumeroEsCo(veroKb, 2)} KB): ${formatCOP(vVero, { incluirCentavos: true })}`,
      `• + Estructura extra (${sucEx} suc. / ${cajEx} caja(s) / ${almEx} alm. / ${usrEx} usr. extra): ${formatCOP(vEst, { incluirCentavos: true })}`,
    );

    if (factura?.es_mes_gratis) {
      lineas.push(
        `= Tarifa mensual calculada (M): ${formatCOP(sumaM, { incluirCentavos: true })} COP`,
        `🎁 Beneficio Primer Mes Gratis (-100%): - ${formatCOP(sumaM, { incluirCentavos: true })} COP`,
        `= TOTAL DE TU FACTURA: $ 0,00 COP`,
      );
    } else if (planKey !== "mensual") {
      lineas.push(
        `= Tarifa mensual calculada (M): ${formatCOP(sumaM, { incluirCentavos: true })} COP`,
        `📦 Plan ${planInfo.nombre} (${planInfo.etiquetaDescuento} · ${planInfo.formulaDescripcion})`,
        `= TOTAL DE TU FACTURA: ${formatCOP(totalCop, { incluirCentavos: true })} COP`,
      );
    } else {
      lineas.push(
        `= TOTAL DE TU FACTURA: ${formatCOP(sumaM, { incluirCentavos: true })} COP`,
      );
    }
  } else {
    const indicadores = Array.isArray(d.indicadores) ? d.indicadores : [];
    const indicePct = d.indicePct ?? 0;
    lineas.push("", "4️⃣ Detalle del cálculo:");
    for (const ind of indicadores) {
      lineas.push(
        `• ${ind.label} (peso ${ind.pesoPct}%): aporte ${formatCOP(ind.aporteCopExacto ?? 0, { incluirCentavos: true })}`,
      );
    }
    lineas.push(
      `🧮 Índice total (I): ${indicePct}%`,
      `= TOTAL DE TU FACTURA: ${formatCOP(totalCop, { incluirCentavos: true })} COP`,
    );
  }

  if (!factura?.es_mes_gratis && totalCop > 0) {
    const pesoEntero = Math.ceil(totalCop);
    lineas.push(
      "",
      `💳 Nota práctica para pago: si transfieres por Nequi o Corresponsal Bancolombia (que solo admiten pesos enteros sin centavos), puedes transferir redondeando al peso entero (ej. ${formatCOP(pesoEntero)} COP) y nuestro sistema lo valida y salda automáticamente en $ 0.`,
    );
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
  const planInfo =
    PLANES_SUSCRIPCION[emp.planFacturado || "mensual"] ||
    PLANES_SUSCRIPCION.mensual;
  const esTransicionLegacy =
    emp.desglose?.metodo_calculo === "transicion_dic20_legacy";

  if (emp.esMesGratis) {
    const extraPlanNuevo =
      emp.planSolicitadoPostGratis && emp.planSolicitadoPostGratis !== "mensual"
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
      `• Consumo estimado del mes (${emp.indiceConsumoPct}%): ${formatCOP(emp.tarifaMensualCalculada, { incluirCentavos: true })} COP`,
      `• Descuento de bienvenida (-100%): - ${formatCOP(emp.descuentoMesGratis, { incluirCentavos: true })} COP`,
      "• TOTAL A PAGAR ESTE MES: $ 0,00 COP ✅",
      extraPlanNuevo,
      "",
      "Si tienes dudas de cómo usar SoftCreate POS o quieres conocer nuestros planes con descuento (Trimestral -5%, Semestral -10%, Anual -16,7%), escríbeme por aquí 💜",
    ]
      .filter((l) => l !== "")
      .join("\n");
  }

  if (tipoEvento === "correccion_favorable") {
    const corr = emp.desglose?.correccion_factura || {};
    const comp = Array.isArray(emp.desglose?.componentes_suma)
      ? emp.desglose.componentes_suma
      : [];
    const lineasSuma = comp.map((c, idx) =>
      idx === 0
        ? `• ${c.label}: ${formatCOP(c.valor_cop, { incluirCentavos: true })}`
        : `• + ${c.label}: ${formatCOP(c.valor_cop, { incluirCentavos: true })}`,
    );
    const pesoEntero = Math.ceil(Number(emp.totalAPagar || 0));
    return [
      `✨ CORRECCIÓN FAVORABLE DE FACTURA — MES DE ${mesFacturado.toUpperCase()} 📄`,
      "",
      `Hola, ${emp.nombre} 👋 Soy Verónica (Vero) de SoftCreate.`,
      `Tenemos una excelente noticia: actualizamos nuestro motor de tarifas al nuevo rango de $ 100.000 a $ 200.000 COP basado en tu consumo real de base de datos, y aplicamos una corrección favorable en tu factura pendiente ${numeroFactura} (${pIni} al ${pFin}).`,
      "",
      "📉 RESUMEN DE TU CORRECCIÓN:",
      ...(corr.total_anterior_cop
        ? [
            `• Valor anterior: ${formatCOP(corr.total_anterior_cop, { incluirCentavos: true })} COP`,
            `• Nuevo total exacto: ${formatCOP(emp.totalAPagar, { incluirCentavos: true })} COP`,
            `• Ahorro directo a tu favor: ${formatCOP(corr.ahorro_cop, { incluirCentavos: true })} COP ✅`,
          ]
        : [
            `• Nuevo total exacto: ${formatCOP(emp.totalAPagar, { incluirCentavos: true })} COP`,
          ]),
      "",
      ...(lineasSuma.length > 0
        ? [
            "🧮 DESGLOSE EXACTO AL CENTAVO:",
            ...lineasSuma,
            `= TOTAL A PAGAR: ${formatCOP(emp.totalAPagar, { incluirCentavos: true })} COP`,
            "",
          ]
        : []),
      "🏦 MEDIOS DE PAGO AUTORIZADOS:",
      `• Nequi / Corresponsal Bancolombia (Depósito/Recarga a Nequi): ${nequiDestino} (titular Johan Calderón)`,
      `• Nota Nequi/Corresponsal: puedes transferir redondeando al peso entero (${formatCOP(pesoEntero)} COP) y se salda en $ 0 automáticamente.`,
      "• Efectivo: Entrega personal (avísame aquí para validarlo con Johan Calderón)",
      "",
      "📸 Adjunto tu nueva factura corregida en PDF. Cuando pagues, envíame la foto del comprobante por este chat para sellarla como PAGADO. Si quieres ver tabla por tabla cómo se calculó, pregúntame aquí mismo 💜",
    ].join("\n");
  }

  if (tipoEvento === "aviso_limite_dia_1") {
    return [
      "⚠️ FECHA LÍMITE DE PAGO HOY DÍA 1 — ÚLTIMAS 24 HORAS ⚠️",
      "",
      `Hola, ${emp.nombre} 👋 Te escribe Verónica (Vero) de SoftCreate.`,
      `Hoy día 1 del mes es tu fecha límite de pago para la factura ${numeroFactura} correspondiente al mes de ${mesFacturado} (${pIni} al ${pFin}).`,
      "",
      `• Saldo pendiente: ${formatCOP(emp.totalAPagar, { incluirCentavos: true })} COP`,
      "• Aviso de corte: Tienes 24 horas para pagar y enviarme el soporte por este chat, o tu servicio será cortado automáticamente mañana día 2.",
      "",
      "🏦 MEDIOS DE PAGO AUTORIZADOS:",
      `• Nequi / Corresponsal: ${nequiDestino}`,
      "• Efectivo: Pago presencial (escríbeme aquí los datos para confirmarlo con Johan Calderón)",
      "",
      "📸 Envíame la foto de tu comprobante por este mismo chat para validarlo al instante y enviarte tu factura con sello de PAGADO.",
    ].join("\n");
  }

  if (
    tipoEvento === "corte_servicio_dia_2" ||
    tipoEvento === "alerta_suspension_dia_2"
  ) {
    return [
      "⛔ CORTE AUTOMÁTICO DEL SERVICIO — DÍA 2 ⛔",
      "",
      `Hola, ${emp.nombre} 👋 Te escribe Verónica (Vero) de SoftCreate.`,
      `La fecha límite de pago (día 1) venció y hoy día 2 tu acceso a SoftCreate POS quedó bloqueado temporalmente por la factura ${numeroFactura} del mes de ${mesFacturado} (${pIni} al ${pFin}).`,
      "",
      `• Saldo pendiente: ${formatCOP(emp.totalAPagar, { incluirCentavos: true })} COP`,
      "• Reactivación inmediata: Apenas realices el pago y me envíes la foto del comprobante aquí, el sistema se desbloquea automáticamente en vivo sin cerrar sesión.",
      "",
      "🏦 MEDIOS DE PAGO AUTORIZADOS:",
      `• Nequi / Corresponsal: ${nequiDestino}`,
      "• Efectivo: Pago presencial (escríbeme aquí para confirmarlo con Johan Calderón)",
      "",
      "📸 Envíame tu comprobante por este chat para reactivar tu sistema al instante.",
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
          `• Base mensual (M): ${formatCOP(emp.tarifaMensualCalculada, { incluirCentavos: true })} COP`,
          `• Ahorro aplicado: - ${formatCOP(emp.descuentoCop, { incluirCentavos: true })} COP`,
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
    ? "✨ Nota: Desde el 21/12/2026 ya aplica el nuevo rango de $ 100.000 a $ 200.000 COP calculado al centavo según tu uso real de base de datos."
    : `📊 Uso real en BD del ciclo: ${formatNumeroEsCo(emp.filasCicloCount ?? emp.desglose?.metricas?.filasCicloTotal ?? emp.ventasCount ?? 0, 0)} registros | ${formatNumeroEsCo(emp.kbCicloTotal ?? emp.desglose?.metricas?.kbCicloTotal ?? 0, 2)} KB | ${formatNumeroEsCo(emp.mbAcumuladosTotal ?? emp.desglose?.metricas?.mbAcumuladosTotal ?? 0, 2)} MB acumulados.`;

  const pesoEntero = Math.ceil(Number(emp.totalAPagar || 0));

  return [
    `SOFTCREATE POS — FACTURA MES DE ${mesFacturado.toUpperCase()} 📄`,
    encabezado,
    "",
    `Hola, ${emp.nombre} 👋 Soy Verónica (Vero) de SoftCreate.`,
    `Adjunto en PDF tu factura ${numeroFactura} correspondiente al mes de ${mesFacturado} (${pIni} al ${pFin}).`,
    "",
    "💰 RESUMEN DE COBRO:",
    ...detallePlan,
    `• TOTAL A PAGAR: ${formatCOP(emp.totalAPagar, { incluirCentavos: true })} COP`,
    `• Si pagas por Nequi/Corresponsal sin centavos, puedes transferir ${formatCOP(pesoEntero)} COP.`,
    "• Fecha límite de pago: Día 1 del mes (corte automático del servicio el día 2)",
    "",
    lineaActividad,
    "",
    "🏦 MEDIOS DE PAGO AUTORIZADOS:",
    `• Nequi / Corresponsal: ${nequiDestino}`,
    "• Efectivo: Entrega personal (avísame aquí para validarlo con Johan Calderón)",
    "",
    "📸 Cuando realices el pago, envíame la foto del comprobante por este chat para validarlo automáticamente y enviarte tu factura con sello PAGADO.",
    "💬 ¿Quieres ver el desglose suma-por-suma al centavo de tu factura o ahorrar hasta 16,7% en plan Trimestral, Semestral o Anual? Pregúntame aquí mismo.",
  ].join("\n");
}

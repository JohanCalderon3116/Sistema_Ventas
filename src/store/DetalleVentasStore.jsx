import { create } from "zustand";
import {
  CalcularGananciasXEmpresa,
  ContarVentasXEmpresa,
  EditarCantidadDetalleVenta,
  EliminarDetalleVentas,
  InsertarDetalleVentas,
  MostrarDetalleVenta,
  MostrarTop10ProductosMasVenidosPorMonto,
  MostrarTop5ProductosMasVenidosPorCantidad,
  MostrarVentasAgrupadasFecha,
  SumarTotalVentasXEmpresa,
} from "../index";

function calcularTotal(items) {
  return items.reduce(
    (total, item) => total + item.precio_venta * item.cantidad,
    0,
  );
}

export const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calcularDescuento(
  total,
  { tipoDescuento = "ninguno", porcentajeDescuento = 0, montoDescuento = 0 } = {},
) {
  const base = Math.max(0, Number(total) || 0);
  if (base <= 0 || tipoDescuento === "ninguno") {
    return { valorDescuento: 0, totalAPagar: redondear(base) };
  }

  if (tipoDescuento === "porcentaje") {
    const p = Math.min(100, Math.max(0, Number(porcentajeDescuento) || 0));
    const valorDescuento = redondear(base * (p / 100));
    const totalAPagar = redondear(Math.max(0, base - valorDescuento));
    return { valorDescuento, totalAPagar };
  }

  if (tipoDescuento === "dinero") {
    const m = Math.max(0, Number(montoDescuento) || 0);
    const valorDescuento = redondear(Math.min(base, m));
    const totalAPagar = redondear(Math.max(0, base - valorDescuento));
    return { valorDescuento, totalAPagar };
  }

  return { valorDescuento: 0, totalAPagar: redondear(base) };
}

export function parsearDescuentoInput(rawInput, total = 0) {
  const texto = String(rawInput ?? "").trim();
  if (texto === "") {
    return {
      valido: true,
      tipo: "ninguno",
      valor: 0,
      valorDescuento: 0,
      error: "",
    };
  }

  const tienePorcentaje = texto.includes("%");
  const tienePesos = texto.includes("$");

  if (tienePorcentaje && tienePesos) {
    return {
      valido: false,
      tipo: "ninguno",
      valor: 0,
      valorDescuento: 0,
      error: "No mezcles % y $ en el mismo descuento",
    };
  }

  const limpio = texto.replace(/[%$\s]/g, "");

  if (limpio === "" || limpio.startsWith("-")) {
    return {
      valido: false,
      tipo: "ninguno",
      valor: 0,
      valorDescuento: 0,
      error: "Ingresa un descuento válido (ej: 10 para 10% o 5.000 para dinero)",
    };
  }

  // Miles con punto estilo Colombia (ej: 5.000, 12.500, 1.200.000, 5.000,50)
  const esMilesConPunto = /^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(limpio);
  // Miles con coma (ej: 5,000, 12,500)
  const esMilesConComa = /^[1-9]\d{0,2}(,\d{3})+(\.\d{1,2})?$/.test(limpio);
  // Número simple con o sin decimal (ej: 10, 12.5, 12,5, 500, 5000)
  const esNumeroSimple = /^\d+([.,]\d{1,2})?$/.test(limpio);

  if (!esMilesConPunto && !esMilesConComa && !esNumeroSimple) {
    return {
      valido: false,
      tipo: "ninguno",
      valor: 0,
      valorDescuento: 0,
      error: "Formato no válido (ej: 10 para 10% o 5.000 para dinero)",
    };
  }

  let numero;
  if (esMilesConPunto) {
    numero = parseFloat(limpio.replace(/\./g, "").replace(",", "."));
  } else if (esMilesConComa) {
    numero = parseFloat(limpio.replace(/,/g, ""));
  } else {
    numero = parseFloat(limpio.replace(",", "."));
  }

  if (isNaN(numero) || numero < 0) {
    return {
      valido: false,
      tipo: "ninguno",
      valor: 0,
      valorDescuento: 0,
      error: "Ingresa un número válido mayor o igual a 0",
    };
  }

  if (numero === 0) {
    return {
      valido: true,
      tipo: "ninguno",
      valor: 0,
      valorDescuento: 0,
      error: "",
    };
  }

  // Regla de reconocimiento automático:
  // - "%" explícito -> porcentaje
  // - "$" explícito, formato de miles (5.000) o número > 100 -> dinero
  // - Número entre > 0 y <= 100 sin "$" ni formato de miles -> porcentaje
  let tipo;
  if (tienePorcentaje) {
    tipo = "porcentaje";
  } else if (tienePesos || esMilesConPunto || esMilesConComa || numero > 100) {
    tipo = "dinero";
  } else {
    tipo = "porcentaje";
  }

  if (tipo === "porcentaje") {
    if (numero > 100) {
      return {
        valido: false,
        tipo: "porcentaje",
        valor: numero,
        valorDescuento: 0,
        error: "El porcentaje debe estar entre 0 y 100%",
      };
    }
    const { valorDescuento } = calcularDescuento(total, {
      tipoDescuento: "porcentaje",
      porcentajeDescuento: numero,
      montoDescuento: 0,
    });
    return {
      valido: true,
      tipo: "porcentaje",
      valor: numero,
      valorDescuento,
      error: "",
    };
  }

  if (total > 0 && numero > total) {
    return {
      valido: false,
      tipo: "dinero",
      valor: numero,
      valorDescuento: 0,
      error: "El descuento no puede superar el total de la venta",
    };
  }

  const { valorDescuento } = calcularDescuento(total, {
    tipoDescuento: "dinero",
    porcentajeDescuento: 0,
    montoDescuento: numero,
  });
  return {
    valido: true,
    tipo: "dinero",
    valor: numero,
    valorDescuento,
    error: "",
  };
}

export const useDetalleVentasStore = create((set, get) => ({
  detalleventa: [],
  parametros: {},
  cantidadVentas: 0,
  porcentajeCambio: 0,
  totalVentas: 0,
  porcentajeCambioTotal: 0,
  totalGanancias: 0,
  porcentajeCambioGanancias: 0,
  ventasAgrupadasFecha: 0,
  total: 0,
  tipoDescuento: "ninguno",
  porcentajeDescuento: 0,
  montoDescuento: 0,
  valorDescuento: 0,
  totalAPagar: 0,
  setDescuento: ({ tipo = "ninguno", valor = 0 } = {}) => {
    const total = get().total;
    const num = Number(valor) || 0;
    if (!tipo || tipo === "ninguno" || num <= 0) {
      set({
        tipoDescuento: "ninguno",
        porcentajeDescuento: 0,
        montoDescuento: 0,
        valorDescuento: 0,
        totalAPagar: redondear(total),
      });
      return;
    }

    if (tipo === "porcentaje") {
      const p = Math.min(100, Math.max(0, num));
      set({
        tipoDescuento: "porcentaje",
        porcentajeDescuento: p,
        montoDescuento: 0,
        ...calcularDescuento(total, {
          tipoDescuento: "porcentaje",
          porcentajeDescuento: p,
          montoDescuento: 0,
        }),
      });
      return;
    }

    if (tipo === "dinero") {
      const m = Math.max(0, num);
      set({
        tipoDescuento: "dinero",
        porcentajeDescuento: 0,
        montoDescuento: m,
        ...calcularDescuento(total, {
          tipoDescuento: "dinero",
          porcentajeDescuento: 0,
          montoDescuento: m,
        }),
      });
    }
  },
  setPorcentajeDescuento: (porcentaje) => {
    const p = Number(porcentaje) || 0;
    get().setDescuento({
      tipo: p > 0 ? "porcentaje" : "ninguno",
      valor: p,
    });
  },
  resetDetalleVenta: () => {
    set({
      detalleventa: [],
      total: 0,
      tipoDescuento: "ninguno",
      porcentajeDescuento: 0,
      montoDescuento: 0,
      valorDescuento: 0,
      totalAPagar: 0,
    });
  },
  mostrardetalleventa: async (p) => {
    const response = await MostrarDetalleVenta(p);
    const items = response ?? [];
    const total = calcularTotal(items);
    if (total <= 0) {
      set({
        detalleventa: items,
        total: 0,
        tipoDescuento: "ninguno",
        porcentajeDescuento: 0,
        montoDescuento: 0,
        valorDescuento: 0,
        totalAPagar: 0,
      });
      return items;
    }
    const { tipoDescuento, porcentajeDescuento, montoDescuento } = get();
    set({
      detalleventa: items,
      total,
      ...calcularDescuento(total, {
        tipoDescuento,
        porcentajeDescuento,
        montoDescuento,
      }),
    });
    return items;
  },
  insertarDetalleVentas: async (p) => {
    await InsertarDetalleVentas(p);
  },
  eliminardetalleventa: async (p) => {
    await EliminarDetalleVentas(p);
  },
  mostrarTop5ProductosMasVenidosPorCantidad: async (p) => {
    const response = await MostrarTop5ProductosMasVenidosPorCantidad(p);
    return response;
  },
  mostrarTop10ProductosMasVenidosPorMonto: async (p) => {
    const response = await MostrarTop10ProductosMasVenidosPorMonto(p);
    return response;
  },
  contarVentasXEmpresa: async (p) => {
    const response = await ContarVentasXEmpresa(p);
    const datos = response?.[0];
    set({
      cantidadVentas: datos?.total_ventas ?? 0,
      porcentajeCambio: datos?.porcentaje_cambio ?? 0,
    });
    return datos;
  },
  sumarTotalVentasXEmpresa: async (p) => {
    const response = await SumarTotalVentasXEmpresa(p);
    set({
      totalVentas: response?.total_ventas ?? 0,
      porcentajeCambioTotal: response?.porcentaje_cambio ?? 0,
    });
    return response;
  },
  calcularGananciasXEmpresa: async (p) => {
    const response = await CalcularGananciasXEmpresa(p);
    set({
      totalGanancias: response?.total_ganancias ?? 0,
      porcentajeCambioGanancias: response?.porcentaje_cambio ?? 0,
    });
    return response;
  },
  mostrarVentasAgrupadasFecha: async (p) => {
    const response = await MostrarVentasAgrupadasFecha(p);
    set({ ventasAgrupadasFecha: response ?? [] });
    return response;
  },
  editarCantidadDetalleVenta: async (p) => {
    await EditarCantidadDetalleVenta(p);
  },
}));

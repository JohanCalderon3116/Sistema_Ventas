import { create } from "zustand";
import {
  InsertarMovCaja,
  MostrarDetalleEfectivoSinVentasMovCierreCaja,
  MostrarEfectivoSinVentasMovCierreCaja,
  MostrarMovimientosCajaLive,
  MostrarMovimientosCajaXEmpresYFecha,
  MostrarMovimientosNoVentaOtrosMetodosCierre,
  MostrarVentasMetodoPagoMovCaja,
} from "../supabase/crudMovimientosCaja";

export const useMovCajaStore = create((set, get) => ({
  fechaInicio: null,
  fechaFin: null,
  setRangoFechas: (inicio, fin) => set({ fechaInicio: inicio, fechaFin: fin }),
  limpiarFechas: () => set({ fechaInicio: null, fechaFin: null }),
  totalVentasMetodoPago: 0,
  totalVentasEfectivo: 0,
  totalAnticiposAplicadosVentas: 0,
  totalAperturaCaja: 0,
  totalGastosVariosCaja: 0,
  totalIngresosVariosCaja: 0,
  totalAnticiposEfectivoCaja: 0,
  totalDevolucionesAnticiposEfectivoCaja: 0,
  totalEfectivoCajaSinVentas: 0,
  totalEfectivoTotalCaja: 0,
  montoEfectivo: 0,
  setMontoEfectivo: (p) => {
    set({ montoEfectivo: p });
  },
  updateTotalEfectivoTotalCaja: () => {
    const { totalEfectivoCajaSinVentas, totalVentasEfectivo } = get();
    const total = totalEfectivoCajaSinVentas + totalVentasEfectivo;
    set({ totalEfectivoTotalCaja: total });
  },
  setTotalEfectivoCajaSinVentas: (p) => {
    set({ totalEfectivoCajaSinVentas: p });
    get().updateTotalEfectivoTotalCaja();
  },
  setTotalVentasEfectivo: (p) => {
    set({ totalVentasEfectivo: p });
    get().updateTotalEfectivoTotalCaja();
  },
  insertarMovcaja: async (p) => {
    await InsertarMovCaja(p);
  },
  mostrarEfectivoSinVentasMovCierreCaja: async (p) => {
    const result = (await MostrarEfectivoSinVentasMovCierreCaja(p)) || [];
    const sumarTipo = (tipo) =>
      result
        .filter(
          (item) =>
            String(item.tipo_movimiento || "")
              .trim()
              .toLowerCase() === tipo,
        )
        .reduce((total, item) => total + (Number(item.monto) || 0), 0);

    const totalApertura = sumarTipo("apertura");
    const totalIngreso = sumarTipo("ingreso");
    const totalAnticiposEfectivo = sumarTipo("anticipo");
    const totalSalida = sumarTipo("salida");
    const totalDevolucionesAnticiposEfectivo = sumarTipo("devolucion_anticipo");

    set({
      totalAperturaCaja: totalApertura,
      totalIngresosVariosCaja: totalIngreso,
      totalAnticiposEfectivoCaja: totalAnticiposEfectivo,
      totalGastosVariosCaja: totalSalida,
      totalDevolucionesAnticiposEfectivoCaja:
        totalDevolucionesAnticiposEfectivo,
    });

    const totalEfectivoCajaSinVentas =
      totalApertura +
      totalIngreso +
      totalAnticiposEfectivo -
      totalSalida -
      totalDevolucionesAnticiposEfectivo;
    get().setTotalEfectivoCajaSinVentas(totalEfectivoCajaSinVentas);
    return result;
  },
  mostrarDetalleEfectivoSinVentasMovCierreCaja: async (p) => {
    const respone = await MostrarDetalleEfectivoSinVentasMovCierreCaja(p);
    return respone;
  },
  mostrarMovimientosNoVentaOtrosMetodosCierre: async (p) => {
    const response = await MostrarMovimientosNoVentaOtrosMetodosCierre(p);
    return response;
  },
  mostrarVentasMetodoPagoMovCaja: async (p) => {
    const result = (await MostrarVentasMetodoPagoMovCaja(p)) || [];
    const totalMonto = result.reduce(
      (total, item) => total + (Number(item.monto) || 0),
      0,
    );
    const totalEfectivo = result
      .filter(
        (item) =>
          String(item.metodo_pago || "")
            .trim()
            .toLowerCase() === "efectivo",
      )
      .reduce((total, item) => total + (Number(item.monto) || 0), 0);
    const totalAnticiposAplicados = result
      .filter(
        (item) =>
          String(item.metodo_pago || "")
            .trim()
            .toLowerCase() === "anticipo aplicado",
      )
      .reduce((total, item) => total + (Number(item.monto) || 0), 0);
    set({
      totalVentasMetodoPago: totalMonto,
      totalAnticiposAplicadosVentas: totalAnticiposAplicados,
    });
    get().setTotalVentasEfectivo(totalEfectivo);
    return result;
  },
  mostrarMovimentosCajaLive: async (p) => {
    const response = await MostrarMovimientosCajaLive(p);
    return response;
  },
  mostrarMovimientosCajaXEmpresYFecha: async (p) => {
    const response = await MostrarMovimientosCajaXEmpresYFecha(p);
    return response;
  },
}));

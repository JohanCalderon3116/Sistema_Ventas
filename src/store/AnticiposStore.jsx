import { create } from "zustand";
import {
  AplicarAnticipoVenta,
  DevolverAnticipoCliente,
  MostrarAnticiposPorEmpresa,
  MostrarMovimientosAnticipos,
  RegistrarAnticipoCliente,
} from "../supabase/crudAnticipos";

export const useAnticiposStore = create((set) => ({
  statePantallaAnticipos: false,
  setStatePantallaAnticipos: (p) => set({ statePantallaAnticipos: p }),
  tabActiva: "registrar",
  setTabActiva: (p) => set({ tabActiva: p }),
  buscador: "",
  setBuscador: (p) => set({ buscador: p }),
  buscadorMovimientos: "",
  setBuscadorMovimientos: (p) => set({ buscadorMovimientos: p }),
  tipoMovimientoFiltro: "todos",
  setTipoMovimientoFiltro: (p) => set({ tipoMovimientoFiltro: p }),
  clienteFiltroId: null,
  setClienteFiltroId: (p) => set({ clienteFiltroId: p }),
  fechaInicio: null,
  fechaFin: null,
  setRangoFechas: (inicio, fin) => set({ fechaInicio: inicio, fechaFin: fin }),
  limpiarFechas: () => set({ fechaInicio: null, fechaFin: null }),
  dataAnticipos: [],
  dataMovimientosAnticipos: [],
  anticipoItemSelect: null,
  setAnticipoItemSelect: (p) => set({ anticipoItemSelect: p }),
  mostrarAnticiposPorEmpresa: async (p) => {
    const response = await MostrarAnticiposPorEmpresa(p);
    set({ dataAnticipos: response });
    return response;
  },
  mostrarMovimientosAnticipos: async (p) => {
    const response = await MostrarMovimientosAnticipos(p);
    set({ dataMovimientosAnticipos: response });
    return response;
  },
  registrarAnticipoCliente: async (p) => {
    return await RegistrarAnticipoCliente(p);
  },
  devolverAnticipoCliente: async (p) => {
    return await DevolverAnticipoCliente(p);
  },
  aplicarAnticipoVenta: async (p) => {
    return await AplicarAnticipoVenta(p);
  },
}));

import { create } from "zustand";
import {
  EditarImpresoras,
  MostrarImpresorasXCaja,
} from "../supabase/crudImpresoras";
import { listarImpresorasQZ, verificarConexionQZ } from "../utils/qzPrinter";

const IMPRESORA_POR_DEFECTO = {
  name: "Seleccione una impresora",
};

export const useImpresorasStore = create((set) => ({
  dataImpresorasXCaja: null,
  selectImpresora: IMPRESORA_POR_DEFECTO,
  setSelectImpresora: (p) => {
    set({ selectImpresora: p || IMPRESORA_POR_DEFECTO });
  },
  statePrintDirecto: false,
  setStatePrintDirecto: (valor) => {
    set((state) => ({
      statePrintDirecto:
        typeof valor === "boolean" ? valor : !state.statePrintDirecto,
    }));
  },
  qzConectado: false,
  setQzConectado: (conectado) => {
    set({ qzConectado: Boolean(conectado) });
  },
  verificarEstadoQZ: async () => {
    const resultado = await verificarConexionQZ();
    set({ qzConectado: Boolean(resultado?.conectado) });
    return resultado;
  },
  mostrarListaImpresoras: async () => {
    const lista = await listarImpresorasQZ();
    return lista;
  },
  editarImpresoras: async (p) => {
    const actualizada = await EditarImpresoras(p);
    if (actualizada) {
      set({
        dataImpresorasXCaja: actualizada,
        statePrintDirecto: Boolean(actualizada.state),
        selectImpresora:
          actualizada.name && actualizada.name !== "-"
            ? { id: actualizada.name, name: actualizada.name }
            : IMPRESORA_POR_DEFECTO,
      });
    }
    return actualizada;
  },
  mostrarImpresorasXCaja: async (p) => {
    const response = await MostrarImpresorasXCaja(p);
    const nombreValido =
      response?.name && response.name !== "-" ? response.name : null;
    set({
      dataImpresorasXCaja: response,
      statePrintDirecto: Boolean(response?.state),
      selectImpresora: nombreValido
        ? { id: nombreValido, name: nombreValido }
        : IMPRESORA_POR_DEFECTO,
    });
    return response;
  },
}));

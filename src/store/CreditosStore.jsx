import { create } from "zustand";
import {
  BuscarCreditos,
  DeleteCreditos,
  InsertarCredito,
  MostrarCreditos,
  ObtenerCreditoPorId,
  UpdateCreditos,
} from "../supabase/crudCreditos";

export const useCreditosStore = create((set) => ({
  datacreditos: [],
  buscador: "",
  setBuscador: (p) => {
    set({ buscador: p });
  },
  creditosItemSelect: null,
  setCreditosItemSelect: (p) => {
    set({ creditosItemSelect: p });
  },
  observacionCredito: "",
  setObservacionCredito: (p) => {
    set({ observacionCredito: p });
  },
  resetCreditoVenta: () => {
    set({
      creditosItemSelect: null,
      observacionCredito: "",
      buscador: "",
    });
  },
  insertarCredito: async (p) => {
    const response = await InsertarCredito(p);
    return response;
  },
  mostrarCreditos: async (p) => {
    const response = await MostrarCreditos(p);
    set((state) => {
      const actual = state.creditosItemSelect;
      const actualizado =
        actual && !Array.isArray(actual) && actual.id
          ? response.find((item) => item.id === actual.id) || null
          : null;
      return {
        datacreditos: response,
        creditosItemSelect: actualizado,
      };
    });
    return response;
  },
  buscarCreditos: async (p) => {
    const response = await BuscarCreditos(p);
    set({ datacreditos: response });
    return response;
  },
  obtenerCreditoPorId: async (id) => {
    const response = await ObtenerCreditoPorId(id);
    return response;
  },
  updateCreditos: async (p) => {
    await UpdateCreditos(p);
  },
  deleteCreditos: async (p) => {
    await DeleteCreditos(p);
  },
}));

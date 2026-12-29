import { create } from "zustand";
import {
  ConfirmarVenta,
  EditarComisionistaVenta,
  EliminarVenta,
  EliminarVentasIncompletas,
  InsertarVentas,
  MostrarVentaCompletaPorId,
  useClientesProveedoresStore,
  useUsuariosStore,
} from "../index";
import { toast } from "sonner";
import { useCreditosStore } from "./CreditosStore";

const initialState = {
  items: [],
  total: 0,
  idventa: 0,
  statePantallaCobro: false,
  tipocobro: "",
  stateMetodosPago: false,
  montoAnticipoAplicado: 0,
  enviarFacturaCorreo: false,
};
export const useVentasStore = create((set, get) => ({
  ...initialState,
  imprimirDirecto: false,
  porcentajeCambio: 0,
  dataventas: [],
  catidadInput: 1,
  setCantidadInput: (p) => {
    set({ catidadInput: p });
  },
  resetState: () => {
    const { selectCliPro } = useClientesProveedoresStore.getState();
    const { setUsuariosItemSelect } = useUsuariosStore.getState();
    const { resetCreditoVenta } = useCreditosStore.getState();
    selectCliPro([]);
    setUsuariosItemSelect([]);
    resetCreditoVenta();
    set(initialState);
  },
  setStatePantallaCobro: (p) =>
    set((state) => {
      if (p.data.length === 0) {
        toast.warning(
          "Creo que deberías agregar un producto. Bueno... Solo digo 😆",
        );
        return {
          state,
        };
      } else {
        return {
          statePantallaCobro: !state.statePantallaCobro,
          tipocobro: p.tipocobro,
        };
      }
    }),
  setStateMetodosPago: () =>
    set((state) => ({ stateMetodosPago: !state.stateMetodosPago })),
  restante: 0,
  setRestante: (p) => {
    set({ restante: p });
  },
  vuelto: 0,
  setVuelto: (p) => {
    set({ vuelto: p });
  },
  setMontoAnticipoAplicado: (p) => {
    set({ montoAnticipoAplicado: Math.max(0, Number(p) || 0) });
  },
  setEnviarFacturaCorreo: (p) => {
    set({ enviarFacturaCorreo: Boolean(p) });
  },
  setImprimirDirecto: (p) => {
    set({ imprimirDirecto: Boolean(p) });
  },
  valoresPago: {},
  setValoresPago: (p) => {
    set((state) => ({
      valoresPago: typeof p === "function" ? p(state.valoresPago) : p,
    }));
  },
  insertarVentas: async (p) => {
    const result = await InsertarVentas(p);
    return result;
  },
  setIdventa: (id) => set({ idventa: id }),
  eliminarventasIncompletas: async (p) => {
    await EliminarVentasIncompletas(p);
  },
  confirmarVenta: async (p) => {
    const response = await ConfirmarVenta(p);
    set({ dataventas: response });
    return response;
  },
  editarComisionistaVenta: async (p) => {
    await EditarComisionistaVenta(p);
  },
  eliminarVenta: async (p) => {
    const { resetState } = get();
    await EliminarVenta(p);
    resetState();
  },
  isTicketOpen: false,
  idVentaSeleccionada: null,

  abrirTicket: (idVenta) =>
    set({ isTicketOpen: true, idVentaSeleccionada: idVenta }),

  cerrarTicket: () => set({ isTicketOpen: false, idVentaSeleccionada: null }),

  mostrarVentaCompletaPorId: async (p) => {
    const response = await MostrarVentaCompletaPorId(p);
    return response;
  },
}));

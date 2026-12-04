import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEmpresaStore } from "../store/EmpresaStore";
import { useCreditosStore } from "../store/CreditosStore";
import { useVentasStore } from "../store/VentasStore";
import { useDetalleVentasStore } from "../store/DetalleVentasStore";
import { useFormattedDate } from "../hooks/useFormattedDate";
import { useMovimientosCreditosStore } from "../store/MovimientosCreditosStore";
import { toast } from "sonner";
import { useCierreCajaStore } from "../store/CierreCajaStore";
import { useUsuariosStore } from "../store/UsuariosStore";
import { useMovCajaStore } from "../store/MovCajaStore";
import { useMetodosPagoStore } from "../store/MetodosPagoStore";
import { MostrarVentaCompletaPorId } from "../supabase/crudVenta";
import { abrirCaja } from "../components/atomos/AbrirCajaImpresora";

export const useMostrarCreditosQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { mostrarCreditos } = useCreditosStore();
  return useQuery({
    queryKey: [
      "mostrar creditos",
      {
        id_empresa: dataempresa?.id,
      },
    ],
    queryFn: () =>
      mostrarCreditos({
        id_empresa: dataempresa?.id,
      }),
    enabled: !!dataempresa?.id,
    retry: 1,
  });
};
export const useBuscarCreditsoQueryStack = () => {
  const { buscador: buscadorCreditos, buscarCreditos } = useCreditosStore();
  const { dataempresa } = useEmpresaStore();
  return useQuery({
    queryKey: ["buscar creditos", buscadorCreditos],
    queryFn: () =>
      buscarCreditos({
        id_empresa: dataempresa?.id,
        nombres: buscadorCreditos,
      }),
    enabled: !!dataempresa?.id,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
export const useInsertarMovimientoCreditoMutationStack = ({
  onClose,
  resetFuction,
}) => {
  const queryClient = useQueryClient();
  const { creditosItemSelect } = useCreditosStore();
  const { idventa } = useVentasStore();
  const { totalAPagar } = useDetalleVentasStore();
  const { insertarMovimientosCreditos } = useMovimientosCreditosStore();
  const fecha = useFormattedDate();
  const insertar = async (data) => {
    const p = {
      id_credito: creditosItemSelect?.id,
      id_venta: idventa,
      tipo_movimiento: "venta",
      valor: totalAPagar,
      observacion: data.observacion,
      fecha_movimiento: fecha,
    };
    await insertarMovimientosCreditos(p);
  };
  return useMutation({
    mutationKey: ["insertar movimiento creditos"],
    mutationFn: insertar,
    onError: (error) => {
      toast.error(`🚨 Error al guardar: ${error.message} ⚠️`);
    },
    onSuccess: () => {
      toast.success("🎉 ¡Registro guardado correctamente! ✨");
      queryClient.invalidateQueries({ queryKey: ["mostrar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["buscar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["movimientos credito"] });
      resetFuction();
      onClose();
    },
  });
};
export const useInsetarCreditosMutationStack = ({
  cerrarFormulario,
  accion,
  dataSelect,
  clienteSeleccionado,
}) => {
  const queryClient = useQueryClient();
  const { insertarCredito, updateCreditos } = useCreditosStore();
  const fechaActual = useFormattedDate();
  async function insertar(data) {
    if (accion === "Editar") {
      const p = {
        id: dataSelect.id,
        id_cliente: clienteSeleccionado?.id,
        cupo_maximo: data.cupo_maximo,
        fecha: fechaActual,
        credito_disponible: data.cupo_maximo - (data.saldo_actual || 0),
        saldo_actual: data.saldo_actual || 0,
      };
      await updateCreditos(p);
    } else {
      const p = {
        id_cliente: clienteSeleccionado?.id,
        cupo_maximo: data.cupo_maximo,
        fecha: fechaActual,
        credito_disponible: data.cupo_maximo - (data.saldo_actual || 0),
        saldo_actual: data.saldo_actual || 0,
      };
      await insertarCredito(p);
    }
  }
  return useMutation({
    mutationKey: ["insertar credito"],
    mutationFn: insertar,
    onError: (error) => {
      toast.error(
        `No pudimos guardar el crédito, algo falló en el proceso: ${error.message} 😑`,
      );
    },
    onSuccess: () => {
      toast.success("El crédito quedó registrado correctamente 🙌");
      queryClient.invalidateQueries({ queryKey: ["mostrar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["buscar creditos"] });
      cerrarFormulario();
    },
  });
};
export const useInsertarAbonoCreditoMuatationStack = (onImprimir) => {
  const queryClient = useQueryClient();
  const fechaActual = useFormattedDate();
  const { creditosItemSelect } = useCreditosStore();
  const { insertarMovimientosCreditos } = useMovimientosCreditosStore();
  const { tipoRegistro, dataCierreCaja } = useCierreCajaStore();
  const { datausuarios } = useUsuariosStore();
  const { insertarMovcaja } = useMovCajaStore();
  const { selectMetodo } = useMetodosPagoStore();
  const { setStateIngresoCredito } = useMovimientosCreditosStore();

  async function insertar(data) {
    const p = {
      id_credito: creditosItemSelect?.id,
      tipo_movimiento: "abono",
      valor: data.monto,
      observacion: data.motivo,
      fecha_movimiento: fechaActual,
    };
    await insertarMovimientosCreditos(p);
    const pmovcaja = {
      fecha_movimiento: fechaActual,
      tipo_movimiento: tipoRegistro,
      monto: parseFloat(data.monto),
      id_metodo_pago: selectMetodo?.id,
      descripcion: ` ${tipoRegistro} de abono a credito `,
      id_usuario: datausuarios?.id,
      id_cierre_caja: dataCierreCaja?.id,
    };
    await insertarMovcaja(pmovcaja);
    try {
      await abrirCaja();
    } catch (e) {
      console.error(e);
    }
  }

  return useMutation({
    mutationKey: ["insertar abono credito"],
    mutationFn: insertar,
    onError: (error) => {
      toast.error(
        `No pudimos registrar el abono al crédito, algo falló en el proceso ${error.message} 😯`,
      );
    },
    onSuccess: async (_result, data) => {
      toast.success("El abono al crédito quedó registrado correctamente 🫶");
      queryClient.invalidateQueries({ queryKey: ["mostrar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["buscar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["movimientos credito"] }); 
      queryClient.invalidateQueries({
        queryKey: ["mostrar efectivo sin ventas movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar detalle efectivo sin ventas movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ventas metodoPago movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja por fecha"],
      }); 

      if (onImprimir) {
        try {
          await onImprimir(data);
        } catch (error) {
          console.error("❌ Error generando el ticket:", error);
        }
      }

      setStateIngresoCredito(false);
    },
  });
};
export const useObtenerMovimientosCreditoQueryStack = () => {
  const { creditosItemSelect } = useCreditosStore();
  const { obtenerMovimientosCredito } = useMovimientosCreditosStore();
  return useQuery({
    queryKey: ["movimientos credito", creditosItemSelect?.id],
    queryFn: () => obtenerMovimientosCredito(creditosItemSelect?.id),
    enabled: !!creditosItemSelect?.id,
    retry: 1,
  });
};

export const useMostrarVentaCompletaCreditoQueryStack = () => {
  const { idVentaCreditoSeleccionada } = useMovimientosCreditosStore();
  return useQuery({
    queryKey: ["mostrar venta completa credito", idVentaCreditoSeleccionada],
    queryFn: () =>
      MostrarVentaCompletaPorId({ _id_venta: idVentaCreditoSeleccionada }),
    enabled: !!idVentaCreditoSeleccionada,
    retry: 1,
  });
};

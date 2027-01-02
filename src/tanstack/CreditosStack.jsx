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
import {
  construirDescripcionAbonoCreditoCaja,
  esMetodoEfectivo,
  obtenerFechaHoraLocalActual,
  validarDatosAbonoCredito,
} from "../utils/abonoCreditoLogic";

export const useMostrarCreditosQueryStack = ({ enabled = true } = {}) => {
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
    enabled: Boolean(dataempresa?.id) && Boolean(enabled),
    retry: 1,
  });
};

export const useBuscarCreditsoQueryStack = ({ enabled = true } = {}) => {
  const { buscador: buscadorCreditos, buscarCreditos } = useCreditosStore();
  const { dataempresa } = useEmpresaStore();
  return useQuery({
    queryKey: ["buscar creditos", dataempresa?.id, buscadorCreditos],
    queryFn: () =>
      buscarCreditos({
        id_empresa: dataempresa?.id,
        nombres: buscadorCreditos,
      }),
    enabled: Boolean(dataempresa?.id) && Boolean(enabled),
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
    const cupoMaximo = Number(data?.cupo_maximo);
    if (!Number.isFinite(cupoMaximo) || cupoMaximo <= 0) {
      throw new Error("El cupo máximo debe ser mayor a cero");
    }
    const tieneSaldoFormulario =
      data?.saldo_actual !== undefined &&
      data?.saldo_actual !== null &&
      String(data.saldo_actual).trim() !== "";
    if (accion === "Editar") {
      const saldoActualFinal = tieneSaldoFormulario
        ? Number(data.saldo_actual)
        : Number(dataSelect?.saldo_actual) || 0;
      if (!Number.isFinite(saldoActualFinal) || saldoActualFinal < 0) {
        throw new Error("El saldo pendiente no puede ser negativo");
      }
      if (saldoActualFinal > cupoMaximo) {
        throw new Error(
          `El cupo máximo no puede ser menor al saldo actual (${saldoActualFinal})`,
        );
      }
      const p = {
        id: dataSelect.id,
        id_cliente: clienteSeleccionado?.id,
        cupo_maximo: cupoMaximo,
        credito_disponible: cupoMaximo - saldoActualFinal,
        saldo_actual: saldoActualFinal,
      };
      await updateCreditos(p);
    } else {
      const saldoInicial = tieneSaldoFormulario
        ? Number(data.saldo_actual)
        : 0;
      if (!Number.isFinite(saldoInicial) || saldoInicial < 0) {
        throw new Error("El saldo pendiente no puede ser negativo");
      }
      if (saldoInicial > cupoMaximo) {
        throw new Error(
          "El saldo pendiente no puede superar el cupo máximo",
        );
      }
      const p = {
        id_cliente: clienteSeleccionado?.id,
        cupo_maximo: cupoMaximo,
        fecha: fechaActual,
        credito_disponible: cupoMaximo - saldoInicial,
        saldo_actual: saldoInicial,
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
  const { insertarMovimientosCreditos, setStateIngresoCredito } =
    useMovimientosCreditosStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { datausuarios } = useUsuariosStore();
  const { insertarMovcaja } = useMovCajaStore();
  const { selectMetodo } = useMetodosPagoStore();

  async function insertar(data) {
    const validacion = validarDatosAbonoCredito({
      credito: creditosItemSelect,
      monto: data?.monto,
      metodoPago: selectMetodo,
    });
    if (!validacion.valido) {
      throw new Error(validacion.error);
    }
    if (!dataCierreCaja?.id) {
      throw new Error("No hay un turno de caja abierto para registrar el abono.");
    }
    if (!datausuarios?.id) {
      throw new Error("No se encontró el usuario activo.");
    }

    const fechaRegistro = obtenerFechaHoraLocalActual() || fechaActual;
    const nombreCliente =
      creditosItemSelect?.nombres ||
      creditosItemSelect?.clientes_proveedores?.nombres ||
      "Cliente";
    const nombreMetodo = String(selectMetodo?.nombre || "").trim();
    const motivoLimpio = String(data?.motivo || "").trim();

    const p = {
      id_credito: creditosItemSelect.id,
      id_metodo_pago: selectMetodo.id,
      tipo_movimiento: "abono",
      valor: validacion.monto,
      observacion: motivoLimpio || "-",
      fecha_movimiento: fechaRegistro,
    };
    await insertarMovimientosCreditos(p);

    const pmovcaja = {
      fecha_movimiento: fechaRegistro,
      tipo_movimiento: "ingreso",
      monto: validacion.monto,
      id_metodo_pago: selectMetodo.id,
      descripcion: construirDescripcionAbonoCreditoCaja({
        nombreCliente,
        nombreMetodo,
        motivo: motivoLimpio,
      }),
      id_usuario: datausuarios.id,
      id_cierre_caja: dataCierreCaja.id,
      vuelto: 0,
    };
    await insertarMovcaja(pmovcaja);

    if (esMetodoEfectivo(nombreMetodo)) {
      try {
        await abrirCaja();
      } catch (e) {
        console.error(e);
      }
    }

    return {
      cliente: nombreCliente,
      metodo_pago: nombreMetodo,
      fecha_movimiento: fechaRegistro,
      monto: validacion.monto,
      motivo: motivoLimpio,
      cupo_maximo: validacion.cupoMaximo,
      saldo_anterior: validacion.saldoAnterior,
      saldo_nuevo: validacion.saldoRestante,
      credito_disponible: validacion.creditoDisponibleNuevo,
    };
  }

  return useMutation({
    mutationKey: ["insertar abono credito"],
    mutationFn: insertar,
    onError: (error) => {
      toast.error(
        `No pudimos registrar el abono al crédito: ${error.message}`,
      );
    },
    onSuccess: async (result, data) => {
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
        queryKey: ["mostrar movimientos no venta otros metodos cierre"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ventas metodoPago movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja por fecha"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja live"],
      });

      if (onImprimir) {
        try {
          await onImprimir(data, result);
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

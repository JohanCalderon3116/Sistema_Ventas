import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCierreCajaStore } from "../store/CierreCajaStore";
import { useMetodosPagoStore } from "../store/MetodosPagoStore";
import { useUsuariosStore } from "../store/UsuariosStore";
import { useMovCajaStore } from "../store/MovCajaStore";
import { toast } from "sonner";
import { useFormattedDate } from "../hooks/useFormattedDate";
import { useCerrarSesion } from "../hooks/useCerrarSesion";
import { useEmpresaStore } from "../store/EmpresaStore";
import { abrirCaja } from "../components/atomos/AbrirCajaImpresora";
import { EnviarReporteCierreCajaCorreo } from "../supabase/crudCierresCaja";
import { esMetodoEfectivo } from "./AnticiposStack";

export const useInsertarIngresosSalidasCajasMutationStack = (
  reset,
  onImprimir,
) => {
  const queryClient = useQueryClient();
  const fechaActual = useFormattedDate();
  const { tipoRegistro } = useCierreCajaStore();
  const { selectMetodo } = useMetodosPagoStore();
  const { datausuarios } = useUsuariosStore();
  const { dataCierreCaja, setStateIngresoSalida } = useCierreCajaStore();
  const { insertarMovcaja } = useMovCajaStore();

  const insertar = async (data) => {
    const pmovcaja = {
      fecha_movimiento: fechaActual,
      tipo_movimiento: tipoRegistro,
      monto: parseFloat(data.monto),
      id_metodo_pago: selectMetodo?.id,
      descripcion: ` ${tipoRegistro === "ingreso" ? "Ingreso" : "Salida"} de dinero con ${selectMetodo?.nombre} ${data.motivo ? ` - Detalle: ${data.motivo}` : ""} `,
      id_usuario: datausuarios?.id,
      id_cierre_caja: dataCierreCaja?.id,
    };
    await insertarMovcaja(pmovcaja);
    if (esMetodoEfectivo(selectMetodo?.nombre)) {
      try {
        await abrirCaja();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return useMutation({
    mutationKey: ["insertar ingresos salidas caja"],
    mutationFn: insertar,
    onSuccess: async (_result, data) => {
      toast.success("El movimiento de caja quedó registrado correctamente 🙌");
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
          await onImprimir(data);
        } catch (error) {
          console.error("❌ Error generando el ticket:", error);
        }
      }
      setStateIngresoSalida(false);
      reset();
    },
    onError: (error) => {
      toast.error(
        `No pudimos registrar el movimiento de caja, algo falló en el proceso. Inténtalo de nuevo 😩 ${error.message}`,
      );
    },
  });
};
export const useMostrarEfectivoSinVentasMovCajasQueryStack = () => {
  const { dataCierreCaja } = useCierreCajaStore();
  const { mostrarEfectivoSinVentasMovCierreCaja } = useMovCajaStore();
  return useQuery({
    queryKey: ["mostrar efectivo sin ventas movCaja"],
    queryFn: () =>
      mostrarEfectivoSinVentasMovCierreCaja({
        _id_cierre_caja: dataCierreCaja?.id,
      }),
    enabled: !!dataCierreCaja?.id,
    retry: 1,
  });
};
export const useMostrarDetalleEfectivoSinVentasMovCajasQueryStack = () => {
  const { dataCierreCaja } = useCierreCajaStore();
  const { mostrarDetalleEfectivoSinVentasMovCierreCaja } = useMovCajaStore();
  return useQuery({
    queryKey: [
      "mostrar detalle efectivo sin ventas movCaja",
      dataCierreCaja?.id,
    ],
    queryFn: () =>
      mostrarDetalleEfectivoSinVentasMovCierreCaja({
        _id_cierre_caja: dataCierreCaja?.id,
      }),
    enabled: !!dataCierreCaja?.id,
    retry: 1,
  });
};
export const useMostrarMovimientosNoVentaOtrosMetodosCierreQueryStack = () => {
  const { dataCierreCaja } = useCierreCajaStore();
  const { mostrarMovimientosNoVentaOtrosMetodosCierre } = useMovCajaStore();
  return useQuery({
    queryKey: [
      "mostrar movimientos no venta otros metodos cierre",
      dataCierreCaja?.id,
    ],
    queryFn: () =>
      mostrarMovimientosNoVentaOtrosMetodosCierre({
        _id_cierre_caja: dataCierreCaja?.id,
      }),
    enabled: !!dataCierreCaja?.id,
    retry: 1,
  });
};
export const useMostrarVentasMetodoPagoMovCajaQueryStack = () => {
  const { mostrarVentasMetodoPagoMovCaja } = useMovCajaStore();
  const { dataCierreCaja } = useCierreCajaStore();
  return useQuery({
    queryKey: ["mostrar ventas metodoPago movCaja"],
    queryFn: () =>
      mostrarVentasMetodoPagoMovCaja({
        _id_cierre_caja: dataCierreCaja?.id,
      }),
    enabled: !!dataCierreCaja?.id,
    retry: 1,
  });
};
export const useTerminarTurnoMutationStack = (diferencia, reset) => {
  const {
    dataCierreCaja,
    cerrarTurnoCaja,
    setStateConteoCaja,
    setStateCierreCaja,
  } = useCierreCajaStore();
  const fechaActual = useFormattedDate();
  const { datausuarios } = useUsuariosStore();
  const { dataempresa } = useEmpresaStore();
  const { totalEfectivoTotalCaja } = useMovCajaStore();
  const cerrarSesion = useCerrarSesion();
  const queryClient = useQueryClient();
  const insertar = async (data) => {
    const p = {
      id: dataCierreCaja.id,
      fechacierre: fechaActual,
      id_usuario: datausuarios?.id,
      total_efectivo_calculado: parseFloat(totalEfectivoTotalCaja),
      total_efectivo_real: parseFloat(data.montoreal),
      estado: 1,
      diferencia_efectivo: diferencia,
    };
    await cerrarTurnoCaja(p);
    try {
      await EnviarReporteCierreCajaCorreo({
        id_cierre_caja: p.id,
        id_usuario: p.id_usuario,
        id_empresa: dataempresa?.id,
        correo_empresa: dataempresa?.correo,
        fechacierre: p.fechacierre,
        total_efectivo_calculado: p.total_efectivo_calculado,
        total_efectivo_real: p.total_efectivo_real,
        diferencia_efectivo: p.diferencia_efectivo,
      });
    } catch (errorCorreo) {
      console.error(
        "Error enviando reporte PDF de cierre de caja:",
        errorCorreo,
      );
    }
  };
  return useMutation({
    mutationKey: ["cerrar turno caja"],
    mutationFn: insertar,
    onSuccess: () => {
      toast.success("🎉 Caja cerrada correctamente 🎉");
      setStateConteoCaja(false);
      setStateCierreCaja(false);
      reset();
      queryClient.invalidateQueries({
        queryKey: ["mostrar cierre caja por empresa"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar efectivo sin ventas movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ventas metodoPago movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar caja aperturada por usuario"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar detalle efectivo sin ventas movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja por fecha"],
      });
      cerrarSesion();
    },
    onError: (error) => {
      toast.error(`Error al cerrar caja: ${error.message} `);
    },
  });
};
export const useMostrarMovimientosCajaXEmpresYFechaQueryStack = (
  fechaInicio,
  fechaFin,
) => {
  const { dataempresa } = useEmpresaStore();
  const { mostrarMovimientosCajaXEmpresYFecha } = useMovCajaStore();
  return useQuery({
    queryKey: [
      "mostrar movimientos caja por fecha",
      { id_empresa: dataempresa?.id, fechaInicio, fechaFin },
    ],
    queryFn: () => {
      const p = { _id_empresa: dataempresa?.id };
      if (fechaInicio) p._fecha_inicio = fechaInicio;
      if (fechaFin) p._fecha_fin = fechaFin;
      return mostrarMovimientosCajaXEmpresYFecha(p);
    },
    enabled: !!dataempresa?.id,
    retry: 1,
  });
};

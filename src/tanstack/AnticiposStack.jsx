import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAnticiposStore } from "../store/AnticiposStore";
import { useEmpresaStore } from "../store/EmpresaStore";
import { useCierreCajaStore } from "../store/CierreCajaStore";
import { useUsuariosStore } from "../store/UsuariosStore";
import { useFormattedDate } from "../hooks/useFormattedDate";
import { abrirCaja } from "../components/atomos/AbrirCajaImpresora";
import {
  esMetodoEfectivo,
  esMetodoPermitidoSinCreditoNiMixto,
} from "../utils/anticiposLogic";

export { esMetodoEfectivo, esMetodoPermitidoSinCreditoNiMixto };

export const useMostrarAnticiposPorEmpresaQueryStack = ({
  buscador = "",
  soloConSaldo = false,
} = {}) => {
  const { dataempresa } = useEmpresaStore();
  const { mostrarAnticiposPorEmpresa } = useAnticiposStore();
  return useQuery({
    queryKey: [
      "mostrar anticipos",
      { id_empresa: dataempresa?.id, buscador, soloConSaldo },
    ],
    queryFn: () =>
      mostrarAnticiposPorEmpresa({
        _id_empresa: dataempresa?.id,
        _buscador: buscador,
        _solo_con_saldo: soloConSaldo,
      }),
    enabled: !!dataempresa?.id,
    retry: 1,
  });
};

export const useMostrarMovimientosAnticiposQueryStack = ({
  fechaInicio = null,
  fechaFin = null,
  idCliente = null,
  buscadorCliente = "",
  tipoMovimiento = "todos",
} = {}) => {
  const { dataempresa } = useEmpresaStore();
  const { mostrarMovimientosAnticipos } = useAnticiposStore();
  return useQuery({
    queryKey: [
      "mostrar movimientos anticipos",
      {
        id_empresa: dataempresa?.id,
        fechaInicio,
        fechaFin,
        idCliente,
        buscadorCliente,
        tipoMovimiento,
      },
    ],
    queryFn: () =>
      mostrarMovimientosAnticipos({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio || null,
        _fecha_fin: fechaFin || null,
        _id_cliente: idCliente || null,
        _buscador_cliente: buscadorCliente || "",
        _tipo_movimiento: tipoMovimiento || "todos",
      }),
    enabled: !!dataempresa?.id,
    retry: 1,
  });
};

export const useRegistrarAnticipoMutationStack = (onImprimir) => {
  const queryClient = useQueryClient();
  const fechaActual = useFormattedDate();
  const { dataempresa } = useEmpresaStore();
  const { datausuarios } = useUsuariosStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { registrarAnticipoCliente, setStatePantallaAnticipos } =
    useAnticiposStore();

  return useMutation({
    mutationKey: ["registrar anticipo cliente"],
    mutationFn: async ({ cliente, metodoPago, monto, observacion }) => {
      const resultado = await registrarAnticipoCliente({
        _id_empresa: dataempresa?.id,
        _id_cliente: cliente?.id,
        _monto: Number(monto),
        _id_metodo_pago: metodoPago?.id,
        _id_usuario: datausuarios?.id,
        _id_cierre_caja: dataCierreCaja?.id,
        _observacion: observacion || "",
        _fecha_movimiento: fechaActual || null,
      });
      if (esMetodoEfectivo(metodoPago?.nombre)) {
        try {
          await abrirCaja();
        } catch (e) {
          console.error(e);
        }
      }
      return resultado;
    },
    onSuccess: async (resultado) => {
      toast.success("Anticipo registrado correctamente");
      queryClient.invalidateQueries({ queryKey: ["mostrar anticipos"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos anticipos"],
      });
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
        queryKey: ["mostrar movimientos caja por fecha"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja live"],
      });
      if (onImprimir) {
        try {
          await onImprimir(resultado);
        } catch (error) {
          console.error(error);
        }
      }
      setStatePantallaAnticipos(false);
    },
    onError: (error) => {
      toast.error(error?.message || "No se pudo registrar el anticipo");
    },
  });
};

export const useDevolverAnticipoMutationStack = (onImprimir) => {
  const queryClient = useQueryClient();
  const fechaActual = useFormattedDate();
  const { dataempresa } = useEmpresaStore();
  const { datausuarios } = useUsuariosStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { devolverAnticipoCliente, setStatePantallaAnticipos } =
    useAnticiposStore();

  return useMutation({
    mutationKey: ["devolver anticipo cliente"],
    mutationFn: async ({ clienteId, metodoPago, monto, observacion }) => {
      const resultado = await devolverAnticipoCliente({
        _id_empresa: dataempresa?.id,
        _id_cliente: clienteId,
        _monto: Number(monto),
        _id_metodo_pago: metodoPago?.id,
        _id_usuario: datausuarios?.id,
        _id_cierre_caja: dataCierreCaja?.id,
        _observacion: observacion || "",
        _fecha_movimiento: fechaActual || null,
      });
      if (esMetodoEfectivo(metodoPago?.nombre)) {
        try {
          await abrirCaja();
        } catch (e) {
          console.error(e);
        }
      }
      return resultado;
    },
    onSuccess: async (resultado) => {
      toast.success("Devolución de anticipo registrada correctamente");
      queryClient.invalidateQueries({ queryKey: ["mostrar anticipos"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos anticipos"],
      });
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
        queryKey: ["mostrar movimientos caja por fecha"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja live"],
      });
      if (onImprimir) {
        try {
          await onImprimir(resultado);
        } catch (error) {
          console.error(error);
        }
      }
      setStatePantallaAnticipos(false);
    },
    onError: (error) => {
      toast.error(error?.message || "No se pudo devolver el anticipo");
    },
  });
};

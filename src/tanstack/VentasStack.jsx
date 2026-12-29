import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useVentasStore } from "../store/VentasStore";
import { useAnticiposStore } from "../store/AnticiposStore";
import { useUsuariosStore } from "../store/UsuariosStore";
import { useCierreCajaStore } from "../store/CierreCajaStore";
import { toast } from "sonner";
import { useSerealizacionesStore } from "../store/SerealizacionesStore";
import { useClientesProveedoresStore } from "../store/ClientesProveedoresStore";
import { useFormattedDate } from "../hooks/useFormattedDate";
import { useDetalleVentasStore, redondear } from "../store/DetalleVentasStore";
import { useMetodosPagoStore } from "../store/MetodosPagoStore";
import { useMovCajaStore } from "../store/MovCajaStore";
import { useStockStore } from "../store/StockStore";
import Swal from "sweetalert2";
import { useEmpresaStore } from "../store/EmpresaStore";
import { useProductosStore } from "../store/ProductosStore";
import { useAlmacenesStore } from "../store/AlmacenesStore";
import { useDashboardStore } from "../store/DashboardStore";
import { useTheme } from "styled-components";
import { abrirCaja } from "../components/atomos/AbrirCajaImpresora";
import { useResumenVentaStore } from "../store/ResumenVentaStore";
import { EnviarTicketVentaCorreo } from "../supabase/crudVenta";
import { evaluarClienteFacturaCorreo } from "../utils/facturaCorreoHelper";
import { useCreditosStore } from "../store/CreditosStore";
import { useMovimientosCreditosStore } from "../store/MovimientosCreditosStore";
import {
  construirPayloadMovimientoCreditoVenta,
  esMetodoCredito,
  validarVentaCredito,
} from "../utils/ventaCreditoLogic";
import { obtenerFechaHoraLocalActual } from "../utils/abonoCreditoLogic";

export const useEliminarVentasIncompletasMutateStack = () => {
  const { resetDetalleVenta } = useDetalleVentasStore();
  const { eliminarventasIncompletas, resetState } = useVentasStore();
  const { datausuarios } = useUsuariosStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["eliminar ventas incompletas"],
    mutationFn: async () => {
      await eliminarventasIncompletas({
        id_usuario: datausuarios?.id,
        id_cierre_caja: dataCierreCaja?.id,
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
    onSuccess: () => {
      resetState();
      resetDetalleVenta();
      queryClient.invalidateQueries({ queryKey: ["mostrar detalle venta"] });
      queryClient.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
    },
  });
};
export const useConfirmarVentasMutationStack = ({
  imprimirDirectoTicket,
  imprimirConVentanaEmergente,
}) => {
  const queryClient = useQueryClient();
  const confirmandoRef = useRef(false);
  const {
    tipocobro,
    restante,
    idventa,
    vuelto,
    montoAnticipoAplicado,
    enviarFacturaCorreo,
    imprimirDirecto,
    confirmarVenta,
    editarComisionistaVenta,
    valoresPago,
    resetState,
  } = useVentasStore();
  const { aplicarAnticipoVenta } = useAnticiposStore();
  const { datausuarios, usuariosItemSelect } = useUsuariosStore();
  const { dataempresa } = useEmpresaStore();
  const { itemSelectComprobanteSelect } = useSerealizacionesStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const fechaActual = useFormattedDate();
  const {
    total,
    totalAPagar,
    tipoDescuento,
    valorDescuento,
    porcentajeDescuento,
    resetDetalleVenta,
  } = useDetalleVentasStore();
  const { dataMetodosPago } = useMetodosPagoStore();
  const { insertarMovcaja } = useMovCajaStore();
  const { mostrarAlertasStockXVenta } = useStockStore();
  const { mostrarResumenVenta } = useResumenVentaStore();
  const { obtenerCreditoPorId } = useCreditosStore();
  const { existeMovimientoCreditoVenta, insertarMovimientosCreditos } =
    useMovimientosCreditosStore();
  const theme = useTheme();
  async function ConfirmarVenta() {
    if (confirmandoRef.current) return;
    const esCobroCredito = esMetodoCredito(tipocobro);
    if (restante === 0) {
      confirmandoRef.current = true;
      try {
        if (
          queryClient.isFetching({ queryKey: ["mostrar detalle venta"] }) > 0
        ) {
          throw new Error("La venta se está actualizando, intenta de nuevo");
        }
        const estadoCreditosActual = useCreditosStore.getState();
        const clienteActualStore =
          useClientesProveedoresStore.getState().cliproItemSelect;
        let creditoValidado = null;
        if (esCobroCredito) {
          const validacionInicial = validarVentaCredito({
            credito: estadoCreditosActual.creditosItemSelect,
            cliente: clienteActualStore,
            totalAPagar,
          });
          if (!validacionInicial.valido) {
            throw new Error(validacionInicial.error);
          }
          const creditoFresco = await obtenerCreditoPorId(
            validacionInicial.credito.id,
          );
          const validacionFinal = validarVentaCredito({
            credito: validacionInicial.credito,
            cliente: validacionInicial.cliente,
            totalAPagar,
            creditoFresco,
          });
          if (!validacionFinal.valido) {
            throw new Error(validacionFinal.error);
          }
          creditoValidado = validacionFinal;
        }
        const anticipoAplicado = esCobroCredito
          ? 0
          : redondear(Math.max(0, Number(montoAnticipoAplicado) || 0));
        if (anticipoAplicado > totalAPagar + 0.01) {
          throw new Error("El anticipo aplicado no puede superar el total");
        }
        const saldoACobrarHoy = redondear(
          Math.max(0, totalAPagar - anticipoAplicado),
        );
        const pagadoNeto = redondear(
          Object.entries(valoresPago).reduce(
            (acc, [tipo, monto]) =>
              acc + (tipo === "Efectivo" ? monto - vuelto : monto),
            0,
          ),
        );
        if (Math.abs(pagadoNeto - saldoACobrarHoy) > 0.5) {
          throw new Error(
            "El pago no coincide con el saldo a cobrar, vuelve a intentar",
          );
        }
        const hayDescuento = valorDescuento > 0;
        const detalleDescuento = hayDescuento
          ? tipoDescuento === "porcentaje"
            ? ` | Descuento tipo porcentaje: ${porcentajeDescuento}% (-${valorDescuento}) | Valor real de la venta: ${total} | Total cobrado: ${totalAPagar}`
            : ` | Descuento tipo dinero: -${valorDescuento} | Valor real de la venta: ${total} | Total cobrado: ${totalAPagar}`
          : "";
        const detalleAnticipo =
          anticipoAplicado > 0
            ? ` | Anticipo aplicado: -${anticipoAplicado} | Saldo cobrado hoy: ${saldoACobrarHoy}`
            : "";
        const fechaOperacion = fechaActual || obtenerFechaHoraLocalActual();
        const clienteVenta = esCobroCredito
          ? creditoValidado.cliente
          : clienteActualStore;
        const pventas = {
          _id_venta: idventa,
          _id_usuario: datausuarios?.id,
          _vuelto: vuelto,
          _id_tipo_comprobante:
            itemSelectComprobanteSelect?.id_tipo_comprobante,
          _serie: itemSelectComprobanteSelect?.serie,
          _id_sucursal: dataCierreCaja?.caja?.id_sucursal,
          _id_cliente: clienteVenta?.id ?? null,
          _fecha: fechaOperacion,
          _monto_total: totalAPagar,
        };
        const responseVentaConfirmada = await confirmarVenta(pventas);
        if (dataempresa?.id === 7382 && usuariosItemSelect?.id) {
          await editarComisionistaVenta({
            id: idventa,
            id_comisionista: usuariosItemSelect?.id,
          });
        }
        if (esCobroCredito && creditoValidado) {
          const yaExisteMovimiento =
            await existeMovimientoCreditoVenta(idventa);
          if (!yaExisteMovimiento) {
            const payloadMovimientoCredito =
              construirPayloadMovimientoCreditoVenta({
                idCredito: creditoValidado.credito.id,
                idVenta: idventa,
                valor: totalAPagar,
                observacion: estadoCreditosActual.observacionCredito || "",
                fechaMovimiento: fechaOperacion,
              });
            await insertarMovimientosCreditos(payloadMovimientoCredito);
          }
        }
        if (!esCobroCredito && anticipoAplicado > 0) {
          await aplicarAnticipoVenta({
            _id_empresa: dataempresa?.id,
            _id_cliente: clienteVenta?.id,
            _id_venta: idventa,
            _monto: anticipoAplicado,
            _id_usuario: datausuarios?.id,
            _id_cierre_caja: dataCierreCaja?.id,
            _observacion: responseVentaConfirmada?.nro_comprobante
              ? `Aplicado a venta ${responseVentaConfirmada.nro_comprobante}`
              : "Aplicado a venta",
          });
        }
        let movimientosInsertados = 0;
        if (saldoACobrarHoy > 0) {
          for (const [tipo, monto] of Object.entries(valoresPago)) {
            const montoNetoCaja =
              tipo === "Efectivo"
                ? redondear(monto - vuelto)
                : redondear(monto);
            if (montoNetoCaja > 0) {
              const metodoPago = dataMetodosPago.find(
                (item) => item.nombre === tipo,
              );
              const pmovcaja = {
                fecha_movimiento: fechaOperacion,
                tipo_movimiento: "venta",
                monto: montoNetoCaja,
                id_metodo_pago: metodoPago?.id,
                descripcion: `Pago de venta con ${tipo}${detalleDescuento}${detalleAnticipo}`,
                id_usuario: datausuarios?.id,
                id_cierre_caja: dataCierreCaja?.id,
                id_venta: idventa,
                vuelto: 0,
              };
              await insertarMovcaja(pmovcaja);
              movimientosInsertados++;
            }
          }
        }
        if (
          movimientosInsertados === 0 &&
          totalAPagar === 0 &&
          hayDescuento &&
          anticipoAplicado === 0
        ) {
          const metodoPago =
            dataMetodosPago.find((item) => item.nombre === tipocobro) ||
            dataMetodosPago.find((item) => item.nombre === "Efectivo") ||
            dataMetodosPago[0];
          if (metodoPago) {
            await insertarMovcaja({
              fecha_movimiento: fechaOperacion,
              tipo_movimiento: "venta",
              monto: 0,
              id_metodo_pago: metodoPago.id,
              descripcion: `Pago de venta con ${tipocobro || metodoPago.nombre}${detalleDescuento}`,
              id_usuario: datausuarios?.id,
              id_cierre_caja: dataCierreCaja?.id,
              id_venta: idventa,
              vuelto: 0,
            });
          }
        }
        if (saldoACobrarHoy > 0 && !esCobroCredito) {
          try {
            await abrirCaja();
          } catch (e) {
            console.error(e);
          }
        }
        const infoCorreo = evaluarClienteFacturaCorreo(clienteVenta);
        const enviarSoloPorCorreo = Boolean(
          enviarFacturaCorreo && infoCorreo.habilitado,
        );
        if (enviarSoloPorCorreo) {
          const idVentaConfirmada = idventa;
          const idEmpresaConfirmada = dataempresa?.id;
          const correoDestino = infoCorreo.correoDestino;
          void EnviarTicketVentaCorreo({
            id_venta: idVentaConfirmada,
            id_empresa: idEmpresaConfirmada,
            correo_destino: correoDestino,
          })
            .then(() => {
              toast.success(`Factura enviada al correo ${correoDestino}`);
            })
            .catch((err) => {
              console.error("Error enviando factura al correo:", err);
              toast.warning(
                `Venta guardada, pero falló el envío al correo ${correoDestino}`,
              );
            });
        } else if (imprimirDirecto) {
          await imprimirDirectoTicket(responseVentaConfirmada);
        } else {
          await imprimirConVentanaEmergente(responseVentaConfirmada);
        }
        const totalPagado = Object.values(valoresPago).reduce(
          (acc, curr) => acc + curr,
          0,
        );
        mostrarResumenVenta({
          total: totalAPagar,
          vuelto,
          restante,
          totalPagado: redondear(totalPagado + anticipoAplicado),
        });
        await new Promise((r) =>
          requestAnimationFrame(() => setTimeout(r, 50)),
        );
      } finally {
        confirmandoRef.current = false;
      }
    } else {
      toast.warning("Falta completar el pago, el restante tiene que ser cero");
    }
  }
  return useMutation({
    mutationKey: ["confirmar ventas"],
    mutationFn: ConfirmarVenta,
    onSuccess: async () => {
      if (restante != 0) {
        return;
      }
      const alertas = await mostrarAlertasStockXVenta({
        _id_venta: idventa,
      });
      const alertasUnicas = Object.values(
        alertas?.reduce((acc, item) => {
          acc[item.id_producto] = item;
          return acc;
        }, {}) || {},
      );

      if (alertasUnicas.length > 0) {
        const listaHtml = alertasUnicas
          .map(
            (item) =>
              `<li><strong>${item.nombre_producto}</strong>: ${item.stock_actual} unidades (mínimo: ${item.stock_minimo})</li>`,
          )
          .join("");

        Swal.fire({
          icon: "warning",
          title: "Stock bajo",
          showCancelButton: true,
          confirmButtonColor: theme.halloweenPrimary,
          cancelButtonColor: theme.halloweenDanger,
          html: `Los siguientes productos quedaron con poco stock: <ul style="text-align:left;">${listaHtml}</ul>`,
          confirmButtonText: "Entendido",
          background: theme.bg2,
          color: theme.text,
        });
      }
      resetDetalleVenta();
      resetState();
      queryClient.invalidateQueries({
        queryKey: ["mostrar detalle venta"],
        refetchType: "none",
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar efectivo sin ventas movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ventas metodoPago movCaja"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar cantidad ventas"],
      });
      queryClient.invalidateQueries({ queryKey: ["sumar ventas"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ganacias x empresa"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ventas agrupadas x fecha"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar top 5 mas vendidos por cantidad"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar top 10 productos mas venidos por monto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja live"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja por fecha"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar anticipos"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos anticipos"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["buscar creditos"] });
      queryClient.invalidateQueries({ queryKey: ["movimientos credito"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos no venta otros metodos cierre"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar total inventario"] });
      toast.success("😁🎉 Venta generada correctamente");
      document.getElementById("input-buscador-pos")?.focus();
    },
    onError: (error) => {
      console.error(error);
      toast.error(error?.message || "Tuvimos un error al insertar la venta");
    },
  });
};
export const useInsertarVentasConDetalleVentasMutationStack = (buscadorRef) => {
  const { dataStockXAlmacenesYProducto, setStateModal } = useStockStore();
  const queryClien = useQueryClient();
  const { insertarVentas, setIdventa, setCantidadInput } = useVentasStore();
  const { almacenSelelctItem } = useAlmacenesStore();
  const fechaActual = useFormattedDate();
  const { datausuarios } = useUsuariosStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { dataempresa } = useEmpresaStore();
  const { insertarDetalleVentas } = useDetalleVentasStore();
  const { setBuscador } = useProductosStore();
  async function insertarDVentas(p) {
    const ProductosItemSelect =
      useProductosStore.getState().ProductosItemSelect;
    const cantidadActual = useVentasStore.getState().catidadInput;
    const pDetalleventas = {
      _id_venta: p,
      _cantidad: parseFloat(cantidadActual) || 1,
      _precio_venta: ProductosItemSelect.precio_venta,
      _descripcion: ProductosItemSelect.nombre,
      _id_producto: ProductosItemSelect.id,
      _precio_compra: ProductosItemSelect.precio_compra,
      _id_sucursal: dataCierreCaja?.caja?.id_sucursal,
      _id_almacen: almacenSelelctItem?.id,
    };
    await insertarDetalleVentas(pDetalleventas);
  }
  async function insertarventa() {
    const currentIdVenta = useVentasStore.getState().idventa;
    if (currentIdVenta === 0) {
      const pventas = {
        fecha: fechaActual,
        id_usuario: datausuarios?.id,
        id_sucursal: dataCierreCaja?.caja?.id_sucursal,
        id_empresa: dataempresa?.id,
        id_cierre_caja: dataCierreCaja?.id,
      };
      const result = await insertarVentas(pventas);
      if (result?.id > 0) {
        await insertarDVentas(result?.id);
        setIdventa(result?.id);
      }
    } else {
      await insertarDVentas(currentIdVenta);
    }
    setBuscador("");
    buscadorRef?.current?.focus();
    setCantidadInput(1);
  }
  return useMutation({
    mutationKey: ["insertar ventas"],
    mutationFn: insertarventa,
    onError: (error) => {
      toast.error(`Error al insertar la venta ${error.message}`);
      queryClien.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      if (error.message?.includes("Stock insuficiente")) {
        setStateModal(true);
      }
    },
    onSuccess: () => {
      queryClien.invalidateQueries({ queryKey: ["mostrar detalle venta"] });
      queryClien.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClien.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClien.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
    },
  });
};
export const useInsertarVentaDesdeAlmacenAlternoMutationStack = () => {
  const { dataStockXAlmacenesYProducto, setStateModal } = useStockStore();
  const queryClien = useQueryClient();
  const {
    idventa,
    insertarVentas,
    setIdventa,
    catidadInput,
    setCantidadInput,
  } = useVentasStore();
  const fechaActual = useFormattedDate();
  const { datausuarios } = useUsuariosStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { dataempresa } = useEmpresaStore();
  const { insertarDetalleVentas } = useDetalleVentasStore();
  const { setBuscador } = useProductosStore();

  async function insertarDVentas(p, idAlmacen) {
    const ProductosItemSelect =
      useProductosStore.getState().ProductosItemSelect;
    const pDetalleventas = {
      _id_venta: p,
      _cantidad: parseFloat(catidadInput) || 1,
      _precio_venta: ProductosItemSelect.precio_venta,
      _descripcion: ProductosItemSelect.nombre,
      _id_producto: ProductosItemSelect.id,
      _precio_compra: ProductosItemSelect.precio_compra,
      _id_sucursal: dataCierreCaja?.caja?.id_sucursal,
      _id_almacen: idAlmacen,
    };
    await insertarDetalleVentas(pDetalleventas);
  }

  async function insertarVentaDesdeAlmacenAlterno(itemAlmacen) {
    const idAlmacen = itemAlmacen?.id_almacen;
    if (idventa === 0) {
      const pventas = {
        fecha: fechaActual,
        id_usuario: datausuarios?.id,
        id_sucursal: dataCierreCaja?.caja?.id_sucursal,
        id_empresa: dataempresa?.id,
        id_cierre_caja: dataCierreCaja?.id,
      };
      const result = await insertarVentas(pventas);
      if (result?.id > 0) {
        await insertarDVentas(result?.id, idAlmacen);
        setIdventa(result?.id);
      }
    } else {
      await insertarDVentas(idventa, idAlmacen);
    }
    setBuscador("");
    setCantidadInput(1);
  }

  return useMutation({
    mutationKey: ["insertar venta desde almacen alterno"],
    mutationFn: insertarVentaDesdeAlmacenAlterno,
    onError: (error) => {
      toast.error(`Error al insertar la venta ${error.message}`);
      queryClien.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      if (error.message?.includes("Stock insuficiente")) {
        setStateModal(true);
      }
    },
    onSuccess: () => {
      queryClien.invalidateQueries({ queryKey: ["mostrar detalle venta"] });
      queryClien.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClien.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClien.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
      setStateModal(false);
    },
  });
};
export const useEliminarVentasMutationStack = () => {
  const { eliminarVenta, idventa, resetState } = useVentasStore();
  const { resetDetalleVenta } = useDetalleVentasStore();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["elminar venta"],
    mutationFn: () => {
      if (idventa > 0) {
        return eliminarVenta({ id: idventa });
      } else {
        return Promise.reject(
          new Error("🛒 No tienes ninguna venta activa para eliminar"),
        );
      }
    },
    onError: (error) => {
      toast.error(`❌ Ups, algo falló: ${error.message}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mostrar detalle venta"] });
      queryClient.invalidateQueries({ queryKey: ["mostrar stock"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar Stock Almacenes y Producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar stock almacen y producto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar cantidad ventas"],
      });
      queryClient.invalidateQueries({ queryKey: ["sumar ventas"] });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ganacias x empresa"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar ventas agrupadas x fecha"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar top 5 mas vendidos por cantidad"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar top 10 productos mas venidos por monto"],
      });
      queryClient.invalidateQueries({
        queryKey: ["mostrar movimientos caja live"],
      });
      queryClient.invalidateQueries({ queryKey: ["mostrar total inventario"] });
      resetDetalleVenta();
      resetState();
      toast.success(
        "🗑️ Listo, eliminaste la venta correctamente, ya limpiaste el carrito 🧹",
      );
      document.getElementById("input-buscador-pos")?.focus();
    },
  });
};
export const useMostrarCantidadVentasQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { fechaInicio, fechaFin } = useDashboardStore();
  const { contarVentasXEmpresa } = useDetalleVentasStore();
  return useQuery({
    queryKey: [
      "mostrar cantidad ventas",
      {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      },
    ],
    queryFn: () =>
      contarVentasXEmpresa({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      }),
    enabled: !!dataempresa?.id && !!fechaInicio && !!fechaFin,
    retry: 1,
  });
};
export const useSumarVentasQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { fechaInicio, fechaFin } = useDashboardStore();
  const { sumarTotalVentasXEmpresa } = useDetalleVentasStore();
  return useQuery({
    queryKey: [
      "sumar ventas",
      {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      },
    ],
    queryFn: () =>
      sumarTotalVentasXEmpresa({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      }),

    enabled: !!dataempresa?.id && !!fechaInicio && !!fechaFin,
    retry: 1,
  });
};
export const useMostrarGanaciasXEmpresaQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { fechaInicio, fechaFin } = useDashboardStore();
  const { calcularGananciasXEmpresa } = useDetalleVentasStore();
  return useQuery({
    queryKey: [
      "mostrar ganacias x empresa",
      {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      },
    ],
    queryFn: () =>
      calcularGananciasXEmpresa({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      }),
    enabled: !!dataempresa?.id && !!fechaInicio && !!fechaFin,
    retry: 1,
  });
};
export const useMostrarVentasAgrupadasXFechaQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { fechaInicio, fechaFin } = useDashboardStore();
  const { mostrarVentasAgrupadasFecha } = useDetalleVentasStore();
  return useQuery({
    queryKey: [
      "mostrar ventas agrupadas x fecha",
      {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      },
    ],
    queryFn: () =>
      mostrarVentasAgrupadasFecha({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      }),

    enabled: !!dataempresa?.id && !!fechaInicio && !!fechaFin,
    retry: 1,
  });
};
export const useMostrarTop5MasVendidosXCantidadQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { fechaInicio, fechaFin } = useDashboardStore();
  const { mostrarTop5ProductosMasVenidosPorCantidad } = useDetalleVentasStore();
  return useQuery({
    queryKey: [
      "mostrar top 5 mas vendidos por cantidad",
      {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      },
    ],
    queryFn: () =>
      mostrarTop5ProductosMasVenidosPorCantidad({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      }),
    enabled: !!dataempresa?.id && !!fechaInicio && !!fechaFin,
    retry: 1,
  });
};
export const useMostrarMovimientosCajaLiveQueryStack = () => {
  const { mostrarMovimentosCajaLive } = useMovCajaStore();
  const { dataempresa } = useEmpresaStore();
  return useQuery({
    queryKey: ["mostrar movimientos caja live"],
    queryFn: () => mostrarMovimentosCajaLive({ _id_empresa: dataempresa?.id }),
    enabled: !!dataempresa?.id,
    retry: 1,
  });
};
export const useMostrarTop10MasVendidosXMontoQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const { fechaInicio, fechaFin } = useDashboardStore();
  const { mostrarTop10ProductosMasVenidosPorMonto } = useDetalleVentasStore();
  return useQuery({
    queryKey: [
      "mostrar top 10 productos mas venidos por monto",
      {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      },
    ],
    queryFn: () =>
      mostrarTop10ProductosMasVenidosPorMonto({
        _id_empresa: dataempresa?.id,
        _fecha_inicio: fechaInicio,
        _fecha_fin: fechaFin,
      }),
    enabled: !!dataempresa?.id && !!fechaInicio && !!fechaFin,
    retry: 1,
  });
};
export const useMostrarProductosMasVendidosPosQueryStack = () => {
  const { dataempresa } = useEmpresaStore();
  const {
    mostrarTop5ProductosMasVenidosPorCantidad,
    mostrarTop10ProductosMasVenidosPorMonto,
  } = useDetalleVentasStore();

  return useQuery({
    queryKey: [
      "mostrar top 5 mas vendidos por cantidad",
      "pos-catalogo",
      dataempresa?.id,
    ],
    queryFn: async () => {
      const params = {
        _id_empresa: dataempresa?.id,
        _fecha_inicio: "1900-01-01",
        _fecha_fin: "9999-12-31",
      };

      const [resCantidad, resMonto] = await Promise.allSettled([
        mostrarTop5ProductosMasVenidosPorCantidad(params),
        mostrarTop10ProductosMasVenidosPorMonto(params),
      ]);

      const listaCantidad =
        resCantidad.status === "fulfilled" && Array.isArray(resCantidad.value)
          ? resCantidad.value
          : [];
      const listaMonto =
        resMonto.status === "fulfilled" && Array.isArray(resMonto.value)
          ? resMonto.value
          : [];

      const vistos = new Set();
      const combinados = [];

      const agregar = (item, origen) => {
        const nombreNorm = String(item?.nombre_producto ?? "")
          .trim()
          .toUpperCase();
        if (
          !nombreNorm ||
          nombreNorm === "VENTA_MANUAL" ||
          vistos.has(nombreNorm)
        ) {
          return;
        }
        vistos.add(nombreNorm);
        combinados.push({
          ...item,
          nombre_normalizado: nombreNorm,
          origen,
        });
      };

      listaCantidad.forEach((item) => agregar(item, "cantidad"));
      listaMonto.forEach((item) => agregar(item, "monto"));

      return combinados;
    },
    enabled: !!dataempresa?.id,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
};
export const useMostrarVentaCompletaQueryStack = () => {
  const { idVentaSeleccionada, mostrarVentaCompletaPorId } = useVentasStore();
  return useQuery({
    queryKey: ["mostrar venta completa", idVentaSeleccionada],
    queryFn: () =>
      mostrarVentaCompletaPorId({ _id_venta: idVentaSeleccionada }),
    enabled: !!idVentaSeleccionada,
    retry: 1,
  });
};

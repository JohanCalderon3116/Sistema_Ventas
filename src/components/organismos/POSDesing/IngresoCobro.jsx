import styled, { useTheme } from "styled-components";
import { Icon } from "@iconify/react";
import { InputText } from "../formularios/InputText";
import { FormatearNumeroDinero } from "../../../utils/Conversiones";
import {
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Btn1 } from "../../moleculas/Btn1";
import { useUsuariosStore } from "../../../store/UsuariosStore";
import { useEmpresaStore } from "../../../store/EmpresaStore";
import { useVentasStore } from "../../../store/VentasStore";
import {
  useDetalleVentasStore,
  redondear,
  parsearDescuentoInput,
} from "../../../store/DetalleVentasStore";
import { PanelBuscador } from "./PanelBuscador";
import { useClientesProveedoresStore } from "../../../store/ClientesProveedoresStore";
import { useMetodosPagoStore } from "../../../store/MetodosPagoStore";
import { RegistrarmovimientocreditoVenta } from "../formularios/RegistrarmovimientocreditoVenta";
import { Linea } from "../../atomos/Linea";
import { useSerealizacionesStore } from "../../../store/SerealizacionesStore";
import ticket from "../../../reports/TicketVenta";
import { useProductosStore } from "../../../store/ProductosStore";
import { useBuscarClientesQueryStack } from "../../../tanstack/ClientesProveedoresStack";
import { useConfirmarVentasMutationStack } from "../../../tanstack/VentasStack";
import { BeatLoader } from "react-spinners";
import { useMostrarMonedaQueryStack } from "../../../tanstack/MonedaStack";
import { SelectList } from "../../ui/lists/SelectList";
import { Switch } from "../../ui/toogles/Switch";
import { useMostrarUsuariosXEmpresaQueryStack } from "../../../tanstack/UsuariosStack";
import { useMostrarAnticiposPorEmpresaQueryStack } from "../../../tanstack/AnticiposStack";
import { useImpresorasStore } from "../../../store/ImpresorasStore";
import { imprimirPdfDirectoQZ } from "../../../utils/qzPrinter";
import { evaluarClienteFacturaCorreo } from "../../../utils/facturaCorreoHelper";
import { toast } from "sonner";

export const IngresoCobro = forwardRef((props, ref) => {
  const [openRegistro, setOpenRegistro] = useState(false);
  const [stateBuscadorClientes, setStateBuscadorClientes] = useState(false);
  const [montoManualEfectivo, setMontoManualEfectivo] = useState("");
  const [recibido, setRecibido] = useState(0);
  const [inputDescuento, setInputDescuento] = useState("");
  const [errorDescuento, setErrorDescuento] = useState("");
  const [usarAnticipo, setUsarAnticipo] = useState(false);
  const [inputAnticipo, setInputAnticipo] = useState("");
  const {
    tipocobro,
    restante,
    setRestante,
    valoresPago,
    setValoresPago,
    idventa,
    setVuelto,
    vuelto,
    montoAnticipoAplicado,
    setMontoAnticipoAplicado,
    enviarFacturaCorreo,
    setEnviarFacturaCorreo,
    imprimirDirecto,
    setImprimirDirecto,
  } = useVentasStore();
  const {
    total,
    mostrardetalleventa,
    tipoDescuento,
    porcentajeDescuento,
    montoDescuento,
    valorDescuento,
    totalAPagar,
    setDescuento,
  } = useDetalleVentasStore();
  const hayDescuento = valorDescuento > 0;

  function quitarDescuento() {
    setDescuento({ tipo: "ninguno", valor: 0 });
    setInputDescuento("");
    setErrorDescuento("");
  }

  function guardar() {
    const resultado = parsearDescuentoInput(inputDescuento, total);
    if (!resultado.valido) {
      setErrorDescuento(resultado.error);
      return;
    }
    if (resultado.tipo === "ninguno") {
      quitarDescuento();
      return;
    }
    setErrorDescuento("");
    setDescuento({ tipo: resultado.tipo, valor: resultado.valor });
  }

  useEffect(() => {
    if (tipoDescuento === "porcentaje" && porcentajeDescuento > 0) {
      setInputDescuento(String(porcentajeDescuento));
    } else if (tipoDescuento === "dinero" && montoDescuento > 0) {
      setInputDescuento(
        montoDescuento <= 100
          ? `$${montoDescuento}`
          : new Intl.NumberFormat("es-CO").format(montoDescuento),
      );
    } else {
      setInputDescuento("");
    }
  }, [tipoDescuento, porcentajeDescuento, montoDescuento]);

  const { data: dataMonedas } = useMostrarMonedaQueryStack();
  const {
    dataComprobantes,
    itemSelectComprobanteSelect,
    setItemSelectComprobanteSelect,
  } = useSerealizacionesStore();
  const { ProductosItemSelect } = useProductosStore();
  const {
    datausuarios,
    dataUsuariosXEmpresa,
    usuariosItemSelect,
    setUsuariosItemSelect,
  } = useUsuariosStore();
  useMostrarUsuariosXEmpresaQueryStack();
  const { dataMetodosPago } = useMetodosPagoStore();
  const theme = useTheme();
  const { dataempresa } = useEmpresaStore();
  const { setBuscador, selectCliPro, cliproItemSelect } =
    useClientesProveedoresStore();
  const { data: anticiposConSaldo = [] } =
    useMostrarAnticiposPorEmpresaQueryStack({ soloConSaldo: true });
  const saldoAnticipoPorCliente = useMemo(() => {
    const mapa = new Map();
    for (const item of anticiposConSaldo || []) {
      mapa.set(Number(item.id_cliente), Number(item.saldo_disponible) || 0);
    }
    return mapa;
  }, [anticiposConSaldo]);
  const anticipoDisponibleCliente = useMemo(() => {
    const idCliente = Number(cliproItemSelect?.id);
    if (!idCliente) return 0;
    return saldoAnticipoPorCliente.get(idCliente) || 0;
  }, [cliproItemSelect, saldoAnticipoPorCliente]);
  const esCobroCredito =
    String(tipocobro || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") === "credito";
  const maximoAnticipoAplicable = useMemo(
    () =>
      redondear(Math.min(anticipoDisponibleCliente, Math.max(0, totalAPagar))),
    [anticipoDisponibleCliente, totalAPagar],
  );
  useEffect(() => {
    return () => {
      setMontoAnticipoAplicado(0);
    };
  }, [setMontoAnticipoAplicado]);
  useEffect(() => {
    if (anticipoDisponibleCliente > 0 && !esCobroCredito) {
      setUsarAnticipo(true);
      setInputAnticipo(String(maximoAnticipoAplicable));
    } else {
      setUsarAnticipo(false);
      setInputAnticipo("");
      setMontoAnticipoAplicado(0);
    }
  }, [cliproItemSelect?.id, anticipoDisponibleCliente, esCobroCredito]);
  useEffect(() => {
    if (!usarAnticipo || anticipoDisponibleCliente <= 0 || esCobroCredito) {
      setMontoAnticipoAplicado(0);
      return;
    }
    const parsed = parseFloat(inputAnticipo);
    const limpio =
      !isNaN(parsed) && parsed > 0
        ? redondear(Math.min(parsed, maximoAnticipoAplicable))
        : 0;
    if (!isNaN(parsed) && parsed > maximoAnticipoAplicable) {
      setInputAnticipo(String(maximoAnticipoAplicable));
    }
    setMontoAnticipoAplicado(limpio);
  }, [
    usarAnticipo,
    inputAnticipo,
    maximoAnticipoAplicable,
    anticipoDisponibleCliente,
    esCobroCredito,
  ]);
  const { dataImpresorasXCaja } = useImpresorasStore();
  const impresoraGuardada = String(dataImpresorasXCaja?.name || "").trim();
  const tieneImpresoraConfigurada = Boolean(
    impresoraGuardada &&
      impresoraGuardada !== "-" &&
      impresoraGuardada !== "Seleccione una impresora",
  );
  const estadoFacturaCorreo = useMemo(
    () => evaluarClienteFacturaCorreo(cliproItemSelect),
    [cliproItemSelect],
  );
  useEffect(() => {
    setEnviarFacturaCorreo(false);
    return () => {
      setEnviarFacturaCorreo(false);
    };
  }, [setEnviarFacturaCorreo]);
  useEffect(() => {
    if (!estadoFacturaCorreo.habilitado && enviarFacturaCorreo) {
      setEnviarFacturaCorreo(false);
    }
  }, [
    estadoFacturaCorreo.habilitado,
    enviarFacturaCorreo,
    setEnviarFacturaCorreo,
  ]);
  useEffect(() => {
    if (!tieneImpresoraConfigurada && imprimirDirecto) {
      setImprimirDirecto(false);
    }
  }, [tieneImpresoraConfigurada, imprimirDirecto, setImprimirDirecto]);
  const handleToggleImprimirDirecto = (e) => {
    e?.currentTarget?.blur?.();
    if (!tieneImpresoraConfigurada) {
      toast.info(
        "Configura primero una impresora en Configuración → Impresoras",
      );
      return;
    }
    const siguiente = !imprimirDirecto;
    setImprimirDirecto(siguiente);
    if (siguiente && enviarFacturaCorreo) {
      setEnviarFacturaCorreo(false);
    }
  };
  const handleToggleFacturaCorreo = (e) => {
    e?.currentTarget?.blur?.();
    if (!estadoFacturaCorreo.habilitado) {
      toast.info(estadoFacturaCorreo.motivo);
      return;
    }
    const siguiente = !enviarFacturaCorreo;
    setEnviarFacturaCorreo(siguiente);
    if (siguiente && imprimirDirecto) {
      setImprimirDirecto(false);
    }
  };
  const saldoACobrarHoy = useMemo(
    () =>
      redondear(
        Math.max(0, totalAPagar - (Number(montoAnticipoAplicado) || 0)),
      ),
    [totalAPagar, montoAnticipoAplicado],
  );
  const usaEfectivo = tipocobro === "Efectivo";
  const denominacionesOrdenadas = [...(dataMonedas ?? [])].sort(
    (a, b) => a.numero - b.numero,
  );
  const calcularVueltoYRestante = () => {
    if (saldoACobrarHoy <= 0) {
      setVuelto(0);
      setRestante(0);
      return;
    }
    const totalPagado = redondear(
      Object.values(valoresPago).reduce((acc, curr) => acc + curr, 0),
    );
    const totalSinEfectivo = totalPagado - (valoresPago["Efectivo"] || 0);
    if (totalSinEfectivo > saldoACobrarHoy) {
      setVuelto(0);
      setRestante(redondear(saldoACobrarHoy - totalSinEfectivo));
    } else {
      if (totalPagado >= saldoACobrarHoy) {
        const exceso = redondear(totalPagado - saldoACobrarHoy);
        setVuelto(valoresPago["Efectivo"] ? exceso : 0);
        setRestante(0);
      } else {
        setVuelto(0);
        setRestante(redondear(saldoACobrarHoy - totalPagado));
      }
    }
  };
  const { data: databuscadorcliente } = useBuscarClientesQueryStack();
  const mutation = useConfirmarVentasMutationStack({
    imprimirDirectoTicket,
    imprimirConVentanaEmergente,
  });
  const handleChangePago = (tipo, valor) => {
    const num = parseFloat(valor);
    setValoresPago((prev) => ({
      ...prev,
      [tipo]: !isNaN(num) && num > 0 ? num : 0,
    }));
  };
  const handleAgregarMontoEfectivo = (monto) => {
    if (!monto || monto <= 0) return;
    setRecibido((prev) => prev + monto);
  };
  const handleAgregarMontoManual = () => {
    const valor = parseFloat(montoManualEfectivo);
    if (!isNaN(valor) && valor > 0) {
      handleAgregarMontoEfectivo(valor);
      setMontoManualEfectivo("");
    }
  };
  const handleLimpiarEfectivo = () => {
    setRecibido(0);
    setMontoManualEfectivo("");
  };
  useImperativeHandle(ref, () => ({
    mutateAsync: mutation.mutateAsync,
  }));
  async function construirDataEnvTicket(responseVentaConfirmada) {
    const items = await mostrardetalleventa({ id_venta: idventa });
    const ahora = new Date();
    const horaFormateada = ahora.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const fechaFormateada = ahora.toLocaleDateString();
    const formasPagoTicket = Object.entries(valoresPago)
      .map(([tipo, monto]) => ({
        metodo: tipo,
        monto:
          tipo === "Efectivo" ? redondear(monto - vuelto) : redondear(monto),
      }))
      .filter((fp) => fp.monto > 0);
    return {
      hora: horaFormateada,
      fecha: fechaFormateada,
      id_fiscal: dataempresa?.id_fiscal,
      logo: dataempresa.logo,
      nombre: dataempresa.nombre,
      direccion_empresa: dataempresa.direccion_fiscal,
      pais: dataempresa.pais,
      id_venta: responseVentaConfirmada?.nro_comprobante,
      nombre_usuario: datausuarios?.nombres,
      id_empresa: dataempresa?.id,
      nombre_comisionista:
        dataempresa?.id === 7382 ? usuariosItemSelect?.nombres || "-" : null,
      nombre_cliente: cliproItemSelect?.nombres || "-",
      cc: cliproItemSelect?.identificador_nacional || "-",
      direccion_cliente: cliproItemSelect?.direccion || "-",
      codigo_producto: ProductosItemSelect?.codigo_barra,
      productos: items,
      tipo_de_pago: tipocobro,
      formas_pago: formasPagoTicket,
      vuelto,
      monto_total: totalAPagar,
      monto_anticipo_aplicado: montoAnticipoAplicado,
      saldo_pagado_hoy: saldoACobrarHoy,
      total_original: total,
      descuento_tipo: tipoDescuento,
      descuento_porcentaje:
        tipoDescuento === "porcentaje" ? porcentajeDescuento : 0,
      descuento_valor: valorDescuento,
      pie_pagina: dataempresa?.pie_pagina_ticket,
      nombre_comprobante: itemSelectComprobanteSelect?.tipo_comprobantes?.nombre,
      telefono: dataempresa?.telefono_celular,
    };
  }
  async function imprimirConVentanaEmergente(responseVentaConfirmada) {
    const dataenv = await construirDataEnvTicket(responseVentaConfirmada);
    await ticket("print", dataenv);
  }
  async function imprimirDirectoTicket(responseVentaConfirmada) {
    const dataenv = await construirDataEnvTicket(responseVentaConfirmada);
    const impresoraConfig = useImpresorasStore.getState().dataImpresorasXCaja;
    const printerName = String(impresoraConfig?.name || "").trim();
    if (
      !printerName ||
      printerName === "-" ||
      printerName === "Seleccione una impresora"
    ) {
      toast.warning(
        "No hay impresora directa configurada; abriendo ventana de impresión.",
      );
      await ticket("print", dataenv);
      return;
    }
    try {
      const pdfRes = await ticket("b64", dataenv);
      await imprimirPdfDirectoQZ(printerName, pdfRes?.content);
    } catch (error) {
      console.error("Error impresión directa QZ Tray:", error);
      toast.warning(
        "QZ Tray no respondió; abriendo ventana de impresión automáticamente.",
      );
      await ticket("print", dataenv);
    }
  }

  useEffect(() => {
    if (saldoACobrarHoy <= 0) {
      setRecibido(0);
      setValoresPago({});
      return;
    }
    if (tipocobro === "Mixto") {
      setValoresPago({});
    } else if (tipocobro === "Efectivo") {
      setRecibido(0);
      setValoresPago({ Efectivo: saldoACobrarHoy });
    } else {
      setValoresPago({ [tipocobro]: saldoACobrarHoy });
    }
  }, [tipocobro]);
  useEffect(() => {
    if (saldoACobrarHoy <= 0) {
      setRecibido(0);
      setValoresPago({});
      return;
    }
    if (tipocobro !== "Mixto" && tipocobro !== "Efectivo") {
      setValoresPago({ [tipocobro]: saldoACobrarHoy });
    }
  }, [saldoACobrarHoy, tipocobro]);
  useEffect(() => {
    if (tipocobro === "Efectivo") {
      if (saldoACobrarHoy <= 0) {
        setValoresPago({});
      } else {
        setValoresPago({ Efectivo: recibido > 0 ? recibido : saldoACobrarHoy });
      }
    }
  }, [recibido, saldoACobrarHoy, tipocobro]);
  useEffect(() => {
    calcularVueltoYRestante();
  }, [saldoACobrarHoy, tipocobro, valoresPago]);

  const bloqueDescuento = (
    <BloqueDescuento $enIzquierda={!usaEfectivo}>
      <div>
        <InputText>
          <h4>Descuentos: (% / $)</h4>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0"
            className="form__field"
            value={inputDescuento}
            onChange={(e) => {
              setInputDescuento(e.target.value);
              if (errorDescuento) setErrorDescuento("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                e.nativeEvent?.stopPropagation?.();
                guardar();
              }
            }}
          ></input>
        </InputText>
        {errorDescuento && (
          <Hint style={{ color: "#e04040", opacity: 1 }}>{errorDescuento}</Hint>
        )}
        {hayDescuento && (
          <Hint>
            {tipoDescuento === "porcentaje"
              ? `Descuento ${porcentajeDescuento}%: -`
              : "Descuento: -"}
            {FormatearNumeroDinero(
              valorDescuento,
              dataempresa?.currency,
              dataempresa?.iso,
            )}
          </Hint>
        )}
      </div>
      <Btnguardar>
        <Btn1 titulo="Guardar" funcion={() => guardar()}></Btn1>
        {hayDescuento && (
          <Btn1
            titulo="Quitar"
            bgcolor="#e04040"
            color="#ffffff"
            funcion={() => quitarDescuento()}
          ></Btn1>
        )}
      </Btnguardar>
    </BloqueDescuento>
  );
  return (
    <Container $ancho={usaEfectivo ? "1360px" : "680px"}>
      {mutation.isPending ? (
        <ConteinerLoader>
          <span>
            <strong>Guardando</strong>
          </span>
          <BeatLoader color={theme.text} size={8} />
        </ConteinerLoader>
      ) : (
        <>
          {mutation.isError && <span>Error: {mutation.error.message} </span>}
          <BarraSuperior>
            <ControlSwitchTop
              $disabled={!tieneImpresoraConfigurada}
              $align="left"
              title={
                tieneImpresoraConfigurada
                  ? `Impresora configurada: ${impresoraGuardada}`
                  : "Configura una impresora en Configuración → Impresoras"
              }
            >
              <div className="switch-textos">
                <span className="switch-titulo">Imprimir directo</span>
                {tieneImpresoraConfigurada && (
                  <span className="switch-subtitulo">{impresoraGuardada}</span>
                )}
              </div>
              <NeoSwitchBtn
                type="button"
                role="switch"
                aria-checked={tieneImpresoraConfigurada && imprimirDirecto}
                aria-label="Imprimir directo"
                $checked={tieneImpresoraConfigurada && imprimirDirecto}
                $disabled={!tieneImpresoraConfigurada}
                onClick={handleToggleImprimirDirecto}
              >
                <span className="neo-track" />
              </NeoSwitchBtn>
            </ControlSwitchTop>

            <span className="tipocobro">{tipocobro}</span>

            <ControlSwitchTop
              $disabled={!estadoFacturaCorreo.habilitado}
              $align="right"
              title={
                estadoFacturaCorreo.habilitado
                  ? `Enviar factura al correo sin imprimir: ${estadoFacturaCorreo.correoDestino}`
                  : estadoFacturaCorreo.motivo
              }
            >
              <div className="switch-textos">
                <span className="switch-titulo">Factura por correo</span>
                {estadoFacturaCorreo.habilitado && (
                  <span className="switch-subtitulo">
                    {estadoFacturaCorreo.correoDestino}
                  </span>
                )}
              </div>
              <NeoSwitchBtn
                type="button"
                role="switch"
                aria-checked={
                  estadoFacturaCorreo.habilitado && enviarFacturaCorreo
                }
                aria-label="Enviar factura por correo"
                $checked={
                  estadoFacturaCorreo.habilitado && enviarFacturaCorreo
                }
                $disabled={!estadoFacturaCorreo.habilitado}
                onClick={handleToggleFacturaCorreo}
              >
                <span className="neo-track" />
              </NeoSwitchBtn>
            </ControlSwitchTop>
          </BarraSuperior>
          <Libro>
            <PaginaIzquierda>
              {openRegistro && (
                <ContentReg>
                  <RegistrarmovimientocreditoVenta
                    onClose={() => setOpenRegistro(!openRegistro)}
                  ></RegistrarmovimientocreditoVenta>
                </ContentReg>
              )}

              <section className="cabecera">
                <section>
                  <span>
                    {" "}
                    {
                      itemSelectComprobanteSelect?.tipo_comprobantes?.nombre
                    } :{" "}
                    <strong>
                      {" "}
                      {itemSelectComprobanteSelect?.serie}-
                      {itemSelectComprobanteSelect?.correlativos}{" "}
                    </strong>{" "}
                  </span>
                </section>
                <section className="areacomprobantes">
                  {dataComprobantes?.map((item, index) => {
                    return (
                      <article className="box" key={index}>
                        <Btn1
                          funcion={() => setItemSelectComprobanteSelect(item)}
                          border="0"
                          height={"40px"}
                          width={"100%"}
                          titulo={item?.tipo_comprobantes?.nombre}
                        ></Btn1>
                      </article>
                    );
                  })}
                </section>
                <section className="filacliente">
                  <span>Cliente</span>
                  <EditButton
                    onClick={() =>
                      setStateBuscadorClientes(!stateBuscadorClientes)
                    }
                  >
                    <Icon
                      className="icono"
                      icon="line-md:pencil-twotone"
                      width="24"
                      height="24"
                    />
                  </EditButton>
                  <span className="cliente"> {cliproItemSelect?.nombres} </span>
                </section>
                {anticipoDisponibleCliente > 0 && !esCobroCredito && (
                  <AnticipoCard>
                    <div className="top-row">
                      <div className="info">
                        <span className="label">Anticipo disponible</span>
                        <strong className="monto">
                          {FormatearNumeroDinero(
                            anticipoDisponibleCliente,
                            dataempresa?.currency,
                            dataempresa?.iso,
                          )}
                        </strong>
                      </div>
                      <div className="switch-wrap">
                        <span>Aplicar anticipo</span>
                        <Switch
                          state={usarAnticipo}
                          setState={() => {
                            const siguiente = !usarAnticipo;
                            setUsarAnticipo(siguiente);
                            if (siguiente) {
                              setInputAnticipo(String(maximoAnticipoAplicable));
                            } else {
                              setInputAnticipo("");
                              setMontoAnticipoAplicado(0);
                            }
                          }}
                        />
                      </div>
                    </div>
                    {usarAnticipo && (
                      <div className="input-row">
                        <label>Monto a aplicar:</label>
                        <input
                          type="number"
                          min="0"
                          max={maximoAnticipoAplicable}
                          step="1"
                          value={inputAnticipo}
                          onChange={(e) => setInputAnticipo(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              e.stopPropagation();
                              e.nativeEvent?.stopPropagation?.();
                            }
                          }}
                        />
                        <span className="saldo-restante">
                          Saldo restante cliente:{" "}
                          <strong>
                            {FormatearNumeroDinero(
                              Math.max(
                                0,
                                redondear(
                                  anticipoDisponibleCliente -
                                    montoAnticipoAplicado,
                                ),
                              ),
                              dataempresa?.currency,
                              dataempresa?.iso,
                            )}
                          </strong>
                        </span>
                      </div>
                    )}
                  </AnticipoCard>
                )}
                {dataempresa?.id === 7382 && (
                  <section className="filacomisionista">
                    <span>Comisionista:</span>
                    <SelectList
                      data={dataUsuariosXEmpresa}
                      itemSelect={usuariosItemSelect}
                      onSelect={setUsuariosItemSelect}
                      displayField="nombres"
                      placeholder="-"
                    ></SelectList>
                  </section>
                )}
              </section>
              <section className="metodos">
                {dataMetodosPago?.map((item, index) => {
                  const mostrar =
                    (tipocobro === "Mixto" &&
                      item.nombre !== "Mixto" &&
                      item.nombre !== "Credito") ||
                    (tipocobro === item.nombre && item.nombre !== "Mixto");
                  if (!mostrar) return null;
                  if (item.nombre === "Efectivo") {
                    if (tipocobro === "Efectivo") {
                      return (
                        <EfectivoContainer key={index}>
                          <FilaMontos>
                            <div>
                              <label className="form__label">
                                {montoAnticipoAplicado > 0
                                  ? "Saldo a cobrar hoy"
                                  : "Total a cobrar"}
                              </label>
                              <DisplayEfectivo>
                                {FormatearNumeroDinero(
                                  saldoACobrarHoy,
                                  dataempresa?.currency,
                                  dataempresa?.iso,
                                )}
                              </DisplayEfectivo>
                            </div>
                            <div>
                              <label className="form__label">Recibido</label>
                              <DisplayEfectivo $vacio={recibido === 0}>
                                {FormatearNumeroDinero(
                                  recibido,
                                  dataempresa?.currency,
                                  dataempresa?.iso,
                                )}
                              </DisplayEfectivo>
                            </div>
                          </FilaMontos>
                          {saldoACobrarHoy === 0 &&
                          montoAnticipoAplicado > 0 ? (
                            <Hint>
                              Venta cubierta 100% con anticipo: presiona Cobrar
                            </Hint>
                          ) : (
                            recibido === 0 && (
                              <Hint>
                                Pago exacto: presiona Cobrar directamente
                              </Hint>
                            )
                          )}

                          <ManualRow>
                            <input
                              type="number"
                              placeholder="Otro monto"
                              value={montoManualEfectivo}
                              onChange={(e) =>
                                setMontoManualEfectivo(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  e.nativeEvent?.stopPropagation?.();
                                  handleAgregarMontoManual();
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={handleAgregarMontoManual}
                            >
                              Agregar
                            </button>
                            <button
                              type="button"
                              className="limpiar"
                              onClick={handleLimpiarEfectivo}
                            >
                              Limpiar
                            </button>
                          </ManualRow>
                        </EfectivoContainer>
                      );
                    }
                  }
                  return (
                    <InputText
                      textaling="center"
                      key={
                        tipocobro === "Mixto"
                          ? `${index}-${saldoACobrarHoy === 0 ? "cero" : "mix"}`
                          : `${index}-${saldoACobrarHoy}`
                      }
                    >
                      <input
                        onChange={(e) =>
                          handleChangePago(item.nombre, e.target.value)
                        }
                        defaultValue={
                          tipocobro === item.nombre ? saldoACobrarHoy : ""
                        }
                        className="form__field"
                        type="number"
                        disabled={
                          saldoACobrarHoy === 0 || tipocobro !== "Mixto"
                        }
                      ></input>
                      <label className="form__label"> {item.nombre} </label>
                    </InputText>
                  );
                })}
              </section>

              {!usaEfectivo && bloqueDescuento}

              <section className="totales">
                <article>
                  {hayDescuento && <span>Subtotal: </span>}
                  {hayDescuento && (
                    <span>
                      {tipoDescuento === "porcentaje"
                        ? `Descuento (${porcentajeDescuento}%): `
                        : "Descuento: "}
                    </span>
                  )}
                  <span className="total">Total venta: </span>
                  {montoAnticipoAplicado > 0 && (
                    <span className="anticipo-linea">Anticipo aplicado: </span>
                  )}
                  {montoAnticipoAplicado > 0 && (
                    <span className="total">Saldo a cobrar hoy: </span>
                  )}
                  <span>Vuelto: </span>
                  <span>Restante: </span>
                </article>
                <article>
                  {hayDescuento && (
                    <span>
                      {FormatearNumeroDinero(
                        total,
                        dataempresa?.currency,
                        dataempresa?.iso,
                      )}
                    </span>
                  )}
                  {hayDescuento && (
                    <span>
                      -
                      {FormatearNumeroDinero(
                        valorDescuento,
                        dataempresa?.currency,
                        dataempresa?.iso,
                      )}
                    </span>
                  )}
                  <span className="total">
                    {" "}
                    {FormatearNumeroDinero(
                      totalAPagar,
                      dataempresa?.currency,
                      dataempresa?.iso,
                    )}{" "}
                  </span>
                  {montoAnticipoAplicado > 0 && (
                    <span className="anticipo-linea">
                      -
                      {FormatearNumeroDinero(
                        montoAnticipoAplicado,
                        dataempresa?.currency,
                        dataempresa?.iso,
                      )}
                    </span>
                  )}
                  {montoAnticipoAplicado > 0 && (
                    <span className="total">
                      {FormatearNumeroDinero(
                        saldoACobrarHoy,
                        dataempresa?.currency,
                        dataempresa?.iso,
                      )}
                    </span>
                  )}
                  <span>
                    {" "}
                    {FormatearNumeroDinero(
                      vuelto,
                      dataempresa?.currency,
                      dataempresa?.iso,
                    )}{" "}
                  </span>
                  <span>
                    {" "}
                    {FormatearNumeroDinero(
                      restante,
                      dataempresa?.currency,
                      dataempresa?.iso,
                    )}{" "}
                  </span>
                </article>
              </section>

              <section className="acciones">
                {tipocobro === "Credito" ? (
                  <>
                    <Btn1
                      border="2px"
                      titulo="¿Fiado? Presiona"
                      bgcolor="#ddd319"
                      color="#ffffff"
                      width="100%"
                      funcion={() => setOpenRegistro(!openRegistro)}
                    ></Btn1>
                    <Linea></Linea>
                    <Btn1
                      funcion={() => {
                        if (mutation.isPending) return;
                        mutation.mutateAsync();
                      }}
                      border="2px"
                      titulo="Cobrar (Enter)"
                      bgcolor="#0aca21"
                      color="#ffffff"
                      width="100%"
                    ></Btn1>
                  </>
                ) : (
                  <Btn1
                    funcion={() => {
                      if (mutation.isPending) return;
                      mutation.mutateAsync();
                    }}
                    border="2px"
                    titulo="Cobrar (Enter)"
                    bgcolor="#0aca21"
                    color="#ffffff"
                    width="100%"
                  ></Btn1>
                )}
              </section>
            </PaginaIzquierda>
            {usaEfectivo && (
              <>
                <Lomo />
                <PaginaDerecha>
                  <h4>Denominaciones</h4>
                  <DenominacionesGrid>
                    {denominacionesOrdenadas.map((moneda) => (
                      <DenominacionBtn
                        key={moneda.id}
                        type="button"
                        onClick={() =>
                          handleAgregarMontoEfectivo(moneda.numero)
                        }
                      >
                        {moneda.icono ? (
                          <img
                            src={moneda.icono}
                            alt={`$${moneda.numero}`}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : null}
                        <span>
                          {FormatearNumeroDinero(
                            moneda.numero,
                            dataempresa?.currency,
                            dataempresa?.iso,
                          )}
                        </span>
                      </DenominacionBtn>
                    ))}
                  </DenominacionesGrid>
                  {bloqueDescuento}
                </PaginaDerecha>
              </>
            )}
          </Libro>

          {stateBuscadorClientes && (
            <PanelBuscador
              data={databuscadorcliente}
              selector={selectCliPro}
              setBuscador={setBuscador}
              displayField="nombres"
              renderBadge={(item) => {
                const saldo =
                  saldoAnticipoPorCliente.get(Number(item?.id)) || 0;
                if (saldo <= 0) return null;
                return `Anticipo: ${FormatearNumeroDinero(saldo, dataempresa?.currency, dataempresa?.iso)}`;
              }}
              setStateBuscador={() =>
                setStateBuscadorClientes(!stateBuscadorClientes)
              }
            ></PanelBuscador>
          )}
        </>
      )}
    </Container>
  );
});

const Container = styled.div`
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: ${({ $ancho }) => $ancho || "680px"};
  padding: 14px 24px 18px;
  border-radius: 12px;
  box-shadow: ${({ theme }) =>
    theme.body === "#050505"
      ? "0px 10px 30px rgba(0, 0, 0, 0.5)"
      : "0px 10px 25px rgba(0, 0, 0, 0.08)"};
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.bg2};
  color: ${({ theme }) => theme.text};
  height: auto;
  align-items: center;
  justify-content: flex-start;
  font-size: 20px;
  transition: max-width 0.2s ease;

  @media (max-width: 768px) {
    padding: 12px 14px 16px;
    font-size: 18px;
  }
`;

const BarraSuperior = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid ${({ theme }) => theme.color2};
  flex-wrap: wrap;

  .tipocobro {
    background-color: rgba(139, 92, 246, 0.14);
    padding: 4px 12px;
    color: ${({ theme }) => (theme.body === "#050505" ? "#c4b5fd" : "#7c3aed")};
    border-radius: 8px;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.2px;
  }
`;

const ControlSwitchTop = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 12px;
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
  transition: opacity 0.2s ease;

  .switch-textos {
    display: flex;
    flex-direction: column;
    align-items: ${({ $align }) =>
      $align === "right" ? "flex-end" : "flex-start"};
    line-height: 1.15;
    max-width: 190px;
  }

  .switch-titulo {
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
    white-space: nowrap;
  }

  .switch-subtitulo {
    font-size: 11px;
    font-weight: 500;
    color: ${({ theme }) => (theme.body === "#050505" ? "#c4b5fd" : "#7c3aed")};
    max-width: 185px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const NeoSwitchBtn = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 52px;
  height: 22px;
  padding: 0;
  margin: 4px 4px 4px 0;
  border: none;
  background: transparent;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  flex-shrink: 0;
  outline: none;

  .neo-track {
    box-sizing: border-box;
    position: absolute;
    inset: 0;
    border-radius: 6px;
    border: 2px solid
      ${({ theme }) => (theme.body === "#050505" ? "#e4e4e7" : "#323232")};
    box-shadow: 4px 4px 0
      ${({ theme }) => (theme.body === "#050505" ? "#71717a" : "#323232")};
    background-color: ${({ $checked, theme }) =>
      $checked ? "#8B5CF6" : theme.body === "#050505" ? "#27272a" : "#ffffff"};
    transition: background-color 0.25s ease;

    &::before {
      box-sizing: border-box;
      content: "";
      position: absolute;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      border: 2px solid
        ${({ theme }) => (theme.body === "#050505" ? "#e4e4e7" : "#323232")};
      background-color: #ffffff;
      box-shadow: 0 3px 0
        ${({ theme }) => (theme.body === "#050505" ? "#71717a" : "#323232")};
      left: -2px;
      bottom: 1px;
      transform: ${({ $checked }) =>
        $checked ? "translateX(28px)" : "translateX(0)"};
      transition: transform 0.25s ease;
    }
  }
`;

const Libro = styled.div`
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 0;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

const Lomo = styled.div`
  width: 2px;
  align-self: stretch;
  background: ${({ theme }) =>
    theme.body === "#050505" ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)"};
  box-shadow: 0 0 8px 1px
    ${({ theme }) =>
      theme.body === "#050505" ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.12)"};
  margin: 0 18px;

  @media (max-width: 900px) {
    width: 100%;
    height: 2px;
    margin: 14px 0;
  }
`;

const PaginaIzquierda = styled.div`
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;

  .cabecera {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    margin-bottom: 4px;

    .areacomprobantes {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 8px;
      padding: 6px 0;
      width: 100%;

      .box {
        display: flex;
        min-width: 0;
        button {
          background-color: ${({ theme }) =>
            theme.body === "#fff"
              ? "#e0e0e0"
              : "rgba(255, 255, 255, 0.08)"} !important;
          color: ${({ theme }) => theme.text} !important;
          border: 1px solid
            ${({ theme }) =>
              theme.body === "#fff"
                ? "#ccc"
                : "rgba(255, 255, 255, 0.1)"} !important;

          &:hover {
            background-color: ${({ theme }) =>
              theme.body === "#fff"
                ? "#d4d4d4"
                : "rgba(255, 255, 255, 0.15)"} !important;
          }
        }
      }
    }

    .filacliente {
      display: flex;
      align-items: center;
      gap: 10px;

      button {
        margin: 0;
      }
    }

    .cliente {
      font-weight: 700;
      color: ${({ theme }) => theme.text};
    }

    .filacomisionista {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin-top: 8px;
      width: 100%;
      font-size: 16px;

      > span {
        font-size: 18px;
        font-weight: 600;
      }
    }
  }

  .metodos {
    margin-top: 5px;
    width: 100%;
    input {
      color: ${({ theme }) => theme.text} !important;
      font-weight: 700;
      font-size: 30px;
      background: transparent;
      border-bottom: 2px solid
        ${({ theme }) =>
          theme.body === "#fff"
            ? "rgba(0, 0, 0, 0.2)"
            : "rgba(255, 255, 255, 0.2)"};
    }
    .form__label {
      color: ${({ theme }) => theme.text} !important;
      opacity: 0.7;
    }
  }

  .totales {
    margin-top: 8px;
    display: flex;
    justify-content: space-between;
    width: 100%;
    color: ${({ theme }) => theme.text};
    article {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .total {
      font-weight: 700;
      color: ${({ theme }) => (theme.body === "#fff" ? "#088f17" : "#0aca21")};
    }
    .anticipo-linea {
      font-weight: 700;
      color: #7c3aed;
    }
  }

  .acciones {
    width: 100%;
    margin-top: 8px;
  }
`;

const PaginaDerecha = styled.div`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;

  h4 {
    margin: 0 0 10px 0;
    opacity: 0.7;
    font-size: 16px;
    align-self: center;
  }
`;

const EditButton = styled.button`
  background-color: #62c6f7;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: auto;
  .icono {
    font-size: 20px;
  }
`;

const ContentReg = styled.div`
  color: ${({ theme }) => theme.color3};
`;

const ConteinerLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  height: 100vh;
`;

const EfectivoContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 5px;
`;

const FilaMontos = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  > div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
`;

const DisplayEfectivo = styled.div`
  font-weight: 700;
  font-size: 26px;
  text-align: center;
  color: ${({ theme }) => theme.text};
  border-bottom: 2px solid
    ${({ theme }) =>
      theme.body === "#050505"
        ? "rgba(255, 255, 255, 0.2)"
        : "rgba(0, 0, 0, 0.2)"};
  padding-bottom: 4px;
  user-select: none;
  opacity: ${({ $vacio }) => ($vacio ? 0.45 : 1)};
`;

const Hint = styled.span`
  display: block;
  font-size: 14px;
  text-align: center;
  opacity: 0.6;
`;

const ManualRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;

  input {
    flex: 1;
    padding: 8px;
    border-radius: 6px;
    font-size: 16px !important;
    font-weight: 500 !important;
    border: 1px solid
      ${({ theme }) =>
        theme.body === "#fff" ? "#ccc" : "rgba(255, 255, 255, 0.15)"};
    background: transparent;
    color: ${({ theme }) => theme.text} !important;
  }

  button {
    padding: 8px 12px;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    font-weight: 700;
    background-color: #0aca21;
    color: #fff;

    &.limpiar {
      background-color: #e04040;
    }
  }
`;

const DenominacionesGrid = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  overflow: visible;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const DenominacionBtn = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 6px;
  border-radius: 10px;
  border: 1px solid
    ${({ theme }) =>
      theme.body === "#050505" ? "rgba(255, 255, 255, 0.15)" : "#ccc"};
  background-color: ${({ theme }) =>
    theme.body === "#050505" ? "rgba(10, 202, 33, 0.12)" : "#e8f8ec"};
  color: ${({ theme }) => theme.text};
  font-weight: 700;
  font-size: 13.5px;
  cursor: pointer;
  transition:
    transform 0.08s ease,
    background-color 0.15s ease;

  img {
    width: 38px;
    height: 38px;
    object-fit: contain;
    pointer-events: none;
  }

  &:hover {
    background-color: ${({ theme }) =>
      theme.body === "#050505" ? "rgba(10, 202, 33, 0.2)" : "#d3f2da"};
  }
  &:active {
    transform: scale(0.96);
  }
`;

const BloqueDescuento = styled.div`
  width: ${({ $enIzquierda }) => ($enIzquierda ? "100%" : "auto")};
  margin-top: ${({ $enIzquierda }) => ($enIzquierda ? "6px" : "12px")};
  display: flex;
  flex-direction: column;
  align-items: center;

  h4 {
    margin: 0 0 8px 0;
    opacity: 0.7;
    font-size: 15px;
  }
`;

const Btnguardar = styled.div`
  padding-top: 10px;
  display: flex;
  gap: 8px;
  justify-content: center;
`;

const AnticipoCard = styled.div`
  width: 100%;
  box-sizing: border-box;
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background-color: rgba(124, 58, 237, 0.1);
  border: 1px solid rgba(124, 58, 237, 0.35);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;

  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    .label {
      font-size: 12px;
      font-weight: 600;
      color: #7c3aed;
    }
    .monto {
      font-size: 17px;
      font-weight: 700;
      color: ${({ theme }) => theme.text};
    }
  }

  .switch-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
  }

  .input-row {
    display: flex;
    flex-direction: column;
    gap: 5px;
    label {
      font-size: 12.5px;
      font-weight: 600;
    }
    input {
      width: 100%;
      box-sizing: border-box;
      padding: 7px 10px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 700;
      border: 1px solid rgba(124, 58, 237, 0.45);
      background-color: ${({ theme }) => theme.bgcards};
      color: ${({ theme }) => theme.text};
    }
    .saldo-restante {
      font-size: 12px;
      opacity: 0.85;
    }
  }
`;

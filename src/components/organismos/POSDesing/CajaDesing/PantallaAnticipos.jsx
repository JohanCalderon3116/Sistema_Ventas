import { useEffect, useMemo, useState } from "react";
import styled, { useTheme } from "styled-components";
import { BeatLoader } from "react-spinners";
import { toast } from "sonner";
import { Icon } from "@iconify/react";
import { Btn1 } from "../../../moleculas/Btn1";
import { VolverBtn } from "../../../moleculas/VolverBtn";
import { InputText2 } from "../../formularios/InputText2";
import { BuscadorList } from "../../../ui/lists/Buscador";
import { useAnticiposStore } from "../../../../store/AnticiposStore";
import { useEmpresaStore } from "../../../../store/EmpresaStore";
import { useUsuariosStore } from "../../../../store/UsuariosStore";
import { useMetodosPagoStore } from "../../../../store/MetodosPagoStore";
import { useMostrarClientesQueryStack } from "../../../../tanstack/ClientesProveedoresStack";
import {
  esMetodoPermitidoSinCreditoNiMixto,
  useDevolverAnticipoMutationStack,
  useMostrarAnticiposPorEmpresaQueryStack,
  useRegistrarAnticipoMutationStack,
} from "../../../../tanstack/AnticiposStack";
import { FormatearNumeroDinero } from "../../../../utils/Conversiones";
import TicketAnticipo from "../../../../reports/TicketAnticipo";

export const PantallaAnticipos = () => {
  const theme = useTheme();
  const { tabActiva, setTabActiva, setStatePantallaAnticipos } =
    useAnticiposStore();
  const { dataempresa } = useEmpresaStore();
  const { datausuarios } = useUsuariosStore();
  const { dataMetodosPago } = useMetodosPagoStore();

  const [buscadorCliente, setBuscadorCliente] = useState("");
  const [clienteRegistrar, setClienteRegistrar] = useState(null);
  const [anticipoDevolver, setAnticipoDevolver] = useState(null);
  const [metodoSeleccionado, setMetodoSeleccionado] = useState(null);
  const [monto, setMonto] = useState("");
  const [observacion, setObservacion] = useState("");

  const { data: clientesEmpresa = [], isLoading: loadingClientes } =
    useMostrarClientesQueryStack();
  const { data: anticiposEmpresa = [], isLoading: loadingAnticipos } =
    useMostrarAnticiposPorEmpresaQueryStack();

  const metodosPermitidos = useMemo(
    () =>
      (dataMetodosPago || []).filter((item) =>
        esMetodoPermitidoSinCreditoNiMixto(item?.nombre),
      ),
    [dataMetodosPago],
  );

  useEffect(() => {
    if (metodosPermitidos.length === 0) return;
    if (
      metodoSeleccionado &&
      metodosPermitidos.some((m) => m.id === metodoSeleccionado.id)
    ) {
      return;
    }
    const efectivo = metodosPermitidos.find(
      (item) => item.nombre?.trim().toLowerCase() === "efectivo",
    );
    setMetodoSeleccionado(efectivo || metodosPermitidos[0]);
  }, [metodosPermitidos, metodoSeleccionado]);

  const saldoPorClienteMap = useMemo(() => {
    const map = new Map();
    for (const row of anticiposEmpresa) {
      map.set(row.id_cliente, Number(row.saldo_disponible) || 0);
    }
    return map;
  }, [anticiposEmpresa]);

  const clientesDisponibles = useMemo(() => {
    const q = buscadorCliente.trim().toLowerCase();
    return (clientesEmpresa || [])
      .filter(
        (c) =>
          String(c?.nombres || "")
            .trim()
            .toLowerCase() !== "generico",
      )
      .filter((c) => {
        if (!q) return true;
        return (
          String(c?.nombres || "")
            .toLowerCase()
            .includes(q) ||
          String(c?.identificador_nacional || "")
            .toLowerCase()
            .includes(q)
        );
      })
      .map((c) => {
        const saldo = saldoPorClienteMap.get(c.id) || 0;
        const doc =
          c.identificador_nacional && c.identificador_nacional !== "-"
            ? ` · ${c.identificador_nacional}`
            : "";
        return {
          ...c,
          saldo_actual_anticipo: saldo,
          etiqueta:
            saldo > 0
              ? `${c.nombres}${doc} (Saldo: ${FormatearNumeroDinero(saldo, dataempresa?.currency || "COP", dataempresa?.iso || "CO")})`
              : `${c.nombres}${doc}`,
        };
      });
  }, [clientesEmpresa, buscadorCliente, saldoPorClienteMap, dataempresa]);

  const clientesConSaldo = useMemo(() => {
    const q = buscadorCliente.trim().toLowerCase();
    return (anticiposEmpresa || [])
      .filter((a) => Number(a?.saldo_disponible) > 0)
      .filter((a) => {
        if (!q) return true;
        return (
          String(a?.cliente_nombre || "")
            .toLowerCase()
            .includes(q) ||
          String(a?.identificador_nacional || "")
            .toLowerCase()
            .includes(q)
        );
      })
      .map((a) => {
        const doc =
          a.identificador_nacional && a.identificador_nacional !== "-"
            ? ` · ${a.identificador_nacional}`
            : "";
        return {
          ...a,
          etiqueta: `${a.cliente_nombre}${doc} — Disponible: ${FormatearNumeroDinero(Number(a.saldo_disponible) || 0, dataempresa?.currency || "COP", dataempresa?.iso || "CO")}`,
        };
      });
  }, [anticiposEmpresa, buscadorCliente, dataempresa]);

  const limpiarFormulario = () => {
    setMonto("");
    setObservacion("");
    setBuscadorCliente("");
    setClienteRegistrar(null);
    setAnticipoDevolver(null);
  };

  const imprimirTicket = async (tipo, res) => {
    const ahora = new Date();
    const fechaFormateada = `${ahora.toLocaleDateString("es-CO")} ${ahora.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}`;
    limpiarFormulario();
    await TicketAnticipo("print", {
      tipo,
      logo: dataempresa?.logo,
      nombre_empresa: dataempresa?.nombre,
      direccion_empresa: dataempresa?.direccion_fiscal,
      pais: dataempresa?.pais,
      telefono: dataempresa?.telefono_celular,
      currency: dataempresa?.currency || "COP",
      iso: dataempresa?.iso || "CO",
      fecha: fechaFormateada,
      cliente: res?.cliente_nombre,
      metodo_pago: res?.metodo_pago || metodoSeleccionado?.nombre,
      usuario: datausuarios?.nombres,
      monto: Number(res?.monto) || 0,
      saldo_anterior: Number(res?.saldo_anterior) || 0,
      saldo_nuevo: Number(res?.saldo_nuevo) || 0,
      observacion: res?.observacion || "",
    });
  };

  const registrarMutation = useRegistrarAnticipoMutationStack((res) =>
    imprimirTicket("anticipo", res),
  );
  const devolverMutation = useDevolverAnticipoMutationStack((res) =>
    imprimirTicket("devolucion", res),
  );

  const isPending = registrarMutation.isPending || devolverMutation.isPending;

  const saldoActualRegistrar = clienteRegistrar
    ? saldoPorClienteMap.get(clienteRegistrar.id) || 0
    : 0;
  const saldoDisponibleDevolver =
    Number(anticipoDevolver?.saldo_disponible) || 0;

  const cambiarTab = (tab) => {
    setTabActiva(tab);
    limpiarFormulario();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
      toast.error("Ingresa un monto mayor a cero");
      return;
    }
    if (!metodoSeleccionado?.id) {
      toast.error("Selecciona un método de pago");
      return;
    }

    if (tabActiva === "registrar") {
      if (!clienteRegistrar?.id) {
        toast.error("Selecciona un cliente registrado");
        return;
      }
      registrarMutation.mutate({
        cliente: clienteRegistrar,
        metodoPago: metodoSeleccionado,
        monto: montoNum,
        observacion,
      });
      return;
    }

    if (!anticipoDevolver?.id_cliente) {
      toast.error("Selecciona un cliente con saldo disponible");
      return;
    }
    if (montoNum > saldoDisponibleDevolver) {
      toast.error("El monto a devolver no puede superar el saldo disponible");
      return;
    }
    devolverMutation.mutate({
      clienteId: anticipoDevolver.id_cliente,
      metodoPago: metodoSeleccionado,
      monto: montoNum,
      observacion,
    });
  };

  return (
    <Container>
      {isPending ? (
        <LoaderBox>
          <span>
            <strong>Guardando</strong>
          </span>
          <BeatLoader color={theme.text} size={8} />
        </LoaderBox>
      ) : (
        <Card>
          <VolverBtn funcion={() => setStatePantallaAnticipos(false)} />
          <HeaderBox>
            <span className="title">Anticipos</span>
            <span className="subtitle">
              Gestiona anticipos, saldos a favor y devoluciones de clientes
              registrados
            </span>
          </HeaderBox>

          <TabsRow>
            <Btn1
              titulo="Registrar anticipo"
              width="100%"
              bgcolor={tabActiva === "registrar" ? "#7C3AED" : "#ffffff"}
              color={tabActiva === "registrar" ? "#FFFFFF" : undefined}
              icono={<Icon icon="lucide:wallet-cards" width="18" height="18" />}
              funcion={() => cambiarTab("registrar")}
            />
            <Btn1
              titulo="Devolver anticipo"
              width="100%"
              bgcolor={tabActiva === "devolver" ? "#EF4444" : "#ffffff"}
              color={tabActiva === "devolver" ? "#FFFFFF" : undefined}
              icono={<Icon icon="lucide:rotate-ccw" width="18" height="18" />}
              funcion={() => cambiarTab("devolver")}
            />
          </TabsRow>

          <SectionLabel>Método de pago</SectionLabel>
          <MetodosGrid>
            {metodosPermitidos.map((item) => (
              <div className="box" key={item.id}>
                <Btn1
                  funcion={() => setMetodoSeleccionado(item)}
                  imagen={item.icono && item.icono !== "-" ? item.icono : null}
                  border="0"
                  height="56px"
                  width="100%"
                  titulo={item.nombre}
                  bgcolor={
                    item.id === metodoSeleccionado?.id ? "#ffd700" : "#fff"
                  }
                />
              </div>
            ))}
          </MetodosGrid>

          <form onSubmit={handleSubmit}>
            <FormArea>
              {tabActiva === "registrar" ? (
                <>
                  <SelectorRow>
                    <label>Cliente:</label>
                    <BuscadorList
                      key="buscador-registrar"
                      data={clientesDisponibles}
                      itemSelect={clienteRegistrar}
                      onSelect={setClienteRegistrar}
                      setBuscador={setBuscadorCliente}
                      displayField="etiqueta"
                      openOnFocus={true}
                      syncSelectedToInput={true}
                      placeholder={
                        loadingClientes
                          ? "Cargando clientes..."
                          : "Buscar o seleccionar cliente registrado..."
                      }
                      emptyMessage="No se encontraron clientes registrados"
                    />
                  </SelectorRow>
                  <InfoBox>
                    <span>Saldo a favor actual:</span>
                    <strong>
                      {FormatearNumeroDinero(
                        saldoActualRegistrar,
                        dataempresa?.currency || "COP",
                        dataempresa?.iso || "CO",
                      )}
                    </strong>
                  </InfoBox>
                </>
              ) : (
                <>
                  <SelectorRow>
                    <label>Cliente con saldo:</label>
                    <BuscadorList
                      key="buscador-devolver"
                      data={clientesConSaldo}
                      itemSelect={anticipoDevolver}
                      onSelect={(item) => {
                        setAnticipoDevolver(item);
                        setMonto(
                          item
                            ? String(Number(item.saldo_disponible) || "")
                            : "",
                        );
                      }}
                      setBuscador={setBuscadorCliente}
                      displayField="etiqueta"
                      openOnFocus={true}
                      syncSelectedToInput={true}
                      placeholder={
                        loadingAnticipos
                          ? "Cargando saldos..."
                          : clientesConSaldo.length === 0
                            ? "No hay clientes con saldo disponible"
                            : "Buscar o seleccionar cliente con saldo..."
                      }
                      emptyMessage="No hay clientes con saldo disponible"
                    />
                  </SelectorRow>
                  <InfoBox>
                    <span>Saldo disponible a devolver:</span>
                    <strong>
                      {FormatearNumeroDinero(
                        saldoDisponibleDevolver,
                        dataempresa?.currency || "COP",
                        dataempresa?.iso || "CO",
                      )}
                    </strong>
                  </InfoBox>
                  <NotaSaldo>
                    Si el cliente desea conservar el dinero como saldo a favor
                    para una futura compra, no registres devolución.
                  </NotaSaldo>
                </>
              )}

              <FieldLabel>
                {tabActiva === "registrar"
                  ? "Monto del anticipo:"
                  : "Monto a devolver:"}
              </FieldLabel>
              <InputText2>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={
                    tabActiva === "devolver" && saldoDisponibleDevolver > 0
                      ? saldoDisponibleDevolver
                      : undefined
                  }
                  className="form__field"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  required
                />
              </InputText2>

              <FieldLabel>Motivo / Observación (opcional):</FieldLabel>
              <InputText2>
                <textarea
                  rows="2"
                  className="form__field"
                  placeholder={
                    tabActiva === "registrar"
                      ? "Ej. Anticipo para procedimiento o pedido"
                      : "Ej. Solicitud de devolución por cancelación"
                  }
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                />
              </InputText2>

              <ActionRow>
                <Btn1
                  color="#fff"
                  border="2px"
                  bgcolor={tabActiva === "registrar" ? "#10B981" : "#EF4444"}
                  width="100%"
                  titulo={
                    tabActiva === "registrar"
                      ? "Registrar anticipo"
                      : "Confirmar devolución"
                  }
                />
              </ActionRow>
            </FormArea>
          </form>
        </Card>
      )}
    </Container>
  );
};

const Container = styled.div`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  background-color: ${({ theme }) => theme.bgtotal};
  color: ${({ theme }) => theme.text};
  z-index: 50;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  padding: 28px 16px 40px;
  box-sizing: border-box;
`;

const Card = styled.div`
  position: relative;
  width: min(560px, 96vw);
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
  overflow: visible;
`;

const HeaderBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  .title {
    font-size: 24px;
    font-weight: 700;
  }
  .subtitle {
    font-size: 13px;
    color: ${({ theme }) => theme.colorSubtitle};
  }
`;

const TabsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const SectionLabel = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const MetodosGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
  gap: 10px;
  .box {
    display: flex;
  }
`;

const FormArea = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SelectorRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
  z-index: 20;
  label {
    font-size: 13.5px;
    font-weight: 600;
  }
`;

const InfoBox = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-radius: 10px;
  background-color: ${({ theme }) => theme.bg2};
  border: 1px solid ${({ theme }) => theme.color2};
  font-size: 14px;
  strong {
    color: #10b981;
    font-size: 16px;
  }
`;

const NotaSaldo = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const FieldLabel = styled.span`
  font-size: 13.5px;
  font-weight: 600;
`;

const ActionRow = styled.div`
  margin-top: 6px;
  display: flex;
  gap: 10px;
`;

const LoaderBox = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  height: 100vh;
`;

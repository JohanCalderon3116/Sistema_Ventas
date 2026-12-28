import { useEffect, useMemo, useState } from "react";
import styled, { useTheme } from "styled-components";
import { useForm } from "react-hook-form";
import { BeatLoader } from "react-spinners";
import { Icon } from "@iconify/react";
import { toast } from "sonner";
import {
  Btn1,
  FormatearNumeroDinero,
  InputText2,
  SelectList,
  useCreditosStore,
  useEmpresaStore,
  useInsertarAbonoCreditoMuatationStack,
  useMetodosPagoStore,
  useMostrarCreditosQueryStack,
  useMovimientosCreditosStore,
  VolverBtn,
} from "../../../../index";
import TicketAbonoCredito from "../../../../reports/TicketAbonoCredito";
import { ModalChristmasOverlayBanner } from "../../../../christmas";
import {
  calcularResumenAbonoEnVivo,
  esCreditoSeleccionadoValido,
  esMetodoEfectivo,
  filtrarYOrdenarMetodosAbonoCredito,
  validarDatosAbonoCredito,
} from "../../../../utils/abonoCreditoLogic";
import { formatearFechaHoraExacta } from "../../../../utils/ticketMovimientoHelper";

const CREDIT_BLUE = "#0284C7";
const CREDIT_BLUE_DARK = "#0369A1";

export const PantallaAbonoCredito = () => {
  const theme = useTheme();
  const { setStateIngresoCredito } = useMovimientosCreditosStore();
  const { creditosItemSelect, setCreditosItemSelect } = useCreditosStore();
  const { dataempresa } = useEmpresaStore();
  const { dataMetodosPago, selectMetodo, setSelectMetodo } =
    useMetodosPagoStore();
  const [montoVista, setMontoVista] = useState("");
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: {
      monto: "",
      motivo: "",
    },
  });

  const { data: dataCreditos = [] } = useMostrarCreditosQueryStack();
  const currency = dataempresa?.currency || "COP";
  const iso = dataempresa?.iso || "CO";

  const metodosPermitidos = useMemo(
    () => filtrarYOrdenarMetodosAbonoCredito(dataMetodosPago),
    [dataMetodosPago],
  );

  const creditoSeleccionado = useMemo(() => {
    if (!esCreditoSeleccionadoValido(creditosItemSelect)) {
      return null;
    }
    return (
      (dataCreditos || []).find((item) => item.id === creditosItemSelect.id) ||
      creditosItemSelect
    );
  }, [creditosItemSelect, dataCreditos]);

  useEffect(() => {
    if (Array.isArray(creditosItemSelect)) {
      setCreditosItemSelect(null);
    }
  }, [creditosItemSelect, setCreditosItemSelect]);

  useEffect(() => {
    if (metodosPermitidos.length === 0) return;
    if (
      selectMetodo &&
      metodosPermitidos.some((item) => item.id === selectMetodo.id)
    ) {
      return;
    }
    const efectivo = metodosPermitidos.find((item) =>
      esMetodoEfectivo(item?.nombre),
    );
    setSelectMetodo(efectivo || metodosPermitidos[0]);
  }, [metodosPermitidos, selectMetodo, setSelectMetodo]);

  const resumen = useMemo(
    () =>
      calcularResumenAbonoEnVivo({
        credito: creditoSeleccionado,
        monto: montoVista,
      }),
    [creditoSeleccionado, montoVista],
  );

  const formatoDinero = (valor) =>
    FormatearNumeroDinero(Number(valor) || 0, currency, iso);

  async function imprimirConVentanaEmergente(data, result) {
    const c = creditoSeleccionado;
    const monto = Number(result?.monto ?? parseFloat(data?.monto)) || 0;
    const cupoMaximo = Number(result?.cupo_maximo ?? c?.cupo_maximo) || 0;
    const saldoAnterior =
      Number(result?.saldo_anterior ?? c?.saldo_actual) || 0;
    const nuevoSaldo = Number(
      result?.saldo_nuevo ?? Math.max(saldoAnterior - monto, 0),
    );
    const nuevoDisponible = Number(
      result?.credito_disponible ?? Math.max(cupoMaximo - nuevoSaldo, 0),
    );
    const fechaFormateada = formatearFechaHoraExacta(
      result?.fecha_movimiento || new Date().toISOString(),
    );

    const dataenv = {
      titulo: "ABONO A CRÉDITO",
      logo: dataempresa?.logo,
      nombre_empresa: dataempresa?.nombre,
      direccion_empresa: dataempresa?.direccion_fiscal,
      pais: dataempresa?.pais,
      currency,
      iso,
      fecha: fechaFormateada,
      cliente:
        result?.cliente || c?.nombres || c?.clientes_proveedores?.nombres || "-",
      credito_maximo_aprobado: cupoMaximo,
      saldo_anterior: saldoAnterior,
      credito_disponible: nuevoDisponible,
      debe: nuevoSaldo,
      monto,
      motivo: result?.motivo ?? data?.motivo ?? "",
      metodo_pago: result?.metodo_pago || selectMetodo?.nombre || "Efectivo",
    };
    setMontoVista("");
    reset();
    await TicketAbonoCredito("print", dataenv);
  }

  const { isPending, mutate: doInsertar } =
    useInsertarAbonoCreditoMuatationStack(imprimirConVentanaEmergente);

  const manejadorEnvio = (data) => {
    const validacion = validarDatosAbonoCredito({
      credito: creditoSeleccionado,
      monto: data?.monto,
      metodoPago: selectMetodo,
    });
    if (!validacion.valido) {
      toast.error(validacion.error);
      return;
    }
    doInsertar(data);
  };

  const handleMetodoClick = (item) => {
    setSelectMetodo(item);
  };

  const metodoEsEfectivo = esMetodoEfectivo(selectMetodo?.nombre);

  return (
    <Container>
      {isPending ? (
        <ConteinerLoader>
          <span>
            <strong>Guardando</strong>
          </span>
          <BeatLoader color={theme.text} size={8} />
        </ConteinerLoader>
      ) : (
        <Panel>
          <ModalChristmasOverlayBanner
            character="penguin"
            speech="¡Abono festivo al día!"
            compact
          />

          <HeaderSection>
            <TopRow>
              <TitleArea>
                <VolverWrap>
                  <VolverBtn funcion={() => setStateIngresoCredito(false)} />
                </VolverWrap>
                <TitleBlock>
                  <CreditIconBadge>
                    <Icon icon="lucide:credit-card" width="22" height="22" />
                  </CreditIconBadge>
                  <TitleTexts>
                    <span className="title">Abonar Crédito</span>
                    <span className="subtitle">
                      Registra pagos de cartera con cualquier método habilitado
                    </span>
                  </TitleTexts>
                </TitleBlock>
              </TitleArea>

              <SelectorWrap>
                <SelectorLabel>Cliente con crédito</SelectorLabel>
                <SelectList
                  data={dataCreditos}
                  itemSelect={creditoSeleccionado}
                  onSelect={setCreditosItemSelect}
                  displayField="nombres"
                  placeholder="Selecciona un cliente"
                />
              </SelectorWrap>
            </TopRow>

            <KpiBar>
              <KpiCard>
                <span className="kpi-label">Cupo máximo</span>
                <strong className="kpi-value">
                  {resumen.tieneCredito ? formatoDinero(resumen.cupoMaximo) : "-"}
                </strong>
              </KpiCard>
              <KpiCard $highlight="debt">
                <span className="kpi-label">Saldo pendiente (Debe)</span>
                <strong className="kpi-value">
                  {resumen.tieneCredito ? formatoDinero(resumen.saldoActual) : "-"}
                </strong>
              </KpiCard>
              <KpiCard $highlight="available">
                <span className="kpi-label">Crédito disponible</span>
                <strong className="kpi-value">
                  {resumen.tieneCredito
                    ? formatoDinero(resumen.creditoDisponible)
                    : "-"}
                </strong>
              </KpiCard>
            </KpiBar>

            <LiveIndicator $error={resumen.excedeSaldo}>
              <div className="live-left">
                <Icon
                  icon={
                    resumen.excedeSaldo
                      ? "lucide:alert-triangle"
                      : "lucide:calculator"
                  }
                  width="18"
                  height="18"
                />
                <span>Saldo restante después del abono:</span>
              </div>
              <div className="live-right">
                {!resumen.tieneCredito ? (
                  <span className="muted">
                    Selecciona un cliente para calcular
                  </span>
                ) : resumen.excedeSaldo ? (
                  <strong className="error-msg">
                    Supera la deuda ({formatoDinero(resumen.saldoActual)})
                  </strong>
                ) : (
                  <>
                    <strong>{formatoDinero(resumen.saldoRestante)}</strong>
                    {resumen.montoNumerico > 0 &&
                      resumen.saldoRestante === 0 && (
                        <SaldadoPill>Saldado</SaldadoPill>
                      )}
                  </>
                )}
              </div>
            </LiveIndicator>
          </HeaderSection>

          <BodyGrid>
            <FormColumn>
              <form onSubmit={handleSubmit(manejadorEnvio)}>
                <FormContent>
                  <FieldGroup>
                    <FieldLabel>Monto a abonar</FieldLabel>
                    <InputText2>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form__field"
                        placeholder="0.00"
                        {...register("monto", {
                          required: "Ingresa el monto a abonar.",
                          onChange: (e) => setMontoVista(e.target.value),
                          validate: (value) => {
                            const num = Number(value);
                            if (!Number.isFinite(num) || num <= 0) {
                              return "El monto debe ser mayor a cero.";
                            }
                            if (
                              resumen.tieneCredito &&
                              num > resumen.saldoActual
                            ) {
                              return `No puedes abonar más de ${formatoDinero(resumen.saldoActual)}.`;
                            }
                            return true;
                          },
                        })}
                      />
                    </InputText2>
                    {errors.monto?.message && (
                      <ErrorText>{errors.monto.message}</ErrorText>
                    )}
                  </FieldGroup>

                  <FieldGroup>
                    <FieldLabel>Motivo / Observación (opcional)</FieldLabel>
                    <InputText2>
                      <textarea
                        className="form__field"
                        rows="3"
                        placeholder="Ej. Abono parcial, transferencia #1234..."
                        {...register("motivo")}
                      />
                    </InputText2>
                  </FieldGroup>

                  <SelectedMethodBox $esEfectivo={metodoEsEfectivo}>
                    <div className="method-main">
                      <span className="method-caption">Método elegido</span>
                      <strong className="method-name">
                        {selectMetodo?.nombre || "Sin seleccionar"}
                      </strong>
                    </div>
                    <span className="drawer-hint">
                      <Icon
                        icon={
                          metodoEsEfectivo
                            ? "lucide:banknote"
                            : "lucide:smartphone"
                        }
                        width="15"
                        height="15"
                      />
                      {metodoEsEfectivo
                        ? "Abre cajón de efectivo"
                        : "Digital · No abre cajón"}
                    </span>
                  </SelectedMethodBox>

                  <SubmitWrap>
                    <Btn1
                      color="#FFFFFF"
                      border="2px"
                      width="100%"
                      height="48px"
                      bgcolor={CREDIT_BLUE}
                      titulo="Registrar abono"
                      icono={<Icon icon="lucide:check-circle-2" width="18" height="18" />}
                    />
                  </SubmitWrap>
                </FormContent>
              </form>
            </FormColumn>

            <MethodsColumn>
              <MethodsHeader>
                <MethodsTitle>Método de pago</MethodsTitle>
                <MethodsCount>{metodosPermitidos.length} activos</MethodsCount>
              </MethodsHeader>

              <MethodsStack>
                {metodosPermitidos.map((item) => {
                  const isSelected = item.id === selectMetodo?.id;
                  return (
                    <MetodoItem
                      key={item.id}
                      $activo={isSelected}
                      title={item.nombre}
                    >
                      <Btn1
                        funcion={() => handleMetodoClick(item)}
                        imagen={
                          item.icono && item.icono !== "-" ? item.icono : null
                        }
                        border="0"
                        height="50px"
                        width="100%"
                        titulo={item.nombre}
                        bgcolor={isSelected ? CREDIT_BLUE : "#fff"}
                        color={isSelected ? "#FFFFFF" : undefined}
                      />
                    </MetodoItem>
                  );
                })}
              </MethodsStack>
            </MethodsColumn>
          </BodyGrid>
        </Panel>
      )}
    </Container>
  );
};

const Container = styled.div`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  z-index: 50;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 24px 16px 40px;
  box-sizing: border-box;
  background-color: ${({ theme }) => theme.bgtotal};
  color: ${({ theme }) => theme.text};
`;

const Panel = styled.div`
  position: relative;
  width: min(980px, 96vw);
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  border-top: 4px solid ${CREDIT_BLUE};
  border-radius: 18px;
  padding: 22px 26px 26px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-sizing: border-box;
  overflow: visible;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.14);

  @media (max-width: 640px) {
    padding: 16px 14px 22px;
    gap: 16px;
  }
`;

const HeaderSection = styled.header`
  position: relative;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.color2};
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const TitleArea = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 300px;
`;

const VolverWrap = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  & > div {
    margin-bottom: 0;
  }
`;

const TitleBlock = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const CreditIconBadge = styled.div`
  width: 42px;
  height: 42px;
  border-radius: 12px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${CREDIT_BLUE};
  background-color: rgba(2, 132, 199, 0.14);
  border: 1px solid rgba(2, 132, 199, 0.35);
`;

const TitleTexts = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  .title {
    font-size: 22px;
    font-weight: 700;
    line-height: 1.2;
    color: ${({ theme }) => theme.text};
  }

  .subtitle {
    font-size: 13px;
    color: ${({ theme }) => theme.colorSubtitle};
  }
`;

const SelectorWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 260px;
  flex: 0 1 320px;
  position: relative;
  z-index: 30;

  @media (max-width: 640px) {
    width: 100%;
    min-width: 0;
    flex: 1 1 100%;
  }
`;

const SelectorLabel = styled.label`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const KpiBar = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 8px;
  }
`;

const KpiCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.bg2};
  border: 1px solid
    ${({ $highlight, theme }) =>
      $highlight === "debt"
        ? "rgba(2, 132, 199, 0.4)"
        : $highlight === "available"
          ? "rgba(16, 185, 129, 0.32)"
          : theme.color2};

  .kpi-label {
    font-size: 12px;
    font-weight: 500;
    color: ${({ theme }) => theme.colorSubtitle};
  }

  .kpi-value {
    font-size: 17px;
    font-weight: 700;
    color: ${({ $highlight, theme }) =>
      $highlight === "debt"
        ? CREDIT_BLUE
        : $highlight === "available"
          ? "#10B981"
          : theme.text};
  }
`;

const LiveIndicator = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border-radius: 10px;
  background-color: ${({ $error }) =>
    $error ? "rgba(239, 68, 68, 0.12)" : "rgba(2, 132, 199, 0.1)"};
  border: 1px solid
    ${({ $error }) =>
      $error ? "rgba(239, 68, 68, 0.45)" : "rgba(2, 132, 199, 0.35)"};
  font-size: 13.5px;

  .live-left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    color: ${({ $error, theme }) => ($error ? "#EF4444" : theme.text)};
  }

  .live-right {
    display: inline-flex;
    align-items: center;
    gap: 8px;

    strong {
      font-size: 15px;
      color: ${CREDIT_BLUE};
    }

    .error-msg {
      color: #ef4444;
      font-size: 13.5px;
    }

    .muted {
      font-size: 12.5px;
      color: ${({ theme }) => theme.colorSubtitle};
    }
  }
`;

const SaldadoPill = styled.span`
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #ffffff;
  background-color: #10b981;
`;

const BodyGrid = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 22px;
  align-items: start;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    gap: 18px;
  }
`;

const FormColumn = styled.section`
  padding: 20px;
  border-radius: 14px;
  background-color: ${({ theme }) => theme.bg2};
  border: 1px solid ${({ theme }) => theme.color2};
  min-width: 0;
`;

const FormContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FieldLabel = styled.span`
  font-size: 13.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`;

const ErrorText = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: #ef4444;
`;

const SelectedMethodBox = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border-radius: 10px;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid rgba(2, 132, 199, 0.35);

  .method-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .method-caption {
    font-size: 11.5px;
    color: ${({ theme }) => theme.colorSubtitle};
  }

  .method-name {
    font-size: 14px;
    font-weight: 700;
    color: ${CREDIT_BLUE};
  }

  .drawer-hint {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 600;
    color: ${({ $esEfectivo }) => ($esEfectivo ? "#10B981" : CREDIT_BLUE)};
    background-color: ${({ $esEfectivo }) =>
      $esEfectivo ? "rgba(16, 185, 129, 0.12)" : "rgba(2, 132, 199, 0.12)"};
  }
`;

const SubmitWrap = styled.div`
  margin-top: 4px;
  display: flex;

  button {
    border-color: ${CREDIT_BLUE_DARK};
  }
`;

const MethodsColumn = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border-radius: 14px;
  background-color: ${({ theme }) => theme.bg2};
  border: 1px solid ${({ theme }) => theme.color2};
  min-width: 0;
`;

const MethodsHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const MethodsTitle = styled.span`
  font-size: 14px;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
`;

const MethodsCount = styled.span`
  font-size: 11.5px;
  font-weight: 600;
  color: ${CREDIT_BLUE};
  padding: 2px 10px;
  border-radius: 999px;
  background-color: rgba(2, 132, 199, 0.12);
  border: 1px solid rgba(2, 132, 199, 0.28);
`;

const MethodsStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 360px;
  overflow-y: auto;
  padding-right: 4px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colorScroll || "#3F3F46"};
    border-radius: 10px;
  }
`;

const MetodoItem = styled.div`
  display: flex;
  width: 100%;
  min-width: 0;

  button {
    width: 100%;
    justify-content: flex-start;
    padding: 10px 14px;
    border: 1.5px solid
      ${({ $activo, theme }) => ($activo ? CREDIT_BLUE : theme.color2)};
    box-shadow: ${({ $activo }) =>
      $activo ? "0 4px 14px rgba(2, 132, 199, 0.28)" : "none"};
  }

  .content {
    width: 100%;
    justify-content: flex-start;
    gap: 10px;
    min-width: 0;
  }

  .btn {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .btn-text {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13.5px;
  }
`;

const ConteinerLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  height: 100%;
`;

import { useEffect } from "react";
import styled, { useTheme } from "styled-components";
import { useForm } from "react-hook-form";
import { BeatLoader } from "react-spinners";
import { Icon } from "@iconify/react";
import "react-datepicker/dist/react-datepicker.css";
import { useCierreCajaStore } from "../../../../store/CierreCajaStore";
import {
  Btn1,
  InputText2,
  useEmpresaStore,
  useMetodosPagoStore,
  VolverBtn,
} from "../../../../index";
import { useInsertarIngresosSalidasCajasMutationStack } from "../../../../tanstack/MovimientosCajaStack";
import { esMetodoPermitidoSinCreditoNiMixto } from "../../../../tanstack/AnticiposStack";
import TicketEntradasSalidas from "../../../../reports/TicketEntradasSalidas";
import { ModalChristmasOverlayBanner } from "../../../../christmas";

export const PantallaIngresoSalidaDinero = () => {
  const { tipoRegistro, setStateIngresoSalida } = useCierreCajaStore();
  const { dataempresa } = useEmpresaStore();
  const { dataMetodosPago, selectMetodo, setSelectMetodo } =
    useMetodosPagoStore();
  const theme = useTheme();
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm();
  const esIngreso = tipoRegistro === "ingreso";
  const accentColor = esIngreso ? "#10B981" : "#EF4444";

  async function imprimirConVentanaEmergente(data) {
    const ahora = new Date();
    const fechaFormateada = ahora.toLocaleDateString();
    const dataenv = {
      tipo: tipoRegistro,
      logo: dataempresa?.logo,
      direccion_empresa: dataempresa?.direccion_fiscal,
      pais: dataempresa?.pais,
      fecha: fechaFormateada,
      metodo_pago: selectMetodo?.nombre,
      monto: parseFloat(data.monto) || 0,
      motivo: data.motivo,
    };
    await TicketEntradasSalidas("print", dataenv);
  }

  const { isPending, mutate: doInsertar } =
    useInsertarIngresosSalidasCajasMutationStack(
      reset,
      imprimirConVentanaEmergente,
    );

  const manejadorEnvio = (data) => {
    doInsertar(data);
  };

  const handleMetodoClick = (item) => {
    setSelectMetodo(item);
  };

  const metodosPermitidos = (dataMetodosPago || []).filter((item) =>
    esMetodoPermitidoSinCreditoNiMixto(item?.nombre),
  );

  useEffect(() => {
    const efectivo = metodosPermitidos.find(
      (item) => item.nombre?.trim().toLowerCase() === "efectivo",
    );
    if (efectivo) {
      setSelectMetodo(efectivo);
    } else if (metodosPermitidos[0]) {
      setSelectMetodo(metodosPermitidos[0]);
    }
  }, [dataMetodosPago]);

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
        <Panel $accent={accentColor}>
          <ModalChristmasOverlayBanner
            compact
            character={esIngreso ? "elf" : "kid2"}
            speech={
              esIngreso
                ? "¡Ingreso navideño a caja!"
                : "¡Retiro registrado al día!"
            }
          />
          <HeaderSection>
            <VolverWrap>
              <VolverBtn funcion={() => setStateIngresoSalida(false)} />
            </VolverWrap>
            <TitleRow $accent={accentColor}>
              <IconBadge $accent={accentColor}>
                <Icon
                  icon={
                    esIngreso
                      ? "lucide:arrow-down-circle"
                      : "lucide:arrow-up-circle"
                  }
                  width="24"
                  height="24"
                />
              </IconBadge>
              <TitleText>
                <span className="title">
                  {esIngreso
                    ? "Ingresar dinero a caja"
                    : "Retirar dinero de caja"}
                </span>
                <span className="subtitle">
                  {esIngreso
                    ? "Selecciona el método de pago y registra el monto que entra"
                    : "Selecciona el método de pago y registra el monto que sale"}
                </span>
              </TitleText>
            </TitleRow>
          </HeaderSection>

          <BodyGrid>
            <MetodosCol>
              <ColumnHeader>
                <SectionLabel>Método de pago</SectionLabel>
                <CountPill>{metodosPermitidos.length} disponibles</CountPill>
              </ColumnHeader>
              <MetodosGrid>
                {metodosPermitidos.map((item, index) => {
                  const isSelected = item.id === selectMetodo?.id;
                  return (
                    <div
                      className="box"
                      key={item.id ?? index}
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
                        bgcolor={isSelected ? accentColor : "#fff"}
                        color={isSelected ? "#FFFFFF" : undefined}
                      />
                    </div>
                  );
                })}
              </MetodosGrid>
            </MetodosCol>

            <FormCol>
              <SelectedBadge $accent={accentColor}>
                <span className="label">Método seleccionado:</span>
                <strong className="value">{selectMetodo?.nombre || "-"}</strong>
              </SelectedBadge>

              <form action="" onSubmit={handleSubmit(manejadorEnvio)}>
                <FormArea>
                  <FieldGroup>
                    <FieldLabel>Monto:</FieldLabel>
                    <InputText2>
                      <input
                        type="number"
                        step="0.01"
                        className="form__field"
                        placeholder="0.00"
                        {...register("monto", {
                          required: true,
                          valueAsNumber: true,
                        })}
                      />
                    </InputText2>
                    {errors.monto?.type === "required" && (
                      <ErrorText>Campo requerido</ErrorText>
                    )}
                  </FieldGroup>

                  <FieldGroup>
                    <FieldLabel>Motivo (Puede ser blanco)</FieldLabel>
                    <InputText2>
                      <textarea
                        type="text"
                        className="form__field"
                        rows="3"
                        placeholder="Motivo"
                        {...register("motivo")}
                      />
                    </InputText2>
                  </FieldGroup>

                  <SubmitWrap>
                    <Btn1
                      color="#fff"
                      border="2px"
                      width="100%"
                      bgcolor={accentColor}
                      titulo={
                        esIngreso ? "Registrar ingreso" : "Registrar retiro"
                      }
                    />
                  </SubmitWrap>
                </FormArea>
              </form>
            </FormCol>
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
  z-index: 50;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 28px 16px 40px;
  box-sizing: border-box;
  background-color: ${({ theme }) => theme.bgtotal};
  color: ${({ theme }) => theme.text};
`;

const Panel = styled.div`
  position: relative;
  width: min(900px, 95vw);
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  border-top: 4px solid ${({ $accent }) => $accent};
  border-radius: 16px;
  padding: 24px 28px 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-sizing: border-box;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);

  @media (max-width: 640px) {
    padding: 18px 16px 22px;
  }
`;

const HeaderSection = styled.div`
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid ${({ theme }) => theme.color2};
`;

const VolverWrap = styled.div`
  display: flex;
  align-items: center;
  & > div {
    margin-bottom: 0;
  }
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;

const IconBadge = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ $accent }) => $accent};
  background-color: ${({ $accent }) =>
    $accent === "#10B981"
      ? "rgba(16, 185, 129, 0.14)"
      : "rgba(239, 68, 68, 0.14)"};
  border: 1px solid
    ${({ $accent }) =>
      $accent === "#10B981"
        ? "rgba(16, 185, 129, 0.35)"
        : "rgba(239, 68, 68, 0.35)"};
`;

const TitleText = styled.div`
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

const BodyGrid = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
  align-items: start;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    gap: 18px;
  }
`;

const MetodosCol = styled.section`
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
`;

const ColumnHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const SectionLabel = styled.span`
  font-size: 13.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`;

const CountPill = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colorSubtitle};
  padding: 2px 10px;
  border-radius: 999px;
  background-color: ${({ theme }) => theme.bg2};
  border: 1px solid ${({ theme }) => theme.color2};
`;

const MetodosGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(125px, 1fr));
  gap: 8px;
  max-height: 340px;
  overflow-y: auto;
  padding: 4px 4px 6px 2px;

  .box {
    display: flex;
    min-width: 0;

    button {
      padding: 8px 10px;
      min-width: 0;
      width: 100%;
    }

    .content {
      min-width: 0;
      width: 100%;
      gap: 6px;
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
      font-size: 13px;
    }
  }
`;

const FormCol = styled.section`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border-radius: 14px;
  background-color: ${({ theme }) => theme.bg2};
  border: 1px solid ${({ theme }) => theme.color2};
  min-width: 0;
`;

const SelectedBadge = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid
    ${({ $accent }) =>
      $accent === "#10B981"
        ? "rgba(16, 185, 129, 0.4)"
        : "rgba(239, 68, 68, 0.4)"};
  font-size: 13px;

  .label {
    color: ${({ theme }) => theme.colorSubtitle};
    flex-shrink: 0;
  }

  .value {
    color: ${({ $accent }) => $accent};
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const FormArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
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

const SubmitWrap = styled.div`
  margin-top: 4px;
  display: flex;
`;

const ConteinerLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  height: 100%;
`;

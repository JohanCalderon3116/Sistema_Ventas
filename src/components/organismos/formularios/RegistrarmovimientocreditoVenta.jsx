import { createPortal } from "react-dom";
import styled, { useTheme } from "styled-components";
import { ModalChristmasCardShell } from "../../../christmas";
import { useBloquearScrollFondo } from "../../../hooks/useBloquearScrollFondo";
import { InputText, Btn1 } from "../../../index";
import { useForm } from "react-hook-form";
import { BtnClose } from "../../ui/buttons/BtnClose";
import { toast, Toaster } from "sonner";
import { BuscadorList } from "../../ui/lists/Buscador";
import { BeatLoader } from "react-spinners";
import { useCreditosStore } from "../../../store/CreditosStore";
import { FormatearNumeroDinero } from "../../../utils/Conversiones";
import {
  useBuscarCreditsoQueryStack,
  useInsertarMovimientoCreditoMutationStack,
  useMostrarCreditosQueryStack,
} from "../../../tanstack/CreditosStack";
import { v } from "../../../styles/variables";

export function RegistrarmovimientocreditoVenta({ onClose }) {
  const {
    creditosItemSelect,
    setCreditosItemSelect,
    setBuscador: setBuscadorCreditos,
    datacreditos,
  } = useCreditosStore();
  const theme = useTheme();
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm();
  const { error } = useMostrarCreditosQueryStack();
  useBuscarCreditsoQueryStack();
  const { isPending, mutate: doInsertar } =
    useInsertarMovimientoCreditoMutationStack({ onClose, resetFuction });
  const handlesub = (data) => {
    doInsertar(data);
  };
  function resetFuction() {
    reset();
  }
  useBloquearScrollFondo(true);
  if (error) {
    toast.error(`error: ${error.message}`);
  }

  const contenidoModal = (
    <>
      <Toaster richColors />
      <Container>
        {isPending ? (
          <ConteinerLoader>
            <span>
              <strong>Guardando</strong>
            </span>
            <BeatLoader color={theme.color1 || "#8B5CF6"} size={8} />
          </ConteinerLoader>
        ) : (
          <ModalChristmasCardShell
            character="kid1"
            speech="¡Fiado registrado!"
            topClearance={42}
          >
            <div className="sub-contenedor">
              <div className="headers">
                <section>
                  <h1>Registrar fiado</h1>
                </section>
                <section>
                  <BtnClose funcion={onClose} />
                </section>
              </div>
              <form className="formulario" onSubmit={handleSubmit(handlesub)}>
                <section className="form-subcontainer">
                  <BuscadorList
                    data={datacreditos}
                    onSelect={setCreditosItemSelect}
                    itemSelect={creditosItemSelect}
                    setBuscador={setBuscadorCreditos}
                    displayField="nombres"
                  ></BuscadorList>
                  <Detalle>
                    Nombre:{" "}
                    <strong>
                      {" "}
                      {creditosItemSelect?.nombres
                        ? creditosItemSelect?.nombres
                        : "-"}{" "}
                    </strong>
                  </Detalle>
                  <Detalle>
                    Credito máximo aprobado:{" "}
                    <strong>
                      {" "}
                      {creditosItemSelect?.cupo_maximo
                        ? FormatearNumeroDinero(
                            creditosItemSelect?.cupo_maximo,
                            "COP",
                            "CO",
                          )
                        : "-"}{" "}
                    </strong>
                  </Detalle>
                  <Detalle>
                    Credito disponible:
                    <strong>
                      {" "}
                      {creditosItemSelect?.credito_disponible
                        ? FormatearNumeroDinero(
                            creditosItemSelect?.credito_disponible,
                            "COP",
                            "CO",
                          )
                        : "-"}{" "}
                    </strong>
                  </Detalle>
                  <article>
                    <InputText icono={<v.iconoflechaderecha />}>
                      <input
                        className="form__field"
                        type="text"
                        placeholder="Observacion (opcional)"
                        {...register("observacion")}
                      />
                      <label className="form__label">
                        Observacion (Opcional)
                      </label>
                    </InputText>
                  </article>
                  <Btn1
                    disabled={!creditosItemSelect?.nombres}
                    icono={<v.iconoguardar />}
                    titulo="Guardar"
                    bgcolor="#18181B"
                    color="#FFFFFF"
                  />
                </section>
              </form>
            </div>
          </ModalChristmasCardShell>
        )}
      </Container>
    </>
  );

  return typeof document !== "undefined"
    ? createPortal(contenidoModal, document.body)
    : contenidoModal;
}

const Container = styled.div`
  transition: 0.5s;
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  background-color: rgba(9, 9, 11, 0.55);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  box-sizing: border-box;
  z-index: 1000;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  & > * {
    margin: auto;
  }
  .sub-contenedor {
    position: relative;
    width: 500px;
    max-width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    overflow-x: hidden;
    border-radius: 16px;
    background: ${({ theme }) => theme.bgcards || theme.body};
    color: ${({ theme }) => theme.text};
    border: 1px solid ${({ theme }) => theme.color2};
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.28);
    padding: 16px 36px 24px 36px;
    z-index: 100;
    scrollbar-width: thin;
    scrollbar-color: ${({ theme }) => theme.colorScroll || "#3F3F46"}
      transparent;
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
    .headers {
      position: relative;
      z-index: 5;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      h1 {
        font-size: 20px;
        font-weight: 700;
        color: ${({ theme }) => theme.text};
      }
      span {
        font-size: 20px;
        cursor: pointer;
      }
    }
    .formulario {
      position: relative;
      z-index: 5;
      .form-subcontainer {
        gap: 20px;
        display: flex;
        flex-direction: column;
      }
    }
    @media ${v.bplisa} {
      width: 450px;
      max-width: 90%;
      padding: 13px 25px 20px 25px;
    }
    @media ${v.bpmarge} {
      width: 95%;
      max-width: 95%;
      padding: 13px 18px 20px 18px;
      .headers {
        h1 {
          font-size: 18px;
        }
      }
    }
  }
`;

const Detalle = styled.span`
  color: ${({ theme }) => theme.text};

  strong {
    color: #8b5cf6;
    font-weight: 700;
  }
`;

const ConteinerLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  height: 100vh;
  color: ${({ theme }) => theme.text};
  span {
    strong {
      font-size: 18px;
    }
  }
`;

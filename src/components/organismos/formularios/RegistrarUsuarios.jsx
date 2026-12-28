import { createPortal } from "react-dom";
import styled, { useTheme } from "styled-components";
import { ModalChristmasCardShell } from "../../../christmas";
import { useBloquearScrollFondo } from "../../../hooks/useBloquearScrollFondo";
import {
  InputText,
  Btn1,
  useCajasStore,
  SelectList,
  useSucursalesStore,
  PermisosUser,
  useInsertarUsuariosPorEmpresaMutationStack,
} from "../../../index";
import { useForm } from "react-hook-form";
import { BtnClose } from "../../ui/buttons/BtnClose";
import { Toaster } from "sonner";
import { Icon } from "@iconify/react";
import { BeatLoader } from "react-spinners";
import {
  useMostrarCajaPorSucursalQueryStack,
  useMostrarSucursalesXEmpresaStack,
} from "../../../tanstack/SucursalesStack";

export function RegistrarUsuarios({ accion, dataSelect, onClose }) {
  const { cajaSelelctItem, setCajaSelelctItem } = useCajasStore();
  const { sucursalesItemSelect, selectSucursal } = useSucursalesStore();
  const theme = useTheme();
  const { data: dataSucursales, isLoading: isLoadingSucursales } =
    useMostrarSucursalesXEmpresaStack();
  const { data: dataCaja, isLoading: isLoadingSCaja } =
    useMostrarCajaPorSucursalQueryStack();
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm();
  const { isPending, mutate: doInsertar } =
    useInsertarUsuariosPorEmpresaMutationStack({ accion, dataSelect, onClose });
  const manejadorInsertar = (data) => {
    doInsertar(data);
  };
  useBloquearScrollFondo(true);
  const isLoading = isLoadingSucursales || isLoadingSCaja;
  if (isLoading) {
    const loaderModal = (
      <Container>
        <ConteinerLoader>
          <span>
            <strong>Cargando</strong>
          </span>
          <BeatLoader color={theme.color1 || "#8B5CF6"} size={8} />
        </ConteinerLoader>
      </Container>
    );
    return typeof document !== "undefined"
      ? createPortal(loaderModal, document.body)
      : loaderModal;
  }
  const contenidoModal = (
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
          character="santa"
          speech="¡Bienvenido al equipo!"
          fullWidth
          maxWidth="96vw"
          topClearance={48}
        >
          <Form
            className="sub-contenedor"
            onSubmit={handleSubmit(manejadorInsertar)}
          >
            <Header>
              <Title>
                {accion == "Editar" ? "Editar Usuarios" : "Registrar Usuario"}
              </Title>
              <BtnClose funcion={onClose}></BtnClose>
            </Header>
            <section className="main">
              <section className="area1">
                <article>
                  <InputText
                    icono={<Icon icon="lucide:user-plus" height="24"></Icon>}
                  >
                    <input
                      className="form__field"
                      defaultValue={
                        accion === "Editar" ? dataSelect?.email : ""
                      }
                      type="email"
                      placeholder="Correo"
                      disabled={accion === "Editar"}
                      {...register("email", {
                        required: true,
                      })}
                    />
                    <label className="form__label">Correo</label>
                    {errors.email?.type === "required" && (
                      <p>Campo requerido</p>
                    )}
                  </InputText>
                </article>
                <article>
                  <InputText
                    icono={<Icon icon="lucide:key-round" height="24"></Icon>}
                  >
                    <input
                      className="form__field"
                      defaultValue=""
                      type="password"
                      placeholder="Contraseña"
                      disabled={accion === "Editar"}
                      {...register("pass", {
                        required: accion === "Editar" ? false : true,
                      })}
                    />
                    <label className="form__label">Contraseña</label>
                    {errors.pass?.type === "required" && <p>Campo requerido</p>}
                  </InputText>
                </article>
                <article>
                  <InputText
                    icono={<Icon icon="lucide:user" height="24"></Icon>}
                  >
                    <input
                      className="form__field"
                      defaultValue={
                        accion === "Editar" ? dataSelect?.usuario : ""
                      }
                      type="text"
                      placeholder="Nombres"
                      {...register("nombres", {
                        required: true,
                      })}
                    />
                    <label className="form__label">Nombres</label>
                    {errors.nombres?.type === "required" && (
                      <p>Campo requerido</p>
                    )}
                  </InputText>
                </article>
                <article>
                  <InputText
                    icono={<Icon icon="lucide:id-card" height="24"></Icon>}
                  >
                    <input
                      className="form__field"
                      defaultValue={
                        accion === "Editar" ? dataSelect?.nro_doc : ""
                      }
                      type="number"
                      placeholder="C.C"
                      {...register("nro_doc", {
                        required: true,
                      })}
                    />
                    <label className="form__label">C.C</label>
                    {errors.nombres?.type === "required" && (
                      <p>Campo requerido</p>
                    )}
                  </InputText>
                </article>
                <article>
                  <InputText
                    icono={<Icon icon="lucide:phone" height="24"></Icon>}
                  >
                    <input
                      className="form__field"
                      defaultValue={
                        accion === "Editar" ? dataSelect?.telefono : ""
                      }
                      type="number"
                      placeholder="telefono"
                      {...register("telefono", {
                        required: true,
                      })}
                    />
                    <label className="form__label">Telefono</label>
                    {errors.telefono?.type === "required" && (
                      <p>Campo requerido</p>
                    )}
                  </InputText>
                </article>
                <span>Asignación de caja</span>
                <article className="contentasignacion">
                  <span>Sucursal: </span>
                  <SelectList
                    onSelect={selectSucursal}
                    itemSelect={sucursalesItemSelect}
                    displayField="nombre"
                    data={dataSucursales}
                  ></SelectList>
                </article>
                <article className="contentasignacion">
                  <span>Caja: </span>
                  <SelectList
                    onSelect={setCajaSelelctItem}
                    itemSelect={cajaSelelctItem}
                    displayField="descripcion"
                    data={dataCaja}
                  ></SelectList>
                </article>
                <Btn1 titulo="Guardar" color="#fff" bgcolor="#18181B"></Btn1>
              </section>
              <section className="area2">
                <PermisosUser></PermisosUser>
              </section>
            </section>
          </Form>
        </ModalChristmasCardShell>
      )}
    </Container>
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
    max-height: 90vh;
    overflow-y: auto;
    overflow-x: hidden;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: ${({ theme }) => theme.bgcards || theme.body};
  color: ${({ theme }) => theme.text};
  padding: 24px;
  border-radius: 16px;
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  max-height: 90vh;
  width: 100%;
  max-width: 96vw;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => theme.color2};
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.28);
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.colorScroll || "#3F3F46"} transparent;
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
  .main {
    display: flex;
    flex-direction: column;
    gap: 15px;
    overflow-y: auto;
    .area1 {
      display: flex;
      flex-direction: column;
      flex-shrink: 0; /* antes: height: 100% */
      align-items: center;
      gap: 14px;

      .contentasignacion {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      > * {
        flex-shrink: 0; /* nada se aplasta */
      }

      > :last-child {
        margin-top: 12px;
      }
    }
  }
`;

const Header = styled.div`
  width: 100%;
  display: flex;
`;

const Title = styled.span`
  font-size: 24px;
  font-weight: 700;
`;

const ConteinerLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
`;

import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { Icon } from "@iconify/react";
import { Btn1 } from "../moleculas/Btn1";
import {
  claveAvisoSesion,
  construirLinkWhatsappVeronica,
  construirMensajeAviso24h,
  construirNotificacionesSuscripcion,
} from "../../utils/suscripcionUiHelper";

export const NotificacionesSistema = ({ estadoSuscripcion }) => {
  const [abierto, setAbierto] = useState(false);
  const [popupCerrado, setPopupCerrado] = useState(false);
  const contenedorRef = useRef(null);

  const notificaciones = useMemo(
    () => construirNotificacionesSuscripcion(estadoSuscripcion),
    [estadoSuscripcion],
  );
  const esAviso24h = estadoSuscripcion?.estado_acceso === "aviso_24h";
  const storageKey = useMemo(
    () => claveAvisoSesion(estadoSuscripcion),
    [estadoSuscripcion],
  );

  useEffect(() => {
    if (!esAviso24h) {
      setPopupCerrado(false);
      return;
    }
    try {
      const yaCerrado = sessionStorage.getItem(storageKey) === "1";
      setPopupCerrado(yaCerrado);
    } catch {
      setPopupCerrado(false);
    }
  }, [esAviso24h, storageKey]);

  useEffect(() => {
    if (!abierto) return;
    const manejarClickFuera = (event) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(event.target)
      ) {
        setAbierto(false);
      }
    };
    document.addEventListener("mousedown", manejarClickFuera);
    return () => document.removeEventListener("mousedown", manejarClickFuera);
  }, [abierto]);

  const cerrarPopupSesion = () => {
    setPopupCerrado(true);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {}
  };

  const abrirWhatsappVeronica = () => {
    const url = construirLinkWhatsappVeronica(estadoSuscripcion);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <CampanaWrapper ref={contenedorRef}>
        <CampanaBtn
          type="button"
          aria-label="Notificaciones del sistema"
          onClick={() => setAbierto((prev) => !prev)}
          $tieneAlertas={notificaciones.length > 0}
        >
          <Icon icon="lucide:bell" width="19" height="19" />
          {notificaciones.length > 0 && <Badge>{notificaciones.length}</Badge>}
        </CampanaBtn>

        {abierto && (
          <Popover>
            <PopoverHeader>
              <span>Notificaciones</span>
              {notificaciones.length > 0 && (
                <ContadorChip>{notificaciones.length} activa(s)</ContadorChip>
              )}
            </PopoverHeader>
            {notificaciones.length === 0 ? (
              <EmptyState>
                <Icon icon="lucide:check-circle-2" width="22" height="22" />
                <span>Sin notificaciones pendientes</span>
              </EmptyState>
            ) : (
              <ListaNotificaciones>
                {notificaciones.map((item) => (
                  <NotificacionItem key={item.id}>
                    <div className="titulo-row">
                      <Icon
                        icon="lucide:alert-triangle"
                        width="17"
                        height="17"
                      />
                      <strong>{item.titulo}</strong>
                    </div>
                    <p>{item.mensaje}</p>
                    <Btn1
                      titulo="Enviar soporte a Verónica"
                      bgcolor="#10B981"
                      color="#FFFFFF"
                      width="100%"
                      funcion={abrirWhatsappVeronica}
                    />
                  </NotificacionItem>
                ))}
              </ListaNotificaciones>
            )}
          </Popover>
        )}
      </CampanaWrapper>

      {esAviso24h && !popupCerrado && (
        <VentanaEmergente role="dialog" aria-label="Aviso fecha límite de pago">
          <PopupHeader>
            <div className="titulo-popup">
              <Icon icon="lucide:clock-alert" width="20" height="20" />
              <strong>Fecha límite de pago — Últimas 24 horas</strong>
            </div>
            <CerrarMiniBtn
              type="button"
              aria-label="Cerrar aviso"
              onClick={cerrarPopupSesion}
            >
              <Icon icon="lucide:x" width="16" height="16" />
            </CerrarMiniBtn>
          </PopupHeader>
          <PopupTexto>{construirMensajeAviso24h(estadoSuscripcion)}</PopupTexto>
          <PopupAcciones>
            <Btn1
              titulo="Enviar soporte a Verónica"
              bgcolor="#10B981"
              color="#FFFFFF"
              funcion={abrirWhatsappVeronica}
            />
            <Btn1 titulo="Entendido" funcion={cerrarPopupSesion} />
          </PopupAcciones>
        </VentanaEmergente>
      )}
    </>
  );
};

const CampanaWrapper = styled.div`
  position: fixed;
  top: 14px;
  right: 16px;
  z-index: 90;
`;

const CampanaBtn = styled.button`
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid
    ${({ $tieneAlertas, theme }) =>
      $tieneAlertas ? "rgba(239, 68, 68, 0.45)" : theme.color2};
  background-color: ${({ theme }) => theme.bgcards};
  color: ${({ theme }) => theme.text};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
  transition: transform 0.16s ease;

  &:hover {
    transform: translateY(-1px);
  }
`;

const Badge = styled.span`
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background-color: #ef4444;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const Popover = styled.div`
  position: absolute;
  top: 48px;
  right: 0;
  width: min(340px, 90vw);
  border-radius: 14px;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  color: ${({ theme }) => theme.text};
`;

const PopoverHeader = styled.div`
  padding: 12px 14px;
  border-bottom: 1px solid ${({ theme }) => theme.color2};
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 700;
  font-size: 14px;
`;

const ContadorChip = styled.span`
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: rgba(239, 68, 68, 0.14);
  color: #ef4444;
`;

const EmptyState = styled.div`
  padding: 22px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const ListaNotificaciones = styled.div`
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const NotificacionItem = styled.div`
  padding: 12px;
  border-radius: 10px;
  background-color: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.35);
  display: flex;
  flex-direction: column;
  gap: 10px;

  .titulo-row {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #f59e0b;
    font-size: 13.5px;
  }

  p {
    margin: 0;
    font-size: 12.8px;
    line-height: 1.45;
    color: ${({ theme }) => theme.text};
  }
`;

const VentanaEmergente = styled.div`
  position: fixed;
  bottom: 58px;
  right: 16px;
  z-index: 2500;
  width: min(390px, calc(100vw - 32px));
  border-radius: 16px;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1.5px solid rgba(245, 158, 11, 0.55);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.3);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: ${({ theme }) => theme.text};
`;

const PopupHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;

  .titulo-popup {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #f59e0b;
    font-size: 14px;
    line-height: 1.3;
  }
`;

const CerrarMiniBtn = styled.button`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colorSubtitle};
  cursor: pointer;
  padding: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const PopupTexto = styled.p`
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.text};
`;

const PopupAcciones = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
`;

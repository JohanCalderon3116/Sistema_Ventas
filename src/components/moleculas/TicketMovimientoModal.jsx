import { useState } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { Icon } from "@iconify/react";
import { Toaster, toast } from "sonner";
import { ModalChristmasCardShell } from "../../christmas";
import { useBloquearScrollFondo } from "../../hooks/useBloquearScrollFondo";
import { useEmpresaStore } from "../../store/EmpresaStore";
import { FormatearNumeroDinero } from "../../utils/Conversiones";
import { construirDatosComprobanteMovimiento } from "../../utils/ticketMovimientoHelper";
import TicketEntradasSalidas from "../../reports/TicketEntradasSalidas";
import TicketAnticipo from "../../reports/TicketAnticipo";
import TicketAbonoCredito from "../../reports/TicketAbonoCredito";

const esDispositivoMovilOTablet = () => {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isMobileUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(
      ua,
    );
  const isTouchTablet =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  const isSmallScreen = window.innerWidth <= 1024;
  return isMobileUA || isTouchTablet || isSmallScreen;
};

export const TicketMovimientoModal = ({
  isOpen,
  onClose,
  categoria,
  movimiento,
  credito = null,
}) => {
  const { dataempresa } = useEmpresaStore();
  const [generandoPdf, setGenerandoPdf] = useState(false);

  useBloquearScrollFondo(Boolean(isOpen && movimiento));

  if (!isOpen || !movimiento) return null;

  const datos = construirDatosComprobanteMovimiento({
    categoria,
    movimiento,
    dataempresa,
    credito,
  });

  if (!datos) return null;

  const formatoDinero = (val) =>
    FormatearNumeroDinero(Number(val) || 0, datos.currency, datos.iso);

  const handleGenerarPdf = async () => {
    if (esDispositivoMovilOTablet()) {
      toast.warning(
        "La generación e impresión de PDF solo está disponible desde un computador (PC).",
      );
      return;
    }
    if (generandoPdf) return;
    try {
      setGenerandoPdf(true);
      if (datos.categoria === "caja") {
        await TicketEntradasSalidas("print", datos.pdfPayload);
      } else if (datos.categoria === "anticipo") {
        await TicketAnticipo("print", datos.pdfPayload);
      } else if (datos.categoria === "abono_credito") {
        await TicketAbonoCredito("print", datos.pdfPayload);
      }
    } catch (error) {
      console.error("Error generando el PDF del comprobante:", error);
      toast.error("No se pudo generar el PDF del comprobante.");
    } finally {
      setGenerandoPdf(false);
    }
  };

  const contenidoModal = (
    <>
      <Toaster richColors position="top-center" />
      <Overlay onClick={onClose}>
        <ModalChristmasCardShell
          character="robot"
          speech="¡Comprobante listo!"
          topClearance={46}
        >
          <Ticket onClick={(e) => e.stopPropagation()}>
            <CloseButton type="button" onClick={onClose}>
              ✕
            </CloseButton>

            {datos.logo && (
              <LogoBox>
                <img src={datos.logo} alt="logo" />
              </LogoBox>
            )}

            <EmpresaNombre>{datos.nombre_empresa}</EmpresaNombre>
            <EmpresaInfo>
              {datos.direccion_empresa ? `${datos.direccion_empresa} - ` : ""}
              {datos.pais}
            </EmpresaInfo>

            <ComprobanteBox>
              <strong>{datos.titulo}</strong>
              <span>{datos.subtitulo}</span>
            </ComprobanteBox>

            <Divider $dashed />

            <InfoRow>
              <span>FECHA Y HORA</span>
              <span>{datos.fecha_hora}</span>
            </InfoRow>

            {datos.categoria === "caja" && (
              <>
                <InfoRow>
                  <span>CAJERO / USUARIO</span>
                  <span>{datos.usuario}</span>
                </InfoRow>
                <InfoRow>
                  <span>SUCURSAL</span>
                  <span>{datos.sucursal}</span>
                </InfoRow>
                <InfoRow>
                  <span>CAJA</span>
                  <span>{datos.caja}</span>
                </InfoRow>
                <InfoRow>
                  <span>MÉTODO DE PAGO</span>
                  <span>{datos.metodo_pago}</span>
                </InfoRow>
              </>
            )}

            {datos.categoria === "anticipo" && (
              <>
                <InfoRow>
                  <span>CLIENTE</span>
                  <span>{datos.cliente}</span>
                </InfoRow>
                <InfoRow>
                  <span>CAJERO / USUARIO</span>
                  <span>{datos.usuario}</span>
                </InfoRow>
                <InfoRow>
                  <span>MÉTODO DE PAGO</span>
                  <span>{datos.metodo_pago}</span>
                </InfoRow>
              </>
            )}

            {datos.categoria === "abono_credito" && (
              <>
                <InfoRow>
                  <span>CLIENTE</span>
                  <span>{datos.cliente}</span>
                </InfoRow>
                <InfoRow>
                  <span>MÉTODO DE PAGO</span>
                  <span>{datos.metodo_pago}</span>
                </InfoRow>
              </>
            )}

            <Divider $dashed />

            <TotalBlock>
              <SectionLabel>{datos.etiquetaMonto}</SectionLabel>
              <MontoDestacado>{formatoDinero(datos.monto)}</MontoDestacado>
            </TotalBlock>

            {datos.categoria === "anticipo" && (
              <>
                <Divider $dashed />
                <InfoRow>
                  <span>SALDO ANTERIOR</span>
                  <span>{formatoDinero(datos.saldo_anterior)}</span>
                </InfoRow>
                <InfoRow>
                  <span>SALDO NUEVO</span>
                  <strong>{formatoDinero(datos.saldo_nuevo)}</strong>
                </InfoRow>
              </>
            )}

            {datos.categoria === "abono_credito" &&
              (datos.credito_maximo_aprobado !== null ||
                datos.saldo_actual !== null) && (
                <>
                  <Divider $dashed />
                  <SectionLabel>DATOS VIGENTES DEL CRÉDITO</SectionLabel>
                  {datos.credito_maximo_aprobado !== null && (
                    <InfoRow>
                      <span>CRÉDITO MÁX. APROBADO</span>
                      <span>
                        {formatoDinero(datos.credito_maximo_aprobado)}
                      </span>
                    </InfoRow>
                  )}
                  {datos.saldo_actual !== null && (
                    <InfoRow>
                      <span>SALDO ACTUAL</span>
                      <strong>{formatoDinero(datos.saldo_actual)}</strong>
                    </InfoRow>
                  )}
                </>
              )}

            <Divider $dashed />

            <SectionLabel>
              {datos.categoria === "caja"
                ? "DESCRIPCIÓN / MOTIVO"
                : "OBSERVACIÓN / MOTIVO"}
            </SectionLabel>
            <DetalleTexto>
              {datos.categoria === "caja"
                ? datos.descripcion
                : datos.observacion}
            </DetalleTexto>

            <Divider $dashed />

            <PiePagina>{datos.pie_pagina}</PiePagina>

            <PdfButtonContainer>
              <PdfButton
                type="button"
                onClick={handleGenerarPdf}
                disabled={generandoPdf}
              >
                <Icon icon="mdi:file-pdf-box" width="18" height="18" />
                <span>
                  {generandoPdf ? "Generando PDF..." : "Imprimir PDF"}
                </span>
              </PdfButton>
            </PdfButtonContainer>
          </Ticket>
        </ModalChristmasCardShell>
      </Overlay>
    </>
  );

  return typeof document !== "undefined"
    ? createPortal(contenidoModal, document.body)
    : contenidoModal;
};

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  z-index: 1050;
`;

const Ticket = styled.div`
  position: relative;
  background: ${({ theme }) => theme.bg2};
  color: ${({ theme }) => theme.text};
  width: 320px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 20px;
  font-family: "Courier New", monospace;
  font-size: 13px;
  border-radius: 6px;
  border: 1px solid
    ${({ theme }) =>
      theme.body === "#fff" ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"};
  box-shadow: ${({ theme }) =>
    theme.body === "#fff"
      ? "0px 10px 25px rgba(0, 0, 0, 0.12)"
      : "0px 10px 30px rgba(0, 0, 0, 0.6)"};
`;

const CloseButton = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  background: transparent;
  border: none;
  font-size: 16px;
  cursor: pointer;
  color: ${({ theme }) => theme.text};
`;

const LogoBox = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
  img {
    width: 100px;
    height: 100px;
    object-fit: cover;
    border-radius: 4px;
  }
`;

const EmpresaNombre = styled.h3`
  text-align: center;
  margin: 4px 0 0;
  color: ${({ theme }) => theme.text};
`;

const EmpresaInfo = styled.p`
  text-align: center;
  margin: 2px 0 10px;
  font-size: 12px;
  color: ${({ theme }) => theme.text};
  opacity: 0.7;
`;

const ComprobanteBox = styled.div`
  border: 1px solid
    ${({ theme }) =>
      theme.body === "#fff" ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.15)"};
  border-radius: 6px;
  padding: 6px;
  text-align: center;
  margin-bottom: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: ${({ theme }) => theme.text};
  span {
    font-size: 11px;
    opacity: 0.75;
  }
`;

const Divider = styled.div`
  border-top: ${({ $dashed, theme }) => {
    const color = theme.body === "#fff" ? "#999" : "rgba(255,255,255,0.3)";
    return $dashed ? `1px dashed ${color}` : `1px solid ${color}`;
  }};
  margin: 10px 0;
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin: 3px 0;
  color: ${({ theme }) => theme.text};
  span:last-child,
  strong:last-child {
    text-align: right;
    word-break: break-word;
  }
`;

const SectionLabel = styled.p`
  color: ${({ theme }) => theme.text};
  opacity: 0.65;
  font-size: 11px;
  margin: 0 0 4px;
`;

const TotalBlock = styled.div`
  text-align: center;
  padding: 4px 0;
`;

const MontoDestacado = styled.div`
  font-size: 20px;
  font-weight: bold;
  color: ${({ theme }) => theme.text};
`;

const DetalleTexto = styled.p`
  margin: 2px 0 0;
  font-size: 12.5px;
  color: ${({ theme }) => theme.text};
  word-break: break-word;
  white-space: pre-wrap;
`;

const PiePagina = styled.p`
  text-align: center;
  font-size: 11px;
  margin-top: 8px;
  color: ${({ theme }) => theme.text};
  opacity: 0.7;
`;

const PdfButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 14px;
`;

const PdfButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 9px 14px;
  border-radius: 6px;
  border: 1px solid
    ${({ theme }) =>
      theme.body === "#fff" ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.2)"};
  background: #18181b;
  color: #ffffff;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition:
    opacity 0.2s ease,
    transform 0.15s ease;
  &:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

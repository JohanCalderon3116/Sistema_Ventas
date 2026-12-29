import { useState } from "react";
import { createPortal } from "react-dom";
import styled, { useTheme } from "styled-components";
import { BeatLoader } from "react-spinners";
import { Icon } from "@iconify/react";
import { ModalChristmasCardShell } from "../../christmas";
import { useBloquearScrollFondo } from "../../hooks/useBloquearScrollFondo";
import { useCreditosStore } from "../../store/CreditosStore";
import { useMovimientosCreditosStore } from "../../store/MovimientosCreditosStore";
import { useObtenerMovimientosCreditoQueryStack } from "../../tanstack/CreditosStack";
import { TicketMovimientoModal } from "./TicketMovimientoModal";
import { formatearFechaHoraExacta } from "../../utils/ticketMovimientoHelper";

const formatMoney = (n) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(n || 0);

export function HistorialCreditoModal() {
  const theme = useTheme();
  const [tab, setTab] = useState("venta");
  const [abonoTicket, setAbonoTicket] = useState(null);
  const { isHistorialOpen, cerrarHistorial } = useMovimientosCreditosStore();
  const { creditosItemSelect } = useCreditosStore();
  const { abrirTicketCredito } = useMovimientosCreditosStore();
  const { data, isLoading } = useObtenerMovimientosCreditoQueryStack();

  useBloquearScrollFondo(isHistorialOpen);

  if (!isHistorialOpen) return null;

  const movimientos = data?.filter((m) => m.tipo_movimiento === tab) ?? [];

  const handleClose = () => {
    setAbonoTicket(null);
    cerrarHistorial();
  };

  const contenidoModal = (
    <Overlay onClick={handleClose}>
      <ModalChristmasCardShell
        character="snowman"
        speech="¡Historial al día!"
        topClearance={46}
      >
        <Panel onClick={(e) => e.stopPropagation()}>
          <CloseButton type="button" onClick={handleClose}>
            ✕
          </CloseButton>
          <Titulo>{creditosItemSelect?.clientes_proveedores?.nombres}</Titulo>

          <Tabs>
            <TabBtn
              type="button"
              $active={tab === "venta"}
              onClick={() => setTab("venta")}
            >
              Ventas
            </TabBtn>
            <TabBtn
              type="button"
              $active={tab === "abono"}
              onClick={() => setTab("abono")}
            >
              Abonos
            </TabBtn>
          </Tabs>

          {isLoading ? (
            <LoaderContainer>
              <BeatLoader color={theme.text} size={8} />
            </LoaderContainer>
          ) : movimientos.length === 0 ? (
            <Vacio>
              No hay {tab === "venta" ? "ventas" : "abonos"} registrados
            </Vacio>
          ) : (
            <Lista>
              {movimientos.map((m) => (
                <Item
                  key={m.id}
                  $clickable={true}
                  onClick={() =>
                    tab === "venta"
                      ? abrirTicketCredito(m.id_venta)
                      : setAbonoTicket(m)
                  }
                  title={
                    tab === "venta"
                      ? "Ver ticket de venta"
                      : "Ver comprobante de abono"
                  }
                >
                  <Fila>
                    <FechaTexto>
                      {formatearFechaHoraExacta(m.fecha_movimiento)}
                    </FechaTexto>
                    <ValorTicket>
                      <strong>{formatMoney(m.valor)}</strong>
                      <Icon
                        icon="mdi:receipt-text-outline"
                        width="16"
                        height="16"
                      />
                    </ValorTicket>
                  </Fila>
                  {tab === "abono" && (
                    <MetodoRow>
                      <MetodoBadge>
                        {m.metodo_pago || m.metodos_pago?.nombre || "Efectivo"}
                      </MetodoBadge>
                    </MetodoRow>
                  )}
                  {m.observacion && m.observacion !== "-" && (
                    <Observacion>{m.observacion}</Observacion>
                  )}
                </Item>
              ))}
            </Lista>
          )}
        </Panel>
      </ModalChristmasCardShell>
    </Overlay>
  );

  return (
    <>
      {typeof document !== "undefined"
        ? createPortal(contenidoModal, document.body)
        : contenidoModal}
      <TicketMovimientoModal
        isOpen={Boolean(abonoTicket)}
        onClose={() => setAbonoTicket(null)}
        categoria="abono_credito"
        movimiento={abonoTicket}
        credito={creditosItemSelect}
      />
    </>
  );
}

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
  z-index: 1000;
`;

const Panel = styled.div`
  position: relative;
  background: ${({ theme }) => theme.bg2};
  color: ${({ theme }) => theme.text};
  width: 380px;
  max-height: 80vh;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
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

const Titulo = styled.h3`
  margin: 0 0 12px;
  text-align: center;
  color: ${({ theme }) => theme.text};
`;

const Tabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
`;

const TabBtn = styled.button`
  flex: 1;
  padding: 8px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  background: ${({ $active, theme }) =>
    $active ? theme.color2 : "transparent"};
  color: ${({ theme }) => theme.text};
  font-weight: ${({ $active }) => ($active ? 700 : 400)};
`;

const Lista = styled.div`
  overflow-y: auto;
  max-height: 60vh;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Item = styled.div`
  display: flex;
  flex-direction: column;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid rgba(161, 161, 161, 0.32);
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};
  transition: background-color 0.15s ease;
  &:hover {
    background: ${({ $clickable }) =>
      $clickable ? "rgba(128, 128, 128, 0.12)" : "transparent"};
  }
`;

const Fila = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
`;

const ValorTicket = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  svg {
    opacity: 0.7;
  }
`;

const Observacion = styled.small`
  opacity: 0.6;
  margin-top: 4px;
`;

const FechaTexto = styled.span`
  font-size: 12.5px;
`;

const MetodoRow = styled.div`
  display: flex;
  align-items: center;
  margin-top: 6px;
`;

const MetodoBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #0284c7;
  background: rgba(2, 132, 199, 0.14);
  border: 1px solid rgba(2, 132, 199, 0.35);
`;

const LoaderContainer = styled.div`
  display: flex;
  justify-content: center;
  padding: 40px 0;
`;

const Vacio = styled.p`
  text-align: center;
  opacity: 0.6;
  padding: 20px 0;
`;

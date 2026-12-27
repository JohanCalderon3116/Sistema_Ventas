import { useState } from "react";
import styled, { useTheme } from "styled-components";
import { BeatLoader } from "react-spinners";
import { Toaster } from "sonner";
import { Title } from "../atomos/Titles";
import { TicketModal } from "../moleculas/TicketModal";
import { TicketMovimientoModal } from "../moleculas/TicketMovimientoModal";
import { Buscador } from "../organismos/Buscador";
import { DateRangeFilterAnticipos } from "../organismos/DashboardDesign/DateRangeFilterAnticipos";
import { TablaMovimientosAnticipos } from "../organismos/tablas/TablaMovimientosAnticipos";
import { useAnticiposStore } from "../../store/AnticiposStore";
import { useEmpresaStore } from "../../store/EmpresaStore";
import { useVentasStore } from "../../store/VentasStore";
import { useMostrarMovimientosAnticiposQueryStack } from "../../tanstack/AnticiposStack";
import { PageHeaderHolidayBadge } from "../../christmas";

const TIPOS_FILTRO = [
  { id: "todos", label: "Todos" },
  { id: "anticipo", label: "Anticipo recibido" },
  { id: "aplicacion_venta", label: "Aplicado a venta" },
  { id: "devolucion", label: "Devolución" },
];

export const MovimientosAnticiposTemplate = () => {
  const theme = useTheme();
  const { dataempresa } = useEmpresaStore();
  const { abrirTicket } = useVentasStore();
  const [movimientoTicket, setMovimientoTicket] = useState(null);
  const {
    fechaInicio,
    fechaFin,
    clienteFiltroId,
    setClienteFiltroId,
    anticipoItemSelect,
    setAnticipoItemSelect,
    buscadorMovimientos,
    setBuscadorMovimientos,
    tipoMovimientoFiltro,
    setTipoMovimientoFiltro,
  } = useAnticiposStore();
  const { data: movimientos = [], isLoading } =
    useMostrarMovimientosAnticiposQueryStack({
      fechaInicio,
      fechaFin,
      idCliente: clienteFiltroId,
      buscadorCliente: buscadorMovimientos,
      tipoMovimiento: tipoMovimientoFiltro,
    });

  const handleBuscarCliente = (texto) => {
    if (clienteFiltroId) {
      setClienteFiltroId(null);
      setAnticipoItemSelect(null);
    }
    setBuscadorMovimientos(texto);
  };

  const limpiarFiltroCliente = () => {
    setClienteFiltroId(null);
    setAnticipoItemSelect(null);
  };

  return (
    <Container>
      <Toaster richColors position="top-center" />
      <section className="area1">
        <PageHeaderHolidayBadge
          moduleKey="movimientosanticipos"
          label="Movimientos de Anticipos"
        />
        <Title>Movimientos de anticipos</Title>
      </section>
      <ActionsContainer>
        <DateRangeFilterAnticipos />
        <FiltrosRow>
          <TipoGroup>
            {TIPOS_FILTRO.map((item) => (
              <TipoBtn
                key={item.id}
                type="button"
                $active={tipoMovimientoFiltro === item.id}
                onClick={() => setTipoMovimientoFiltro(item.id)}
              >
                {item.label}
              </TipoBtn>
            ))}
          </TipoGroup>
          <BuscadorWrap>
            {clienteFiltroId && (
              <ChipCliente>
                <span>
                  Cliente:{" "}
                  <strong>
                    {anticipoItemSelect?.cliente_nombre ||
                      `#${clienteFiltroId}`}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={limpiarFiltroCliente}
                  title="Quitar filtro de cliente"
                >
                  ×
                </button>
              </ChipCliente>
            )}
            <Buscador setBuscador={handleBuscarCliente} />
          </BuscadorWrap>
        </FiltrosRow>
      </ActionsContainer>
      <section className="main">
        {isLoading ? (
          <ConteinerLoader>
            <span>
              <strong>Cargando</strong>
            </span>
            <BeatLoader color={theme.text} size={8} />
          </ConteinerLoader>
        ) : (
          <TablaMovimientosAnticipos
            data={movimientos}
            dataempresa={dataempresa}
            onVerVenta={abrirTicket}
            onVerMovimiento={setMovimientoTicket}
          />
        )}
      </section>
      <TicketModal />
      <TicketMovimientoModal
        isOpen={Boolean(movimientoTicket)}
        onClose={() => setMovimientoTicket(null)}
        categoria="anticipo"
        movimiento={movimientoTicket}
      />
    </Container>
  );
};

const Container = styled.div`
  min-height: calc(100vh - 30px);
  min-width: 0;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  .area1 {
    position: relative;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 15px;
    min-height: 60px;
    min-width: 0;
    width: 100%;
    box-sizing: border-box;
  }
  .main {
    flex: 1;
    min-width: 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
`;

const ActionsContainer = styled.div`
  min-width: 0;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => theme.color2};
  border-radius: 12px;
  background-color: ${({ theme }) => theme.bgcards};
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 12px;
`;

const FiltrosRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 16px;
  min-width: 0;
`;

const TipoGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const TipoBtn = styled.button`
  padding: 7px 13px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  cursor: pointer;
  border: 1px solid
    ${({ $active, theme }) => ($active ? "#7c3aed" : theme.color2)};
  background-color: ${({ $active }) =>
    $active ? "rgba(124, 58, 237, 0.16)" : "transparent"};
  color: ${({ $active, theme }) => ($active ? "#7c3aed" : theme.text)};
  transition: all 0.15s ease;
`;

const BuscadorWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  max-width: 100%;
`;

const ChipCliente = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background-color: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.4);
  color: ${({ theme }) => theme.text};
  font-size: 13px;
  button {
    border: none;
    background: transparent;
    color: inherit;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    line-height: 1;
  }
`;

const ConteinerLoader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  height: 45vh;
`;

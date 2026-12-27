import { useState } from "react";
import styled from "styled-components";
import { Icon } from "@iconify/react";
import { Device } from "../../styles/breakpoints";
import {
  AreaCatalogoPos,
  AreaDetalleventaPos,
  AreaTecladoPos,
  FooterPos,
  HeaderPos,
  MenuFlotante,
  PantallaCierreCaja,
  PantallaCobro,
  PantallaIngresoSalidaDinero,
  SelectAlmacen,
  useBuscarProductosCodigoQueryStack,
  useCierreCajaStore,
  useDetalleVentasStore,
  useMostrarSerealizacionesVentasQueryStack,
  useMovimientosCreditosStore,
  useStockStore,
  useVentasStore,
} from "../../index";
import { Toaster } from "sonner";
import { useMostrarAlmacenesXSucursalQueryStack } from "../../tanstack/AlmacenesStack";
import { useMostrarStockAlmacenesyProductoQueryStack } from "../../tanstack/StockStack";
import { useMostrarImpresorasXCajaQueryStack } from "../../tanstack/ImpresorasStack";
import { PantallaAbonoCredito } from "../organismos/POSDesing/CajaDesing/PantallaAbonoCredito";
import { PantallaAnticipos } from "../organismos/POSDesing/CajaDesing/PantallaAnticipos";
import { PantallaMuestraValoresVenta } from "../organismos/POSDesing/PantallaMuestraValoresVenta";
import { useAnticiposStore } from "../../store/AnticiposStore";

export const POSTemplate = () => {
  const [vistaMovil, setVistaMovil] = useState("catalogo");
  const { statePantallaCobro } = useVentasStore();
  const { stateIngresoSalida, stateCierreCaja } = useCierreCajaStore();
  const { stateIngresoCredito } = useMovimientosCreditosStore();
  const { statePantallaAnticipos } = useAnticiposStore();
  const { stateModal } = useStockStore();
  const { detalleventa } = useDetalleVentasStore();
  const cantidadItemsVenta = detalleventa?.length || 0;
  useBuscarProductosCodigoQueryStack();
  useMostrarAlmacenesXSucursalQueryStack();
  useMostrarStockAlmacenesyProductoQueryStack();
  useMostrarSerealizacionesVentasQueryStack();
  useMostrarImpresorasXCajaQueryStack();
  return (
    <>
      <FondoCorporativoPOS aria-hidden="true" />
      <Container>
        {statePantallaCobro && <PantallaCobro />}
        <PantallaMuestraValoresVenta />
        <HeaderPos />
        <Main>
          <Toaster richColors position="top-center" />
          <MobileTabBar>
            <MobileTabBtn
              type="button"
              $active={vistaMovil === "catalogo"}
              onClick={() => setVistaMovil("catalogo")}
            >
              <Icon icon="lucide:layout-grid" width="15" height="15" />
              <span>Catálogo rápido</span>
            </MobileTabBtn>
            <MobileTabBtn
              type="button"
              $active={vistaMovil === "venta"}
              onClick={() => setVistaMovil("venta")}
            >
              <Icon icon="lucide:shopping-cart" width="15" height="15" />
              <span>Venta actual</span>
              {cantidadItemsVenta > 0 && (
                <MobileTabBadge>{cantidadItemsVenta}</MobileTabBadge>
              )}
            </MobileTabBtn>
          </MobileTabBar>
          <CatalogoSlot $visibleMovil={vistaMovil === "catalogo"}>
            <AreaCatalogoPos />
          </CatalogoSlot>
          <DetalleSlot $visibleMovil={vistaMovil === "venta"}>
            <AreaDetalleventaPos />
          </DetalleSlot>
          <AreaTecladoPos />
          {stateModal && <SelectAlmacen />}
        </Main>
        <FooterPos />
        <MenuFlotante />
        {stateIngresoSalida && <PantallaIngresoSalidaDinero />}
        {statePantallaAnticipos && <PantallaAnticipos />}
        {stateIngresoCredito && <PantallaAbonoCredito />}
        {stateCierreCaja && <PantallaCierreCaja />}
      </Container>
    </>
  );
};

const FondoCorporativoPOS = styled.div`
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
`;

const Container = styled.div`
  box-sizing: border-box;
  height: 100vh;
  padding: 50px 10px 12px 10px;
  display: grid;
  gap: 10px;
  grid-template-areas:
    "header"
    "main";
  grid-template-rows: 220px 1fr;
  position: relative;
  z-index: 1;
  @media ${Device.desktop} {
    grid-template-areas:
      "header header"
      "main main"
      "footer footer";
    grid-template-rows: 140px 1fr 60px;
    grid-template-columns: 1fr;
    padding-bottom: 12px;
  }
`;

const Main = styled.div`
  grid-area: main;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  position: relative;
  overflow: hidden;
  gap: 10px;
  @media ${Device.desktop} {
    flex-direction: row;
    align-items: stretch;
  }
`;

const MobileTabBar = styled.div`
  display: flex;
  gap: 6px;
  padding: 4px;
  border-radius: 12px;
  background: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  flex-shrink: 0;
  @media ${Device.desktop} {
    display: none;
  }
`;

const MobileTabBtn = styled.button`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 10px;
  border-radius: 9px;
  border: none;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  background: ${({ $active, theme }) =>
    $active
      ? theme.text === "#FFFFFF"
        ? "rgba(255, 255, 255, 0.12)"
        : "rgba(17, 17, 17, 0.08)"
      : "transparent"};
  color: ${({ $active, theme }) =>
    $active ? theme.text : theme.colorSubtitle};
  transition: all 0.15s ease;
`;

const MobileTabBadge = styled.span`
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: #10b981;
  color: #ffffff;
`;

const CatalogoSlot = styled.div`
  display: ${({ $visibleMovil }) => ($visibleMovil ? "flex" : "none")};
  width: 100%;
  min-height: 0;
  max-height: calc(100vh - 380px);
  flex: 1;
  @media ${Device.desktop} {
    display: flex;
    flex: 0 0 285px;
    width: 285px;
    max-height: none;
    height: 100%;
    min-width: 0;
  }
  @media (min-width: 1360px) {
    flex: 0 0 300px;
    width: 300px;
  }
  @media (min-width: 1520px) {
    flex: 0 0 320px;
    width: 320px;
  }
  @media (min-width: 1720px) {
    flex: 0 0 340px;
    width: 340px;
  }
`;

const DetalleSlot = styled.div`
  display: ${({ $visibleMovil }) => ($visibleMovil ? "flex" : "none")};
  width: 100%;
  min-height: 0;
  flex: 1;
  @media ${Device.desktop} {
    display: flex;
    flex: 1 1 0;
    min-width: 0;
    height: 100%;
  }
`;

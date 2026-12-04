import styled from "styled-components";
import {
  Btn1,
  TotalPos,
  useDetalleVentasStore,
  useMetodosPagoStore,
  useVentasStore,
} from "../../../index";
import { Device } from "../../../styles/breakpoints";
import { useValidarPermisosOpertivos } from "../../../hooks/UseValidarPermisosOpertivos";
export const AreaTecladoPos = () => {
  const { setStatePantallaCobro, stateMetodosPago } = useVentasStore();
  const { dataMetodosPago } = useMetodosPagoStore();
  const { validarPermiso } = useValidarPermisosOpertivos();
  const { detalleventa } = useDetalleVentasStore();
  const validarPermisosCobrar = (p) => {
    const response = validarPermiso("Cobrar venta");
    if (!response) return;
    setStatePantallaCobro({ data: detalleventa, tipocobro: p.nombre });
  };
  return (
    <Container $stateMetodosPago={stateMetodosPago}>
      <section className="areatipopago">
        {dataMetodosPago?.map((item, index) => {
          return (
            <article className="box" key={index}>
              <Btn1
                imagen={item.icono != "-" ? item.icono : null}
                funcion={() => validarPermisosCobrar(item)}
                border="0"
                height="52px"
                width="100%"
                titulo={item.nombre}
              ></Btn1>
            </article>
          );
        })}
      </section>
      <section className="totales">
        <TotalPos></TotalPos>
      </section>
    </Container>
  );
};

const Container = styled.div`
  border: 2px solid ${({ theme }) => theme.color2};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: absolute;
  bottom: 10px;
  width: calc(100% - 5px);
  border-radius: 15px;
  max-height: 90vh; 
  overflow: hidden; 
  @media ${Device.desktop} {
    position: relative;
    width: 285px;
    flex: 0 0 285px;
    bottom: initial;
    max-height: none;
    height: 100%;
  }
  @media (min-width: 1360px) {
    width: 300px;
    flex: 0 0 300px;
  }
  @media (min-width: 1520px) {
    width: 320px;
    flex: 0 0 320px;
  }
  @media (min-width: 1720px) {
    width: 340px;
    flex: 0 0 340px;
  }
  .areatipopago {
    display: ${({ $stateMetodosPago }) => ($stateMetodosPago ? "flex" : "none")};
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px;
    max-height: 45vh; 
    overflow-y: auto;
    @media ${Device.desktop} {
      display: flex;
      flex-wrap: wrap;
      align-content: flex-start;
      gap: 8px;
      padding: 10px;
      max-height: calc(100% - 96px); 
      overflow-y: auto;
    }
    .box {
      flex: 1 1 calc(50% - 6px);
      min-width: 112px;
      display: flex;
      gap: 8px;
      button {
        padding: 8px 10px;
        font-size: 13px;
      }
    }
  }
  .totales {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px;
    flex-shrink: 0;
    .subtotal {
      display: none;
      flex-direction: column;
      justify-content: end;
      text-align: end;
      gap: 10px;
      font-weight: 500;
      @media ${Device.desktop} {
        display: flex;
      }
    }
  }
`;

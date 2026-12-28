import styled from "styled-components";
import { useAsignacionCajaSucursalesStore } from "../../../store/AsignacionCajaSucursales";
import { useImpresorasStore } from "../../../store/ImpresorasStore";
import { useCierreCajaStore } from "../../../store/CierreCajaStore";

export const HeaderImpresoras = ({ qzConectado }) => {
  const { datSucursalesAsignadas, sucursalesItemSelectAsignadas } =
    useAsignacionCajaSucursalesStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const { dataImpresorasXCaja, qzConectado: qzConectadoStore } =
    useImpresorasStore();

  const asignacion =
    sucursalesItemSelectAsignadas ||
    (Array.isArray(datSucursalesAsignadas)
      ? datSucursalesAsignadas[0]
      : datSucursalesAsignadas) ||
    dataCierreCaja;

  const nombreSucursal =
    asignacion?.sucursales?.nombre ||
    asignacion?.caja?.sucursales?.nombre ||
    "Sin asignar";
  const nombreCaja = asignacion?.caja?.descripcion || "Sin asignar";
  const impresoraAsignada =
    dataImpresorasXCaja?.name && dataImpresorasXCaja.name !== "-"
      ? dataImpresorasXCaja.name
      : "Sin asignar";
  const conectado =
    typeof qzConectado === "boolean" ? qzConectado : Boolean(qzConectadoStore);

  return (
    <Container>
      <SubContainer>
        <ContainerSucursal>
          <span>Sucursal Asignada:</span>
          <span>Caja Asignada:</span>
          <span>Impresora Asignada:</span>
        </ContainerSucursal>
        <ContainerCaja>
          <span>{nombreSucursal}</span>
          <span>{nombreCaja}</span>
          <span>{impresoraAsignada}</span>
        </ContainerCaja>
      </SubContainer>
      <EstadoBadge $conectado={conectado}>
        <Punto $conectado={conectado} />
        <span>QZ Tray: {conectado ? "Conectado" : "Desconectado"}</span>
      </EstadoBadge>
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 18px 16px;
  position: relative;
  border-top: solid 1px ${({ theme }) => theme.color2};
  border-bottom: solid 1px ${({ theme }) => theme.color2};
  margin-bottom: 10px;
`;

const SubContainer = styled.div`
  display: flex;
  gap: 12px;
  font-size: 14px;
`;

const ContainerSucursal = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
  text-align: end;
  font-weight: 700;
`;

const ContainerCaja = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
  text-align: start;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const EstadoBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  background-color: ${({ $conectado }) =>
    $conectado ? "rgba(16, 185, 129, 0.14)" : "rgba(239, 68, 68, 0.14)"};
  color: ${({ $conectado }) => ($conectado ? "#10b981" : "#ef4444")};
`;

const Punto = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${({ $conectado }) => ($conectado ? "#10b981" : "#ef4444")};
`;

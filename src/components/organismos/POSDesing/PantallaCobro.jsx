import { Icon } from "@iconify/react";
import { useEffect, useRef } from "react";
import styled from "styled-components";
import { IngresoCobro } from "./IngresoCobro";
import { useVentasStore } from "../../../store/VentasStore";
import { useDetalleVentasStore } from "../../../store/DetalleVentasStore";
import { ModalChristmasCardShell } from "../../../christmas";

export const PantallaCobro = () => {
  const { setStatePantallaCobro, tipocobro } = useVentasStore();
  const ingresoCobroRef = useRef();
  const enviandoRef = useRef(false);
  const { detalleventa } = useDetalleVentasStore();
  const usaEfectivo = tipocobro === "Efectivo";

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "Enter") return;
      if (event.defaultPrevented) return;
      event.preventDefault();

      if (event.repeat) return;
      if (enviandoRef.current) return;

      if (ingresoCobroRef.current) {
        enviandoRef.current = true;
        ingresoCobroRef.current.mutateAsync().finally(() => {
          enviandoRef.current = false;
        });
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <Container>
      <ContentCobro $maxWidth={usaEfectivo ? "1360px" : "680px"}>
        <ModalChristmasCardShell
          character="robot"
          speech="¡Venta navideña lista!"
          topClearance={56}
          fullWidth
          maxWidth={usaEfectivo ? "1360px" : "680px"}
        >
          <IngresoCobro ref={ingresoCobroRef}></IngresoCobro>
        </ModalChristmasCardShell>
        <article
          className="contentverticket"
          onClick={() =>
            setStatePantallaCobro({ data: detalleventa, tipocobro: tipocobro })
          }
        >
          <Icon icon="line-md:arrow-left" width="24" height="24" />
          <span>Volver</span>
        </article>
      </ContentCobro>
    </Container>
  );
};

const Container = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 10px 28px 14px;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  z-index: 100;
  background-color: ${({ theme }) => theme.bgtotal};

  @media (max-width: 768px) {
    padding: 8px 12px 14px;
  }
`;

const ContentCobro = styled.section`
  margin: auto 0;
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth || "680px"};
  display: flex;
  justify-content: flex-start;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  .contentverticket {
    align-self: flex-end;
    cursor: pointer;
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
    padding: 4px 8px;
    border-radius: 8px;

    span {
      font-weight: 700;
      font-size: 16px;
    }

    .icon {
      font-size: 26px;
    }
  }
`;

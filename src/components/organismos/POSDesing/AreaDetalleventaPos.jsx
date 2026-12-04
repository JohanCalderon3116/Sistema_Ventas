import styled from "styled-components";
import { blur_in } from "../../../styles/Keyframes";
import { FormatearNumeroDinero } from "../../../utils/Conversiones";
import {
  Btn1,
  InputText2,
  Lottieanimation,
  useEmpresaStore,
} from "../../../index";
import animaciovacio from "../../../assets/vacioanimation.json.json";
import { Device } from "../../../styles/breakpoints";
import { Icon } from "@iconify/react";
import { useEffect, useMemo, useState } from "react";
import {
  useEditarCantidadDetalleVentaMutationStack,
  useEliminarCantidadDetalleVentaMutationStack,
  useMostrarDetalleVentaQueryStack,
} from "../../../tanstack/DetallesVentaStack";
import {
  PosChristmasActiveAccent,
  PosChristmasEmptyState,
  useChristmas,
  useChristmasStore,
} from "../../../christmas";
import { ProductVisualBadge } from "./ProductVisualBadge";

export const AreaDetalleventaPos = () => {
  const { dataempresa } = useEmpresaStore();
  const { isChristmasActive } = useChristmas();
  const setPosActiveSale = useChristmasStore((s) => s.setPosActiveSale);
  const [editIndex, setEditIndex] = useState(null);
  const [newCantidad, setNewCantidad] = useState(1);
  const { mutate: mutateEditarCantidadDetalleVenta } =
    useEditarCantidadDetalleVentaMutationStack();
  const { mutate: mutateEliminarDV } =
    useEliminarCantidadDetalleVentaMutationStack();

  const handleEditClick = (index, cantidad) => {
    setEditIndex(index);
    setNewCantidad(cantidad);
  };
  const handleInputChange = (e) => {
    const value = Math.max(0, parseFloat(e.target.value) || 0);
    setNewCantidad(value);
  };
  const handleInputBlur = (item) => {
    mutateEditarCantidadDetalleVenta({
      id: item.id,
      cantidad: newCantidad,
    });
    setEditIndex(null);
  };
  const handleKeyDown = (e, item) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleInputBlur(item);
    }
  };
  const { data: items } = useMostrarDetalleVentaQueryStack();

  const totalUnidades = useMemo(() => {
    if (!Array.isArray(items)) return 0;
    return items.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
  }, [items]);

  // Operational priority: tell decorative layer when POS has active line items
  useEffect(() => {
    setPosActiveSale(Boolean(items && items.length > 0));
    return () => setPosActiveSale(false);
  }, [items, setPosActiveSale]);

  const tieneItems = Boolean(items && items.length > 0);

  return (
    <AreaDetalleventa className={tieneItems ? "" : "animacion"}>
      {tieneItems ? (
        <>
          <VentaHeader>
            <div className="left">
              <Icon icon="lucide:shopping-bag" width="16" height="16" />
              <span>Detalle de la venta</span>
            </div>
            <div className="stats">
              <span className="pill">
                {items.length} {items.length === 1 ? "producto" : "productos"}
              </span>
              <span className="pill accent">
                {Number.isInteger(totalUnidades)
                  ? totalUnidades
                  : totalUnidades.toFixed(1)}{" "}
                uds.
              </span>
            </div>
          </VentaHeader>

          <ItemsList>
            {items.map((item, index) => (
              <Itemventa key={item.id ?? index}>
                <article className="contentdescripcion">
                  <div className="titleRow">
                    <div className="visualWrap">
                      <ProductVisualBadge
                        nombre={item.descripcion}
                        size={40}
                        iconSize={24}
                      />
                    </div>
                    <div className="textBlock">
                      <span className="descripcion">{item.descripcion}</span>
                      <span className="importe">
                        <strong>Precio unit:</strong>
                        <span className="precio-icon">•</span>
                        {FormatearNumeroDinero(
                          item.precio_venta,
                          dataempresa?.currency,
                          dataempresa?.iso,
                        )}
                      </span>
                    </div>
                  </div>
                  <ContentTotalResponsive>
                    <span className="importerespo">
                      <strong>Precio unit:</strong>
                      <span className="precio-icon">•</span>
                      {FormatearNumeroDinero(
                        item.precio_venta,
                        dataempresa?.currency,
                        dataempresa?.iso,
                      )}
                    </span>
                    <article className="contentTotaldetalleventarespon">
                      <span className="cantidad">
                        <strong>
                          {FormatearNumeroDinero(
                            item.total,
                            dataempresa?.currency,
                            dataempresa?.iso,
                          )}
                        </strong>
                      </span>
                      <span
                        className="delete"
                        onClick={() => mutateEliminarDV(item)}
                      >
                        <Icon icon="lucide:trash-2" width="18" height="18" />
                      </span>
                    </article>
                  </ContentTotalResponsive>
                </article>

                <article className="contentbtn">
                  <Btn1
                    funcion={() =>
                      mutateEditarCantidadDetalleVenta({
                        id: item.id,
                        cantidad: item.cantidad - 1,
                      })
                    }
                    width="36px"
                    height="36px"
                    icono={<Icon icon="lucide:minus" />}
                  />
                  {editIndex === index ? (
                    <InputText2>
                      <input
                        type="number"
                        value={newCantidad}
                        onChange={handleInputChange}
                        onBlur={() => handleInputBlur(item)}
                        onKeyDown={(e) => handleKeyDown(e, item)}
                        className="form__field"
                        min="1"
                      />
                    </InputText2>
                  ) : (
                    <>
                      <span className="cantidad">{item.cantidad}</span>
                      <Icon
                        icon="lucide:pencil"
                        onClick={() => handleEditClick(index, item.cantidad)}
                        className="edit-icon"
                      />
                    </>
                  )}
                  <Btn1
                    funcion={() =>
                      mutateEditarCantidadDetalleVenta({
                        id: item.id,
                        cantidad: item.cantidad + 1,
                      })
                    }
                    width="36px"
                    height="36px"
                    icono={<Icon icon="lucide:plus" />}
                  />
                </article>

                <article className="contentTotaldetalleventa">
                  <span className="subtotal-amount">
                    {FormatearNumeroDinero(
                      item.total,
                      dataempresa?.currency,
                      dataempresa?.iso,
                    )}
                  </span>
                  <span
                    className="delete"
                    onClick={() => mutateEliminarDV(item)}
                  >
                    <Icon icon="lucide:trash-2" width="18" height="18" />
                  </span>
                </article>
              </Itemventa>
            ))}
            <PosChristmasActiveAccent itemCount={items.length} />
          </ItemsList>
        </>
      ) : (
        <EmptyCartState>
          {isChristmasActive ? (
            <PosChristmasEmptyState />
          ) : (
            <div className="lottie-monochrome">
              <Lottieanimation animacion={animaciovacio} alto="180" ancho="180" />
            </div>
          )}
          <span className="empty-title">Sin productos en la venta actual</span>
          <span className="empty-sub">
            Escanea un código, busca arriba o selecciona un producto del catálogo
            rápido
          </span>
        </EmptyCartState>
      )}
    </AreaDetalleventa>
  );
};

const VentaHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  flex-shrink: 0;

  .left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: ${({ theme }) => theme.text};
    svg {
      color: #10b981;
    }
  }

  .stats {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    .pill {
      font-size: 12px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
      background: ${({ theme }) => theme.bgAlpha};
      border: 1px solid ${({ theme }) => theme.color2};
      color: ${({ theme }) => theme.colorSubtitle};
      &.accent {
        color: #10b981;
        border-color: rgba(16, 185, 129, 0.35);
        background: rgba(16, 185, 129, 0.12);
      }
    }
  }
`;

const ItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 4px;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colorScroll};
    border-radius: 10px;
  }
`;

const EmptyCartState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  padding: 24px;
  user-select: none;

  .lottie-monochrome {
    filter: grayscale(1) opacity(0.65);
    transition: opacity 0.25s ease;
  }

  .empty-title {
    font-size: 16px;
    font-weight: 700;
    color: ${({ theme }) => theme.text};
    opacity: 0.9;
  }

  .empty-sub {
    font-size: 13.5px;
    color: ${({ theme }) => theme.colorSubtitle};
    max-width: 360px;
  }
`;

const ContentTotalResponsive = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  width: 100%;
  justify-content: space-between;
  .importerespo {
    font-size: 14px;
    display: flex;
    align-items: center;
    width: 100%;
    color: ${({ theme }) => theme.text};
    opacity: 0.78;
  }
  .precio-icon {
    margin: 0 5px;
    color: ${({ theme }) => theme.colorSubtitle};
    font-size: 11px;
    opacity: 0.8;
  }
  @media ${Device.laptop} {
    display: none;
  }
  .contentTotaldetalleventarespon {
    display: flex;
    flex-direction: row-reverse;
    justify-content: flex-end;
    text-align: end;
    align-items: center;
    gap: 8px;
    width: 100%;
    .delete {
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
      transition: all 0.2s ease-out;
      &:hover {
        background: rgba(239, 68, 68, 0.2);
        transform: scale(1.05);
      }
      &:active {
        transform: scale(0.95);
      }
    }
  }
`;

const AreaDetalleventa = styled.section`
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 10px;
  max-height: calc(100vh - 420px);
  overflow: hidden;
  padding: 2px 4px;
  box-sizing: border-box;
  &.animacion {
    height: 100%;
    justify-content: center;
  }
  @media ${Device.laptop} {
    max-height: initial;
    height: 100%;
    min-height: 0;
  }
`;

const Itemventa = styled.section`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 12px 14px;
  border-radius: 13px;
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  animation: ${blur_in} 0.2s linear both;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;

  &:hover {
    border-color: ${({ theme }) =>
      theme.text === "#FFFFFF"
        ? "rgba(255, 255, 255, 0.22)"
        : "rgba(17, 17, 17, 0.22)"};
  }

  .contentdescripcion {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    min-width: 0;
    @media ${Device.laptop} {
      flex: 1 1 auto;
    }

    .titleRow {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .visualWrap {
      display: none;
      @media ${Device.laptop} {
        display: flex;
        flex-shrink: 0;
      }
    }

    .textBlock {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      flex: 1;
    }

    .descripcion {
      font-weight: 700;
      font-size: 17px;
      line-height: 1.25;
      color: ${({ theme }) => theme.text};
      word-break: break-word;
    }
    .importe {
      font-size: 13.5px;
      display: none;
      align-items: center;
      color: ${({ theme }) => theme.colorSubtitle};
      .precio-icon {
        margin: 0 5px;
        color: ${({ theme }) => theme.colorSubtitle};
        font-size: 11px;
      }
      strong {
        font-weight: 600;
      }
      @media ${Device.laptop} {
        display: flex;
      }
    }
  }

  .contentbtn {
    display: flex;
    width: 100%;
    gap: 10px;
    align-items: center;
    justify-content: center;
    @media ${Device.laptop} {
      flex: 0 0 auto;
      width: auto;
      gap: 8px;
    }
    .cantidad {
      font-size: 1.35rem;
      font-weight: 700;
      color: ${({ theme }) => theme.text};
      min-width: 26px;
      text-align: center;
    }
    .form__field {
      width: 64px;
      text-align: center;
    }
    .edit-icon {
      cursor: pointer;
      font-size: 16px;
      color: #10b981;
      transition: all 0.2s ease-out;
      &:hover {
        transform: scale(1.1);
      }
    }
  }

  .contentTotaldetalleventa {
    display: none;
    @media ${Device.laptop} {
      display: flex;
      flex-direction: row;
      justify-content: flex-end;
      text-align: end;
      align-items: center;
      gap: 12px;
      flex: 0 0 auto;
      min-width: 132px;
      white-space: nowrap;
      .subtotal-amount {
        font-size: 17px;
        font-weight: 800;
        color: ${({ theme }) => theme.text};
      }
      .delete {
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        width: 34px;
        height: 34px;
        border-radius: 8px;
        color: #ef4444;
        background: rgba(239, 68, 68, 0.12);
        transition: all 0.2s ease-out;
        &:hover {
          background: rgba(239, 68, 68, 0.22);
          transform: scale(1.05);
        }
      }
    }
  }

  @media ${Device.tablet} {
    flex-direction: row;
  }
`;

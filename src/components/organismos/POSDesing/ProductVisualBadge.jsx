import { useMemo, useState } from "react";
import styled from "styled-components";
import { Icon } from "@iconify/react";
import {
  clasificarVisualCategoria,
  clasificarVisualProducto,
} from "../../../utils/productVisualClassifier";

function hexToRgba(hex, alpha = 0.14) {
  if (!hex || typeof hex !== "string") return `rgba(16, 185, 129, ${alpha})`;
  const limpio = hex.trim().replace("#", "");
  if (limpio.length === 3) {
    const r = parseInt(limpio[0] + limpio[0], 16);
    const g = parseInt(limpio[1] + limpio[1], 16);
    const b = parseInt(limpio[2] + limpio[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (limpio.length === 6) {
    const r = parseInt(limpio.slice(0, 2), 16);
    const g = parseInt(limpio.slice(2, 4), 16);
    const b = parseInt(limpio.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(16, 185, 129, ${alpha})`;
}

export const ProductVisualBadge = ({
  nombre = "",
  categoria = "",
  imagen = null,
  color = "",
  tipo = "producto",
  size = 40,
  iconSize = 24,
}) => {
  const [imgError, setImgError] = useState(false);

  const visual = useMemo(() => {
    if (tipo === "categoria") {
      return clasificarVisualCategoria(nombre, color);
    }
    return clasificarVisualProducto(nombre, categoria);
  }, [nombre, categoria, color, tipo]);

  const tieneImagenReal =
    !imgError &&
    typeof imagen === "string" &&
    imagen.trim() !== "" &&
    imagen.trim() !== "-";

  const tintColor = color && color !== "-" ? color : visual.color;

  return (
    <BadgeFrame
      $size={size}
      $bg={hexToRgba(tintColor, 0.14)}
      $border={hexToRgba(tintColor, 0.32)}
      title={visual.label}
      aria-hidden="true"
    >
      {tieneImagenReal ? (
        <RealImage
          src={imagen}
          alt={nombre}
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <Icon
          icon={visual.icon}
          width={iconSize}
          height={iconSize}
          fallback={
            <EmojiFallback $size={iconSize}>{visual.emoji}</EmojiFallback>
          }
        />
      )}
    </BadgeFrame>
  );
};

const BadgeFrame = styled.div`
  width: ${({ $size }) => `${$size}px`};
  height: ${({ $size }) => `${$size}px`};
  border-radius: 11px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $bg }) => $bg};
  border: 1px solid ${({ $border }) => $border};
  overflow: hidden;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease;
`;

const RealImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const EmojiFallback = styled.span`
  font-size: ${({ $size }) => `${Math.max(14, Math.round($size * 0.85))}px`};
  line-height: 1;
  user-select: none;
`;

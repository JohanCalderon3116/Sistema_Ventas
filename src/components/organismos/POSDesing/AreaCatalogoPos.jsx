import { useEffect, useMemo, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Icon } from "@iconify/react";
import {
  useDetalleVentasStore,
  useEmpresaStore,
  useInsertarVentasConDetalleVentasMutationStack,
  useMostrarCategoriasQueryStack,
  useMostrarProductosMasVendidosPosQueryStack,
  useMostrarProductosQueryStack,
  useProductosStore,
} from "../../../index";
import { FormatearNumeroDinero } from "../../../utils/Conversiones";
import { normalizarTextoProducto } from "../../../utils/productVisualClassifier";
import { ProductVisualBadge } from "./ProductVisualBadge";

const UNIDADES_COMPACTAS = new Set([
  "ml",
  "cc",
  "lt",
  "lts",
  "kg",
  "gr",
  "mg",
  "oz",
  "cm",
  "mm",
  "g",
  "l",
]);

const SIGLAS_MAYUSCULAS = new Set([
  "bbq",
  "led",
  "usb",
  "pet",
  "pvc",
  "aa",
  "aaa",
  "xl",
  "xxl",
  "xs",
  "uv",
  "spf",
  "ph",
  "h2o",
  "h2oh",
  "bbc",
  "vip",
]);

function formatearNombreVisible(texto = "") {
  const limpio = String(texto ?? "").trim();
  if (!limpio) return "";
  return limpio
    .split(/\s+/)
    .map((palabra, idx) => {
      const lower = palabra.toLowerCase();
      if (SIGLAS_MAYUSCULAS.has(lower)) return palabra.toUpperCase();
      if (/^\d+(?:[.,]\d+)?[a-z]+$/i.test(palabra)) {
        const match = palabra.match(/^(\d+(?:[.,]\d+)?)([a-z]+)$/i);
        if (match && UNIDADES_COMPACTAS.has(match[2].toLowerCase())) {
          return `${match[1]}${match[2].toLowerCase()}`;
        }
      }
      if (
        idx > 0 &&
        [
          "de",
          "del",
          "la",
          "las",
          "el",
          "los",
          "con",
          "sin",
          "en",
          "y",
          "a",
          "por",
          "para",
        ].includes(lower)
      ) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function esProductoManual(producto) {
  return (
    String(producto?.nombre ?? "")
      .trim()
      .toUpperCase() === "VENTA_MANUAL"
  );
}

function formatearCantidadVendida(valor) {
  const num = Number(valor);
  if (Number.isNaN(num) || num <= 0) return "";
  return Number.isInteger(num) ? `${num}` : num.toFixed(1);
}

export const AreaCatalogoPos = () => {
  const [mostrarTodosTop, setMostrarTodosTop] = useState(false);
  const [categoriaActivaId, setCategoriaActivaId] = useState(null);
  const [filtroCatalogo, setFiltroCatalogo] = useState("");
  const [productoAgregandoId, setProductoAgregandoId] = useState(null);
  const [productoAgregadoId, setProductoAgregadoId] = useState(null);
  const feedbackTimerRef = useRef(null);

  const { dataempresa } = useEmpresaStore();
  const { selectProductos } = useProductosStore();
  const { detalleventa } = useDetalleVentasStore();

  const { data: productosQuery, isLoading: isLoadingProductos } =
    useMostrarProductosQueryStack();
  const { data: categoriasQuery, isLoading: isLoadingCategorias } =
    useMostrarCategoriasQueryStack();
  const { data: topVendidosQuery, isLoading: isLoadingTop } =
    useMostrarProductosMasVendidosPosQueryStack();

  const { mutate: mutateInsertarVenta, isPending: isInsertandoVenta } =
    useInsertarVentasConDetalleVentasMutationStack();

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const productosDisponibles = useMemo(() => {
    if (!Array.isArray(productosQuery)) return [];
    return productosQuery.filter((p) => p && !esProductoManual(p));
  }, [productosQuery]);

  const cantidadesEnCarrito = useMemo(() => {
    const mapa = new Map();
    if (!Array.isArray(detalleventa)) return mapa;
    for (const item of detalleventa) {
      if (!item?.id_producto) continue;
      const prev = mapa.get(item.id_producto) || 0;
      mapa.set(item.id_producto, prev + (Number(item.cantidad) || 0));
    }
    return mapa;
  }, [detalleventa]);

  const { categoriasRelacionadas, categoriaPorId } = useMemo(() => {
    const categorias = Array.isArray(categoriasQuery) ? categoriasQuery : [];
    const mapaPorId = new Map();
    const mapaPorNombre = new Map();
    const grupos = new Map();

    categorias.forEach((cat) => {
      if (!cat) return;
      mapaPorId.set(cat.id, cat);
      const norm = normalizarTextoProducto(cat.nombre);
      if (norm) mapaPorNombre.set(norm, cat);
      grupos.set(cat.id, []);
    });

    const sinCategoria = [];

    productosDisponibles.forEach((prod) => {
      if (prod.id_categoria != null && grupos.has(prod.id_categoria)) {
        grupos.get(prod.id_categoria).push(prod);
        return;
      }
      const catNombreNorm = normalizarTextoProducto(prod.categoria);
      if (catNombreNorm && mapaPorNombre.has(catNombreNorm)) {
        const catEncontrada = mapaPorNombre.get(catNombreNorm);
        grupos.get(catEncontrada.id).push(prod);
        return;
      }
      sinCategoria.push(prod);
    });

    const lista = categorias.map((cat) => {
      const prods = grupos.get(cat.id) || [];
      return {
        ...cat,
        productos: prods,
        cantidadProductos: prods.length,
      };
    });

    if (sinCategoria.length > 0) {
      lista.push({
        id: "__sin_categoria__",
        nombre: "Otros productos",
        color: "#64748B",
        icono: "-",
        productos: sinCategoria,
        cantidadProductos: sinCategoria.length,
      });
    }

    lista.sort((a, b) => {
      if (a.cantidadProductos > 0 && b.cantidadProductos === 0) return -1;
      if (a.cantidadProductos === 0 && b.cantidadProductos > 0) return 1;
      return 0;
    });

    return { categoriasRelacionadas: lista, categoriaPorId: mapaPorId };
  }, [categoriasQuery, productosDisponibles]);

  const productosMasVendidos = useMemo(() => {
    if (!Array.isArray(topVendidosQuery) || productosDisponibles.length === 0) {
      return [];
    }

    const porId = new Map();
    const porNombre = new Map();

    productosDisponibles.forEach((p) => {
      porId.set(p.id, p);
      const key = String(p.nombre ?? "")
        .trim()
        .toUpperCase();
      if (key && !porNombre.has(key)) {
        porNombre.set(key, p);
      }
    });

    const resueltos = [];
    const idsVistos = new Set();

    for (const top of topVendidosQuery) {
      const producto =
        (top.id_producto != null && porId.get(top.id_producto)) ||
        porNombre.get(top.nombre_normalizado);

      if (!producto || idsVistos.has(producto.id)) continue;
      idsVistos.add(producto.id);
      resueltos.push({
        ...producto,
        total_vendido: top.total_vendido,
        porcentaje: top.porcentaje,
        origen_top: top.origen,
      });
    }

    return resueltos;
  }, [topVendidosQuery, productosDisponibles]);

  const topVisibles = useMemo(() => {
    const limite = mostrarTodosTop ? 8 : 2;
    return productosMasVendidos.slice(0, limite);
  }, [productosMasVendidos, mostrarTodosTop]);

  const categoriaActiva = useMemo(() => {
    if (categoriaActivaId == null) return null;
    return (
      categoriasRelacionadas.find((c) => c.id === categoriaActivaId) || null
    );
  }, [categoriasRelacionadas, categoriaActivaId]);

  const filtroNormalizado = useMemo(
    () => normalizarTextoProducto(filtroCatalogo),
    [filtroCatalogo],
  );

  const productosFiltrados = useMemo(() => {
    const fuente = categoriaActiva
      ? categoriaActiva.productos
      : productosDisponibles;

    if (!filtroNormalizado) return fuente;

    return fuente.filter((prod) => {
      const nombreNorm = normalizarTextoProducto(prod.nombre);
      const catNombre =
        categoriaPorId.get(prod.id_categoria)?.nombre || prod.categoria || "";
      const catNorm = normalizarTextoProducto(catNombre);
      const codigoNorm = normalizarTextoProducto(
        `${prod.codigo_barra || ""} ${prod.codigo_interno || ""}`,
      );
      return (
        nombreNorm.includes(filtroNormalizado) ||
        catNorm.includes(filtroNormalizado) ||
        codigoNorm.includes(filtroNormalizado)
      );
    });
  }, [
    categoriaActiva,
    productosDisponibles,
    filtroNormalizado,
    categoriaPorId,
  ]);

  const handleAgregarProductoRapido = (producto) => {
    if (!producto || isInsertandoVenta) return;
    setProductoAgregandoId(producto.id);
    selectProductos(producto);
    mutateInsertarVenta(undefined, {
      onSuccess: () => {
        setProductoAgregadoId(producto.id);
        if (feedbackTimerRef.current) {
          clearTimeout(feedbackTimerRef.current);
        }
        feedbackTimerRef.current = setTimeout(() => {
          setProductoAgregadoId((actual) =>
            actual === producto.id ? null : actual,
          );
        }, 650);
      },
      onSettled: () => {
        setProductoAgregandoId(null);
      },
    });
  };

  const handleAbrirCategoria = (categoriaId) => {
    setCategoriaActivaId(categoriaId);
    setFiltroCatalogo("");
  };

  const handleVolverCategorias = () => {
    setCategoriaActivaId(null);
    setFiltroCatalogo("");
  };

  const formatearPrecio = (valor) => {
    const num = Number(valor) || 0;
    const formateado = FormatearNumeroDinero(
      num,
      dataempresa?.currency,
      dataempresa?.iso,
    );
    return formateado ?? `$${num.toLocaleString("es-CO")}`;
  };

  const obtenerNombreCategoria = (prod) => {
    if (categoriaActiva) return categoriaActiva.nombre;
    return (
      categoriaPorId.get(prod.id_categoria)?.nombre || prod.categoria || ""
    );
  };

  const mostrarResultadosBusquedaGlobal =
    !categoriaActiva && filtroNormalizado.length > 0;

  return (
    <Container aria-label="Catálogo rápido de productos">
      {/* SUBTABLA 1: PRODUCTOS MÁS VENDIDOS */}
      <SubTablaTop>
        <SubTablaHeader>
          <HeaderLeft>
            <SectionIcon $accent="#F59E0B">
              <Icon icon="lucide:flame" width="14" height="14" />
            </SectionIcon>
            <SectionTitle>Más vendidos</SectionTitle>
          </HeaderLeft>

          {productosMasVendidos.length > 2 && (
            <ToggleTopBtn
              type="button"
              onClick={() => setMostrarTodosTop((prev) => !prev)}
            >
              <span>
                {mostrarTodosTop
                  ? "Ver menos"
                  : `Top ${Math.min(8, productosMasVendidos.length)}`}
              </span>
              <Icon
                icon={
                  mostrarTodosTop ? "lucide:chevron-up" : "lucide:chevron-down"
                }
                width="13"
                height="13"
              />
            </ToggleTopBtn>
          )}
        </SubTablaHeader>

        {isLoadingTop || isLoadingProductos ? (
          <TopGrid>
            <SkeletonTile />
            <SkeletonTile />
          </TopGrid>
        ) : topVisibles.length > 0 ? (
          <TopGrid $expanded={mostrarTodosTop}>
            {topVisibles.map((producto, idx) => {
              const enCarrito = cantidadesEnCarrito.get(producto.id) || 0;
              const cargando = productoAgregandoId === producto.id;
              const recienAgregado = productoAgregadoId === producto.id;
              const catNombre = obtenerNombreCategoria(producto);

              return (
                <ProductTile
                  key={`top-${producto.id}`}
                  type="button"
                  onClick={() => handleAgregarProductoRapido(producto)}
                  disabled={isInsertandoVenta}
                  $added={recienAgregado}
                  $inCart={enCarrito > 0}
                  title={`${producto.nombre} — Clic para agregar a la venta`}
                >
                  <TileTopRow>
                    <ProductVisualBadge
                      nombre={producto.nombre}
                      categoria={catNombre}
                      imagen={producto.imagen}
                      size={32}
                      iconSize={20}
                    />
                    <TileStatusSlot>
                      {cargando ? (
                        <StatusPill $variant="loading">
                          <SpinIcon
                            icon="lucide:loader-2"
                            width="11"
                            height="11"
                          />
                        </StatusPill>
                      ) : recienAgregado ? (
                        <StatusPill $variant="added">
                          <Icon icon="lucide:check" width="11" height="11" />
                        </StatusPill>
                      ) : enCarrito > 0 ? (
                        <StatusPill $variant="cart">×{enCarrito}</StatusPill>
                      ) : (
                        <StatusPill $variant={idx < 2 ? "rank" : "muted"}>
                          #{idx + 1}
                        </StatusPill>
                      )}
                    </TileStatusSlot>
                  </TileTopRow>

                  <TileName>{formatearNombreVisible(producto.nombre)}</TileName>

                  <TileFooter>
                    <TilePrice>
                      {formatearPrecio(producto.precio_venta)}
                    </TilePrice>
                    {producto.origen_top === "cantidad" &&
                      Number(producto.total_vendido) > 0 && (
                        <SoldCount title="Unidades vendidas">
                          {formatearCantidadVendida(producto.total_vendido)} u.
                        </SoldCount>
                      )}
                  </TileFooter>
                </ProductTile>
              );
            })}
          </TopGrid>
        ) : (
          <EmptyTopState>
            <Icon icon="lucide:trending-up" width="14" height="14" />
            <span>Tus productos más vendidos aparecerán aquí.</span>
          </EmptyTopState>
        )}
      </SubTablaTop>

      {/* SUBTABLA 2: CATEGORÍAS Y PRODUCTOS POR CATEGORÍA */}
      <SubTablaCategorias>
        <SubTablaHeader>
          <HeaderLeft>
            {categoriaActiva ? (
              <>
                <BackButton
                  type="button"
                  onClick={handleVolverCategorias}
                  title="Volver a categorías"
                >
                  <Icon icon="lucide:arrow-left" width="14" height="14" />
                </BackButton>
                <CategoryColorDot $color={categoriaActiva.color} />
                <SectionTitle title={categoriaActiva.nombre}>
                  {formatearNombreVisible(categoriaActiva.nombre)}
                </SectionTitle>
                <CountBadge>{productosFiltrados.length}</CountBadge>
              </>
            ) : (
              <>
                <SectionIcon $accent="#10B981">
                  <Icon icon="lucide:layout-grid" width="14" height="14" />
                </SectionIcon>
                <SectionTitle>
                  {mostrarResultadosBusquedaGlobal
                    ? "Resultados"
                    : "Categorías"}
                </SectionTitle>
                <CountBadge>
                  {mostrarResultadosBusquedaGlobal
                    ? productosFiltrados.length
                    : categoriasRelacionadas.length}
                </CountBadge>
              </>
            )}
          </HeaderLeft>

          <FilterInputWrap>
            <Icon icon="lucide:search" width="12" height="12" />
            <input
              type="text"
              value={filtroCatalogo}
              onChange={(e) => setFiltroCatalogo(e.target.value)}
              placeholder="Filtrar..."
              aria-label="Filtrar catálogo rápido"
            />
            {filtroCatalogo && (
              <ClearFilterBtn
                type="button"
                onClick={() => setFiltroCatalogo("")}
                title="Limpiar filtro"
              >
                <Icon icon="lucide:x" width="11" height="11" />
              </ClearFilterBtn>
            )}
          </FilterInputWrap>
        </SubTablaHeader>

        <ScrollBody>
          {isLoadingCategorias || isLoadingProductos ? (
            <CategoryList>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </CategoryList>
          ) : categoriaActiva || mostrarResultadosBusquedaGlobal ? (
            productosFiltrados.length > 0 ? (
              <ProductGrid>
                {productosFiltrados.map((producto) => {
                  const enCarrito = cantidadesEnCarrito.get(producto.id) || 0;
                  const cargando = productoAgregandoId === producto.id;
                  const recienAgregado = productoAgregadoId === producto.id;
                  const catNombre = obtenerNombreCategoria(producto);

                  return (
                    <ProductTile
                      key={`prod-${producto.id}`}
                      type="button"
                      onClick={() => handleAgregarProductoRapido(producto)}
                      disabled={isInsertandoVenta}
                      $added={recienAgregado}
                      $inCart={enCarrito > 0}
                      title={`${producto.nombre} — Clic para agregar a la venta`}
                    >
                      <TileTopRow>
                        <ProductVisualBadge
                          nombre={producto.nombre}
                          categoria={catNombre}
                          imagen={producto.imagen}
                          size={32}
                          iconSize={20}
                        />
                        <TileStatusSlot>
                          {cargando ? (
                            <StatusPill $variant="loading">
                              <SpinIcon
                                icon="lucide:loader-2"
                                width="11"
                                height="11"
                              />
                            </StatusPill>
                          ) : recienAgregado ? (
                            <StatusPill $variant="added">
                              <Icon
                                icon="lucide:check"
                                width="11"
                                height="11"
                              />
                            </StatusPill>
                          ) : enCarrito > 0 ? (
                            <StatusPill $variant="cart">
                              ×{enCarrito}
                            </StatusPill>
                          ) : (
                            <AddHint>
                              <Icon icon="lucide:plus" width="12" height="12" />
                            </AddHint>
                          )}
                        </TileStatusSlot>
                      </TileTopRow>

                      <TileName>
                        {formatearNombreVisible(producto.nombre)}
                      </TileName>

                      <TileFooter>
                        <TilePrice>
                          {formatearPrecio(producto.precio_venta)}
                        </TilePrice>
                      </TileFooter>
                    </ProductTile>
                  );
                })}
              </ProductGrid>
            ) : (
              <EmptySectionState>
                <Icon icon="lucide:package-search" width="22" height="22" />
                <span>
                  {filtroNormalizado
                    ? "Sin coincidencias para este filtro"
                    : "Sin productos en esta categoría"}
                </span>
              </EmptySectionState>
            )
          ) : categoriasRelacionadas.length > 0 ? (
            <CategoryList>
              {categoriasRelacionadas.map((cat) => (
                <CategoryRow
                  key={`cat-${cat.id}`}
                  type="button"
                  onClick={() => handleAbrirCategoria(cat.id)}
                  $accent={cat.color}
                  $empty={cat.cantidadProductos === 0}
                >
                  <CategoryAccentBar $color={cat.color} />

                  <ProductVisualBadge
                    nombre={cat.nombre}
                    imagen={cat.icono}
                    color={cat.color}
                    tipo="categoria"
                    size={32}
                    iconSize={19}
                  />

                  <CategoryRowInfo>
                    <CategoryRowName title={cat.nombre}>
                      {formatearNombreVisible(cat.nombre)}
                    </CategoryRowName>
                    <CategoryRowSub>
                      {cat.cantidadProductos === 1
                        ? "1 producto"
                        : `${cat.cantidadProductos} productos`}
                    </CategoryRowSub>
                  </CategoryRowInfo>

                  <CategoryRowRight>
                    <CategoryCountPill>
                      {cat.cantidadProductos}
                    </CategoryCountPill>
                    <Icon icon="lucide:chevron-right" width="15" height="15" />
                  </CategoryRowRight>
                </CategoryRow>
              ))}
            </CategoryList>
          ) : (
            <EmptySectionState>
              <Icon icon="lucide:folder-open" width="22" height="22" />
              <span>No hay categorías registradas</span>
            </EmptySectionState>
          )}
        </ScrollBody>
      </SubTablaCategorias>
    </Container>
  );
};

const pulseSkeleton = keyframes`
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
`;

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const SpinIcon = styled(Icon)`
  animation: ${spin} 0.75s linear infinite;
`;

const Container = styled.aside`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  width: 100%;
  border: 2px solid ${({ theme }) => theme.color2};
  border-radius: 15px;
  background-color: transparent;
  overflow: hidden;
  box-sizing: border-box;
`;

const SubTablaTop = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-bottom: 1px solid ${({ theme }) => theme.color2};
  flex-shrink: 0;
`;

const SubTablaCategorias = styled.section`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 10px;
  gap: 8px;
  overflow: hidden;
`;

const SubTablaHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-shrink: 0;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
`;

const SectionIcon = styled.span`
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: ${({ $accent }) => $accent || "#10B981"};
  background: ${({ $accent }) =>
    $accent === "#F59E0B"
      ? "rgba(245, 158, 11, 0.14)"
      : "rgba(16, 185, 129, 0.14)"};
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CountBadge = styled.span`
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.bgAlpha};
  border: 1px solid ${({ theme }) => theme.color2};
  color: ${({ theme }) => theme.colorSubtitle};
  flex-shrink: 0;
`;

const ToggleTopBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 7px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.color2};
  background: ${({ theme }) => theme.bgcards};
  color: ${({ theme }) => theme.text};
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
  &:hover {
    border-color: #10b981;
    color: #10b981;
  }
`;

const TopGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  max-height: ${({ $expanded }) => ($expanded ? "225px" : "none")};
  overflow-y: ${({ $expanded }) => ($expanded ? "auto" : "visible")};
  padding-right: ${({ $expanded }) => ($expanded ? "2px" : "0")};
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colorScroll};
    border-radius: 999px;
  }
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  align-content: start;
`;

const CategoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

const ScrollBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 2px;
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colorScroll};
    border-radius: 999px;
  }
`;

const ProductTile = styled.button`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  min-height: 92px;
  padding: 8px 9px;
  border-radius: 10px;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  background-color: ${({ theme, $added }) =>
    $added ? "rgba(16, 185, 129, 0.15)" : theme.bgcards};
  border: 1px solid
    ${({ theme, $added, $inCart }) =>
      $added ? "#10B981" : $inCart ? "rgba(16, 185, 129, 0.55)" : theme.color2};
  color: ${({ theme }) => theme.text};
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  transition:
    transform 0.14s ease,
    border-color 0.15s ease,
    background-color 0.15s ease,
    box-shadow 0.15s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    border-color: #10b981;
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.14);
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  &:disabled {
    cursor: wait;
    opacity: 0.75;
  }
`;

const TileTopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
`;

const TileStatusSlot = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 18px;
  padding: 0 5px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 800;
  color: ${({ $variant, theme }) => {
    if ($variant === "added" || $variant === "cart") return "#FFFFFF";
    if ($variant === "rank") return "#F59E0B";
    return theme.colorSubtitle;
  }};
  background: ${({ $variant, theme }) => {
    if ($variant === "added" || $variant === "cart") return "#10B981";
    if ($variant === "rank") return "rgba(245, 158, 11, 0.15)";
    return theme.bgAlpha;
  }};
`;

const AddHint = styled.span`
  width: 20px;
  height: 20px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colorSubtitle};
  background: ${({ theme }) => theme.bgAlpha};
  opacity: 0.7;
  transition: all 0.15s ease;

  ${ProductTile}:hover & {
    opacity: 1;
    background: #10b981;
    color: #ffffff;
  }
`;

const TileName = styled.span`
  font-size: 12px;
  font-weight: 600;
  line-height: 1.22;
  color: ${({ theme }) => theme.text};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
`;

const TileFooter = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
  width: 100%;
`;

const TilePrice = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: #10b981;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const SoldCount = styled.span`
  font-size: 10px;
  font-weight: 600;
  color: ${({ theme }) => theme.colorSubtitle};
  white-space: nowrap;
  flex-shrink: 0;
`;

const CategoryRow = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px 8px 12px;
  border-radius: 10px;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  overflow: hidden;
  opacity: ${({ $empty }) => ($empty ? 0.58 : 1)};
  background-color: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  color: ${({ theme }) => theme.text};
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition:
    transform 0.14s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &:hover {
    transform: translateX(2px);
    border-color: ${({ $accent, theme }) =>
      $accent && $accent !== "-" ? $accent : theme.text};
    box-shadow: 0 5px 12px rgba(0, 0, 0, 0.12);
  }

  &:active {
    transform: scale(0.99);
  }
`;

const CategoryAccentBar = styled.span`
  position: absolute;
  left: 0;
  top: 7px;
  bottom: 7px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: ${({ $color }) =>
    $color && $color !== "-" ? $color : "#10B981"};
`;

const CategoryRowInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
  min-width: 0;
`;

const CategoryRowName = styled.span`
  font-size: 12.5px;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CategoryRowSub = styled.span`
  font-size: 10.5px;
  font-weight: 500;
  color: ${({ theme }) => theme.colorSubtitle};
`;

const CategoryRowRight = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${({ theme }) => theme.colorSubtitle};
  flex-shrink: 0;
`;

const CategoryCountPill = styled.span`
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.bgAlpha};
  color: ${({ theme }) => theme.text};
`;

const BackButton = styled.button`
  width: 24px;
  height: 24px;
  border-radius: 7px;
  border: 1px solid ${({ theme }) => theme.color2};
  background: ${({ theme }) => theme.bgcards};
  color: ${({ theme }) => theme.text};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
  &:hover {
    border-color: #10b981;
    color: #10b981;
  }
`;

const CategoryColorDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${({ $color }) =>
    $color && $color !== "-" ? $color : "#10B981"};
`;

const FilterInputWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 7px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.color2};
  background: ${({ theme }) => theme.bgcards};
  color: ${({ theme }) => theme.colorSubtitle};
  width: 96px;
  flex-shrink: 0;
  transition:
    border-color 0.15s ease,
    width 0.16s ease;

  &:focus-within {
    border-color: #10b981;
    width: 118px;
  }

  input {
    border: none;
    outline: none;
    background: transparent;
    color: ${({ theme }) => theme.text};
    font-size: 11px;
    font-family: inherit;
    width: 100%;
    min-width: 0;
    &::placeholder {
      color: ${({ theme }) => theme.colorSubtitle};
      opacity: 0.8;
    }
  }
`;

const ClearFilterBtn = styled.button`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colorSubtitle};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  &:hover {
    color: #ef4444;
  }
`;

const EmptyTopState = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px dashed ${({ theme }) => theme.color2};
  color: ${({ theme }) => theme.colorSubtitle};
  font-size: 11.5px;
  line-height: 1.3;
  svg {
    flex-shrink: 0;
    opacity: 0.75;
  }
`;

const EmptySectionState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 24px 12px;
  text-align: center;
  color: ${({ theme }) => theme.colorSubtitle};
  font-size: 12px;
  border: 1px dashed ${({ theme }) => theme.color2};
  border-radius: 10px;
  svg {
    opacity: 0.6;
  }
`;

const SkeletonTile = styled.div`
  height: 92px;
  border-radius: 10px;
  background: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  animation: ${pulseSkeleton} 1.4s ease-in-out infinite;
`;

const SkeletonRow = styled.div`
  height: 50px;
  border-radius: 10px;
  background: ${({ theme }) => theme.bgcards};
  border: 1px solid ${({ theme }) => theme.color2};
  animation: ${pulseSkeleton} 1.4s ease-in-out infinite;
`;

CREATE OR REPLACE FUNCTION public.buscarproductos(
  _id_empresa INTEGER,
  buscador TEXT
)
RETURNS TABLE(
  id INTEGER,
  nombre TEXT,
  precio_venta NUMERIC,
  precio_compra NUMERIC,
  id_categoria INTEGER,
  sevende_por TEXT,
  codigo_barra TEXT,
  codigo_interno TEXT,
  id_empresa INTEGER,
  maneja_inventarios BOOLEAN,
  maneja_multiprecios BOOLEAN,
  p_venta TEXT,
  p_compra TEXT,
  categoria TEXT
)
LANGUAGE sql
AS $$
  WITH q AS (
    SELECT LOWER(TRIM(COALESCE(buscador, ''))) AS term
  )
  SELECT
    p.id,
    p.nombre,
    p.precio_venta,
    p.precio_compra,
    p.id_categoria,
    p.sevende_por,
    p.codigo_barra,
    p.codigo_interno,
    p.id_empresa,
    p.maneja_inventarios,
    p.maneja_multiprecios,
    concat(e.simbolo_moneda, ' ', p.precio_venta) AS p_venta,
    concat(e.simbolo_moneda, ' ', p.precio_compra) AS p_compra,
    c.nombre AS categoria
  FROM public.productos AS p
  INNER JOIN public.empresa AS e ON e.id = p.id_empresa
  INNER JOIN public.categorias AS c ON c.id = p.id_categoria
  CROSS JOIN q
  WHERE p.id_empresa = _id_empresa
    AND q.term <> ''
    AND (
      LOWER(TRIM(COALESCE(p.nombre, ''))) LIKE '%' || q.term || '%'
      OR LOWER(TRIM(COALESCE(p.codigo_barra, ''))) LIKE '%' || q.term || '%'
      OR LOWER(TRIM(COALESCE(p.codigo_interno, ''))) LIKE '%' || q.term || '%'
    )
  ORDER BY
    CASE
      WHEN LOWER(TRIM(COALESCE(p.codigo_barra, ''))) = q.term THEN 1
      WHEN LOWER(TRIM(COALESCE(p.codigo_interno, ''))) = q.term THEN 2
      WHEN LOWER(TRIM(COALESCE(p.codigo_barra, ''))) LIKE q.term || '%' THEN 3
      WHEN LOWER(TRIM(COALESCE(p.codigo_interno, ''))) LIKE q.term || '%' THEN 4
      WHEN LOWER(TRIM(COALESCE(p.nombre, ''))) LIKE q.term || '%' THEN 5
      ELSE 6
    END,
    p.nombre ASC
  LIMIT 10;
$$;

NOTIFY pgrst, 'reload schema';

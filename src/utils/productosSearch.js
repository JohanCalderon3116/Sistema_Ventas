export const clasificarTerminoProducto = (texto, cantidadCodigo) => {
  const raw = String(texto ?? "").trim();
  if (!raw) {
    return { tipo: "vacio", raw: "", minDigitos: null };
  }
  const minDigitos = Number(cantidadCodigo);
  const tieneCantidadValida = Number.isInteger(minDigitos) && minDigitos >= 1;
  if (tieneCantidadValida && new RegExp(`^[0-9]{${minDigitos},}$`).test(raw)) {
    return { tipo: "codigo_barra", raw, minDigitos };
  }
  if (
    /^[0-9]+$/.test(raw) ||
    (/^[A-Za-z0-9._-]+$/.test(raw) && /\d/.test(raw))
  ) {
    return {
      tipo: "codigo_interno",
      raw,
      minDigitos: tieneCantidadValida ? minDigitos : null,
    };
  }
  return {
    tipo: "nombre",
    raw,
    minDigitos: tieneCantidadValida ? minDigitos : null,
  };
};

export const filtrarProductosConfig = (
  productos = [],
  texto = "",
  cantidadCodigo = null,
) => {
  const lista = Array.isArray(productos) ? productos : [];
  const { tipo, raw } = clasificarTerminoProducto(texto, cantidadCodigo);
  if (tipo === "vacio") return lista;

  const q = raw.toLowerCase();
  const evaluados = [];

  for (const item of lista) {
    if (!item) continue;
    const nombre = String(item.nombre ?? "")
      .trim()
      .toLowerCase();
    const cb = String(item.codigo_barra ?? "")
      .trim()
      .toLowerCase();
    const ci = String(item.codigo_interno ?? "")
      .trim()
      .toLowerCase();

    let prioridad = 99;
    if (tipo === "codigo_barra") {
      if (cb && cb === q) prioridad = 1;
      else if (cb && cb.includes(q)) prioridad = 2;
      else if (ci && ci === q) prioridad = 3;
      else if (ci && ci.includes(q)) prioridad = 4;
      else if (nombre && nombre.includes(q)) prioridad = 5;
    } else if (tipo === "codigo_interno") {
      if (ci && ci === q) prioridad = 1;
      else if (cb && cb === q) prioridad = 2;
      else if (ci && ci.includes(q)) prioridad = 3;
      else if (cb && cb.includes(q)) prioridad = 4;
      else if (nombre && nombre.includes(q)) prioridad = 5;
    } else {
      if (nombre && nombre.startsWith(q)) prioridad = 1;
      else if (nombre && nombre.includes(q)) prioridad = 2;
      else if (ci && ci === q) prioridad = 3;
      else if (cb && cb === q) prioridad = 4;
      else if (ci && ci.includes(q)) prioridad = 5;
      else if (cb && cb.includes(q)) prioridad = 6;
    }

    if (prioridad < 99) {
      evaluados.push({ item, prioridad, nombre });
    }
  }

  evaluados.sort((a, b) => {
    if (a.prioridad !== b.prioridad) return a.prioridad - b.prioridad;
    return a.nombre.localeCompare(b.nombre, "es");
  });

  return evaluados.map((e) => e.item);
};

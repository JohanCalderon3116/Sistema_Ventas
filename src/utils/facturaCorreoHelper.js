const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizarNombreCliente(nombre) {
  return String(nombre || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function esCorreoClienteValido(email) {
  const limpio = String(email || "").trim();
  if (!limpio || limpio === "-") return false;
  return EMAIL_REGEX.test(limpio);
}

export function evaluarClienteFacturaCorreo(cliente) {
  const id = Number(cliente?.id) || 0;
  const nombreNorm = normalizarNombreCliente(cliente?.nombres);
  const esGenerico = !id || !nombreNorm || nombreNorm === "generico";
  const correo = String(cliente?.email || "").trim();
  const correoValido = esCorreoClienteValido(correo);

  if (esGenerico) {
    return {
      habilitado: false,
      correoDestino: "",
      motivo: "Selecciona un cliente con correo válido",
    };
  }

  if (!correoValido) {
    return {
      habilitado: false,
      correoDestino: "",
      motivo: "El cliente seleccionado no tiene correo válido",
    };
  }

  return {
    habilitado: true,
    correoDestino: correo,
    motivo: "",
  };
}

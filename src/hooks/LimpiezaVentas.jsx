import { useEffect } from "react";
import { useCierreCajaStore } from "../store/CierreCajaStore";
import { useEliminarVentasIncompletasMutateStack } from "../tanstack/VentasStack";
import { useMostrarUsuariosQueryStack } from "../tanstack/UsuariosStack";

export function LimpiezaVentas() {
  const { data: datausuarios } = useMostrarUsuariosQueryStack();
  const { dataCierreCaja } = useCierreCajaStore();
  const { mutate } = useEliminarVentasIncompletasMutateStack();

  useEffect(() => {
    if (datausuarios?.id && dataCierreCaja?.id) {
      mutate();
    }
  }, [datausuarios?.id, dataCierreCaja?.id]);

  return null;
}

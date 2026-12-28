import { useQuery } from "@tanstack/react-query";
import { useImpresorasStore } from "../store/ImpresorasStore";
import { useCierreCajaStore } from "../store/CierreCajaStore";

export const useMostrarImpresorasXCajaQueryStack = () => {
  const { mostrarImpresorasXCaja } = useImpresorasStore();
  const { dataCierreCaja } = useCierreCajaStore();
  const idCaja = dataCierreCaja?.id_caja ?? dataCierreCaja?.caja?.id ?? null;

  return useQuery({
    queryKey: [
      "mostrar impresoras x caja",
      {
        id_caja: idCaja,
      },
    ],
    queryFn: () =>
      mostrarImpresorasXCaja({
        id_caja: idCaja,
      }),
    enabled: !!idCaja,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

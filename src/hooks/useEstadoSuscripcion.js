import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase/supabase.config";
import { ObtenerEstadoSuscripcionEmpresa } from "../supabase/crudSuscripcion";

export function useEstadoSuscripcion(idEmpresa) {
  const queryClient = useQueryClient();
  const idNum = Number(idEmpresa) || null;

  const query = useQuery({
    queryKey: ["estado suscripcion empresa", idNum],
    queryFn: () => ObtenerEstadoSuscripcionEmpresa(idNum),
    enabled: Boolean(idNum),
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
    refetchInterval: (q) =>
      q?.state?.data?.estado_acceso === "bloqueado" ? 45000 : false,
    retry: 1,
  });

  useEffect(() => {
    if (!idNum) return;

    const refrescar = () => {
      queryClient.invalidateQueries({
        queryKey: ["estado suscripcion empresa", idNum],
      });
    };

    const channel = supabase
      .channel(`suscripcion-empresa-${idNum}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "suscripcion_facturas",
          filter: `id_empresa=eq.${idNum}`,
        },
        refrescar,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "empresa_suscripciones",
          filter: `id_empresa=eq.${idNum}`,
        },
        refrescar,
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [idNum, queryClient]);

  return query;
}

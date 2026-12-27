import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEmpresaStore } from "../store/EmpresaStore";
import { toast } from "sonner";
import { useGlobalStore } from "../store/GlobalStore";
import { useMonedasStore } from "../store/MonedasStore";
import { useUsuariosStore } from "../store/UsuariosStore";

export const useUpdatEmpresaMutateStack = () => {
  const queryClient = useQueryClient();
  const { dataempresa, editarEmpresa } = useEmpresaStore();
  const { file } = useGlobalStore();
  return useMutation({
    mutationKey: ["editar empresa"],
    mutationFn: async (data) => {
      const p = {
        id: dataempresa?.id,
        nombre: data.nombre,
        direccion_fiscal: data.direccion,
        impuesto: data.impuesto,
        valor_impuesto: parseFloat(data.valor_impuesto),
        telefono_celular: data.telefono_celular,
        cantidad_codigo: data.cantidad_codigo,
      };
      await editarEmpresa(p, dataempresa?.logo, file);
    },
    onError: (error) => {
      toast.error(`Aggg, no pudimos actualizar tu empresa 😖`);
    },
    onSuccess: () => {
      toast.success("¡Listo! Tu empresa se actualizó con éxito 🥳");
      queryClient.invalidateQueries({ queryKey: ["mostrar empresa"] });
    },
  });
};
export const useUpdatEmpresaTicketMutateStack = () => {
  const { file } = useGlobalStore();
  const queryClient = useQueryClient();
  const { dataempresa, editarEmpresa } = useEmpresaStore();
  return useMutation({
    mutationKey: ["editar empresa ticket"],
    mutationFn: async (data) => {
      const p = {
        id: dataempresa?.id,
        nombre: data?.nombre,
        id_fiscal: data?.id_fiscal,
        direccion_fiscal: data?.direccion_fiscal,
        nombre_moneda: data?.nombre_moneda,
        pie_pagina_ticket: data?.pie_pagina_ticket,
      };
      await editarEmpresa(p, dataempresa?.logo, file);
    },
    onError: (error) => {
      toast.error(`No pudimos actualizar tu ticket 😕 ${error.message}`);
    },
    onSuccess: () => {
      toast.success("¡Datos guardados! Tu ticket se actualizó con éxito 🎉");
      queryClient.invalidateQueries({ queryKey: ["mostrar empresa"] });
    },
  });
};
export const useEditarMonedaConfigEmpresaMutationStack = () => {
  const queryClient = useQueryClient();
  const { dataempresa, editarMondaEmpresa } = useEmpresaStore();
  const { selectedCountry } = useMonedasStore();
  const editar = async () => {
    const p = {
      id: dataempresa?.id,
      simbolo_moneda: selectedCountry.symbol,
      iso: selectedCountry.iso,
      pais: selectedCountry.countryName,
      currency: selectedCountry.currency,
    };
    await editarMondaEmpresa(p);
  };
  return useMutation({
    mutationKey: ["editar empresa moneda"],
    mutationFn: editar,
    onError: (error) => {
      toast.error(
        `No se pudo actualizar la moneda de tu país, ${error.message} inténtalo de nuevo 😩`,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mostrar empresa"] });
      toast.success("La moneda de tu país se actualizó correctamente 😃");
    },
  });
};
export const useMostrarEmpresaQueryStack = () => {
  const { datausuarios } = useUsuariosStore();
  const { mostrarempresa } = useEmpresaStore();
  return useQuery({
    queryKey: ["mostrar empresa", datausuarios?.id],
    queryFn: () => mostrarempresa({ _id_usuario: datausuarios?.id }),
    enabled: !!datausuarios?.id,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
};

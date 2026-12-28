import { supabase } from "./supabase.config";

export async function ObtenerEstadoSuscripcionEmpresa(id_empresa) {
  if (!id_empresa) return null;
  const { data, error } = await supabase.rpc(
    "obtener_estado_suscripcion_empresa",
    {
      _id_empresa: Number(id_empresa),
    },
  );
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

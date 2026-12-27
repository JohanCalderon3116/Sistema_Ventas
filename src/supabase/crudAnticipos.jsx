import { supabase } from "./supabase.config";

export async function RegistrarAnticipoCliente(p) {
  const { data, error } = await supabase.rpc("registrar_anticipo_cliente", p);
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function DevolverAnticipoCliente(p) {
  const { data, error } = await supabase.rpc("devolver_anticipo_cliente", p);
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function AplicarAnticipoVenta(p) {
  const { data, error } = await supabase.rpc("aplicar_anticipo_venta", p);
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function MostrarAnticiposPorEmpresa(p) {
  const { data, error } = await supabase.rpc(
    "mostrar_anticipos_por_empresa",
    p,
  );
  if (error) {
    throw new Error(error.message);
  }
  return data || [];
}

export async function MostrarMovimientosAnticipos(p) {
  const { data, error } = await supabase.rpc(
    "mostrar_movimientos_anticipos",
    p,
  );
  if (error) {
    throw new Error(error.message);
  }
  return data || [];
}

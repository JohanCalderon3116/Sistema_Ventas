import { supabase } from "./supabase.config";

const table = "movimientos_credito";

export async function InsertarMovimientosCreditos(p) {
  const { error } = await supabase.from(table).insert(p);
  if (error) {
    throw new Error(error.message);
  }
}
export async function ObtenerMovimientosCreditoPorCredito(p) {
  const { data, error } = await supabase
    .from(table)
    .select(
      "id, id_credito, id_venta, id_metodo_pago, tipo_movimiento, valor, observacion, fecha_movimiento, metodos_pago(nombre)",
    )
    .eq("id_credito", p)
    .order("fecha_movimiento", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }
  return (data || []).map((item) => ({
    ...item,
    metodo_pago: item.metodos_pago?.nombre || "Efectivo",
  }));
}

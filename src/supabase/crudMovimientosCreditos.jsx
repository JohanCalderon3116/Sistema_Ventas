import { supabase } from "./supabase.config";

const table = "movimientos_credito";

export async function ExisteMovimientoCreditoVenta(idVenta) {
  const idNum = Number(idVenta) || 0;
  if (idNum <= 0) return false;
  const { data, error } = await supabase
    .from(table)
    .select("id")
    .eq("id_venta", idNum)
    .eq("tipo_movimiento", "venta")
    .limit(1);

  if (error) {
    throw new Error(error.message);
  }
  return Array.isArray(data) && data.length > 0;
}

export async function InsertarMovimientosCreditos(p) {
  if (p?.tipo_movimiento === "venta" && Number(p?.id_venta) > 0) {
    const yaExiste = await ExisteMovimientoCreditoVenta(p.id_venta);
    if (yaExiste) {
      return { duplicado: true };
    }
  }
  const { error } = await supabase.from(table).insert(p);
  if (error) {
    throw new Error(error.message);
  }
  return { duplicado: false };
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

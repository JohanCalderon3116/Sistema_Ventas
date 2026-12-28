import { supabase } from "./supabase.config";
import { calcularResumenDescuentoTicket } from "../utils/Conversiones";

const tabla = "ventas";

export async function InsertarVentas(p) {
  const { error, data } = await supabase
    .from(tabla)
    .insert(p)
    .select()
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}
export async function EliminarVentasIncompletas(p) {
  const { error } = await supabase
    .from(tabla)
    .delete()
    .eq("estado", "pendiente")
    .eq("id_usuario", p.id_usuario)
    .eq("id_cierre_caja", p.id_cierre_caja);
  if (error) {
    throw new Error(error.message);
  }
}
export async function ConfirmarVenta(p) {
  const { data, error } = await supabase
    .rpc("confirmar_venta", p)
    .select()
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}
export async function EditarComisionistaVenta(p) {
  const { error } = await supabase
    .from(tabla)
    .update({ id_comisionista: p.id_comisionista })
    .eq("id", p.id);
  if (error) {
    throw new Error(error.message);
  }
}
export async function EliminarVenta(p) {
  const { error } = await supabase.from(tabla).delete().eq("id", p.id);
  if (error) {
    throw new Error(error.message);
  }
}
export async function EnviarTicketVentaCorreo(p) {
  const { data, error } = await supabase.functions.invoke(
    "enviar-ticket-venta-correo",
    {
      body: p,
    },
  );
  if (error) {
    throw new Error(error.message);
  }
  return data;
}
export const MostrarVentaCompletaPorId = async (p) => {
  const { data, error } = await supabase.rpc(
    "mostrar_venta_completa_por_id",
    p,
  );
  if (error) throw error;
  if (!data) return data;

  const resumen = calcularResumenDescuentoTicket(data);
  if (!resumen.hayDescuento) return data;

  let descuentoPorcentaje = resumen.descuentoPorcentaje;
  let descuentoTipo = resumen.descuentoTipo;

  if (descuentoPorcentaje === 0 && p?._id_venta) {
    try {
      const { data: movs } = await supabase
        .from("movimientos_caja")
        .select("descripcion")
        .eq("id_venta", p._id_venta)
        .limit(1);
      const desc = movs?.[0]?.descripcion || "";
      const matchPorcentaje = desc.match(
        /Descuento tipo porcentaje:\s*([\d.,]+)%/i,
      );
      if (matchPorcentaje) {
        const parsed = parseFloat(matchPorcentaje[1].replace(",", "."));
        if (!isNaN(parsed) && parsed > 0) {
          descuentoPorcentaje = parsed;
          descuentoTipo = "porcentaje";
        }
      } else if (/Descuento tipo dinero:/i.test(desc)) {
        descuentoTipo = "dinero";
      }
    } catch {}
  }

  return {
    ...data,
    total_original: resumen.totalOriginal,
    descuento_valor: resumen.descuentoValor,
    descuento_porcentaje: descuentoPorcentaje,
    descuento_tipo: descuentoTipo,
  };
};

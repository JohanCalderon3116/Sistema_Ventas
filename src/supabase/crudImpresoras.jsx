import { supabase } from "./supabase.config";

const tabla = "impresoras";

export async function EditarImpresoras(p) {
  const idCaja = Number(p?.id_caja) || null;
  const payload = {
    state: Boolean(p?.state),
    pc_name: p?.pc_name || "QZ Tray",
    ip_local: p?.ip_local || "localhost",
    name: p?.name && p.name !== "Seleccione una impresora" ? p.name : "-",
  };

  if (p?.id) {
    const { data, error } = await supabase
      .from(tabla)
      .update(payload)
      .eq("id", p.id)
      .select()
      .maybeSingle();
    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  if (!idCaja) {
    throw new Error("No se encontró una caja asignada para guardar la impresora");
  }

  const existente = await MostrarImpresorasXCaja({ id_caja: idCaja });
  if (existente?.id) {
    const { data, error } = await supabase
      .from(tabla)
      .update(payload)
      .eq("id", existente.id)
      .select()
      .maybeSingle();
    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  const { data, error } = await supabase
    .from(tabla)
    .upsert({ ...payload, id_caja: idCaja }, { onConflict: "id_caja" })
    .select()
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function MostrarImpresorasXCaja(p) {
  if (!p?.id_caja) return null;
  const { data, error } = await supabase
    .from(tabla)
    .select()
    .eq("id_caja", p.id_caja)
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

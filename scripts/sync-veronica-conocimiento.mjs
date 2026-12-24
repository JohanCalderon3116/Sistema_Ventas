// =============================================================================
// Generador de migración SQL 006_seed_veronica_conocimiento.sql y verificador
// de integridad de la base de conocimiento de Verónica (SoftCreate POS + SoftBook).
// Uso:
//   node scripts/sync-veronica-conocimiento.mjs
// Genera supabase/migrations/006_seed_veronica_conocimiento.sql con dollar-quoting
// seguro (cero errores de escape) listo para aplicar con Supabase CLI.
// =============================================================================

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POS_CONOCIMIENTO } from "./veronica-conocimiento-data/pos-conocimiento.mjs";
import { SOFTBOOK_CONOCIMIENTO } from "./veronica-conocimiento-data/softbook-conocimiento.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const ALL_ENTRIES = [...POS_CONOCIMIENTO, ...SOFTBOOK_CONOCIMIENTO];

// Validaciones estrictas
const seenSlugs = new Set();
for (const entry of ALL_ENTRIES) {
  if (!entry.slug || !entry.sistema || !entry.modulo || !entry.titulo || !entry.pasos_detallados) {
    throw new Error(`Entrada incompleta: ${JSON.stringify(entry).slice(0, 120)}`);
  }
  if (seenSlugs.has(entry.slug)) {
    throw new Error(`Slug duplicado: ${entry.slug}`);
  }
  seenSlugs.add(entry.slug);
}

function dollarQuote(val, tag = "kb") {
  if (val === null || val === undefined) return "NULL";
  const str = String(val);
  let t = tag;
  let idx = 0;
  while (str.includes(`$${t}$`)) {
    idx++;
    t = `${tag}${idx}`;
  }
  return `$${t}$${str}$${t}$`;
}

function sqlTextArray(arr) {
  const list = Array.isArray(arr) ? arr : [];
  if (list.length === 0) return "ARRAY[]::text[]";
  return `ARRAY[${list.map((s) => dollarQuote(String(s).trim(), "kw")).join(", ")}]::text[]`;
}

function sqlJsonb(obj) {
  return `${dollarQuote(JSON.stringify(obj ?? []), "jb")}::jsonb`;
}

const lines = [
  "-- =============================================================================",
  "-- SoftCreate POS + SoftBook + Verónica — Migración Aditiva 006 (Generada)",
  `-- Semilla completa de ${ALL_ENTRIES.length} módulos verificados 100% en código fuente.`,
  "-- Regenerar con: node scripts/sync-veronica-conocimiento.mjs",
  "-- =============================================================================",
  "",
];

for (const e of ALL_ENTRIES) {
  lines.push(
    `INSERT INTO public.veronica_conocimiento_sistema (`,
    `  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,`,
    `  prerrequisitos, preguntas_diagnosticas, pasos_detallados,`,
    `  campos_formulario, trampas_y_errores, preguntas_frecuentes,`,
    `  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at`,
    `) VALUES (`,
    `  ${dollarQuote(e.slug, "s")},`,
    `  ${dollarQuote(e.sistema, "sys")},`,
    `  ${dollarQuote(e.modulo, "mod")},`,
    `  ${dollarQuote(e.ruta_app || "", "rt")},`,
    `  ${dollarQuote(e.titulo, "tit")},`,
    `  ${dollarQuote(e.resumen, "res")},`,
    `  ${sqlTextArray(e.keywords)},`,
    `  ${dollarQuote(e.prerrequisitos || "", "pre")},`,
    `  ${dollarQuote(e.preguntas_diagnosticas || "", "diag")},`,
    `  ${dollarQuote(e.pasos_detallados, "pas")},`,
    `  ${sqlJsonb(e.campos_formulario || [])},`,
    `  ${dollarQuote(e.trampas_y_errores || "", "tr")},`,
    `  ${dollarQuote(e.preguntas_frecuentes || "", "faq")},`,
    `  ${e.captura_guia_url ? dollarQuote(e.captura_guia_url, "url") : "NULL"},`,
    `  ${e.captura_guia_caption ? dollarQuote(e.captura_guia_caption, "cap") : "NULL"},`,
    `  ${Number(e.prioridad || 1)},`,
    `  TRUE,`,
    `  NOW()`,
    `)`,
    `ON CONFLICT (slug) DO UPDATE SET`,
    `  sistema = EXCLUDED.sistema,`,
    `  modulo = EXCLUDED.modulo,`,
    `  ruta_app = EXCLUDED.ruta_app,`,
    `  titulo = EXCLUDED.titulo,`,
    `  resumen = EXCLUDED.resumen,`,
    `  keywords = EXCLUDED.keywords,`,
    `  prerrequisitos = EXCLUDED.prerrequisitos,`,
    `  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,`,
    `  pasos_detallados = EXCLUDED.pasos_detallados,`,
    `  campos_formulario = EXCLUDED.campos_formulario,`,
    `  trampas_y_errores = EXCLUDED.trampas_y_errores,`,
    `  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,`,
    `  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),`,
    `  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),`,
    `  prioridad = EXCLUDED.prioridad,`,
    `  activo = TRUE,`,
    `  updated_at = NOW();`,
    "",
  );
}

lines.push("NOTIFY pgrst, 'reload schema';", "");

const outPath = path.join(ROOT, "supabase", "migrations", "006_seed_veronica_conocimiento.sql");
fs.writeFileSync(outPath, lines.join("\n"), "utf8");

console.log(`✅ Generado ${outPath}`);
console.log(`   Total entradas: ${ALL_ENTRIES.length} (${POS_CONOCIMIENTO.length} POS/General + ${SOFTBOOK_CONOCIMIENTO.length} SoftBook)`);

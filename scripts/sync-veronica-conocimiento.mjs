import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { createVeronicaAiRouter } from "../supabase/functions/_shared/ai_providers.js";
import { POS_CONOCIMIENTO } from "./veronica-conocimiento-data/pos-conocimiento.mjs";
import { SOFTBOOK_CONOCIMIENTO } from "./veronica-conocimiento-data/softbook-conocimiento.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DEFAULT_SOFTBOOK_ROOT = path.resolve(ROOT, "..", "SoftBook");
const DEFAULT_SNAPSHOT_PATH = path.join(__dirname, ".veronica-snapshot.json");
const SEED_SQL_PATH = path.join(
  ROOT,
  "supabase",
  "migrations",
  "006_seed_veronica_conocimiento.sql",
);
const POS_DATA_PATH = path.join(
  __dirname,
  "veronica-conocimiento-data",
  "pos-conocimiento.mjs",
);
const SOFTBOOK_DATA_PATH = path.join(
  __dirname,
  "veronica-conocimiento-data",
  "softbook-conocimiento.mjs",
);

const TRACKED_EXTS = new Set([".js", ".jsx", ".ts", ".tsx", ".sql"]);
const IGNORED_DIRS = new Set([
  "node_modules",
  "dist",
  "build",
  ".git",
  ".firebase",
  ".temp",
  "coverage",
]);

export function loadEnv(rootDir = ROOT) {
  const env = { ...process.env };
  const envPath = path.join(rootDir, ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
        continue;
      }
      const idx = trimmed.indexOf("=");
      env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
    }
  }
  return env;
}

function getArgValue(argv, prefix) {
  const found = argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : "";
}

function resolveProjectRef(env) {
  const linkedPath = path.join(
    ROOT,
    "supabase",
    ".temp",
    "linked-project.json",
  );
  if (fs.existsSync(linkedPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(linkedPath, "utf8"));
      if (parsed?.ref) return String(parsed.ref).trim();
    } catch {}
  }
  const urlMatch = String(env.VITE_SUPABASE_URL || "").match(
    /https?:\/\/([a-z0-9-]+)\.supabase\.co/i,
  );
  return urlMatch ? urlMatch[1] : "";
}

function dollarQuote(val, tag = "kb") {
  if (val === null || val === undefined) return "NULL";
  const str = String(val);
  let currentTag = tag;
  let idx = 0;
  while (str.includes(`$${currentTag}$`)) {
    idx++;
    currentTag = `${tag}${idx}`;
  }
  return `$${currentTag}$${str}$${currentTag}$`;
}

function sqlTextArray(arr) {
  const list = Array.isArray(arr) ? arr : [];
  if (list.length === 0) return "ARRAY[]::text[]";
  return `ARRAY[${list.map((s) => dollarQuote(String(s).trim(), "kw")).join(", ")}]::text[]`;
}

function sqlJsonb(obj) {
  return `${dollarQuote(JSON.stringify(obj ?? []), "jb")}::jsonb`;
}

export function validateEntries(entries) {
  const seenSlugs = new Set();
  for (const entry of entries) {
    if (
      !entry.slug ||
      !entry.sistema ||
      !entry.modulo ||
      !entry.titulo ||
      !entry.pasos_detallados
    ) {
      throw new Error(
        `Entrada incompleta: ${JSON.stringify(entry).slice(0, 120)}`,
      );
    }
    if (seenSlugs.has(entry.slug)) {
      throw new Error(`Slug duplicado: ${entry.slug}`);
    }
    seenSlugs.add(entry.slug);
  }
}

export function buildSeedSql(entries) {
  validateEntries(entries);
  const lines = [];
  for (const e of entries) {
    lines.push(
      "INSERT INTO public.veronica_conocimiento_sistema (",
      "  slug, sistema, modulo, ruta_app, titulo, resumen, keywords,",
      "  prerrequisitos, preguntas_diagnosticas, pasos_detallados,",
      "  campos_formulario, trampas_y_errores, preguntas_frecuentes,",
      "  captura_guia_url, captura_guia_caption, prioridad, activo, updated_at",
      ") VALUES (",
      `  ${dollarQuote(e.slug, "s")},`,
      `  ${dollarQuote(e.sistema, "sys")},`,
      `  ${dollarQuote(e.modulo, "mod")},`,
      `  ${dollarQuote(e.ruta_app || "", "rt")},`,
      `  ${dollarQuote(e.titulo, "tit")},`,
      `  ${dollarQuote(e.resumen || "", "res")},`,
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
      "  TRUE,",
      "  NOW()",
      ")",
      "ON CONFLICT (slug) DO UPDATE SET",
      "  sistema = EXCLUDED.sistema,",
      "  modulo = EXCLUDED.modulo,",
      "  ruta_app = EXCLUDED.ruta_app,",
      "  titulo = EXCLUDED.titulo,",
      "  resumen = EXCLUDED.resumen,",
      "  keywords = EXCLUDED.keywords,",
      "  prerrequisitos = EXCLUDED.prerrequisitos,",
      "  preguntas_diagnosticas = EXCLUDED.preguntas_diagnosticas,",
      "  pasos_detallados = EXCLUDED.pasos_detallados,",
      "  campos_formulario = EXCLUDED.campos_formulario,",
      "  trampas_y_errores = EXCLUDED.trampas_y_errores,",
      "  preguntas_frecuentes = EXCLUDED.preguntas_frecuentes,",
      "  captura_guia_url = COALESCE(EXCLUDED.captura_guia_url, public.veronica_conocimiento_sistema.captura_guia_url),",
      "  captura_guia_caption = COALESCE(EXCLUDED.captura_guia_caption, public.veronica_conocimiento_sistema.captura_guia_caption),",
      "  prioridad = EXCLUDED.prioridad,",
      "  activo = TRUE,",
      "  updated_at = NOW();",
      "",
    );
  }
  lines.push("NOTIFY pgrst, 'reload schema';", "");
  return lines.join("\n");
}

function quoteWinArg(arg) {
  const s = String(arg);
  if (!/[\s"&|<>^()]/.test(s)) return s;
  return `"${s.replace(/"/g, '\\"')}"`;
}

function runSupabaseCliSql({ projectRef, sqlFilePath, sqlText, readOnly }) {
  const rawArgs = [
    "--no-install",
    "supabase",
    "db",
    "query",
    `--remote=${projectRef}`,
  ];
  if (readOnly) {
    rawArgs.push("--read-only");
  } else {
    rawArgs.push("--yes");
  }
  rawArgs.push("--output", "json");
  let tmpSqlFile = null;
  try {
    if (sqlFilePath) {
      rawArgs.push("-f", sqlFilePath);
    } else if (sqlText) {
      tmpSqlFile = path.join(
        os.tmpdir(),
        `veronica_q_${Date.now()}_${Math.floor(Math.random() * 100000)}.sql`,
      );
      fs.writeFileSync(tmpSqlFile, sqlText, "utf8");
      rawArgs.push("-f", tmpSqlFile);
    }
    const isWin = process.platform === "win32";
    const res = isWin
      ? spawnSync(`npx ${rawArgs.map(quoteWinArg).join(" ")}`, {
          cwd: ROOT,
          encoding: "utf8",
          maxBuffer: 20 * 1024 * 1024,
          shell: true,
        })
      : spawnSync("npx", rawArgs, {
          cwd: ROOT,
          encoding: "utf8",
          maxBuffer: 20 * 1024 * 1024,
          shell: false,
        });
    if (res.status !== 0) {
      throw new Error(
        `Supabase CLI falló (${res.status}): ${(res.stderr || res.stdout || "").trim().slice(0, 600)}`,
      );
    }
    return res.stdout || "";
  } finally {
    if (tmpSqlFile) {
      try {
        fs.unlinkSync(tmpSqlFile);
      } catch {}
    }
  }
}

function parseCliRows(stdout) {
  const clean = String(stdout || "")
    .replace(/\u001b\[[0-9;]*m/g, "")
    .trim();
  if (!clean) return [];
  try {
    const direct = JSON.parse(clean);
    if (Array.isArray(direct)) return direct;
    if (Array.isArray(direct?.rows)) return direct.rows;
  } catch {}
  const lines = clean.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t.startsWith("{") && !t.startsWith("[")) continue;
    const candidate = lines.slice(i).join("\n");
    const endIdx = Math.max(candidate.lastIndexOf("}"), candidate.lastIndexOf("]"));
    if (endIdx <= 0) continue;
    try {
      const parsed = JSON.parse(candidate.slice(0, endIdx + 1));
      if (Array.isArray(parsed)) return parsed;
      if (Array.isArray(parsed?.rows)) return parsed.rows;
    } catch {}
  }
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(clean.slice(start, end + 1));
      if (Array.isArray(parsed?.rows)) return parsed.rows;
    } catch {}
  }
  return [];
}

export async function upsertKnowledgeToRemote({
  entries,
  seedSqlPath = SEED_SQL_PATH,
  env = loadEnv(),
}) {
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const supabaseUrl = String(env.VITE_SUPABASE_URL || env.SUPABASE_URL || "").trim();

  if (serviceKey && supabaseUrl) {
    const supabase = createClient(supabaseUrl, serviceKey);
    const payload = entries.map((e) => ({
      slug: e.slug,
      sistema: e.sistema,
      modulo: e.modulo,
      ruta_app: e.ruta_app || "",
      titulo: e.titulo,
      resumen: e.resumen || "",
      keywords: Array.isArray(e.keywords) ? e.keywords : [],
      prerrequisitos: e.prerrequisitos || "",
      preguntas_diagnosticas: e.preguntas_diagnosticas || "",
      pasos_detallados: e.pasos_detallados,
      campos_formulario: Array.isArray(e.campos_formulario)
        ? e.campos_formulario
        : [],
      trampas_y_errores: e.trampas_y_errores || "",
      preguntas_frecuentes: e.preguntas_frecuentes || "",
      prioridad: Number(e.prioridad || 1),
      activo: true,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase
      .from("veronica_conocimiento_sistema")
      .upsert(payload, { onConflict: "slug" });
    if (error) {
      throw new Error(`Upsert directo falló: ${error.message}`);
    }
    const { data: rows, error: countErr } = await supabase
      .from("veronica_conocimiento_sistema")
      .select("sistema")
      .eq("activo", true);
    if (countErr) {
      throw new Error(`Verificación de conteo falló: ${countErr.message}`);
    }
    const counts = {};
    for (const r of rows || []) {
      counts[r.sistema] = (counts[r.sistema] || 0) + 1;
    }
    const total = (rows || []).length;
    if (total === 0) {
      throw new Error("veronica_conocimiento_sistema quedó vacía tras el sync");
    }
    return { mode: "service_role", total, counts };
  }

  const projectRef = resolveProjectRef(env);
  if (!projectRef) {
    throw new Error(
      "No se encontró SUPABASE_SERVICE_ROLE_KEY ni project ref para sincronizar la BD remota.",
    );
  }
  runSupabaseCliSql({
    projectRef,
    sqlFilePath: seedSqlPath,
    readOnly: false,
  });
  const countStdout = runSupabaseCliSql({
    projectRef,
    sqlText:
      "SELECT sistema, COUNT(*)::int AS total FROM public.veronica_conocimiento_sistema WHERE activo = TRUE GROUP BY sistema ORDER BY sistema;",
    readOnly: true,
  });
  const rows = parseCliRows(countStdout);
  const counts = {};
  let total = 0;
  for (const r of rows) {
    const n = Number(r.total || 0);
    counts[r.sistema] = n;
    total += n;
  }
  if (total === 0) {
    const preview = String(countStdout || "").replace(/\s+/g, " ").trim().slice(0, 240);
    throw new Error(
      `veronica_conocimiento_sistema quedó vacía tras el sync (salida CLI: ${preview || "vacía"})`,
    );
  }
  return { mode: "supabase_cli", projectRef, total, counts };
}

export async function insertUpdateToRemote({
  titulo,
  sistemasAfectados,
  cambios,
  origen = "codigo_sync",
  estado = "pendiente_estudiar",
  env = loadEnv(),
}) {
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const supabaseUrl = String(env.VITE_SUPABASE_URL || env.SUPABASE_URL || "").trim();

  if (serviceKey && supabaseUrl) {
    const supabase = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase
      .from("veronica_actualizaciones")
      .insert({
        titulo,
        sistemas_afectados: sistemasAfectados,
        cambios,
        estado,
        origen,
      })
      .select("id, titulo, estado")
      .single();
    if (error) {
      throw new Error(`Insert veronica_actualizaciones falló: ${error.message}`);
    }
    return data;
  }

  const projectRef = resolveProjectRef(env);
  const tmpSqlPath = path.join(
    os.tmpdir(),
    `veronica_update_${Date.now()}_${Math.floor(Math.random() * 10000)}.sql`,
  );
  const sql = [
    "INSERT INTO public.veronica_actualizaciones (titulo, sistemas_afectados, cambios, estado, origen)",
    "VALUES (",
    `  ${dollarQuote(titulo, "tit")},`,
    `  ${sqlTextArray(sistemasAfectados)},`,
    `  ${sqlJsonb(cambios)},`,
    `  ${dollarQuote(estado, "st")},`,
    `  ${dollarQuote(origen, "org")}`,
    ")",
    "RETURNING id, titulo, estado;",
  ].join("\n");
  fs.writeFileSync(tmpSqlPath, sql, "utf8");
  try {
    const stdout = runSupabaseCliSql({
      projectRef,
      sqlFilePath: tmpSqlPath,
      readOnly: false,
    });
    const rows = parseCliRows(stdout);
    return rows[0] || { titulo, estado };
  } finally {
    try {
      fs.unlinkSync(tmpSqlPath);
    } catch {}
  }
}

function isVeronicaInternalPath(relPath) {
  const norm = relPath.replace(/\\/g, "/").toLowerCase();
  if (norm.includes("veronica-webhook/")) return true;
  if (norm.includes("/veronica_")) return true;
  if (norm.includes("006_seed_veronica_conocimiento.sql")) return true;
  if (norm.includes("005_veronica_conocimiento_sistema.sql")) return true;
  if (norm.includes("004_veronica_debounce")) return true;
  if (norm.includes("002_veronica_debounce")) return true;
  if (norm.includes("001_softcreate_veronica")) return true;
  if (norm.includes("/migrations/veronica_")) return true;
  return false;
}

function collectProjectFiles({ baseDir, systemKey, subDirs, excludeVeronica }) {
  const entries = {};
  if (!baseDir || !fs.existsSync(baseDir)) {
    return entries;
  }
  const walk = (dirPath) => {
    if (!fs.existsSync(dirPath)) return;
    const dirents = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const d of dirents) {
      if (IGNORED_DIRS.has(d.name)) continue;
      const fullPath = path.join(dirPath, d.name);
      if (d.isDirectory()) {
        walk(fullPath);
        continue;
      }
      const ext = path.extname(d.name).toLowerCase();
      if (!TRACKED_EXTS.has(ext)) continue;
      const rel = path.relative(baseDir, fullPath).replace(/\\/g, "/");
      if (excludeVeronica && isVeronicaInternalPath(rel)) continue;
      const buf = fs.readFileSync(fullPath);
      const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
      const key = `${systemKey}:${rel}`;
      entries[key] = {
        sistema: systemKey === "SoftBook" ? "SoftBook" : "SoftCreate POS",
        relPath: rel,
        sha256,
        size: buf.byteLength,
      };
    }
  };
  for (const sub of subDirs) {
    walk(path.join(baseDir, sub));
  }
  return entries;
}

export function buildSourceSnapshot({
  posRoot = ROOT,
  softbookRoot = DEFAULT_SOFTBOOK_ROOT,
} = {}) {
  const posFiles = collectProjectFiles({
    baseDir: posRoot,
    systemKey: "SoftCreate POS",
    subDirs: ["src", path.join("supabase", "migrations"), path.join("supabase", "functions")],
    excludeVeronica: true,
  });
  const softbookFiles = collectProjectFiles({
    baseDir: softbookRoot,
    systemKey: "SoftBook",
    subDirs: ["src", path.join("supabase", "migrations"), path.join("supabase", "functions")],
    excludeVeronica: false,
  });
  return {
    version: 1,
    generated_at: new Date().toISOString(),
    roots: {
      pos: posRoot,
      softbook: softbookRoot,
    },
    files: {
      ...posFiles,
      ...softbookFiles,
    },
  };
}

export function diffSnapshots(previousSnapshot, currentSnapshot) {
  const prevFiles = previousSnapshot?.files || {};
  const currFiles = currentSnapshot?.files || {};
  const added = [];
  const modified = [];
  const deleted = [];

  for (const [key, curr] of Object.entries(currFiles)) {
    const prev = prevFiles[key];
    if (!prev) {
      added.push({ key, ...curr });
    } else if (prev.sha256 !== curr.sha256) {
      modified.push({ key, ...curr, previousSha256: prev.sha256 });
    }
  }
  for (const [key, prev] of Object.entries(prevFiles)) {
    if (!currFiles[key]) {
      deleted.push({ key, ...prev });
    }
  }

  return {
    hasChanges: added.length > 0 || modified.length > 0 || deleted.length > 0,
    added,
    modified,
    deleted,
  };
}

function readChangedExcerpts(diff, { posRoot, softbookRoot }, maxTotalChars = 24000) {
  const targets = [
    ...diff.added.map((f) => ({ ...f, changeType: "creado" })),
    ...diff.modified.map((f) => ({ ...f, changeType: "modificado" })),
  ];
  const excerpts = [];
  let usedChars = 0;
  const maxPerFile = Math.max(1500, Math.floor(maxTotalChars / Math.max(1, targets.length)));

  for (const item of targets) {
    const base = item.sistema === "SoftBook" ? softbookRoot : posRoot;
    const fullPath = path.join(base, item.relPath);
    if (!fs.existsSync(fullPath)) continue;
    const raw = fs.readFileSync(fullPath, "utf8");
    const clipped = raw.slice(0, maxPerFile);
    if (usedChars + clipped.length > maxTotalChars) {
      const remaining = Math.max(400, maxTotalChars - usedChars);
      excerpts.push({
        sistema: item.sistema,
        relPath: item.relPath,
        changeType: item.changeType,
        snippet: raw.slice(0, remaining),
      });
      break;
    }
    usedChars += clipped.length;
    excerpts.push({
      sistema: item.sistema,
      relPath: item.relPath,
      changeType: item.changeType,
      snippet: clipped,
    });
  }
  return excerpts;
}

function extractJsonObject(text) {
  const clean = String(text || "")
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(clean.slice(start, end + 1));
  } catch {
    return null;
  }
}

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function normalizeSystemLabel(raw) {
  const clean = String(raw || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (clean.includes("softbook")) return "SoftBook";
  if (clean.includes("pos")) return "SoftCreate POS";
  return "General";
}

function normalizeKnowledgeSystem(raw) {
  const s = normalizeSystemLabel(raw);
  return s === "General" ? "SoftCreate General" : s;
}

export async function analyzeDetectedChangesWithAi({
  diff,
  posRoot = ROOT,
  softbookRoot = DEFAULT_SOFTBOOK_ROOT,
  existingEntries = [...POS_CONOCIMIENTO, ...SOFTBOOK_CONOCIMIENTO],
  env = loadEnv(),
  aiRouterOverride = null,
}) {
  const excerpts = readChangedExcerpts(diff, { posRoot, softbookRoot });
  const deletedSummary = diff.deleted.map((d) => `${d.sistema}: ${d.relPath}`);
  const existingIndex = existingEntries.map((e) => ({
    slug: e.slug,
    sistema: e.sistema,
    modulo: e.modulo,
    ruta_app: e.ruta_app,
  }));

  const aiRouter =
    aiRouterOverride ||
    createVeronicaAiRouter({
      geminiApiKey: env.GEMINI_API_KEY || "",
      groqApiKey: env.GROQ_API_KEY || "",
      allowGroqFallback: true,
    });

  const systemPrompt = [
    "Eres el motor de actualización de conocimiento de Verónica (SoftCreate).",
    "Analiza los archivos creados, modificados o eliminados de SoftCreate POS y/o SoftBook.",
    "Devuelve ÚNICAMENTE un objeto JSON válido (sin markdown ni texto extra) con esta estructura exacta:",
    "{",
    '  "titulo_actualizacion": "Título corto y claro del paquete de cambios",',
    '  "cambios": [',
    '    { "orden": 1, "sistema": "SoftBook" | "SoftCreate POS" | "General", "titulo": "Título claro para dueños", "detalle": "Explicación clara y práctica sin tecnicismos de código" }',
    "  ],",
    '  "articulos_conocimiento": [',
    "    {",
    '      "slug": "slug-en-kebab-case (reutiliza slug existente si actualiza un módulo existente)",',
    '      "sistema": "SoftCreate POS" | "SoftBook" | "SoftCreate General",',
    '      "modulo": "Nombre del módulo",',
    '      "ruta_app": "/ruta",',
    '      "titulo": "Cómo usar ...",',
    '      "resumen": "Resumen verificable",',
    '      "keywords": ["palabra1", "palabra2"],',
    '      "prerrequisitos": "Prerrequisitos claros",',
    '      "preguntas_diagnosticas": "Preguntas clave antes de asumir",',
    '      "pasos_detallados": "Pasos numerados 100% fieles al código real",',
    '      "campos_formulario": [],',
    '      "trampas_y_errores": "Advertencias o errores comunes",',
    '      "preguntas_frecuentes": "Preguntas frecuentes",',
    '      "prioridad": 8',
    "    }",
    "  ]",
    "}",
  ].join("\n");

  const userPayload = JSON.stringify(
    {
      archivos_eliminados: deletedSummary,
      archivos_modificados_o_creados: excerpts,
      modulos_existentes: existingIndex,
    },
    null,
    2,
  );

  let parsed = null;
  let providerUsed = "deterministic_fallback";
  try {
    const resp = await aiRouter.complete({
      systemPrompt,
      messages: [{ role: "user", content: userPayload }],
      responseMimeType: "application/json",
    });
    providerUsed = resp.providerName || resp.provider || "ai";
    parsed = extractJsonObject(resp.text);
  } catch {}

  const sistemasDetectados = Array.from(
    new Set(
      [...diff.added, ...diff.modified, ...diff.deleted].map((f) => f.sistema),
    ),
  );

  const cambiosRaw =
    Array.isArray(parsed?.cambios) && parsed.cambios.length > 0
      ? parsed.cambios
      : [...diff.added, ...diff.modified].slice(0, 6).map((f, idx) => ({
          orden: idx + 1,
          sistema: f.sistema,
          titulo: `Actualización en ${path.basename(f.relPath)}`,
          detalle: `Se ${diff.added.some((a) => a.key === f.key) ? "agregó" : "actualizó"} funcionalidad en ${f.sistema} (${f.relPath}).`,
        }));

  const cambios = cambiosRaw.map((c, idx) => ({
    orden: idx + 1,
    sistema: normalizeSystemLabel(c.sistema || sistemasDetectados[0]),
    titulo: String(c.titulo || `Mejora ${idx + 1}`).trim(),
    detalle: String(c.detalle || "").trim(),
  }));

  const sistemasAfectados = Array.from(
    new Set(cambios.map((c) => c.sistema).filter(Boolean)),
  );

  const articulosRaw = Array.isArray(parsed?.articulos_conocimiento)
    ? parsed.articulos_conocimiento
    : [];

  const articulos = articulosRaw
    .filter((a) => a && a.titulo && a.pasos_detallados)
    .map((a) => {
      const sistema = normalizeKnowledgeSystem(a.sistema || sistemasAfectados[0]);
      const prefix = sistema === "SoftBook" ? "softbook-" : "pos-";
      const slugBase = slugify(a.slug || a.titulo || a.modulo || "modulo");
      const slug = slugBase.startsWith(prefix) || existingEntries.some((e) => e.slug === slugBase)
        ? slugBase
        : `${prefix}${slugBase}`;
      return {
        slug,
        sistema,
        modulo: String(a.modulo || a.titulo).trim(),
        ruta_app: String(a.ruta_app || "").trim(),
        titulo: String(a.titulo).trim(),
        resumen: String(a.resumen || a.titulo).trim(),
        keywords: Array.isArray(a.keywords)
          ? a.keywords.map((k) => String(k).trim()).filter(Boolean)
          : [slug.replace(/-/g, " ")],
        prerrequisitos: String(a.prerrequisitos || "").trim(),
        preguntas_diagnosticas: String(a.preguntas_diagnosticas || "").trim(),
        pasos_detallados: String(a.pasos_detallados).trim(),
        campos_formulario: Array.isArray(a.campos_formulario)
          ? a.campos_formulario
          : [],
        trampas_y_errores: String(a.trampas_y_errores || "").trim(),
        preguntas_frecuentes: String(a.preguntas_frecuentes || "").trim(),
        prioridad: Math.max(1, Math.min(10, Number(a.prioridad || 8))),
      };
    });

  if (articulos.length === 0 && cambios.length > 0) {
    for (const c of cambios) {
      const sistema = normalizeKnowledgeSystem(c.sistema);
      const prefix = sistema === "SoftBook" ? "softbook-" : "pos-";
      articulos.push({
        slug: `${prefix}${slugify(c.titulo)}`,
        sistema,
        modulo: c.titulo,
        ruta_app: "",
        titulo: c.titulo,
        resumen: c.detalle,
        keywords: c.titulo
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length >= 3),
        prerrequisitos: "",
        preguntas_diagnosticas: "",
        pasos_detallados: c.detalle,
        campos_formulario: [],
        trampas_y_errores: "",
        preguntas_frecuentes: "",
        prioridad: 8,
      });
    }
  }

  return {
    providerUsed,
    tituloActualizacion:
      String(parsed?.titulo_actualizacion || "").trim() ||
      `Actualización automática (${sistemasAfectados.join(" + ")})`,
    sistemasAfectados,
    cambios,
    articulosConocimiento: articulos,
  };
}

function mergeKnowledgeArray(baseList, updates) {
  const map = new Map(baseList.map((item) => [item.slug, item]));
  for (const u of updates) {
    map.set(u.slug, u);
  }
  return Array.from(map.values());
}

function writeKnowledgeModuleFile(filePath, exportName, entries) {
  const content = `export const ${exportName} = ${JSON.stringify(entries, null, 2)};\n`;
  fs.writeFileSync(filePath, content, "utf8");
}

export async function runCli(argv = process.argv.slice(2)) {
  const env = loadEnv();
  const isInitSnapshot = argv.includes("--init-snapshot");
  const isAuto = argv.includes("--auto");
  const isDryRun = argv.includes("--dry-run");
  const posRoot = getArgValue(argv, "--pos-root=") || ROOT;
  const softbookRoot =
    getArgValue(argv, "--softbook-root=") || DEFAULT_SOFTBOOK_ROOT;
  const snapshotPath =
    getArgValue(argv, "--snapshot=") || DEFAULT_SNAPSHOT_PATH;

  if (isInitSnapshot) {
    const snap = buildSourceSnapshot({ posRoot, softbookRoot });
    const count = Object.keys(snap.files).length;
    if (!isDryRun) {
      fs.writeFileSync(snapshotPath, JSON.stringify(snap, null, 2), "utf8");
    }
    const posCount = Object.values(snap.files).filter(
      (f) => f.sistema === "SoftCreate POS",
    ).length;
    const sbCount = Object.values(snap.files).filter(
      (f) => f.sistema === "SoftBook",
    ).length;
    console.log(
      `Snapshot inicializado (${snapshotPath}): ${count} archivos (${posCount} SoftCreate POS + ${sbCount} SoftBook)`,
    );
    return { mode: "init-snapshot", count, posCount, sbCount, snapshotPath };
  }

  if (isAuto) {
    if (!fs.existsSync(snapshotPath)) {
      throw new Error(
        `No existe el snapshot base (${snapshotPath}). Ejecuta primero: npm run veronica:sync -- --init-snapshot`,
      );
    }
    const prevSnap = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
    const currSnap = buildSourceSnapshot({ posRoot, softbookRoot });
    const diff = diffSnapshots(prevSnap, currSnap);

    if (!diff.hasChanges) {
      console.log(
        "Sin cambios nuevos en SoftCreate POS ni SoftBook desde el último snapshot.",
      );
      return { mode: "auto", hasChanges: false, diff };
    }

    console.log(
      `Cambios detectados por SHA-256: +${diff.added.length} creados, ~${diff.modified.length} modificados, -${diff.deleted.length} eliminados`,
    );

    const analysis = await analyzeDetectedChangesWithAi({
      diff,
      posRoot,
      softbookRoot,
      env,
    });

    if (isDryRun) {
      const preview = {
        mode: "auto-dry-run",
        hasChanges: true,
        providerUsed: analysis.providerUsed,
        detected: {
          added: diff.added.map((f) => `${f.sistema}: ${f.relPath}`),
          modified: diff.modified.map((f) => `${f.sistema}: ${f.relPath}`),
          deleted: diff.deleted.map((f) => `${f.sistema}: ${f.relPath}`),
        },
        tituloActualizacion: analysis.tituloActualizacion,
        sistemasAfectados: analysis.sistemasAfectados,
        cambios: analysis.cambios,
        articulosConocimiento: analysis.articulosConocimiento.map((a) => ({
          slug: a.slug,
          sistema: a.sistema,
          modulo: a.modulo,
          titulo: a.titulo,
        })),
      };
      console.log(JSON.stringify(preview, null, 2));
      return { ...preview, fullAnalysis: analysis };
    }

    const sbUpdates = analysis.articulosConocimiento.filter(
      (a) => a.sistema === "SoftBook",
    );
    const posUpdates = analysis.articulosConocimiento.filter(
      (a) => a.sistema !== "SoftBook",
    );

    const nextPos =
      posUpdates.length > 0
        ? mergeKnowledgeArray(POS_CONOCIMIENTO, posUpdates)
        : POS_CONOCIMIENTO;
    const nextSoftbook =
      sbUpdates.length > 0
        ? mergeKnowledgeArray(SOFTBOOK_CONOCIMIENTO, sbUpdates)
        : SOFTBOOK_CONOCIMIENTO;

    if (posUpdates.length > 0) {
      writeKnowledgeModuleFile(POS_DATA_PATH, "POS_CONOCIMIENTO", nextPos);
    }
    if (sbUpdates.length > 0) {
      writeKnowledgeModuleFile(
        SOFTBOOK_DATA_PATH,
        "SOFTBOOK_CONOCIMIENTO",
        nextSoftbook,
      );
    }

    const mergedAll = [...nextPos, ...nextSoftbook];
    const seedSql = buildSeedSql(mergedAll);
    fs.writeFileSync(SEED_SQL_PATH, seedSql, "utf8");

    const remoteKb = await upsertKnowledgeToRemote({
      entries: mergedAll,
      seedSqlPath: SEED_SQL_PATH,
      env,
    });
    const insertedUpdate = await insertUpdateToRemote({
      titulo: analysis.tituloActualizacion,
      sistemasAfectados: analysis.sistemasAfectados,
      cambios: analysis.cambios,
      origen: "codigo_sync",
      estado: "pendiente_estudiar",
      env,
    });

    fs.writeFileSync(snapshotPath, JSON.stringify(currSnap, null, 2), "utf8");

    console.log(
      `Sincronización automática completada (${analysis.providerUsed}): ${remoteKb.total} módulos activos en BD | Actualización registrada #${insertedUpdate?.id || "OK"}: ${analysis.tituloActualizacion}`,
    );
    return {
      mode: "auto",
      hasChanges: true,
      remoteKb,
      insertedUpdate,
      analysis,
    };
  }

  const allEntries = [...POS_CONOCIMIENTO, ...SOFTBOOK_CONOCIMIENTO];
  const seedSql = buildSeedSql(allEntries);
  fs.writeFileSync(SEED_SQL_PATH, seedSql, "utf8");

  if (isDryRun) {
    console.log(
      `Dry-run generado ${SEED_SQL_PATH}: ${allEntries.length} entradas (${POS_CONOCIMIENTO.length} POS/General + ${SOFTBOOK_CONOCIMIENTO.length} SoftBook)`,
    );
    return { mode: "sync-dry-run", totalLocal: allEntries.length };
  }

  const remoteKb = await upsertKnowledgeToRemote({
    entries: allEntries,
    seedSqlPath: SEED_SQL_PATH,
    env,
  });

  console.log(`Generado ${SEED_SQL_PATH} (${allEntries.length} entradas locales)`);
  console.log(
    `BD remota sincronizada (${remoteKb.mode}): ${remoteKb.total} módulos activos -> ${JSON.stringify(remoteKb.counts)}`,
  );
  return { mode: "sync", totalLocal: allEntries.length, remoteKb };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const silentOk = process.argv.includes("--silent-ok");
  runCli().catch((err) => {
    if (silentOk) {
      console.warn("Aviso sync-veronica-conocimiento:", err.message);
      process.exit(0);
    }
    console.error("Error en sync-veronica-conocimiento:", err.message);
    process.exit(1);
  });
}

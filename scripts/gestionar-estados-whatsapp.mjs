#!/usr/bin/env node
// =============================================================================
// Gestor sencillo de Estados de WhatsApp (imágenes, videos, textos y testimonios)
// Uso:
//   node scripts/gestionar-estados-whatsapp.mjs listar
//   node scripts/gestionar-estados-whatsapp.mjs subir --archivo media/estados-whatsapp/mi-promo.jpg --producto "SoftCreate POS" --titulo "Promo Dic" --texto "Texto opcional"
//   node scripts/gestionar-estados-whatsapp.mjs texto --producto "SoftBook" --titulo "Nuevo Promo" --categoria promocional_texto --color "#4C1D95" --texto "..."
// =============================================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadEnv() {
  const env = { ...process.env };
  for (const file of [".env", ".env.local"]) {
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (k && !(k in env)) env[k] = v;
    }
  }
  return env;
}

function parseArgs(argv) {
  const [command = "listar", ...rest] = argv;
  const opts = {};
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].startsWith("--")) {
      const k = rest[i].slice(2);
      opts[k] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : "true";
    }
  }
  return { command, opts };
}

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};

async function main() {
  const env = loadEnv();
  const supabaseUrl = (env.VITE_SUPABASE_URL || env.SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY || "";
  if (!supabaseUrl) throw new Error("Falta VITE_SUPABASE_URL en .env");

  const { command, opts } = parseArgs(process.argv.slice(2));
  const fnUrl = `${supabaseUrl}/functions/v1/publicar-estados-whatsapp`;

  if (command === "listar") {
    const res = await fetch(fnUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({ action: "listar" }),
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (command === "texto") {
    const res = await fetch(fnUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({
        action: "agregar",
        titulo: opts.titulo,
        producto: opts.producto || "SoftCreate POS",
        categoria: opts.categoria || "promocional_texto",
        texto: opts.texto,
        color_fondo: opts.color || "#111827",
        fuente: opts.fuente || "SANS_SERIF",
      }),
    });
    console.log(JSON.stringify(await res.json(), null, 2));
    return;
  }

  if (command === "subir") {
    const filePath = path.resolve(ROOT, opts.archivo || "");
    if (!fs.existsSync(filePath)) {
      throw new Error(`No existe el archivo: ${filePath}`);
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      throw new Error(`Extensión no soportada (${ext}). Usa jpg, png, webp o mp4.`);
    }
    const categoria = ext === ".mp4" ? "video" : "imagen";
    const fileName = path.basename(filePath);
    const storagePath = `${categoria}s/${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const bytes = fs.readFileSync(filePath);

    const uploadRes = await fetch(
      `${supabaseUrl}/storage/v1/object/estados-whatsapp/${storagePath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          "Content-Type": mime,
          "x-upsert": "true",
        },
        body: bytes,
      },
    );
    if (!uploadRes.ok) {
      throw new Error(`Error subiendo a Storage: ${await uploadRes.text()}`);
    }

    const res = await fetch(fnUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({
        action: "agregar",
        titulo: opts.titulo || fileName,
        producto: opts.producto || "SoftCreate POS",
        categoria,
        texto: opts.texto || "",
        media_storage_path: storagePath,
        media_filename: fileName,
      }),
    });
    console.log(JSON.stringify(await res.json(), null, 2));
    return;
  }

  console.log("Comandos disponibles: listar | texto | subir");
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});

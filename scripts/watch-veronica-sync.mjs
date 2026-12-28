import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DEFAULT_SOFTBOOK_ROOT = path.resolve(ROOT, "..", "SoftBook");
const TRACKED_EXTS = new Set([".js", ".jsx", ".ts", ".tsx", ".sql"]);

function getArgValue(argv, prefix, fallback = "") {
  const found = argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : fallback;
}

export function isIgnoredWatchFile(filename) {
  const norm = String(filename || "")
    .replace(/\\/g, "/")
    .toLowerCase();
  if (!norm) return true;
  if (
    norm.includes("node_modules/") ||
    norm.includes("dist/") ||
    norm.includes("build/") ||
    norm.includes(".git/") ||
    norm.includes(".temp/") ||
    norm.includes("veronica-webhook/") ||
    norm.includes("/veronica_") ||
    norm.includes("006_seed_veronica_conocimiento.sql")
  ) {
    return true;
  }
  const ext = path.extname(norm);
  return !TRACKED_EXTS.has(ext);
}

export function resolveWatchTargets({
  posRoot = ROOT,
  softbookRoot = DEFAULT_SOFTBOOK_ROOT,
} = {}) {
  const candidates = [
    path.join(posRoot, "src"),
    path.join(posRoot, "supabase"),
    path.join(softbookRoot, "src"),
    path.join(softbookRoot, "supabase"),
  ];
  return candidates.filter((dirPath) => fs.existsSync(dirPath));
}

export function startVeronicaWatcher(argv = process.argv.slice(2)) {
  const debounceMs = Math.max(
    1000,
    Number(getArgValue(argv, "--debounce=", "60000")) || 60000,
  );
  const posRoot = getArgValue(argv, "--pos-root=", ROOT) || ROOT;
  const softbookRoot =
    getArgValue(argv, "--softbook-root=", DEFAULT_SOFTBOOK_ROOT) ||
    DEFAULT_SOFTBOOK_ROOT;
  const dryRun = argv.includes("--dry-run");
  const checkOnly = argv.includes("--check");

  const targets = resolveWatchTargets({ posRoot, softbookRoot });

  if (checkOnly) {
    console.log(
      JSON.stringify({
        ok: true,
        debounceMs,
        targets,
      }),
    );
    return { targets, debounceMs, close: () => {} };
  }

  let timer = null;
  let running = false;
  let rerunPending = false;

  const ejecutarSync = () => {
    if (running) {
      rerunPending = true;
      return;
    }
    running = true;
    const args = [
      path.join(__dirname, "sync-veronica-conocimiento.mjs"),
      "--auto",
      "--silent-ok",
      ...(dryRun ? ["--dry-run"] : []),
    ];
    const child = spawn(process.execPath, args, {
      cwd: ROOT,
      stdio: "inherit",
      windowsHide: true,
    });
    child.on("close", () => {
      running = false;
      if (rerunPending) {
        rerunPending = false;
        programarSync();
      }
    });
    child.on("error", () => {
      running = false;
    });
  };

  const programarSync = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      ejecutarSync();
    }, debounceMs);
  };

  const watchers = [];
  for (const dir of targets) {
    try {
      const w = fs.watch(dir, { recursive: true }, (_eventType, filename) => {
        if (isIgnoredWatchFile(filename)) return;
        programarSync();
      });
      watchers.push(w);
    } catch {}
  }

  console.log(
    `Veronica watcher activo (${watchers.length} rutas, debounce ${Math.round(debounceMs / 1000)}s).`,
  );

  return {
    targets,
    debounceMs,
    close: () => {
      if (timer) clearTimeout(timer);
      for (const w of watchers) {
        try {
          w.close();
        } catch {}
      }
    },
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  startVeronicaWatcher();
}

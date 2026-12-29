import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(ROOT_DIR, "src");
const BARREL_FILE = path.resolve(SRC_DIR, "index.js");
const normalizePathKey = (p) => path.resolve(p).replace(/\\/g, "/").toLowerCase();
const SRC_DIR_KEY = `${normalizePathKey(SRC_DIR)}/`;
const BARREL_FILE_KEY = normalizePathKey(BARREL_FILE);

function resolveLocalFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.js`,
    `${basePath}.jsx`,
    path.join(basePath, "index.js"),
    path.join(basePath, "index.jsx"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function buildBarrelSymbolMap() {
  const map = new Map();
  if (!fs.existsSync(BARREL_FILE)) return map;

  const barrelSource = fs.readFileSync(BARREL_FILE, "utf8");
  const lines = barrelSource.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith("export ")) continue;

    const starMatch = line.match(/^export\s+\*\s+from\s+["']([^"']+)["'];?$/);
    if (starMatch) {
      const target = resolveLocalFile(path.resolve(SRC_DIR, starMatch[1]));
      if (!target || normalizePathKey(target) === BARREL_FILE_KEY) continue;
      const targetSrc = fs.readFileSync(target, "utf8");
      const declRegex =
        /export\s+(?:async\s+)?(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g;
      let match;
      while ((match = declRegex.exec(targetSrc)) !== null) {
        if (!map.has(match[1])) {
          map.set(match[1], {
            file: target,
            importedName: match[1],
            isDefault: false,
          });
        }
      }
      const namedRegex = /export\s+\{([^}]+)\}(?!\s*from)/g;
      while ((match = namedRegex.exec(targetSrc)) !== null) {
        const parts = match[1].split(",");
        for (const rawPart of parts) {
          const part = rawPart.trim();
          if (!part) continue;
          const aliasMatch = part.match(
            /^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/,
          );
          const exportedName = aliasMatch ? aliasMatch[2] : part;
          if (!map.has(exportedName)) {
            map.set(exportedName, {
              file: target,
              importedName: exportedName,
              isDefault: false,
            });
          }
        }
      }
      continue;
    }

    const defaultReexportMatch = line.match(
      /^export\s+\{\s*default\s+as\s+([A-Za-z_$][\w$]*)\s*\}\s+from\s+["']([^"']+)["'];?$/,
    );
    if (defaultReexportMatch) {
      const target = resolveLocalFile(
        path.resolve(SRC_DIR, defaultReexportMatch[2]),
      );
      if (target && !map.has(defaultReexportMatch[1])) {
        map.set(defaultReexportMatch[1], {
          file: target,
          importedName: "default",
          isDefault: true,
        });
      }
    }
  }

  return map;
}

function optimizeBarrelImports() {
  let symbolMap = new Map();

  return {
    name: "optimize-barrel-imports",
    enforce: "pre",
    buildStart() {
      symbolMap = buildBarrelSymbolMap();
    },
    transform(code, id) {
      const cleanId = id.split("?")[0];
      if (!/\.(js|jsx)$/.test(cleanId)) return null;
      const resolvedId = path.resolve(cleanId);
      const resolvedIdKey = normalizePathKey(resolvedId);
      if (
        resolvedIdKey === BARREL_FILE_KEY ||
        !resolvedIdKey.startsWith(SRC_DIR_KEY)
      ) {
        return null;
      }

      const importRegex =
        /import\s+\{([^{}]*)\}\s+from\s+["']((?:\.\.?\/)*(?:\.\.?|index(?:\.js)?))["'];?/g;
      let changed = false;

      const transformed = code.replace(
        importRegex,
        (fullMatch, specifiersRaw, sourceSpec) => {
          const resolvedSource = resolveLocalFile(
            path.resolve(path.dirname(resolvedId), sourceSpec),
          );
          if (
            !resolvedSource ||
            normalizePathKey(resolvedSource) !== BARREL_FILE_KEY
          ) {
            return fullMatch;
          }

          const grouped = new Map();
          const fallbackSpecifiers = [];

          for (const rawItem of specifiersRaw.split(",")) {
            const item = rawItem.trim();
            if (!item) continue;
            const aliasMatch = item.match(
              /^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/,
            );
            const originalName = aliasMatch ? aliasMatch[1] : item;
            const localName = aliasMatch ? aliasMatch[2] : item;
            const entry = symbolMap.get(originalName);

            if (!entry) {
              fallbackSpecifiers.push(item);
              continue;
            }

            if (!grouped.has(entry.file)) {
              grouped.set(entry.file, { defaults: [], named: [] });
            }
            const bucket = grouped.get(entry.file);
            if (entry.isDefault) {
              bucket.defaults.push(localName);
            } else if (entry.importedName === localName) {
              bucket.named.push(localName);
            } else {
              bucket.named.push(`${entry.importedName} as ${localName}`);
            }
          }

          if (grouped.size === 0) {
            return fullMatch;
          }

          changed = true;
          const statements = [];
          for (const [targetFile, bucket] of grouped.entries()) {
            const relImport = path
              .relative(path.dirname(resolvedId), targetFile)
              .replace(/\\/g, "/");
            const normalizedImport = relImport.startsWith(".")
              ? relImport
              : `./${relImport}`;
            for (const defName of bucket.defaults) {
              statements.push(
                `import ${defName} from "${normalizedImport}";`,
              );
            }
            if (bucket.named.length > 0) {
              statements.push(
                `import { ${bucket.named.join(", ")} } from "${normalizedImport}";`,
              );
            }
          }
          if (fallbackSpecifiers.length > 0) {
            statements.push(
              `import { ${fallbackSpecifiers.join(", ")} } from "${sourceSpec}";`,
            );
          }

          return statements.join("\n");
        },
      );

      if (!changed) return null;
      return { code: transformed, map: null };
    },
  };
}

export default defineConfig({
  plugins: [optimizeBarrelImports(), react()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, "/");

          if (normalized.includes("/src/utils/ticketFonts.js")) {
            return "pdf-vendor";
          }

          if (!normalized.includes("/node_modules/")) {
            return undefined;
          }

          if (/\/node_modules\/(pdfmake|print-js)\//.test(normalized)) {
            return "pdf-vendor";
          }

          if (/\/node_modules\/(qz-tray|jsrsasign)\//.test(normalized)) {
            return "qz-vendor";
          }

          if (
            /\/node_modules\/(recharts|d3-[^/]+|victory-vendor|decimal\.js-light|internmap)\//.test(
              normalized,
            )
          ) {
            return "recharts";
          }

          if (
            /\/node_modules\/(styled-components|stylis|@emotion\/)/.test(
              normalized,
            )
          ) {
            return "styled-vendor";
          }

          if (
            /\/node_modules\/(antd|@ant-design\/[^/]+|rc-[^/]+|@rc-component\/[^/]+|dayjs)\//.test(
              normalized,
            )
          ) {
            return "antd-vendor";
          }

          if (
            /\/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(
              normalized,
            )
          ) {
            return "motion";
          }

          if (/\/node_modules\/@supabase\//.test(normalized)) {
            return "supabase";
          }

          if (/\/node_modules\/(@iconify\/|react-icons\/)/.test(normalized)) {
            return "icons";
          }

          if (
            /\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(
              normalized,
            )
          ) {
            return "react-vendor";
          }

          return undefined;
        },
      },
    },
  },
});

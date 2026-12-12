import AdmZip from "adm-zip";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  ".agent-runtime",
  ".vscode",
  ".idea",
  "out",
  "dist",
  "coverage",
  ".turbo",
]);
const SKIP_FILES = new Set([
  "bun.lock",
  "bun.lockb",
  "package-lock.json",
  "yarn.lock",
  "project-source.zip",
]);

function walk(dir: string, files: { abs: string; rel: string }[]) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, item.name);
    if (item.isDirectory()) {
      if (SKIP_DIRS.has(item.name) || item.name.startsWith(".git")) continue;
      walk(full, files);
    } else if (item.isFile()) {
      if (SKIP_FILES.has(item.name) || item.name.startsWith(".env") || item.name.endsWith(".log"))
        continue;
      files.push({ abs: full, rel: relative(process.cwd(), full) });
    }
  }
}

export async function GET() {
  const files: { abs: string; rel: string }[] = [];
  walk(process.cwd(), files);
  files.sort((a, b) => a.rel.localeCompare(b.rel));

  const zip = new AdmZip();
  for (const f of files) {
    const data = readFileSync(f.abs);
    const entryName = f.rel.split(sep).join("/");
    zip.addFile(entryName, data);
  }

  const buffer = zip.toBuffer();
  const blob = new Blob([new Uint8Array(buffer)], { type: "application/zip" });

  return new Response(blob, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="doors-spb-source.zip"',
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

import { buildDossier } from "./vendor/makefun-game.ts";

// Determine output directory
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Helper to copy directories recursively and sort entries (implementation via Node APIs)
import { promises as fs } from "fs";
import { join, resolve } from "path";

async function copyDir(src: string, dest: string) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

(async () => {
  const root = new URL(".", import.meta.url).pathname;
  const gameSrc = resolve(root, "game");
  const screenshotsSrc = resolve(root, "screenshots");
  await copyDir(gameSrc, join(out, "game"));
  await copyDir(screenshotsSrc, join(out, "screenshots"));

  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
  });
  const dossierPath = join(out, "dossier.json");
  await fs.writeFile(dossierPath, Buffer.from(dossier));
})();

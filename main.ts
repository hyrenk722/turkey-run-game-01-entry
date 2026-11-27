// Turkey Run — entrypoint. Stages game/ and screenshots/ into the output
// directory, then writes the dossier the gate compares byte for byte.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const GATE_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function findRepoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : "/output";
}

function stageEntry(root: string, out: string): void {
  // Never remove the output directory itself: in the grader /output is a
  // mounted volume, and removing a mount point fails with EBUSY (exit 1).
  // The kit starter only creates it and copies into it — do the same.
  mkdirSync(out, { recursive: true });
  cpSync(join(root, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
}

function writeDossier(out: string): void {
  const bytes = buildDossier(out, GATE_CAPS);
  writeFileSync(join(out, "dossier.json"), bytes);
}

function main(): void {
  const root = findRepoRoot();
  const out = resolveOutputDir();
  stageEntry(root, out);
  writeDossier(out);
}

main();

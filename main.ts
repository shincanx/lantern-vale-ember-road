// Lantern Vale hand-in program (Node 22, standard library only).
// Copies this repository's static game/ folder and its screenshots/ folder
// into the output directory, then asks the vendored make.fun library to
// summarise them into dossier.json, which is what the judge reads.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for the output folder,
// so a local run is:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyFolder(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyFolder('game');
copyFolder('screenshots');

// Caps mirror the sealed gate: at most four screenshots of 256 KiB each,
// a game tree under 993 entries and 48 MiB, paths under 1000 bytes, and
// the dossier text capped at 160 KiB.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const kilobytes = (dossier.length / 1024).toFixed(1);
  console.log(`Lantern Vale dossier.json written (${kilobytes} KiB, game + screenshots copied)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

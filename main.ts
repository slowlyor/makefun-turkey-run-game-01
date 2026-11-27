// Gobble Dash — hand-in program for the turkey-run-game-01 bounty.
// Node 22, standard library only. It takes this repository's game/ and
// screenshots/ folders, copies them into the output directory the grader
// provides, and writes /output/dossier.json with the vendored make.fun
// library, so the judge reads exactly the game that ships here.
//
// Run locally to check it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Directory this file lives in: the repository root.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
// The grader sets MAKEFUN_OUTPUT_DIR outside its container; inside it the
// writable directory is /output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

// The playable game: plain static files under game/, no build step.
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });

// The screenshots are real renders of the game's own code, taken by its maker.
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier the judge reads: byte for byte what buildDossier writes from
// the copied game/ and screenshots/, under the scorer's caps.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

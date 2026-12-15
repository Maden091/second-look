// Second Look v2 — hand-in entrypoint (Node 22+, no dependencies).
//
// Copies the playable game and its screenshots into the output folder,
// then asks the vendored make.fun library to build dossier.json there
// under the same caps the scorer enforces, so a local run refuses
// exactly what submission would refuse.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Fail loudly here, with a path a human can act on, instead of
  // shipping a dossier whose game cannot start or whose cover is gone.
  for (const required of ['game/index.html', 'screenshots/1-play.jpg']) {
    if (!existsSync(join(here, required))) {
      throw new Error(`missing ${required} — run from the entry root, screenshots included`);
    }
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Second Look: game/, screenshots/ and dossier.json written to ${out}`);
}

try {
  handIn();
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`Second Look: no dossier.json written — ${err.message}`);
  console.error('Fix the cap above (screenshot size/count or game tree) and run again.');
  process.exitCode = 1;
}

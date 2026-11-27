// DealHunt — Black Friday Deal Finder (black-friday-deal-finder-01).
// Program entry (Node 22, standard library only). The site is plain static
// files under app/ (index.html, CSS, ES modules, local deal data — no build
// step, no network request at run time). This program hands the entry in:
// it copies app/ and screenshots/ from beside this file into /output and
// writes /output/dossier.json with the vendored make.fun library, so the
// judge reads the screenshots plus a text outline of the site.
//
// Before copying, it empties /output's contents (never /output itself) so a
// second run writes exactly the same bytes as the first. Leave
// vendor/makefun-frontend.ts untouched: the scorer rebuilds the dossier with
// its own copy and compares the two byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Empty /output's contents without removing /output itself, so the run is
// repeatable and the second run is byte-identical to the first.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (see the kit's reference/gate.json): only
// text_max_bytes shapes the bytes; the other limits refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more
// than 993 files and directories in app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

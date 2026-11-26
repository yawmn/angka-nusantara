// Angka Nusantara — the entry program (Node 22, standard library only).
//
// What it does: take this repository's static site (app/) and its four
// screenshots (screenshots/), copy both into the grader's output directory,
// and write /output/dossier.json — the summary the judge reads — with the
// vendored make.fun library (vendor/makefun-frontend.ts, copied unchanged
// from the kit; the scorer rebuilds the dossier with its own copy and
// compares the two byte for byte, so this file must not be edited).
//
// The site itself is plain files under app/ with no build step: it opens at
// app/index.html in desktop Chrome and on a phone and works with no network
// request. Nothing here is fetched, installed, or generated: the program
// only copies files and writes the dossier.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program is deterministic: two runs over the same repository write
// byte-identical output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The gate's caps for this bounty (see the kit's RULES.txt): app/ holds at
// most 993 files and directories and 16 MiB; screenshots/ holds 3 or 4
// images of at most 256 KiB each; the dossier text is capped at 160 KiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const MAX_SCREENSHOTS = 4;
const MIN_SCREENSHOTS = 3;

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message) {
  throw new Error(`main.ts: ${message}`);
}

function countFiles(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) total += countFiles(join(dir, entry.name));
    else if (entry.isFile()) total += 1;
    else fail(`app/ holds a non-file entry: ${join(dir, entry.name)}`);
  }
  return total;
}

function checkSite() {
  const appDir = join(repoRoot, 'app');
  const index = join(appDir, 'index.html');
  if (!existsSync(index) || !statSync(index).isFile()) {
    fail('app/index.html is missing: the site has no entry page');
  }
  if (statSync(index).size > 1048576) fail('app/index.html is over 1 MiB');
  const files = countFiles(appDir);
  if (files > CAPS.app_max_files) fail(`app/ holds ${files} files, over the 993 cap`);

  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing');
  const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
  if (shots.length < MIN_SCREENSHOTS || shots.length > MAX_SCREENSHOTS) {
    fail(`screenshots/ holds ${shots.length} images, need 3 or 4`);
  }
  for (const name of shots) {
    const path = join(shotsDir, name);
    if (!statSync(path).isFile()) fail(`screenshots/${name} is not a regular file`);
    if (!/^[A-Za-z0-9._-]+$/.test(name)) fail(`screenshots/${name} has a name the gate refuses`);
    if (statSync(path).size > CAPS.screenshots.max_bytes) {
      fail(`screenshots/${name} is over 256 KiB`);
    }
  }
  return { appFiles: files, shots: shots.length };
}

function handIn() {
  const checked = checkSite();
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  return { ...checked, dossierBytes: dossier.length };
}

const result = handIn();
console.log(
  `Angka Nusantara handed in: ${result.appFiles} app files, ${result.shots} screenshots, dossier.json ${result.dossierBytes} bytes -> ${outputDir}`,
);

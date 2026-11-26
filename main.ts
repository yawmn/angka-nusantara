// Angka Nusantara v2 — entry program (Node 22+, standard library only).
//
// It assembles the grader's output directory from this repository:
//   1. checks app/ and screenshots/ against the bounty caps,
//   2. copies both trees into the output directory,
//   3. writes dossier.json DIRECTLY with the vendored make.fun library
//      (vendor/makefun-frontend.ts, copied unchanged from the kit — the
//      scorer rebuilds the dossier with its own copy and compares the two
//      byte for byte, so the vendor file must not be edited).
//
// The site itself is plain static files under app/ with no build step: it
// opens at app/index.html in desktop Chrome and on a phone and works with
// no network request. Nothing here is fetched, installed, or generated at
// run time; the program only copies files and writes the dossier.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program is deterministic: two runs over the same repository write
// byte-identical output (verified for QC #9).

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The gate's caps for this bounty (see the kit's RULES.txt): app/ holds at
// most 993 files and directories and 16 MiB; screenshots/ holds 3 or 4
// images of at most 256 KiB each, long side at most 1280 px, short side at
// least 360 px; the dossier text is capped at 160 KiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const SHOT_NAME = /^[A-Za-z0-9._-]+$/;
const SHOT_MIN = 3;
const SHOT_MAX = 4;
const SHOT_LONG_MAX = 1280;
const SHOT_SHORT_MIN = 360;

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function die(message: string): never {
  throw new Error(`main.ts: ${message}`);
}

// PNG dimensions, read straight from the IHDR chunk (no image library).
function pngSize(path: string): { width: number; height: number } {
  const bytes = readFileSync(path);
  if (bytes.length < 24 || bytes.readUInt32BE(0) !== 0x89504e47) die(`${path} is not a PNG file`);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function walkFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walkFiles(path));
    else if (entry.isFile()) found.push(path);
    else die(`app/ holds a non-file entry: ${path}`);
  }
  return found;
}

// --- validation -----------------------------------------------------------

function validateApp(): { files: number; bytes: number } {
  const appDir = join(repoRoot, 'app');
  const index = join(appDir, 'index.html');
  if (!existsSync(index) || !statSync(index).isFile()) die('app/index.html is missing: the site has no entry page');
  if (statSync(index).size > 1048576) die('app/index.html is over 1 MiB');
  const files = walkFiles(appDir);
  if (files.length > CAPS.app_max_files) die(`app/ holds ${files.length} files, over the 993 cap`);
  const bytes = files.reduce((sum, f) => sum + statSync(f).size, 0);
  if (bytes > CAPS.app_max_bytes) die(`app/ is ${bytes} bytes, over the 16 MiB cap`);
  return { files: files.length, bytes };
}

function validateScreenshots(): string[] {
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(shotsDir)) die('screenshots/ is missing');
  const names = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
  if (names.length < SHOT_MIN || names.length > SHOT_MAX) {
    die(`screenshots/ holds ${names.length} images, need ${SHOT_MIN} to ${SHOT_MAX}`);
  }
  for (const name of names) {
    const path = join(shotsDir, name);
    if (!statSync(path).isFile()) die(`screenshots/${name} is not a regular file`);
    if (!SHOT_NAME.test(name)) die(`screenshots/${name} has a name the gate refuses`);
    if (statSync(path).size > CAPS.screenshots.max_bytes) die(`screenshots/${name} is over 256 KiB`);
    const { width, height } = pngSize(path);
    const longSide = Math.max(width, height);
    const shortSide = Math.min(width, height);
    if (longSide > SHOT_LONG_MAX) die(`screenshots/${name} is ${width}x${height}, long side over 1280 px`);
    if (shortSide < SHOT_SHORT_MIN) die(`screenshots/${name} is ${width}x${height}, short side under 360 px`);
  }
  return names;
}

// --- assembly -------------------------------------------------------------

function assemble(app: { files: number; bytes: number }, shots: string[]): number {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  // The dossier is written directly to its final path — never via a
  // temporary file inside /output (a temp file there broke v1's first
  // resubmission of two other entries in this account's history).
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  return dossier.length;
}

const app = validateApp();
const shots = validateScreenshots();
const dossierBytes = assemble(app, shots);
console.log(
  `Angka Nusantara v2 handed in: ${app.files} app files (${app.bytes} bytes), ${shots.length} screenshots, dossier.json ${dossierBytes} bytes -> ${outputDir}`,
);

// --- run summary ----------------------------------------------------------
// Re-read the dossier we just wrote and print its sha256, so two runs can
// be compared byte for byte without opening the file (QC #9).
import { createHash } from 'node:crypto';

const written = readFileSync(join(outputDir, 'dossier.json'));
const digest = createHash('sha256').update(written).digest('hex');
console.log(`dossier.json sha256: ${digest}`);

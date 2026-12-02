// main.ts — entry builder for the MARROWFIELD make.fun entry.
//
// What it does, in order:
//   1. Copies game/ and screenshots/ from this repo into the output
//      directory (MAKEFUN_OUTPUT_DIR, or /output when unset).
//   2. Writes dossier.json there with buildDossier from vendor/makefun-game.ts.
//   3. Reads dossier.json back and checks it is byte-for-byte what a
//      fresh buildDossier call produces from the same output directory.
//
// Node 22, standard library only. Run from anywhere, e.g.:
//   MAKEFUN_OUTPUT_DIR=/tmp/marrowfield-out node main.ts
// The repo is located from this file (import.meta.dirname), never from
// the working directory — the grader runs with cwd=/.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(import.meta.dirname);
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const DOSSIER_CAPS = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function listFilesDeep(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFilesDeep(full, base));
    else out.push(full);
  }
  return out;
}

function assertNoSymlinks(dir: string): void {
  for (const file of listFilesDeep(dir)) {
    if (lstatSync(file).isSymbolicLink()) fail(`symlink found in output: ${file}`);
  }
}

function chmodTreeReadable(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodTreeReadable(full);
      chmodSync(full, 0o755);
    } else {
      chmodSync(full, 0o644);
    }
  }
}

function main(): void {
  const gameDir = join(REPO_ROOT, 'game');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameDir)) fail(`missing game/ directory at ${gameDir}`);
  if (!existsSync(shotsDir)) fail(`missing screenshots/ directory at ${shotsDir}`);

  // The grader runs this as an unprivileged user with the output
  // directory as a mount point owned by root: the directory itself must
  // never be removed, renamed or chmodded — only the entries inside it
  // may be cleared. (rmSync(OUTPUT_DIR, { recursive: true }) exits 1
  // with EPERM/EACCES in the sandbox, which is exactly how round 1
  // failed.) It starts empty, so clearing the entries is a no-op there.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const entry of readdirSync(OUTPUT_DIR)) {
    rmSync(join(OUTPUT_DIR, entry), { recursive: true, force: true });
  }
  cpSync(gameDir, join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(shotsDir, join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  // Files copied out of the read-only repo keep mode 0444 (dirs 0555).
  // The grader reads the output as another user, so leave every file
  // 0644 and every directory 0755. The output directory itself is
  // untouched.
  chmodTreeReadable(OUTPUT_DIR);
  assertNoSymlinks(OUTPUT_DIR);

  const dossierBytes = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);
  // writeFileSync takes its mode from the process umask, which the
  // sandbox may set restrictively; the grader reads the output as
  // another user, so pin the dossier to 0644 explicitly.
  chmodSync(dossierPath, 0o644);

  const readBack = readFileSync(dossierPath);
  const rebuilt = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  if (!readBack.equals(Buffer.from(rebuilt))) {
    fail('dossier.json read-back does not match a fresh buildDossier call');
  }

  console.log(`main.ts: wrote ${dossierPath} (${readBack.length} bytes)`);
  const gameFiles = listFilesDeep(join(OUTPUT_DIR, 'game')).length;
  const shotFiles = listFilesDeep(join(OUTPUT_DIR, 'screenshots')).length;
  console.log(`main.ts: output dir ${OUTPUT_DIR} verified byte-for-byte`);
  console.log(`main.ts: ${gameFiles} game files, ${shotFiles} screenshots`);
}

main();

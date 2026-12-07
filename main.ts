// Lanterns of Tanjung Senja — entry hand-in program.
//
// The program copies the playable game and its screenshots into the
// grader output directory, then writes the dossier that the kit
// library builds from those exact files. It runs under Node 22 with
// the standard library alone and takes no network, no arguments and
// no environment secrets.
//
// The output directory is /output inside the grader. Outside the
// grader the MAKEFUN_OUTPUT_DIR variable stands in for it, which is
// how the entry is checked on a developer machine before it is
// submitted. The repository root is the directory holding this file,
// found from the module URL so the program works from any working
// directory the grader starts it in.
//
// Two runs of this program write the same bytes: the copy is a plain
// recursive file copy in directory order, and the dossier is a pure
// function of the files it reads. Nothing here reads the clock, the
// environment beyond the one output variable, or any file outside
// the repository and the output directory.
//
// The hand-in carries two trees, game/ and screenshots/, plus the
// dossier the library writes. The program reports what it copied,
// file by file, so a run that hands in the wrong tree says so in
// its own log instead of failing silently downstream.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The dossier caps this bounty binds the entry to. They mirror the
// gate in the competition rules: a text budget of 160 KiB, at most
// four screenshots of at most 256 KiB each, a game tree of at most
// 993 entries and 48 MiB, and paths of at most 1,000 UTF-8 bytes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

// The two trees the hand-in carries, named once so the copy and the
// dossier call agree on what was handed in.
const HANDIN_TREES = ["game", "screenshots"] as const;

function repoRootDir(): string {
  const here = fileURLToPath(import.meta.url);
  const root = dirname(here);
  return root;
}

function outputDir(): string {
  const named = process.env.MAKEFUN_OUTPUT_DIR;
  const picked = named === undefined ? "/output" : named;
  const trimmed = picked.trim();
  const resolved = trimmed.length === 0 ? "/output" : trimmed;
  return resolved;
}

function requireTree(root: string, tree: string): string {
  const full = join(root, tree);
  const present = existsSync(full);
  if (present === false) {
    throw new Error(`Lanterns of Tanjung Senja: missing ${tree}/ in ${root}`);
  }
  return full;
}

function copyTreeInto(source: string, target: string): void {
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true, dereference: false });
}

function countTreeFiles(dir: string): number {
  const entries = readdirSync(dir, { withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    const full = join(dir, entry.name);
    const isDir = entry.isDirectory();
    if (isDir) {
      count = count + countTreeFiles(full);
    }
    const isFile = entry.isFile();
    if (isFile) {
      count = count + 1;
    }
  }
  return count;
}

function treeBytes(dir: string): number {
  const entries = readdirSync(dir, { withFileTypes: true });
  let total = 0;
  for (const entry of entries) {
    const full = join(dir, entry.name);
    const isDir = entry.isDirectory();
    if (isDir) {
      total = total + treeBytes(full);
    }
    const isFile = entry.isFile();
    if (isFile) {
      total = total + statSync(full).size;
    }
  }
  return total;
}

function dossierBytes(outDir: string): Uint8Array {
  const bytes = buildDossier(outDir, DOSSIER_CAPS);
  return bytes;
}

function writeDossierFile(outDir: string, bytes: Uint8Array): void {
  const target = join(outDir, "dossier.json");
  writeFileSync(target, bytes);
}

function handIn(): void {
  const root = repoRootDir();
  const outDir = outputDir();
  mkdirSync(outDir, { recursive: true });
  const reportParts: Array<string> = [];
  for (const tree of HANDIN_TREES) {
    const source = requireTree(root, tree);
    const target = join(outDir, tree);
    const stale = existsSync(target);
    if (stale) {
      rmSync(target, { recursive: true, force: true });
    }
    copyTreeInto(source, target);
    const files = countTreeFiles(target);
    const bytes = treeBytes(target);
    reportParts.push(`${tree}/ (${files} files, ${bytes} bytes)`);
  }
  const bytes = dossierBytes(outDir);
  writeDossierFile(outDir, bytes);
  const names = reportParts.join(" + ");
  const report = `Lanterns of Tanjung Senja: handed in ${names} + dossier.json (${bytes.length} bytes) to ${outDir}`;
  console.log(report);
}

handIn();

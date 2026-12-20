// THE NINTH LANTERN — packaging entry point.
//
// The grader only ever sees what lands in the output directory, so this
// program stages the playable arcade and its four cover renders side by
// side, then asks the vendored dossier builder to describe that exact
// staging. Nothing reaches the network and nothing is generated at
// runtime: every byte shipped was authored in this repository beforehand,
// the way Mara's eight lanterns were lit before she entered the flood.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Bounty caps, spelled out once so a future edition edits a single place.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The two payloads that make up a submission, in staging order.
const PAYLOAD_TREES: readonly string[] = ['game', 'screenshots'];

interface StageReport {
  tree: string;
  files: number;
  bytes: number;
}

/** Where this file lives; payloads are looked up beside it, never by cwd. */
function repositoryRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

/** MAKEFUN_OUTPUT_DIR wins when set (local checks); the grader uses /output. */
function stagingDirectory(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return resolve(override && override.length > 0 ? override : '/output');
}

/**
 * Mirror one payload tree into the staging area, walking directories in
 * name order so the copy is deterministic. Symbolic links are refused:
 * the dossier builder rejects them too, and failing here names the culprit
 * before a half-staged output can be mistaken for a finished one.
 */
function mirrorTree(sourceDir: string, targetDir: string): StageReport {
  if (!existsSync(sourceDir) || !statSync(sourceDir).isDirectory()) {
    throw new Error(`NINTH LANTERN staging: missing payload directory ${sourceDir}`);
  }
  mkdirSync(targetDir, { recursive: true });

  let files = 0;
  let bytes = 0;
  const walk = (from: string, to: string): void => {
    const entries = readdirSync(from, { withFileTypes: true })
      .sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));
    for (const entry of entries) {
      const sourcePath = join(from, entry.name);
      const targetPath = join(to, entry.name);
      if (entry.isSymbolicLink()) {
        throw new Error(`NINTH LANTERN staging: refusing symbolic link ${sourcePath}`);
      }
      if (entry.isDirectory()) {
        mkdirSync(targetPath, { recursive: true });
        walk(sourcePath, targetPath);
      } else if (entry.isFile()) {
        copyFileSync(sourcePath, targetPath);
        files += 1;
        bytes += statSync(sourcePath).size;
      } else {
        throw new Error(`NINTH LANTERN staging: unsupported entry ${sourcePath}`);
      }
    }
  };
  walk(sourceDir, targetDir);
  return { tree: targetDir, files, bytes };
}

function main(): void {
  const root = repositoryRoot();
  const staging = stagingDirectory();
  mkdirSync(staging, { recursive: true });

  for (const treeName of PAYLOAD_TREES) {
    const report = mirrorTree(join(root, treeName), join(staging, treeName));
    console.log(`staged ${treeName}/ -> ${report.tree} (${report.files} files, ${report.bytes} bytes)`);
  }

  // Build the dossier from the staged copy, not the repository, so the
  // description can never drift from what was actually handed over.
  const dossierBytes = buildDossier(staging, DOSSIER_LIMITS);
  const dossierPath = join(staging, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);
  console.log(`wrote ${dossierPath} (${dossierBytes.length} bytes)`);
}

main();

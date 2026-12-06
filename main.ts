// main.ts — program penyerahan "Penjaga Mercusuar" (Node 22, stdlib saja).
// Menyalin game/ dan screenshots/ dari samping file ini ke /output (atau
// MAKEFUN_OUTPUT_DIR di luar grader), lalu menulis /output/dossier.json
// memakai buildDossier dari vendor/makefun-game.ts. Tidak ada network,
// tidak ada dependensi, dan dua kali jalan harus menghasilkan byte yang sama.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Guard 1 — screenshots harus ada dan jumlahnya 1..4 sebelum apa pun disalin:
// tanpa screenshot, dossier yang ditulis tidak akan pernah lolos gate.
const shotsDir = join(here, 'screenshots');
const shotNames = existsSync(shotsDir)
  ? readdirSync(shotsDir, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => e.name).sort()
  : [];
if (shotNames.length === 0 || shotNames.length > 4) {
  console.error(`main.ts: screenshots/ harus berisi 1..4 gambar, ditemukan ${shotNames.length}`);
  process.exit(1);
}

// Guard 2 — game/index.html harus ada dan di bawah 1 MiB: tanpanya tidak ada
// game yang bisa dibuka, dan gate menolak file index di atas batas itu.
const indexPath = join(here, 'game', 'index.html');
if (!existsSync(indexPath)) {
  console.error('main.ts: game/index.html tidak ditemukan');
  process.exit(1);
}
if (statSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
  console.error(`main.ts: game/index.html ${statSync(indexPath).size} byte, melebihi ${INDEX_HTML_MAX_BYTES}`);
  process.exit(1);
}

// Guard 3 — game/ hanya boleh berisi file dan direktori biasa: satu symlink
// saja membuat gate game_files gagal, jadi tolak lebih awal dengan pesan jelas.
function assertNoSymlinks(dir: string, rel: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    const shown = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isSymbolicLink()) {
      console.error(`main.ts: game/${shown} adalah symlink, tidak diizinkan`);
      process.exit(1);
    }
    if (entry.isDirectory()) assertNoSymlinks(p, shown);
  }
}
assertNoSymlinks(join(here, 'game'), '');

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps yang sama seperti yang dipakai scorer: teks dossier 160 KiB,
// maksimal 4 screenshot @ 256 KiB, game maksimal 993 file / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exit(1);
}

// ---- guard lanjutan (dibaca, bukan ditulis ulang): output harus utuh ----

// Guard 4 — dossier.json yang baru ditulis harus ada dan tidak kosong; kalau
// buildDossier diam-diam tidak menulis apa-apa, kegagalan harus berteriak.
const dossierPath = join(out, 'dossier.json');
if (!existsSync(dossierPath) || statSync(dossierPath).size === 0) {
  console.error('main.ts: dossier.json tidak tertulis atau kosong');
  process.exit(1);
}

// Guard 5 — tiap screenshot di output harus PNG/JPEG asli dan di bawah 256 KiB;
// nama file yang lolos dari sumber tapi bukan gambar akan ditolak gate.
for (const name of shotNames) {
  const p = join(out, 'screenshots', name);
  const bytes = statSync(p).size;
  if (bytes > 262144) {
    console.error(`main.ts: screenshots/${name} ${bytes} byte, melebihi 262144`);
    process.exit(1);
  }
  const head = readFileSync(p).subarray(0, 8);
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!isPng && !isJpeg) {
    console.error(`main.ts: screenshots/${name} bukan PNG atau JPEG`);
    process.exit(1);
  }
}

// Guard 6 — hitung file game/ di output: lebih dari 993 entri pasti ditolak
// gate, jadi jangan biarkan dossier lolos diam-diam dengan game yang cacat.
function countGameEntries(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += 1;
    if (entry.isDirectory()) n += countGameEntries(join(dir, entry.name));
  }
  return n;
}
if (countGameEntries(join(out, 'game')) > 993) {
  console.error('main.ts: game/ berisi lebih dari 993 entri');
  process.exit(1);
}

console.log(`main.ts: dossier.json ditulis (${statSync(dossierPath).size} byte), ${shotNames.length} screenshot: ${shotNames.join(', ')}`);

// ---- laporan penolakan: kalau buildDossier menolak, sebut semua alasannya ----

// Memeriksa ulang pohon output terhadap caps dan mengembalikan satu baris
// untuk tiap pelanggaran yang ditemukan, supaya pengembang tahu persis yang
// harus diperbaiki tanpa menebak-nebak dari satu pesan error pertama.
function dossierRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    found.push('dossier: game/ hilang atau bukan direktori');
    return found;
  }
  let entries = 0;
  let totalBytes = 0;
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      entries += 1;
      const p = join(d, e.name);
      if (e.isSymbolicLink()) found.push(`dossier: game/${e.name} adalah symlink`);
      else if (e.isDirectory()) walk(p);
      else if (e.isFile()) totalBytes += lstatSync(p).size;
    }
  };
  walk(gameDir);
  if (entries > 993) found.push(`dossier cap: game/ punya ${n(entries)} entri (maks 993)`);
  if (totalBytes > 50331648) found.push(`dossier cap: game/ ${n(totalBytes)} byte (maks 50331648)`);
  const index = join(gameDir, 'index.html');
  if (!existsSync(index)) found.push('dossier: game/index.html hilang');
  else if (statSync(index).size > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html ${n(statSync(index).size)} byte (maks ${n(INDEX_HTML_MAX_BYTES)})`);
  const shots = join(dir, 'screenshots');
  if (!existsSync(shots)) {
    found.push('dossier: screenshots/ hilang');
  } else {
    const names = readdirSync(shots, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => e.name).sort();
    if (names.length === 0) found.push('dossier: screenshots/ kosong');
    if (names.length > 4) found.push(`dossier cap: screenshots/ punya ${n(names.length)} file (maks 4)`);
    for (const name of names) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: nama tidak valid`);
      if (statSync(join(shots, name)).size > 262144) found.push(`dossier cap: screenshots/${name} di atas 262144 byte`);
    }
  }
  return found;
}

function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = dossierRefusals(dir, caps);
  } catch {
    // Kalau pemeriksaan ulang gagal, pesan asli buildDossier tetap tampil.
  }
  if (found.length === 0) return `main.ts: dossier.json tidak tertulis: ${err.message}`;
  return [
    `main.ts: dossier.json tidak tertulis: buildDossier menolak entri ini (${found.length} alasan):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier berhenti di yang pertama: ${err.message})`,
  ].join('\n');
}

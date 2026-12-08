// Builds the division's installer exe (Division III: installer/dist/D3-Football-Installer.exe; a Node single
// executable application), modelled on the FCS mod's installer/build-phoenix.mjs.
//   node installer/build.mjs [--division d3] [--patches <rpcs3-patches.yml>] [--version 1.0.x] [--no-exe]
//   node installer/build.mjs --wizard [--no-release] [the same options]
// --wizard builds the installer with a window instead (Division III: installer/dist/D3.exe), which is what a release
// carries: the same installer and payload, started by src/wizard-main.ts, which shows the wizard (src/wizard.ts,
// installer/wizard) when the exe is started without arguments and is the command-line installer otherwise. The copy
// of node.exe gets the division's icon and opens no console window. dist/release then holds D3.exe, the data zip and
// SHA256SUMS. --no-release (with --wizard) stops after the exe: the data folder and dist/release stay as they are.
// Patch entries: read at build time from the private patch file (default: the football-sim-project checkout next to
// this repo, spike/blaze/private/rpcs3-patches.yml) into installer/generated/patches.json, which is gitignored. Only
// the names in src/constants.ts SHARED_PATCHES are taken; names matching NEVER_SHIP stop the build.
// Payload: installer/payload/<step>/ as filled by gather.mjs; see the payload section below.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { loadDivision } from '../tools/division/division.mjs';
import { buildShell, stampExe } from './wizard/build-shell.mjs';
// the division is fixed before the installer sources load (they read DIVISION when they are not bundled)
const DIV = loadDivision(); process.env.DIVISION = DIV.key;
// a division with an "install" block is a build on the 14Forever engine: installed from a delta (src/engine.ts) that
// tools/engine/build-pack.mjs writes into the release folder; the block's identity replaces the division's
const INSTALL = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'divisions', DIV.key, 'division.json'), 'utf8')).install ?? null;
const ID = { ...DIV.identity, ...(INSTALL?.identity ?? {}) };
const { SHARED_PATCHES, SOURCE, OWN_SAVES, mayShip, ownSavesBlock } = await import('./src/constants.ts');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const run = (cmd, a) => { const r = spawnSync(cmd, a, { cwd: root, stdio: 'inherit', shell: false }); if (r.status !== 0) throw new Error(`${cmd} ${a.join(' ')} failed (exit ${r.status})`); };
const WIZARD = args.includes('--wizard'), NO_RELEASE = WIZARD && args.includes('--no-release');
const version = opt('version') ?? JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`version ${version}: a version looks like 1.0.3`);
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

// ---- patches
const src = path.resolve(opt('patches') ?? process.env.D3_PATCH_SOURCE ?? DIV.pathOf('simProject', 'spike', 'blaze', 'private', 'rpcs3-patches.yml'));
if (!fs.existsSync(src)) throw new Error(`patch source not found: ${src} (pass --patches <file>)`);
const yml = fs.readFileSync(src, 'utf8');
const all = []; let hash = null, cur = null;
for (const line of yml.split(/\r?\n/)) {
  const top = /^(PPU-[0-9a-f]{40}):\s*$/.exec(line);
  if (top) { hash = top[1]; cur = null; continue; }
  if (/^\S/.test(line)) { hash = null; cur = null; continue; }
  const h = /^  "(.+)":\s*$/.exec(line);
  if (h) { cur = { hash, name: h[1], lines: [line] }; all.push(cur); } else if (cur && line.startsWith('    ')) cur.lines.push(line);
}
const patches = SHARED_PATCHES.map((name) => {
  if (!mayShip(name)) throw new Error(`"${name}" may never be shipped`);
  const p = all.find((x) => x.name === name && x.hash === SOURCE.ppuHash);
  if (!p) throw new Error(`"${name}" is not under ${SOURCE.ppuHash} in ${src}`);
  return { name, block: p.lines.join('\n') + '\n' };
});
// no two shipped entries may write the same address, except 0x453968: the 100-player entry re-emits a word inside the
// All-Conference fix's moved block and must come after it (football-sim-project spike/blaze/NOTES.md)
const KNOWN_OVERLAP = new Set([0x453968]);
const seen = new Map();
for (const p of [...patches, { name: OWN_SAVES.name, block: ownSavesBlock() }]) {
  for (const m of p.block.matchAll(/^\s*- \[ *[a-z0-9]+ *, *(0x[0-9a-fA-F]+),/gm)) {
    const va = Number(m[1]);
    if (seen.has(va) && seen.get(va) !== p.name && !KNOWN_OVERLAP.has(va)) throw new Error(`0x${va.toString(16)} written by "${seen.get(va)}" and "${p.name}"`);
    seen.set(va, p.name);
  }
}
// per-division folders: Division III keeps installer/payload, installer/generated and installer/dist; another division
// uses installer/payload-<key>, installer/generated-<key> and installer/dist/<key>, so builds of two divisions never mix
const D3 = DIV.key === 'd3';
const gen = path.join(here, D3 ? 'generated' : `generated-${DIV.key}`); fs.mkdirSync(gen, { recursive: true });
fs.writeFileSync(path.join(gen, 'patches.json'), JSON.stringify({ version, ppuHash: SOURCE.ppuHash, builtAt: new Date().toISOString().slice(0, 16).replace('T', ' '), patches }));
console.log(`patches: ${patches.length} entries from ${path.basename(src)} (+ "${OWN_SAVES.name}" ${OWN_SAVES.patchVersion}, made by the installer)`);

// ---- payload: installer/payload/<step>/ (filled by gather.mjs). Small steps go inside the exe as SEA assets; steps
// listed as "side" in division.json "payload" (and any step over SIDE_OVER bytes) go to dist/<data folder>/<step>/,
// which is shipped next to the exe.
const SIDE_OVER = 48 << 20;
const sources = { side: DIV.payload?.side ?? ['uniforms', 'fields'] };
const distRoot = D3 ? path.join(here, 'dist') : path.join(here, 'dist', DIV.key);
const payloadDir = path.join(here, D3 ? 'payload' : `payload-${DIV.key}`), dataDir = path.join(distRoot, ID.dataFolder);
const index = { steps: {} }, embedded = [];
if (!NO_RELEASE) fs.rmSync(dataDir, { recursive: true, force: true });
for (const step of !INSTALL && fs.existsSync(payloadDir) ? fs.readdirSync(payloadDir) : []) {
  const dir = path.join(payloadDir, step); if (!fs.statSync(dir).isDirectory() || !fs.existsSync(path.join(dir, 'manifest.json'))) continue;
  const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name !== '.gitkeep') files.push(path.relative(dir, p).split(path.sep).join('/')); } };
  walk(dir);
  const bytes = files.reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0);
  const mode = (sources.side ?? []).includes(step) || bytes > SIDE_OVER ? 'side' : 'embedded';
  index.steps[step] = { mode, files, bytes };
  if (mode === 'side') { if (!NO_RELEASE) fs.cpSync(dir, path.join(dataDir, step), { recursive: true, filter: (f) => path.basename(f) !== '.gitkeep' }); }
  else for (const f of files) embedded.push([`payload/${step}/${f}`, path.join(dir, f)]);
  console.log(`payload ${step}: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB, ${mode === 'side' ? `side folder ${path.relative(root, path.join(dataDir, step))}` : 'inside the exe'}`);
}
fs.writeFileSync(path.join(gen, 'payload-index.json'), JSON.stringify(index));

// the online league option (division.json install.online): the league part and the game program's two forms come from
// football-sim-project (node installer/build-league.mjs --elf <the installed engine program>), --league <its out folder>
// --no-online: the same installer without the option (no league part, no online form; the flags and `league` answer
// with ONLINE_HOLD, the wizard shows no join-code field). The offline install is the same code and data either way.
const NO_ONLINE = args.includes('--no-online');
const ONLINE_HOLD = `Online league: not in ${ID.title} ${version.split('.').slice(0, 2).join('.')} yet. The online league at ${INSTALL?.online?.site ?? ''} is for FCS 1.0.x. Do not use a join code with this version.`;
let LEAGUE = null;
if (INSTALL?.online && !NO_ONLINE) {
  const dir = path.resolve(args.includes('--league') ? args[args.indexOf('--league') + 1] : path.join(root, '..', 'football-sim-project', 'installer', 'dist', 'league'));
  const info = path.join(dir, 'league.json'), cjs = path.join(dir, 'fcs-league.cjs');
  if (!fs.existsSync(info) || !fs.existsSync(cjs)) throw new Error(`${dir} has no league.json + fcs-league.cjs: run football-sim-project's installer/build-league.mjs first (or pass --league <folder>)`);
  const L = JSON.parse(fs.readFileSync(info, 'utf8'));
  if (sha256(fs.readFileSync(cjs)) !== L.bundleSha256) throw new Error('fcs-league.cjs is not the one league.json was written for: run build-league.mjs again');
  LEAGUE = { cjs, build: { site: INSTALL.online.site, file: L.file, size: L.size, headerOffset: L.headerOffset, offline: { sha256: L.offline.sha256, header: L.offline.header }, online: { sha256: L.online.sha256, header: L.online.header } }, ppu: { offline: L.offline.ppuHash, online: L.online.ppuHash } };
}

// ---- bundle
const dist = distRoot; fs.mkdirSync(dist, { recursive: true });
// the wizard is named after the division's short word: D3.exe, D2.exe (bundle d3-wizard.cjs)
const SHORT = ID.wordShort.replace(/[^A-Za-z0-9]/g, ''), wizardExe = `${SHORT}.exe`;
const bundle = path.join(dist, WIZARD ? `${SHORT.toLowerCase()}-wizard.cjs` : ID.installerBundle);
await build({
  entryPoints: [path.join(here, 'src', WIZARD ? 'wizard-main.ts' : 'main.ts')], bundle: true, platform: 'node', format: 'cjs', target: 'node24', outfile: bundle,
  logLevel: 'warning', legalComments: 'none', define: { BUILD_VERSION: JSON.stringify(version), BUILD_DIVISION: JSON.stringify(JSON.stringify({ key: DIV.key, identity: ID, ...(INSTALL ? { install: { base: INSTALL.base, dataName: INSTALL.dataName, credits: INSTALL.credits, inPlace: INSTALL.inPlace, requires: INSTALL.requires, inPlaceNote: INSTALL.inPlaceNote, repairSaves: INSTALL.repairSaves, ...(LEAGUE ? { online: LEAGUE.build } : {}), ...(NO_ONLINE && INSTALL.online ? { onlineHold: ONLINE_HOLD } : {}) } } : {}) })), 'import.meta.dirname': '__dirname' },
});
console.log(`bundle: ${bundle} (${(fs.statSync(bundle).size / 1024).toFixed(0)} KB)`);
if (args.includes('--no-exe')) process.exit(0);

// ---- single executable
const assets = { 'generated/patches.json': path.join(gen, 'patches.json'), 'generated/payload-index.json': path.join(gen, 'payload-index.json') };
for (const [key, file] of embedded) assets[key] = file;
// an engine build: the delta's ranges go inside the exe; its data files stay in the release folder
const engineRel = path.resolve(args.includes('--release-dir') ? args[args.indexOf('--release-dir') + 1] : path.join(distRoot, 'release')), engineDelta = path.join(engineRel, 'engine.delta.json');
if (INSTALL) { if (!fs.existsSync(engineDelta)) throw new Error(`${engineDelta} not found: run node tools/engine/build-pack.mjs --division ${DIV.key} first`); assets['generated/engine.delta.json'] = engineDelta; }
if (LEAGUE) {
  // the offline form must be the very program the data files install
  const t = JSON.parse(fs.readFileSync(engineDelta, 'utf8')).targets.find((x) => x.name === `hdd/${LEAGUE.build.file}`);
  if (!t || t.sha256 !== LEAGUE.build.offline.sha256 || t.size !== LEAGUE.build.size) throw new Error(`the league part was built for another game program than the one in ${engineDelta}: run build-league.mjs with --elf <the installed program>`);
  assets['league/fcs-league.cjs'] = LEAGUE.cjs;
  console.log(`online league option: offline ${LEAGUE.ppu.offline}, online ${LEAGUE.ppu.online}`);
}
// the wizard's window (installer/wizard/shell), compiled with the division's logo and icon and carried as an asset
const shell = WIZARD ? buildShell({ outDir: path.join(gen, 'wizard'), logo: path.join(here, 'wizard', 'art', `${SHORT.toLowerCase()}-logo.png`), title: `${ID.title} Installer`, version }) : null;
if (shell) assets['wizard-shell.exe'] = shell.exe;
const seaCfg = path.join(dist, WIZARD ? 'wizard-sea-config.json' : 'sea-config.json'), blob = path.join(dist, WIZARD ? 'wizard-sea-prep.blob' : 'sea-prep.blob');
// main is named without its folder (and node is run in dist): the exe keeps that name for error messages, and the
// full path would put this PC's user name and folders into every copy
fs.writeFileSync(seaCfg, JSON.stringify({ main: path.basename(bundle), output: blob, disableExperimentalSEAWarning: true, useCodeCache: false, assets }, null, 1));
{ const r = spawnSync(process.execPath, ['--experimental-sea-config', seaCfg], { cwd: dist, stdio: 'inherit', shell: false }); if (r.status !== 0) throw new Error(`node --experimental-sea-config failed (exit ${r.status})`); }
const exe = path.join(dist, WIZARD ? wizardExe : ID.installerExe);
fs.copyFileSync(process.execPath, exe);
if (shell) stampExe(exe, { ico: shell.ico, title: `${ID.title} Installer`, version }); // icon, name, no console window
run(process.execPath, [path.join(root, 'node_modules', 'postject', 'dist', 'cli.js'), exe, 'NODE_SEA_BLOB', blob, '--sentinel-fuse', 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2']);
const sum = sha256(fs.readFileSync(exe));
fs.writeFileSync(`${exe}.sha256`, `${sum} *${path.basename(exe)}\n`);
console.log(`exe: ${exe} (${(fs.statSync(exe).size / 1048576).toFixed(0)} MB) version ${version}; sha256 ${sum}`);
// no copy of the exe may name this PC's folders (the user name is in them)
if (fs.readFileSync(exe).includes(Buffer.from(path.dirname(root)))) throw new Error(`${path.basename(exe)} contains this PC's folder names (${path.dirname(root)})`);
if (WIZARD) {
  for (const f of [seaCfg, blob]) fs.rmSync(f, { force: true }); // large, and only needed for the injection
  // the stamped and injected exe must still start: its command-line side prints the help
  const smoke = spawnSync(exe, ['--help'], { encoding: 'utf8', shell: false, windowsHide: true });
  if (smoke.status !== 0 || !/--dry-run/.test(smoke.stdout ?? '')) throw new Error(`${path.basename(exe)} does not start (exit ${smoke.status}): ${smoke.stderr ?? ''}`);
  if (!INSTALL) console.log(`wizard: ${path.basename(exe)} needs ${ID.dataZip} (or the ${ID.dataFolder} folder) next to it`);
  if (NO_RELEASE) { console.log('--no-release: the data folder and dist/release are not changed'); process.exit(0); }
}
if (INSTALL) {
  // release folder = the exe, the data files build-pack.mjs wrote there, SHA256SUMS (engine.delta.json is inside the exe)
  const delta = JSON.parse(fs.readFileSync(engineDelta, 'utf8')); fs.copyFileSync(exe, path.join(engineRel, path.basename(exe)));
  const lines = [`${sum}  ${path.basename(exe)}`];
  for (const p of delta.literals.parts) { const f = path.join(engineRel, p.name); if (!args.includes('--no-data') && (!fs.existsSync(f) || fs.statSync(f).size !== p.size)) throw new Error(`${f} is missing or not ${p.size} bytes: run tools/engine/build-pack.mjs again`); if (p.size >= 2 ** 31) throw new Error(`${p.name} is over GitHub's 2 GiB per-file limit`); lines.push(`${p.sha256}  ${p.name}`); }
  fs.writeFileSync(path.join(engineRel, 'SHA256SUMS'), lines.join('\n') + '\n');
  console.log(`release: ${engineRel}\n${lines.map((l) => `  ${l}`).join('\n')}\n  (${path.basename(exe)} ${(fs.statSync(exe).size / 1048576).toFixed(1)} MB; data ${(delta.literals.size / 1048576).toFixed(1)} MB in ${delta.literals.parts.length} file(s); needs ${INSTALL.base})`);
  process.exit(0);
}

// ---- release assets: dist/release/ = the exe, the data zip (the side payloads, under <data folder>/), SHA256SUMS
// GitHub allows 2 GiB per release asset; the build stops if either file is larger.
const rel = path.join(dist, 'release'); fs.rmSync(rel, { recursive: true, force: true }); fs.mkdirSync(rel, { recursive: true });
fs.copyFileSync(exe, path.join(rel, path.basename(exe)));
const zipFile = path.join(rel, ID.dataZip);
{
  const { writeZip } = await import('./src/zip.ts');
  const list = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((x, y) => x.name.localeCompare(y.name))) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else list.push(p); } };
  if (fs.existsSync(dataDir)) walk(dataDir);
  await writeZip(zipFile, list.map((f) => ({ name: [ID.dataFolder, ...path.relative(dataDir, f).split(path.sep)].join('/'), file: f })));
}
const assetsOut = [path.join(rel, path.basename(exe)), zipFile];
const sums = assetsOut.map((f) => { const h = createHash('sha256'), fd = fs.openSync(f, 'r'), b = Buffer.alloc(1 << 22); for (let n; (n = fs.readSync(fd, b, 0, b.length, null)) > 0;) h.update(b.subarray(0, n)); fs.closeSync(fd); return `${h.digest('hex')}  ${path.basename(f)}`; });
fs.writeFileSync(path.join(rel, 'SHA256SUMS'), sums.join('\n') + '\n');
for (const f of assetsOut) { const size = fs.statSync(f).size; if (size >= 2 ** 31) throw new Error(`${path.basename(f)} is ${size} bytes: over GitHub's 2 GiB per-asset limit`); console.log(`release: ${path.basename(f)} ${(size / 1048576).toFixed(1)} MB`); }
console.log(`release: SHA256SUMS\n${sums.map((s) => `  ${s}`).join('\n')}`);

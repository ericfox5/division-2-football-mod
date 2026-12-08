// <division>-Football-Setup.exe, the window: the installer as a wizard (Welcome, Destination, Install, Finish). It asks
// for the RPCS3 folder and the folder for the copy (and for the data zip when that is not next to the exe), then runs
// the command-line installer (main.ts) as a second copy of this exe with --rpcs3 / --dest / --data / --yes and shows
// its output. The Destination page's checks are main.ts's own --dry-run, read up to its plan. Nothing is installed
// from this file. The window itself is installer/wizard (host.ts, shell/).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { SOURCE, TARGET } from './constants.ts';
import { ENGINE, ID } from './division.ts';
import { updateFrom } from './engine.ts';
import { DATA_FOLDER, store } from './payload.ts';
import { findRpcs3, locate } from './rpcs3.ts';
import { runWizard, type Check, type Driver, type EngineResult, type Finish, type Question, type Values } from '../wizard/host.ts';

const clean = (v: string | undefined) => (v ?? '').trim().replace(/^"(.*)"$/, '$1');
/** the large payloads (uniforms, fields) are not in the exe: are they where the installer will look? */
const dataMissing = (data: string) => !ENGINE && ['uniforms', 'fields'].some((step) => { const st = store(step, data || undefined); return !st.available && /were not found/.test(st.why ?? ''); });
/** the command-line installer's messages name its flags; on a page with fields they are not needed */
const plain = (msg: string) => msg
  .replace(/^no rpcs3\.exe in .*$/m, 'There is no rpcs3.exe in that folder. Choose the folder RPCS3 is installed in.')
  .replace(/^(.*\(BLUS31159\) is not in ).*$/m, `${SOURCE.title} is not in this RPCS3's game list. Add the game in RPCS3 first, then try again.`)
  .replace(/ Run again with --rpcs3 <your RPCS3 folder>\./, '')
  .replace(/ or choose another folder with --dest\./, ' or choose another folder.')
  .replace(/ To install somewhere else, run again with --dest <folder>\./, '')
  .trim();
const errorText = (r: EngineResult) => { const lines = r.errors.map((l) => l.trimEnd()).filter((l) => l.trim() && !/^\s+at /.test(l)); return plain(lines.join('\n').replace(/^Error: /, '')) || 'The installer stopped unexpectedly.'; };

let autoDest = '', step = 0, steps = 16, stepTitle = '', destShown = '';
// share of the bar: the two copy steps are nearly all of the time (an engine build: check, game folder, game data)
const base = (n: number) => (ENGINE ? [0, 0, 0.12, 0.85, 0.97, 0.98, 0.99, 1][Math.min(n, 7)]! : n <= 1 ? 0 : n === 2 ? 0.55 : 0.65 + (0.35 * (n - 3)) / Math.max(1, steps - 2));
/** the last step that only writes new files, each finished by a rename: stopping up to here loses nothing */
let onlineOnly = false, placedSeen = false, joinAs = ''; // the online league option (ENGINE.online): a join code was pasted
const LEAGUE_SITE = ENGINE?.online?.site ?? '';
let undoing = false; // the Destination page's answer: put the replaced game back instead of installing
const LAST_SAFE = ENGINE ? (updateFrom() ? 3 : 4) : 2; // a small update has no roster step
const CREDITS = ENGINE?.credits ?? [];
/** a small update (engine.ts updateFrom): the version it updates from; its pages say "update", not "install" */
const UPD = ENGINE ? updateFrom() : null;

const driver: Driver = {
  title: `${TARGET.title} Installer`,
  welcome: {
    heading: `Welcome to the ${TARGET.title} Installer`,
    body: UPD ? [`This wizard will update ${TARGET.title} ${UPD} on your computer to this version.`, `It writes only the files that changed. ${TARGET.title} ${UPD} must be installed already; for a first install use the full installer. It still reads your ${SOURCE.title} (PS3, update 1.02), which is not changed.`, ...CREDITS] : [
      `This wizard will install ${TARGET.title} on your computer.`,
      ENGINE?.inPlace ? `It builds ${TARGET.title} from your ${SOURCE.title} (PS3, update 1.02) with ${ENGINE.requires ?? 'its mod'}, and puts it in that game's place in RPCS3. Everything it replaces is backed up first and can be put back.`
        : ENGINE ? `It builds ${TARGET.title}, a ${ID.wordSentence} football mod, as a separate game in RPCS3 from your ${SOURCE.title} (PS3, update 1.02). Your ${SOURCE.title} is not changed, with or without mods on it.`
        : `It makes a copy of your ${SOURCE.title} (PS3, update 1.02) in RPCS3 and turns the copy into ${TARGET.title}, a ${ID.wordSentence} football mod. Your original game is not changed.`,
      ...(ENGINE?.online ? [`Playing online in a league is optional: sign up at ${LEAGUE_SITE} and paste your join code on the next page, or leave it empty and play offline.`] : []),
      ...(ENGINE?.onlineHold ? [ENGINE.onlineHold] : []),
      ...CREDITS,
    ],
  },
  dest: { heading: UPD ? 'Choose your RPCS3 folder' : 'Choose where to install', body: ['Close RPCS3 before you continue.'], nextLabel: UPD ? 'Update' : 'Install' },
  fields() {
    const found = findRpcs3().map(locate).find((s) => !('error' in s));
    return [
      { id: 'rpcs3', label: 'RPCS3 folder (the one with rpcs3.exe)', kind: 'folder', value: found && !('error' in found) ? found.rpcs3 : '', browseTitle: 'Choose your RPCS3 folder (the one with rpcs3.exe)' },
      { id: 'dest', label: `Folder for ${TARGET.title}`, kind: 'folder', value: '', browseTitle: `Choose the folder ${TARGET.title} is installed in` },
      ...(ENGINE?.online ? [{ id: 'code', label: `Online league (optional): join code from ${LEAGUE_SITE}; empty = offline`, kind: 'secret' as const, hint: `Leave this empty to play offline. To play in a league, sign up at ${LEAGUE_SITE} and paste the join code from your account page. What you paste stays hidden.` }] : []),
      ...(dataMissing('') ? [{ id: 'data', label: `${ID.dataZip} (uniforms and fields; it came with the installer)`, kind: 'file' as const, value: '', browseTitle: `Choose ${ID.dataZip}`, filter: `${ID.dataZip}|*.zip` }] : []),
    ];
  },
  async check(values, tools): Promise<Check> {
    const rpcs3 = clean(values.rpcs3), data = clean(values.data);
    // a folder this page filled in itself is not a choice: the installer works it out again for another RPCS3
    const dest = clean(values.dest) === autoDest ? '' : clean(values.dest);
    if (!rpcs3) return { ok: false, status: { kind: 'warn', text: 'Choose your RPCS3 folder (the one with rpcs3.exe).' } };
    const r = await tools.engine(['--dry-run', '--rpcs3', rpcs3, ...(dest ? ['--dest', dest] : []), ...(data ? ['--data', data] : [])], { until: (l) => /^Plan:/.test(l) });
    const get = (label: string) => r.lines.map((l) => new RegExp(`^\\s*${label}:\\s+(.*)$`).exec(l)?.[1]).find((v) => v !== undefined)?.trim() ?? '';
    const info: [string, string][] = [];
    if (get(SOURCE.title)) info.push([SOURCE.title, get(SOURCE.title)]);
    if (get('Game files')) info.push(['Game files', get('Game files')]);
    if (r.code !== 0) return { ok: false, info, status: { kind: 'error', text: errorText(r) } };
    const folder = get('Game folder'), fill: Values = {};
    if (!dest && folder) { autoDest = folder; fill.dest = folder; }
    if (get('Disk space')) info.push(['Disk space', get('Disk space')]);
    const needs = r.lines.map((l) => /^NOTE: needs the (?:game|data) files: (.*)$/.exec(l)?.[1]).find((v) => v !== undefined);
    if (needs) return { ok: false, info, values: fill, status: { kind: 'error', text: plain(needs) } };
    if (r.lines.some((l) => /^NOTE: RPCS3 is running/.test(l))) return { ok: false, info, values: fill, status: { kind: 'error', text: 'RPCS3 is running. Close RPCS3 (all its windows), then press Install.' } };
    const questions: Question[] = [], existing = r.lines.some((l) => /^NOTE: .* is already installed/.test(l)), noData = dataMissing(data);
    const placed = r.lines.some((l) => /^NOTE: installed in place: /.test(l));
    if (placed) {
      questions.length = 0; // the update question is this one's first answer
      questions.push({ id: 'mode', text: `${TARGET.title} is installed in this RPCS3. What do you want to do?`, detail: `Update or repair writes only what is missing or changed. Restore puts back ${ENGINE?.requires ?? SOURCE.title}: the game files that were replaced, your earlier saves and the game list.`, yes: 'Update or repair', no: 'Restore', noContinues: true });
      questions.push({ when: (v) => v['answer-mode'] === 'no', text: `Restore ${ENGINE?.requires ?? SOURCE.title}?`, detail: `${TARGET.title} is taken out of RPCS3\'s game list and everything it replaced is put back. Saves made with ${TARGET.title} are moved to the backups folder, not deleted. The ${TARGET.title} game folder stays on disk; you can delete it afterwards.`, yes: 'Restore', no: 'Cancel', defaultNo: true });
    }
    const place = r.lines.map((l) => /^NOTE: in place: (.*)$/.exec(l)?.[1]).find((v) => v !== undefined);
    if (place) questions.push({ text: `Replace ${ENGINE?.requires ?? SOURCE.title} with ${TARGET.title}?`, detail: plain(place).replace(/Running this installer with --undo puts everything back\./, 'You can put everything back later: run this installer from a command prompt with --undo.'), yes: 'Replace', no: 'Cancel', defaultNo: true });
    if (noData) questions.push({ text: `${ID.dataZip} was not found. Install without the uniforms and painted fields?`, detail: `Put ${ID.dataZip} (or the ${DATA_FOLDER} folder) next to the installer, or choose it on this page. Without it the teams get no ${TARGET.title} uniforms or fields.`, yes: 'Install without', no: 'Cancel', defaultNo: true });
    if (existing && !placed) questions.push({ text: `${TARGET.title} is already installed in that folder. Update it?`, detail: `Only what is missing or changed is written. Your saves are kept.${ENGINE?.repairSaves ? ' A dynasty save from an earlier version is updated to work with this one, after a copy of it is made.' : ''}`, yes: 'Update', no: 'Cancel' });
    // the online league option: whose join code this is, asked from the league part (it reads the code from its input)
    const code = (values.code ?? '').trim(); placedSeen = placed; joinAs = '';
    if (ENGINE?.online && code) {
      const w = await tools.engine(['league', 'whoami', '--code', '-'], { stdin: `${code}\n` });
      const val = (k: string) => w.lines.map((l) => (l.startsWith(`${k}: `) ? l.slice(k.length + 2).trim() : undefined)).find((v) => v !== undefined) ?? '';
      if (val('PROBLEM') || !val('IDENTITY')) return { ok: false, info, values: fill, status: { kind: 'error', text: val('PROBLEM') || 'That join code could not be read. Copy it again from your account page, or clear the field to play offline.' } };
      joinAs = val('IDENTITY');
      if (placed) questions.length = 0; // the game is installed: only the league is set up
      if (val('CHANGE') !== 'same') questions.push({ text: `This sets the game on this PC up to play online as ${val('IDENTITY')}. Is ${val('ONLINE-ID')} your own account on ${LEAGUE_SITE}?`, detail: [val('RULE'), val('CHANGE-LINE')].filter(Boolean).join(' '), yes: val('CHANGE') === 'different' ? 'Replace and join' : 'Yes, join', no: 'Cancel', defaultNo: val('CHANGE') === 'different' });
    }
    const onlineSet = !!ENGINE?.online && r.lines.some((l) => /^NOTE: online league: set up/.test(l));
    destShown = folder || dest;
    if (joinAs) return { ok: true, info, values: fill, questions, status: { kind: 'ok', text: placed ? `${TARGET.title} is installed. Ready to set it up for the online league as ${joinAs}.` : `Ready to install and to join the online league as ${joinAs}.` } };
    const text = noData ? `${ID.dataZip} was not found next to the installer: choose it below, or the uniforms and painted fields are left out.`
      : existing || placed ? `${TARGET.title} is already installed there${onlineSet ? ', with the online league set up' : ''}. Installing again updates it.`
        : r.lines.some((l) => /^NOTE: could not check whether RPCS3 is running/.test(l)) ? 'Ready to install. Make sure RPCS3 is closed.'
          : ENGINE?.inPlace ? `Ready to install. ${TARGET.title} takes the place of ${ENGINE.requires ?? SOURCE.title}; what it replaces is backed up.`
            : `Ready to install. ${TARGET.title} becomes a separate game; ${SOURCE.title} is not changed.`;
    return { ok: true, info, values: fill, questions, status: { kind: noData ? 'warn' : 'ok', text } };
  },
  install: { heading: UPD ? `Updating ${TARGET.title}` : `Installing ${TARGET.title}`, body: [UPD ? 'Checking your files and writing the new ones takes a minute or two. Keep RPCS3 closed until this is done.' : ENGINE ? 'Checking your files and building the game takes several minutes. Keep RPCS3 closed until this is done.' : 'Copying the game takes a few minutes. Keep RPCS3 closed until this is done.'] },
  installFor: (values) => ENGINE?.online && placedSeen && (values.code ?? '').trim() ? { heading: 'Setting up the online league', body: ['Your sign-in and the network settings for the league are written. Keep RPCS3 closed until this is done.'] } : values['answer-mode'] === 'no' ? { heading: `Restoring ${ENGINE?.requires ?? SOURCE.title}`, body: ['The files that were replaced, your earlier saves and the game list are put back. Keep RPCS3 closed until this is done.'] } : null,
  run(values) {
    step = 0; stepTitle = ''; destShown = clean(values.dest) || destShown;
    // INSTALLER_WIZARD_ENGINE_ARGS: more flags for the command-line installer, for test runs (--resume --from-step 14)
    const extra = (process.env.INSTALLER_WIZARD_ENGINE_ARGS ?? '').split(' ').filter(Boolean);
    undoing = values['answer-mode'] === 'no';
    if (undoing) return { args: ['--undo', '--rpcs3', clean(values.rpcs3)] };
    // the join code goes to the installer on its standard input (--code -), never on a command line
    const code = ENGINE?.online ? (values.code ?? '').trim() : ''; onlineOnly = !!code && placedSeen;
    if (onlineOnly) return { args: ['--online-only', '--rpcs3', clean(values.rpcs3), '--code', '-', '--yes'], stdin: `${code}\n` };
    if (code) return { args: ['--rpcs3', clean(values.rpcs3), ...(clean(values.dest) ? ['--dest', clean(values.dest)] : []), ...(clean(values.data) ? ['--data', clean(values.data)] : []), '--code', '-', '--yes', ...extra], stdin: `${code}\n` };
    return { args: ['--rpcs3', clean(values.rpcs3), ...(clean(values.dest) ? ['--dest', clean(values.dest)] : []), ...(clean(values.data) ? ['--data', clean(values.data)] : []), '--yes', ...extra] };
  },
  onLine(line) {
    const s = /^\[(\d+)\/(\d+)\] (.+)$/.exec(line);
    if (s) { step = Number(s[1]); steps = Number(s[2]); stepTitle = s[3]!; return { step: `Step ${step} of ${steps}: ${stepTitle}`, value: base(step), line: '', cancellable: step <= LAST_SAFE }; }
    const c = step >= 1 && step <= LAST_SAFE ? /^\s+([\d,]+) \/ ([\d,]+) MB$/.exec(line) : null;
    if (c) { const done = Number(c[1]!.replace(/,/g, '')), all = Number(c[2]!.replace(/,/g, '')); return { value: base(step) + (base(step + 1) - base(step)) * (all ? done / all : 1), line: `${c[1]} of ${c[2]} MB ${ENGINE ? (step === 1 ? 'checked' : 'written') : 'copied'}` }; }
    return null;
  },
  stopQuestion: { text: 'Stop the installation?', detail: 'It stops where it is. Nothing in your original game or in RPCS3 has been changed yet, and running the installer again continues from there.', yes: 'Stop', no: 'Continue', defaultNo: true },
  cannotStop: ENGINE ? 'The game is built and the installer is now adding it to RPCS3. This takes a moment and cannot be stopped half-way; please wait for it to finish.' : `The copy is done and the installer is now changing the copy's files. This part takes a minute or two and cannot be stopped half-way; please wait for it to finish.`,
  finish(r): Finish {
    const out = r.lines.map((l) => l.trimEnd());
    if (undoing) return r.code === 0 && out.some((l) => /^Done\. /.test(l)) ? { ok: true, heading: `${ENGINE?.requires ?? SOURCE.title} is restored`.replace(/^the /, 'The '), body: ['The game files, your earlier saves and RPCS3\'s game list are as they were before ' + TARGET.title + ' was installed.', ...out.filter((l) => /^\s+(game data|saves|game list): /.test(l) || /^Done\. /.test(l)).map((l) => l.trim().replace(/^Done\. /, ''))] } : { ok: false, heading: 'The restore did not finish', body: [errorText(r), 'Fix this, then start the installer again and choose to restore once more.'] };
    if (r.stopped) return { ok: false, heading: 'Installation stopped', body: [`The installation was stopped before it finished. Your ${SOURCE.title} and your RPCS3 settings were not changed.`, `What was written so far is in ${destShown || 'the folder you chose'}. Run the installer again to continue, or delete that folder.`] };
    if (r.code !== 0) {
      const msg = errorText(r), refused = /^Stopped at step \d+: ([\s\S]*?)(\nFix that, then run the installer again.*)?$/.exec(msg);
      return {
        ok: false, heading: 'The installation did not finish',
        body: [step ? `It stopped at step ${step} of ${steps}: ${stepTitle}.` : 'It stopped before the first step.', (refused ? refused[1]! : msg).trim(), `Your ${SOURCE.title} was not changed. Fix this, then run the installer again: it continues where it stopped.`],
      };
    }
    const at = out.findIndex((l) => /^Differences from the game files/.test(l)), notes: string[] = [];
    // the online league step's own words: who the game signs in as, and anything that is not ready
    const league = out.map((l) => l.trim()), signedIn = league.find((l) => /the game signs in as /.test(l)), notReady = league.filter((l) => /NOT READY|NOT done|NOT changed|could not/.test(l));
    if (onlineOnly) return notReady.length || !signedIn ? { ok: false, heading: 'Not ready to play online yet', body: ['Your sign-in is written, but something still needs fixing. Run this installer again with your join code afterwards.'], notes: notReady.slice(0, 12) }
      : { ok: true, heading: 'The online league is set up', body: [`Start RPCS3 and ${TARGET.title} and choose Online Dynasty. There is no PSN or RPCN sign-in: ${signedIn.replace(/^.*(the game signs in as )/, '$1')}`, 'The first start after this takes a few minutes longer than usual.'] };
    if (signedIn) notes.push(`Online league: ${signedIn.replace(/^.*(the game signs in as )/, '$1')}`);
    notes.push(...notReady);
    for (const l of out) { const m = /^\s+nothing to install: (.*)$/.exec(l); if (m) notes.push(m[1]!); }
    // dynasty saves of an earlier version (save-repair.ts): what was done to each, and where the copy is
    for (const l of out) { const m = /^\s+\S+-DYNASTY-(\S+): ((?:updated for this version|left as it is) .*)$/.exec(l); if (m) notes.push(`Dynasty save "${m[1]}": ${m[2]!.replace(/; COCH \d+ -> \d+[^)]*\)/, ')')}`); }
    for (let i = at + 1; at >= 0 && i < out.length && /^\s+- /.test(out[i]!); i++) notes.push(out[i]!.replace(/^\s+- /, ''));
    return {
      ok: true, heading: UPD ? `${TARGET.title} is updated` : `${TARGET.title} is installed`,
      body: ENGINE?.inPlace ? [`Open RPCS3 and start the game: ${TARGET.title} is where ${ENGINE.requires ?? SOURCE.title} was in the game list.`, 'Everything that was replaced, and your earlier saves, are kept. To go back, start this installer again and choose "Restore".', ...CREDITS, ...(notes.length ? ['Notes from the install:'] : [])] : [UPD ? `Open RPCS3 and start ${TARGET.title} from the game list.` : `Open RPCS3: "${TARGET.title}" is in the game list. Double-click it to play.`, `Your ${SOURCE.title} and its saves were not changed.`, ...CREDITS, ...(notes.length ? ['Notes from the install:'] : [])],
      notes: [...new Set(notes)].slice(0, 20),
    };
  },
};

export const start = (): void => { void runWizard(driver, { spawn }).then((code) => { process.exitCode = code; }, () => { process.exitCode = 1; }); };

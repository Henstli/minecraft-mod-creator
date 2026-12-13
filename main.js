// MOD - Minecraft MOD Creator – desktop shell. The page itself lives in app/index.html.
const { app, BrowserWindow, ipcMain, shell, dialog, clipboard, nativeImage } = require('electron');
const fs = require('fs');
const { spawn, execFile } = require('child_process');
const os = require('os');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;
function send(state, info) { if (win && !win.isDestroyed()) win.webContents.send('update', { state, info }); }

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#07090f', title: 'MOD - Minecraft MOD Creator', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  // F12 / Ctrl+Shift+I: developer tools, F5: reload – for troubleshooting
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) { win.webContents.toggleDevTools(); e.preventDefault(); }
    if (input.key === 'F5') { win.webContents.reloadIgnoringCache(); e.preventDefault(); }
  });
  win.on('unresponsive', async () => {
    const r = await dialog.showMessageBox(win, { type: 'warning', title: 'Aplikace neodpovídá', message: 'MOD přestal odpovídat.', detail: 'Můžeš počkat, načíst ho znovu, nebo otevřít vývojářské nástroje a poslat screenshot záložky Console.', buttons: ['Počkat', 'Načíst znovu', 'Otevřít vývojářské nástroje'], defaultId: 1 });
    if (r.response === 1) win.webContents.reloadIgnoringCache();
    if (r.response === 2) win.webContents.openDevTools();
  });
  // links open in the normal browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
}

app.whenReady().then(() => {
  createWindow();
  if (app.isPackaged) {
    autoUpdater.autoDownload = true;
    autoUpdater.on('checking-for-update', () => send('checking'));
    autoUpdater.on('update-available', i => send('downloading', i.version));
    autoUpdater.on('update-not-available', () => send('latest', app.getVersion()));
    autoUpdater.on('download-progress', p => send('progress', Math.round(p.percent)));
    autoUpdater.on('update-downloaded', i => send('ready', i.version));
    autoUpdater.on('error', () => send('error'));
    autoUpdater.checkForUpdates().catch(() => send('error'));
    setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 30 * 60 * 1000);
  }
});
ipcMain.handle('version', () => app.getVersion());
// screenshot of the whole window for reports
ipcMain.handle('capture', async () => (await win.webContents.capturePage()).toDataURL());
ipcMain.handle('copy-image', (_e, dataUrl, text) => {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return false;
  clipboard.write({ image: nativeImage.createFromDataURL(dataUrl), text: String(text || '') });
  return true;
});
// last lines of the newest Minecraft log of the Nomad project, if it is recent
ipcMain.handle('log-tail', () => {
  const base = projectDir();
  const files = [path.join(base, 'logs', 'run-client.log'), path.join(base, 'runs', 'client', 'logs', 'latest.log'), path.join(base, 'run', 'logs', 'latest.log')];
  let best = null;
  for (const f of files) { try { const st = fs.statSync(f); if (!best || st.mtimeMs > best.t) best = { f, t: st.mtimeMs }; } catch (e) {} }
  if (!best || Date.now() - best.t > 6 * 3600 * 1000) return '';
  try {
    const buf = fs.readFileSync(best.f);
    const text = buf[0] === 0xff && buf[1] === 0xfe ? buf.slice(2).toString('utf16le') : buf.toString('utf8');
    return text.split(/\r?\n/).slice(-200).join('\n');
  } catch (e) { return ''; }
});
ipcMain.on('restart', () => autoUpdater.quitAndInstall(true, true)); // silent install, then start again
ipcMain.on('check', () => {
  if (!app.isPackaged) { send('dev'); return; }
  autoUpdater.checkForUpdates().catch(() => send('error'));
});
app.on('window-all-closed', () => app.quit());

// ---------------------------------------------------------------- mod project tools (Vývoj, Obsah)
const cfgFile = () => path.join(app.getPath('userData'), 'mod-config.json');
function cfg() { try { return JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch (e) { return {}; } }
function setCfg(patch) { const c = { ...cfg(), ...patch }; fs.writeFileSync(cfgFile(), JSON.stringify(c, null, 2)); return c; }
function projectDir() { const p = cfg().project || path.join(os.homedir(), 'source', 'nomad'); return p; }
const isProject = p => { try { return fs.existsSync(path.join(p, 'build.gradle')) && fs.existsSync(path.join(p, 'src')); } catch (e) { return false; } };
function javaHome() {
  if (process.env.JAVA_HOME && fs.existsSync(process.env.JAVA_HOME)) return process.env.JAVA_HOME;
  const base = 'C:\\Program Files\\Eclipse Adoptium';
  try { const d = fs.readdirSync(base).filter(n => /^jdk-21/.test(n)).sort().pop(); if (d) return path.join(base, d); } catch (e) {}
  return '';
}
const procs = {}; // task -> child process
function stream(task, line) { if (win && !win.isDestroyed()) win.webContents.send('dev-line', { task, line }); }
function runTask(task, cmd, args, cwd) {
  const dir = cwd || projectDir();
  if (!cwd && !isProject(dir)) return { ok: false, error: 'Projekt modu nenalezen: ' + dir };
  if (procs[task]) return { ok: false, error: 'Už běží' };
  const env = { ...process.env }; const jh = javaHome();
  if (jh) { // Windows calls the variable "Path": extend the existing key instead of adding a second one
    const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH') || 'PATH';
    env.JAVA_HOME = jh; env[key] = path.join(jh, 'bin') + path.delimiter + (env[key] || ''); }
  const child = spawn(cmd, args, { cwd: dir, env, windowsHide: true, shell: false });
  procs[task] = child; let buf = '';
  try { child.stdin.end(); } catch (e) {} // so a 'pause' at the end of a .bat never waits for a key
  const onData = d => { buf += d.toString('utf8'); const parts = buf.split(/\r?\n/); buf = parts.pop(); for (const l of parts) stream(task, l); };
  child.stdout.on('data', onData); child.stderr.on('data', onData);
  child.on('close', code => { if (buf) stream(task, buf); delete procs[task]; if (win && !win.isDestroyed()) win.webContents.send('dev-done', { task, code }); });
  child.on('error', err => { delete procs[task]; stream(task, 'ERROR ' + err.message); if (win && !win.isDestroyed()) win.webContents.send('dev-done', { task, code: -1 }); });
  return { ok: true };
}
const cmdExe = () => process.env.ComSpec || path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'cmd.exe');
const gradle = t => process.platform === 'win32' ? [cmdExe(), ['/d', '/s', '/c', 'gradlew.bat ' + t + ' --console=plain']] : ['./gradlew', [t, '--console=plain']];
ipcMain.handle('dev-status', () => {
  const dir = projectDir(), ok = isProject(dir), out = { dir, ok, java: javaHome(), running: Object.keys(procs) };
  if (!ok) return out;
  try { const libs = path.join(dir, 'build', 'libs'); const jars = fs.readdirSync(libs).filter(f => f.endsWith('.jar')).map(f => fs.statSync(path.join(libs, f)).mtimeMs); out.lastBuild = jars.length ? Math.max(...jars) : 0; } catch (e) { out.lastBuild = 0; }
  try { out.mods = fs.readdirSync(path.join(dir, 'run-mods')).filter(f => f.endsWith('.jar')).length; } catch (e) { out.mods = 0; }
  try { out.modList = fs.readFileSync(path.join(dir, 'tools', 'mods.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#')).length; } catch (e) { out.modList = 0; }
  try { const r = fs.readFileSync(path.join(dir, 'logs', 'mods-report.txt'), 'utf8').split(/\r?\n/); out.modProblems = r.filter(l => /(MISSING|NOT FOUND|FAILED|nenalezen|chyb)/i.test(l)).slice(0, 20); } catch (e) { out.modProblems = []; }
  try { const src = path.join(dir, 'src', 'main', 'java'); let newest = 0; const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else newest = Math.max(newest, fs.statSync(p).mtimeMs); } }; walk(src); out.lastEdit = newest; } catch (e) { out.lastEdit = 0; }
  return out;
});
ipcMain.handle('dev-pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Vyber složku projektu modu (s build.gradle)', properties: ['openDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  if (!isProject(r.filePaths[0])) return { error: 'V téhle složce není build.gradle' };
  setCfg({ project: r.filePaths[0] }); return { dir: r.filePaths[0] };
});
ipcMain.handle('dev-run', (_e, task) => {
  if (task === 'build') return runTask('build', ...gradle('build'));
  if (task === 'client') return runTask('client', ...gradle('runClient'));
  if (task === 'mods') { const dir = projectDir(); const bat = path.join(dir, '4-download-mods.bat'); if (!fs.existsSync(bat)) return { ok: false, error: 'Chybí 4-download-mods.bat' }; return runTask('mods', cmdExe(), ['/d', '/s', '/c', '"' + bat + '"']); }
  return { ok: false, error: 'Neznámá úloha' };
});
ipcMain.handle('dev-stop', (_e, task) => {
  const c = procs[task]; if (!c) return false;
  if (process.platform === 'win32') execFile(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'taskkill.exe'), ['/pid', String(c.pid), '/T', '/F'], () => {}); else c.kill('SIGTERM');
  return true;
});
ipcMain.handle('dev-open', (_e, what) => { const dir = projectDir(); shell.openPath(what === 'logs' ? path.join(dir, 'logs') : dir); return true; });

// biomes of the mod: list and save (only inside the biome folder)
const biomeRoot = () => path.join(projectDir(), 'src', 'main', 'resources', 'data', 'nomad', 'worldgen', 'biome');
ipcMain.handle('content-biomes', () => {
  const root = biomeRoot(), out = [];
  try { for (const arch of fs.readdirSync(root, { withFileTypes: true })) { if (!arch.isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(root, arch.name))) if (f.endsWith('.json')) {
      try { out.push({ arch: arch.name, name: f.replace(/\.json$/, ''), json: JSON.parse(fs.readFileSync(path.join(root, arch.name, f), 'utf8')) }); } catch (e) {} } } } catch (e) { return { error: 'Biomy nenalezeny: ' + root }; }
  return { biomes: out };
});
ipcMain.handle('content-save-biome', (_e, arch, name, json) => {
  if (!/^[a-z0-9_]+$/.test(arch) || !/^[a-z0-9_]+$/.test(name)) return { error: 'Neplatný název' };
  const file = path.join(biomeRoot(), arch, name + '.json');
  if (!fs.existsSync(file)) return { error: 'Soubor neexistuje' };
  const rel = 'src/main/resources/data/nomad/worldgen/biome/' + arch + '/' + name + '.json', text = JSON.stringify(json, null, 2) + '\n';
  try { fs.writeFileSync(file, text); const base = markOwn(rel); return { ok: true, path: rel, content: text, base }; } catch (e) { return { error: e.message }; }
});

// ---------------------------------------------------------------- shared project: sync with github.com/Henstli/nomad-mod
// The repository is the source of truth. Files are compared by their git blob hash, so only changed files are downloaded.
// A file the user changed locally is never overwritten silently: it is reported as a conflict (or as "mine" when it is
// an edit made in this app that waits for Claude to write it into the repository).
const crypto = require('crypto');
const https = require('https');
const REPO = 'Henstli/nomad-mod';
const SAFE_PATH = p => typeof p === 'string' && /^[A-Za-z0-9_.\-/]+$/.test(p) && !p.split('/').some(s => s === '..' || s === '' || s === '.git') && !p.startsWith('/');
function httpGet(url, headers = {}, depth = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'MOD-Minecraft-MOD-Creator', ...headers }, timeout: 30000 }, res => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && depth < 5) { res.resume(); return resolve(httpGet(new URL(res.headers.location, url).toString(), headers, depth + 1)); }
      const chunks = []; res.on('data', c => chunks.push(c)); res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('timeout', () => req.destroy(new Error('Vypršel čas spojení')));
    req.on('error', reject);
  });
}
const apiCache = {}; // url -> { etag, json }  (a 304 answer does not count against GitHub's hourly limit)
async function gh(pathname) {
  const url = 'https://api.github.com/repos/' + REPO + pathname, c = apiCache[url];
  const r = await httpGet(url, { Accept: 'application/vnd.github+json', ...(c ? { 'If-None-Match': c.etag } : {}) });
  if (r.status === 304 && c) return c.json;
  if (r.status === 403 || r.status === 429) throw new Error('GitHub teď odmítá dotazy (limit) – zkus to za chvíli');
  if (r.status !== 200) throw new Error('GitHub odpověděl ' + r.status);
  const json = JSON.parse(r.body.toString('utf8'));
  if (r.headers.etag) apiCache[url] = { etag: r.headers.etag, json };
  return json;
}
const blobSha = buf => crypto.createHash('sha1').update('blob ' + buf.length + '\0').update(buf).digest('hex');
const localSha = file => { try { return blobSha(fs.readFileSync(file)); } catch (e) { return null; } };
const manFile = dir => path.join(dir, '.mod-sync.json');
function readMan(dir) { try { const m = JSON.parse(fs.readFileSync(manFile(dir), 'utf8')); return { commit: m.commit || '', files: m.files || {}, own: m.own || {} }; } catch (e) { return { commit: '', files: {}, own: {} }; } }
function writeMan(dir, m) { fs.writeFileSync(manFile(dir), JSON.stringify(m, null, 1)); }
const toLocal = (dir, p) => path.join(dir, ...p.split('/'));

let lastRemoteFiles = null; // newest known file hashes on GitHub
async function remoteState() {
  const head = await gh('/commits/main');
  const tree = await gh('/git/trees/' + head.commit.tree.sha + '?recursive=1');
  const files = {};
  for (const e of tree.tree || []) if (e.type === 'blob' && e.mode !== '120000' && SAFE_PATH(e.path)) files[e.path] = e.sha;
  lastRemoteFiles = files;
  return { commit: head.sha, message: head.commit.message.split('\n')[0], date: head.commit.committer.date, files };
}
function plan(dir, remote, man) {
  const out = { add: [], update: [], remove: [], conflict: [], mine: [], same: 0 };
  for (const [p, rs] of Object.entries(remote.files)) {
    const ls = localSha(toLocal(dir, p)), ms = man.files[p];
    if (ls === rs) { out.same++; continue; }
    if (ls === null) out.add.push(p);
    else if (ms && ls === ms) out.update.push(p);
    else if (man.own[p]) out.mine.push(p);
    else out.conflict.push(p);
  }
  for (const [p, ms] of Object.entries(man.files)) if (!(p in remote.files)) {
    const ls = localSha(toLocal(dir, p));
    if (ls === null) continue;
    if (ls === ms) out.remove.push(p); else if (!man.own[p]) out.conflict.push(p);
  }
  return out;
}
async function newsSince(from, to) {
  if (!from || from === to) return [];
  try { const c = await gh('/compare/' + from + '...' + to); return (c.commits || []).reverse().slice(0, 15).map(x => ({ msg: x.commit.message.split('\n')[0], date: x.commit.committer.date })); } catch (e) { return []; }
}
const synced = dir => isProject(dir) || fs.existsSync(manFile(dir));
ipcMain.handle('sync-status', async () => {
  const dir = projectDir(), ok = synced(dir);
  try {
    const remote = await remoteState();
    if (!ok) return { ok: false, dir, remote: { commit: remote.commit, message: remote.message, date: remote.date } };
    const man = readMan(dir), p = plan(dir, remote, man);
    // files that already match the repository are remembered as synced (and stop being "mine" once Claude wrote them)
    let changed = false;
    for (const [f, rs] of Object.entries(remote.files)) if (localSha(toLocal(dir, f)) === rs && (man.files[f] !== rs || man.own[f])) { man.files[f] = rs; delete man.own[f]; changed = true; }
    const behind = p.add.length + p.update.length + p.remove.length;
    if (!behind && man.commit !== remote.commit) { man.commit = remote.commit; changed = true; }
    if (changed) writeMan(dir, man);
    return { ok: true, dir, remote: { commit: remote.commit, message: remote.message, date: remote.date }, behind, add: p.add.length, update: p.update.length, remove: p.remove.length,
      conflict: p.conflict, mine: p.mine, news: behind ? await newsSince(man.commit, remote.commit) : [] };
  } catch (e) { return { ok, dir, error: e.message }; }
});
let syncing = false;
async function applySync(dir, force) {
  const remote = await remoteState(), man = readMan(dir), p = plan(dir, remote, man);
  const get = [...p.add, ...p.update, ...(force ? p.conflict.filter(f => f in remote.files) : [])];
  let done = 0;
  for (const f of get) {
    const url = 'https://raw.githubusercontent.com/' + REPO + '/' + remote.commit + '/' + f.split('/').map(encodeURIComponent).join('/');
    const r = await httpGet(url);
    if (r.status !== 200) throw new Error('Soubor ' + f + ' nejde stáhnout (' + r.status + ')');
    if (blobSha(r.body) !== remote.files[f]) throw new Error('Soubor ' + f + ' se stáhl poškozený');
    const target = toLocal(dir, f), tmp = target + '.mod-tmp';
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(tmp, r.body); fs.renameSync(tmp, target);
    if (f === 'gradlew') try { fs.chmodSync(target, 0o755); } catch (e) {}
    man.files[f] = remote.files[f]; delete man.own[f];
    stream('sync', '↓ ' + f); done++;
    if (win && !win.isDestroyed()) win.webContents.send('sync-progress', { done, total: get.length });
  }
  const removed = [...p.remove, ...(force ? p.conflict.filter(f => !(f in remote.files)) : [])];
  for (const f of removed) { try { fs.unlinkSync(toLocal(dir, f)); stream('sync', '✕ ' + f); } catch (e) {} delete man.files[f]; delete man.own[f]; }
  for (const [f, rs] of Object.entries(remote.files)) if (localSha(toLocal(dir, f)) === rs) man.files[f] = rs;
  const left = force ? [] : p.conflict;
  man.commit = remote.commit; writeMan(dir, man);
  return { ok: true, downloaded: done, removed: removed.length, kept: left, mine: p.mine, message: remote.message };
}
ipcMain.handle('sync-pull', async (_e, force) => {
  const dir = projectDir();
  if (!synced(dir)) return { ok: false, error: 'Projekt modu nenalezen: ' + dir };
  if (procs.client || procs.build) return { ok: false, error: 'Nejdřív zastav Minecraft / sestavení' };
  if (syncing) return { ok: false, error: 'Už stahuji' };
  syncing = true;
  try { return await applySync(dir, !!force); } catch (e) { return { ok: false, error: e.message }; } finally { syncing = false; }
});
// friend's first time: download the whole project into <chosen folder>\nomad
ipcMain.handle('sync-clone', async () => {
  if (syncing) return { ok: false, error: 'Už stahuji' };
  const r = await dialog.showOpenDialog(win, { title: 'Kam stáhnout projekt? (vytvoří se v ní složka „nomad“)', defaultPath: path.join(os.homedir(), 'source'), properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  let dir = r.filePaths[0];
  if (!isProject(dir)) {
    dir = path.basename(dir).toLowerCase() === 'nomad' ? dir : path.join(dir, 'nomad');
    if (fs.existsSync(dir) && fs.readdirSync(dir).length && !isProject(dir)) return { ok: false, error: 'Složka ' + dir + ' už existuje a není to projekt modu' };
  }
  fs.mkdirSync(dir, { recursive: true });
  syncing = true;
  try { const res = await applySync(dir, false); setCfg({ project: dir }); return { ...res, dir }; }
  catch (e) { return { ok: false, error: e.message }; } finally { syncing = false; }
});
// an edit made in this app (biome editor): remember it as "mine" so a pull never overwrites it
function markOwn(rel) { const dir = projectDir(), m = readMan(dir); m.own[rel] = true; writeMan(dir, m); return m.files[rel] || ''; }

// Java 21 (Eclipse Temurin) through winget – Windows asks for permission once
ipcMain.handle('java-install', () => {
  if (process.platform !== 'win32') return { ok: false, error: 'Jen na Windows' };
  if (javaHome()) return { ok: false, error: 'Java 21 už je nainstalovaná' };
  return runTask('java', cmdExe(), ['/d', '/s', '/c', 'winget install --id EclipseAdoptium.Temurin.21.JDK -e --accept-source-agreements --accept-package-agreements'], os.homedir());
});

// an edit someone saved in the app (stored in Supabase until Claude writes it into GitHub): write it here too, right away
const SHARED_PATH = p => SAFE_PATH(p) && /^src\/main\/resources\/[a-z0-9_\/.-]+\.json$/.test(p);
ipcMain.handle('shared-apply', (_e, rel, content) => {
  const dir = projectDir();
  if (!synced(dir) || !SHARED_PATH(rel) || typeof content !== 'string' || content.length > 200000) return { error: 'Neplatná úprava' };
  const buf = Buffer.from(content, 'utf8'), sha = blobSha(buf);
  const committed = !!(lastRemoteFiles && lastRemoteFiles[rel] === sha);
  const file = toLocal(dir, rel);
  if (localSha(file) === sha) return { written: false, committed };
  try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.mod-tmp', buf); fs.renameSync(file + '.mod-tmp', file); }
  catch (e) { return { error: e.message }; }
  if (!committed) markOwn(rel);
  return { written: true, committed };
});

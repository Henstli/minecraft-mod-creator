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
  const base = path.join(os.homedir(), 'source', 'nomad');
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
function runTask(task, cmd, args) {
  const dir = projectDir();
  if (!isProject(dir)) return { ok: false, error: 'Projekt modu nenalezen: ' + dir };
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
  try { fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n'); return { ok: true }; } catch (e) { return { error: e.message }; }
});

// MOD - Minecraft MOD Creator – desktop shell. The page itself lives in app/index.html.
const { app, BrowserWindow, ipcMain, shell, dialog, clipboard, nativeImage } = require('electron');
const fs = require('fs');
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

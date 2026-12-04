// MMC - Minecraft MOD Creator – desktop shell. The page itself lives in app/index.html.
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;
function send(state, info) { if (win && !win.isDestroyed()) win.webContents.send('update', { state, info }); }

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#07090f', title: 'MMC - Minecraft MOD Creator', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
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
ipcMain.on('restart', () => autoUpdater.quitAndInstall());
app.on('window-all-closed', () => app.quit());

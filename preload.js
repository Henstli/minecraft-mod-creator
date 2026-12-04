const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nomadApp', {
  version: () => ipcRenderer.invoke('version'),
  onUpdate: fn => ipcRenderer.on('update', (_e, d) => fn(d)),
  restart: () => ipcRenderer.send('restart'),
  check: () => ipcRenderer.send('check')
});

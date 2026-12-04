const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nomadApp', {
  version: () => ipcRenderer.invoke('version'),
  onUpdate: fn => ipcRenderer.on('update', (_e, d) => fn(d)),
  restart: () => ipcRenderer.send('restart'),
  check: () => ipcRenderer.send('check'),
  capture: () => ipcRenderer.invoke('capture'),
  copyImage: (dataUrl, text) => ipcRenderer.invoke('copy-image', dataUrl, text),
  logTail: () => ipcRenderer.invoke('log-tail')
});

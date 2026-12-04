const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nomadApp', {
  version: () => ipcRenderer.invoke('version'),
  onUpdate: fn => ipcRenderer.on('update', (_e, d) => fn(d)),
  restart: () => ipcRenderer.send('restart'),
  check: () => ipcRenderer.send('check'),
  capture: () => ipcRenderer.invoke('capture'),
  copyImage: (dataUrl, text) => ipcRenderer.invoke('copy-image', dataUrl, text),
  logTail: () => ipcRenderer.invoke('log-tail'),
  devStatus: () => ipcRenderer.invoke('dev-status'),
  devPick: () => ipcRenderer.invoke('dev-pick'),
  devRun: task => ipcRenderer.invoke('dev-run', task),
  devStop: task => ipcRenderer.invoke('dev-stop', task),
  devOpen: what => ipcRenderer.invoke('dev-open', what),
  onDevLine: fn => ipcRenderer.on('dev-line', (_e, d) => fn(d)),
  onDevDone: fn => ipcRenderer.on('dev-done', (_e, d) => fn(d)),
  biomes: () => ipcRenderer.invoke('content-biomes'),
  saveBiome: (arch, name, json) => ipcRenderer.invoke('content-save-biome', arch, name, json)
});

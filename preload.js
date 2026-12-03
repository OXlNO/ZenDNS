const { contextBridge, ipcRenderer } = require('electron');
const i = (c, ...a) => ipcRenderer.invoke(c, ...a);
contextBridge.exposeInMainWorld('zen', {
  init: () => i('init'),
  version: () => i('version'),
  adapters: () => i('adapters'),
  current: n => i('current', n),
  apply: (n, s) => i('apply', n, s),
  reset: n => i('reset', n),
  flush: () => i('flush'),
  test: ip => i('test', ip),
  load: () => i('load'),
  save: d => i('save', d),
  win: a => ipcRenderer.send('win', a),
  onWinState: f => ipcRenderer.on('win-state', (_, m) => f(m))
});

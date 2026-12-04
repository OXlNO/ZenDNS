const { contextBridge, ipcRenderer } = require('electron');
const i = (c, ...a) => ipcRenderer.invoke(c, ...a);
contextBridge.exposeInMainWorld('zen', {
  init: () => i('init'),
  version: () => i('version'),
  github: () => i('github'),
  adapters: () => i('adapters'),
  current: n => i('current', n),
  apply: (n, s, o) => i('apply', n, s, o),
  reset: n => i('reset', n),
  flush: () => i('flush'),
  test: ip => i('test', ip),
  load: () => i('load'),
  save: d => i('save', d),
  startupGet: () => i('startup:get'),
  startupSet: on => i('startup:set', on),
  tray: d => ipcRenderer.send('tray', d),
  onRefresh: f => ipcRenderer.on('refresh', () => f()),
  win: a => ipcRenderer.send('win', a),
  onWinState: f => ipcRenderer.on('win-state', (_, m) => f(m))
});

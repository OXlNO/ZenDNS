const { contextBridge, ipcRenderer } = require('electron');

const i = (c, ...a) => ipcRenderer.invoke(c, ...a);

contextBridge.exposeInMainWorld('zen', {
  init: () => i('init'),
  version: () => i('version'),
  caps: () => i('caps'),
  github: () => i('github'),
  openExternal: url => i('openExternal', url),
  adapters: () => i('adapters'),
  state: sel => i('state', sel),
  apply: (sel, list, o) => i('apply', sel, list, o),
  reset: sel => i('reset', sel),
  flush: () => i('flush'),
  test: ips => i('test', ips),
  leak: sel => i('leak', sel),
  resetnet: () => i('resetnet'),
  net: () => i('net'),
  update: force => i('update', force),
  openlog: () => i('openlog'),
  exportList: () => i('export'),
  importList: () => i('import'),
  load: () => i('load'),
  save: d => i('save', d),
  startupGet: () => i('startup:get'),
  startupSet: on => i('startup:set', on),
  startupRefresh: () => ipcRenderer.send('startup:refresh'),
  tray: d => ipcRenderer.send('tray', d),
  onRefresh: f => ipcRenderer.on('refresh', () => f()),
  onUpdate: f => ipcRenderer.on('update-state', (_, d) => f(d)),
  win: a => ipcRenderer.send('win', a),
  onWinState: f => ipcRenderer.on('win-state', (_, m) => f(m))
});

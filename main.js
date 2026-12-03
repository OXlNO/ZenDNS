const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const ACCENTS = ['jade', 'sky', 'violet', 'amber', 'rose', 'coral', 'lime', 'cyan', 'indigo', 'pink'];
const { execFile } = require('child_process');
const dns = require('dns'), net = require('net'), path = require('path'), fs = require('fs');

const ps = cmd => new Promise((ok, no) =>
  execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', "$ErrorActionPreference='Stop'; " + cmd],
    { windowsHide: true, timeout: 25000 },
    (e, out, err) => e ? no(new Error((err || e.message).trim().split('\n')[0])) : ok(out.trim())));
const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
const json = s => s ? JSON.parse(s) : null;
const handle = (ch, fn) => ipcMain.handle(ch, async (_, ...a) => {
  try { return { ok: true, data: await fn(...a) }; } catch (e) { return { ok: false, error: e.message }; }
});

const ADAPTERS_PS = "Get-NetAdapter | Where-Object {$_.Status -eq 'Up'} | Select-Object Name,InterfaceDescription";
// PowerShell snippet: expects $n (adapter name) and leaves $c = { servers, manual }.
const CUR_PS = `$g=(Get-NetAdapter -Name $n).InterfaceGuid; $s=@(Get-DnsClientServerAddress -InterfaceAlias $n | ForEach-Object { $_.ServerAddresses }); $m=(Get-ItemProperty "HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\$g" -ErrorAction SilentlyContinue).NameServer; $c=@{servers=$s;manual=[bool]$m}; `;
const cur = o => ({ servers: arr(o && o.servers), manual: !!(o && o.manual) });

// Starting PowerShell is the slow part (~1 s), so every action is ONE call and the
// adapter list is cached. The first call starts now, while Electron is still booting.
let cache = null;
const initP = ps(`$ProgressPreference='SilentlyContinue'; $a=@(${ADAPTERS_PS}); $c=$null; if ($a.Count) { $n=$a[0].Name; ${CUR_PS} }; @{adapters=$a;cur=$c} | ConvertTo-Json -Depth 4 -Compress`)
  .then(s => { const o = json(s) || {}; cache = arr(o.adapters); return { adapters: cache, cur: o.cur ? cur(o.cur) : null }; });
initP.catch(() => {});

const adapters = async () => (cache = arr(json(await ps(ADAPTERS_PS + ' | ConvertTo-Json -Compress'))));

// Returns safe (quoted) adapter names. "__all__" means every active adapter.
async function targets(n) {
  const l = cache || await adapters();
  const pick = l.some(a => a.Name === n) || n === '__all__' ? l : await adapters();
  if (n === '__all__') {
    if (!pick.length) throw new Error('No active network adapters.');
    return pick.map(a => a.Name.replace(/'/g, "''"));
  }
  if (!pick.some(a => a.Name === n)) throw new Error('Unknown network adapter.');
  return [n.replace(/'/g, "''")];
}
const aliasList = t => t.map(x => `'${x}'`).join(',');
// Run an action on the targets, flush the cache and read the result back, all in one PowerShell call.
const act = async (name, body) => {
  const t = await targets(name);
  const out = await ps(`$ProgressPreference='SilentlyContinue'; ${body(aliasList(t))}; & ipconfig.exe /flushdns | Out-Null; $n='${t[0]}'; ${CUR_PS} $c | ConvertTo-Json -Compress`);
  return cur(json(out));
};

handle('init', () => initP);
handle('version', () => app.getVersion());
handle('adapters', adapters);
handle('current', async name => {
  const [n] = await targets(name);
  return cur(json(await ps(`$n='${n}'; ${CUR_PS} $c | ConvertTo-Json -Compress`)));
});

handle('apply', async (n, list) => {
  const l = arr(list);
  if (!l.length || l.length > 4 || !l.every(ip => net.isIP(ip))) throw new Error('Invalid DNS addresses.');
  return act(n, a => `Set-DnsClientServerAddress -InterfaceAlias ${a} -ServerAddresses (${l.map(i => `'${i}'`).join(',')})`);
});

handle('reset', n => act(n, a => `Set-DnsClientServerAddress -InterfaceAlias ${a} -ResetServerAddresses`));

handle('flush', () => new Promise((ok, no) =>
  execFile('ipconfig.exe', ['/flushdns'], { windowsHide: true, timeout: 10000 }, e => e ? no(new Error(e.message)) : ok(true))));

handle('test', async ip => {
  if (!net.isIP(ip)) throw new Error('Invalid address.');
  const r = new dns.promises.Resolver({ timeout: 2000, tries: 1 });
  r.setServers([ip]);
  const times = [];
  for (const host of ['google.com', 'wikipedia.org', 'github.com']) {
    const t = process.hrtime.bigint();
    try { await r.resolve4(host); times.push(Number(process.hrtime.bigint() - t) / 1e6); } catch {}
  }
  return times.length ? Math.max(1, Math.round(Math.min(...times))) : null;
});

const file = () => path.join(app.getPath('userData'), 'zendns.json');
const read = () => { try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch { return {}; } };
handle('load', async () => { const d = read(); return { custom: arr(d.custom), settings: d.settings || null }; });
handle('save', async d => {
  const cur = read();
  if (d && d.custom) {
    cur.custom = arr(d.custom)
      .filter(p => p && typeof p.name === 'string' && arr(p.ips).length && arr(p.ips).every(ip => net.isIP(ip)))
      .map(p => ({ id: String(p.id), name: p.name.slice(0, 40), cat: 'Custom', ips: p.ips, custom: true }));
  }
  if (d && d.settings) {
    const s = d.settings;
    cur.settings = {
      theme: s.theme === 'light' ? 'light' : 'dark',
      accent: ACCENTS.includes(s.accent) ? s.accent : 'indigo',
      lang: s.lang === 'fa' ? 'fa' : 'en',
      auto: !!s.auto, v6: !!s.v6
    };
  }
  fs.writeFileSync(file(), JSON.stringify(cur));
  return true;
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({
    width: 920, height: 620, minWidth: 780, minHeight: 540, title: 'ZenDNS', backgroundColor: '#121826',
    frame: false, // no native title bar: the window is one seamless surface, controls are drawn in the page
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  w.loadFile('index.html');
  const state = () => w.webContents.send('win-state', w.isMaximized());
  w.on('maximize', state); w.on('unmaximize', state);
  ipcMain.on('win', (e, a) => {
    if (e.sender !== w.webContents) return;
    if (a === 'min') w.minimize();
    else if (a === 'max') w.isMaximized() ? w.unmaximize() : w.maximize();
    else if (a === 'close') w.close();
  });
});
app.on('window-all-closed', () => app.quit());

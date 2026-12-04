const { app, BrowserWindow, ipcMain, Menu, Tray, Notification, nativeImage, shell } = require('electron');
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
const REG = 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\';
const CUR_PS = `$g=(Get-NetAdapter -Name $n).InterfaceGuid; $s=@(Get-DnsClientServerAddress -InterfaceAlias $n | ForEach-Object { $_.ServerAddresses }); $m=(Get-ItemProperty "${REG}$g" -ErrorAction SilentlyContinue).NameServer; $c=@{servers=$s;manual=[bool]$m}; `;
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
const GITHUB = 'https://github.com/OXlNO/ZenDNS';
handle('github', () => shell.openExternal(GITHUB));   // only this one fixed address can be opened
handle('adapters', adapters);
handle('current', async name => {
  const [n] = await targets(name);
  return cur(json(await ps(`$n='${n}'; ${CUR_PS} $c | ConvertTo-Json -Compress`)));
});

// ---------------------------------------------------------------------------
// Apply DNS (+ optional DoH) and verify it. If the internet stops working because
// of the new DNS, the previous settings are restored automatically.
// ---------------------------------------------------------------------------
const sleep = ms => new Promise(r => setTimeout(r, ms));
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const tcp = (host, port, ms) => new Promise((ok, no) => {
  const s = net.connect({ host, port });
  s.setTimeout(ms, () => { s.destroy(); no(new Error('timeout')); });
  s.on('connect', () => { s.destroy(); ok(); });
  s.on('error', () => { s.destroy(); no(new Error('error')); });
});
async function dnsWorks() {
  const hosts = ['www.google.com', 'www.microsoft.com', 'cloudflare.com', 'wikipedia.org'];
  for (const wait of [300, 1200, 2500]) {
    await sleep(wait);
    try { await Promise.any(hosts.map(h => within(dns.promises.lookup(h), 3500))); return true; } catch {}
  }
  return false;
}
const hasInternet = () =>
  Promise.any(['1.1.1.1', '8.8.8.8', '9.9.9.9', '208.67.222.222'].map(ip => tcp(ip, 443, 2500))).then(() => true, () => false);

const DOH_URL = /^https:\/\/[A-Za-z0-9.\-]+(\/[A-Za-z0-9._\-\/]*)?$/;
const quoteList = l => l.map(i => `'${i}'`).join(',');

async function restore(prev) {
  const body = prev.map(p => {
    const n = p.n.replace(/'/g, "''");
    return p.m && p.s.length
      ? `Set-DnsClientServerAddress -InterfaceAlias '${n}' -ServerAddresses (${quoteList(p.s)})`
      : `Set-DnsClientServerAddress -InterfaceAlias '${n}' -ResetServerAddresses`;
  }).join('; ');
  const first = prev[0].n.replace(/'/g, "''");
  const out = await ps(`$ProgressPreference='SilentlyContinue'; ${body}; & ipconfig.exe /flushdns | Out-Null; $n='${first}'; ${CUR_PS} $c | ConvertTo-Json -Compress`);
  return cur(json(out));
}

async function applyDns(name, list, o = {}) {
  const l = arr(list);
  if (!l.length || l.length > 4 || !l.every(ip => net.isIP(ip))) throw new Error('Invalid DNS addresses.');
  const t = await targets(name), a = aliasList(t);
  const doh = o.doh && DOH_URL.test(o.doh) ? o.doh : null;
  const dohPs = doh
    ? `if (Get-Command Add-DnsClientDohServerAddress -ErrorAction SilentlyContinue) { foreach ($ip in @(${quoteList(l)})) { if (-not (Get-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction SilentlyContinue)) { Add-DnsClientDohServerAddress -ServerAddress $ip -DohTemplate '${doh}' -AllowFallbackToUdp $false -AutoUpgrade $true | Out-Null } }; $d='on' } else { $d='unsupported' }`
    : `$d='none'`;
  const out = json(await ps(
    `$ProgressPreference='SilentlyContinue'; ` +
    `$prev=@(foreach ($x in @(${a})) { $gg=(Get-NetAdapter -Name $x).InterfaceGuid; $mm=(Get-ItemProperty "${REG}$gg" -ErrorAction SilentlyContinue).NameServer; @{n=$x;s=@(Get-DnsClientServerAddress -InterfaceAlias $x | ForEach-Object { $_.ServerAddresses });m=[bool]$mm} }); ` +
    `Set-DnsClientServerAddress -InterfaceAlias ${a} -ServerAddresses (${quoteList(l)}); ${dohPs}; ` +
    `& ipconfig.exe /flushdns | Out-Null; $n='${t[0]}'; ${CUR_PS} @{cur=$c;prev=$prev;doh=$d} | ConvertTo-Json -Depth 5 -Compress`));
  const prev = arr(out.prev).map(p => ({ n: String(p.n), s: arr(p.s).filter(ip => net.isIP(ip)), m: !!p.m }));
  const res = { cur: cur(out.cur), doh: out.doh };
  if (o.rollback && prev.length && !(await dnsWorks())) {
    if (await hasInternet()) { res.cur = await restore(prev); res.rolledBack = true; }
    else res.offline = true;   // the whole connection is down, so the DNS isn't to blame
  }
  return res;
}

handle('apply', (n, list, o) => applyDns(n, list, o || {}));
handle('reset', n => act(n, a => `Set-DnsClientServerAddress -InterfaceAlias ${a} -ResetServerAddresses`));

const flushDns = () => new Promise((ok, no) =>
  execFile('ipconfig.exe', ['/flushdns'], { windowsHide: true, timeout: 10000 }, e => e ? no(new Error(e.message)) : ok(true)));
handle('flush', flushDns);

// Speed test: 6 lookups per server -> median, best, jitter and packet loss.
handle('test', async ip => {
  if (!net.isIP(ip)) throw new Error('Invalid address.');
  const r = new dns.promises.Resolver({ timeout: 1500, tries: 1 });
  r.setServers([ip]);
  const hosts = ['google.com', 'wikipedia.org', 'github.com', 'cloudflare.com', 'microsoft.com', 'amazon.com'];
  const times = []; let lost = 0;
  for (const host of hosts) {
    const t = process.hrtime.bigint();
    try { await r.resolve4(host); times.push(Number(process.hrtime.bigint() - t) / 1e6); } catch { lost++; }
  }
  if (!times.length) return null;
  const sorted = [...times].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  let jit = 0; for (let i = 1; i < times.length; i++) jit += Math.abs(times[i] - times[i - 1]);
  return {
    ms: Math.max(1, Math.round(median)), min: Math.max(1, Math.round(sorted[0])),
    jitter: Math.round(times.length > 1 ? jit / (times.length - 1) : 0), loss: Math.round(lost / hosts.length * 100)
  };
});

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------
const file = () => path.join(app.getPath('userData'), 'zendns.json');
const read = () => { try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch { return {}; } };
const readSettings = () => read().settings || {};
handle('load', async () => { const d = read(); return { custom: arr(d.custom), favs: arr(d.favs), settings: d.settings || null }; });
handle('save', async d => {
  const cur = read();
  if (d && d.custom) {
    cur.custom = arr(d.custom)
      .filter(p => p && typeof p.name === 'string' && arr(p.ips).length && arr(p.ips).every(ip => net.isIP(ip)))
      .map(p => ({ id: String(p.id), name: p.name.slice(0, 40), cat: 'Custom', ips: p.ips, custom: true }));
  }
  if (d && d.favs) cur.favs = arr(d.favs).filter(x => typeof x === 'string').slice(0, 200);
  if (d && d.settings) {
    const s = d.settings;
    cur.settings = {
      theme: s.theme === 'light' ? 'light' : 'dark',
      accent: ACCENTS.includes(s.accent) ? s.accent : 'indigo',
      lang: s.lang === 'fa' ? 'fa' : 'en',
      auto: !!s.auto, v6: !!s.v6,
      rollback: s.rollback !== false, doh: !!s.doh, tray: !!s.tray
    };
  }
  fs.writeFileSync(file(), JSON.stringify(cur));
  return true;
});

// ---------------------------------------------------------------------------
// Start with Windows. The app needs administrator rights, and Windows never lets
// the normal "Run" entries start an elevated app, so a scheduled task is used.
// ---------------------------------------------------------------------------
const TASK = 'ZenDNS';
const esc = s => String(s).replace(/'/g, "''");
const launchCmd = () => app.isPackaged
  ? { exe: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: '--hidden' }
  : { exe: process.execPath, args: `"${app.getAppPath()}" --hidden` };
const startupState = async () => (await ps(`[bool](Get-ScheduledTask -TaskName '${TASK}' -ErrorAction SilentlyContinue)`)) === 'True';
handle('startup:get', startupState);
handle('startup:set', async on => {
  if (on) {
    const { exe, args } = launchCmd();
    await ps(`$a=New-ScheduledTaskAction -Execute '${esc(exe)}' -Argument '${esc(args)}'; ` +
      `$u=[Security.Principal.WindowsIdentity]::GetCurrent().Name; $t=New-ScheduledTaskTrigger -AtLogOn -User $u; $t.Delay='PT10S'; ` +
      `$p=New-ScheduledTaskPrincipal -UserId $u -LogonType Interactive -RunLevel Highest; ` +
      `$s=New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero); ` +
      `Register-ScheduledTask -TaskName '${TASK}' -Action $a -Trigger $t -Principal $p -Settings $s -Force | Out-Null`);
  } else {
    await ps(`Unregister-ScheduledTask -TaskName '${TASK}' -Confirm:$false -ErrorAction SilentlyContinue`);
  }
  return startupState();
});

// ---------------------------------------------------------------------------
// Window, tray, single instance
// ---------------------------------------------------------------------------
let win = null, tray = null, quitting = false;
let trayData = { labels: {}, msg: {}, favs: [], rollback: true };
const iconPath = path.join(__dirname, 'icon.png');

const showWin = () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); };
const refreshUi = () => { if (win && !win.isDestroyed()) win.webContents.send('refresh'); };
const notify = body => { if (body && Notification.isSupported()) new Notification({ title: 'ZenDNS', body, icon: iconPath }).show(); };
const fmt = (s, v = {}) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

async function trayApply(f) {
  const M = trayData.msg;
  try {
    const r = await applyDns('__all__', f.ips, { rollback: trayData.rollback, doh: f.doh });
    notify(r.rolledBack ? fmt(M.rolled, { n: f.name }) : r.offline ? M.offline : fmt(M.applied, { n: f.name }));
  } catch (e) { notify(fmt(M.failed, { e: e.message })); }
  refreshUi();
}
async function trayReset() {
  const M = trayData.msg;
  try { await act('__all__', a => `Set-DnsClientServerAddress -InterfaceAlias ${a} -ResetServerAddresses`); notify(M.reset); }
  catch (e) { notify(fmt(M.failed, { e: e.message })); }
  refreshUi();
}
async function trayFlush() {
  try { await flushDns(); notify(trayData.msg.flushed); } catch (e) { notify(fmt(trayData.msg.failed, { e: e.message })); }
}
function buildTray() {
  if (!tray) return;
  const L = trayData.labels, favs = trayData.favs;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: L.open || 'Open ZenDNS', click: showWin },
    { type: 'separator' },
    { label: L.favs || 'Favorites', submenu: favs.length
        ? favs.map(f => ({ label: f.name, click: () => trayApply(f) }))
        : [{ label: L.noFavs || 'No favorites yet', enabled: false }] },
    { label: L.auto || 'Use automatic DNS', click: trayReset },
    { label: L.flush || 'Flush DNS cache', click: trayFlush },
    { type: 'separator' },
    { label: L.quit || 'Quit', click: () => { quitting = true; app.quit(); } }
  ]));
}
ipcMain.on('tray', (e, d) => {
  if (!win || e.sender !== win.webContents || !d) return;
  const str = (o, n = 120) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.slice(0, n)]));
  trayData = {
    labels: str(d.labels), msg: str(d.msg, 240), rollback: d.rollback !== false,
    favs: arr(d.favs).filter(f => f && typeof f.name === 'string' && arr(f.ips).length && arr(f.ips).every(ip => net.isIP(ip)))
      .slice(0, 30).map(f => ({ name: f.name.slice(0, 40), ips: f.ips.slice(0, 4), doh: f.doh && DOH_URL.test(f.doh) ? f.doh : null }))
  };
  buildTray();
});

app.setAppUserModelId('ZenDNS');   // taskbar / notification name
const VER = app.getVersion();
const gotLock = app.requestSingleInstanceLock({ version: VER });
if (!gotLock) {
  // Another copy is already running. If it is a different version it steps aside, so try once more shortly.
  if (process.argv.includes('--retried')) app.quit();
  else setTimeout(() => { app.relaunch({ args: process.argv.slice(1).concat('--retried') }); app.exit(0); }, 2500);
} else app.on('second-instance', (e, argv, cwd, data) => {
  if (data && data.version && data.version !== VER) { quitting = true; app.quit(); }   // an updated copy is starting
  else showWin();
});

app.whenReady().then(() => {
  if (!gotLock) return;
  Menu.setApplicationMenu(null);
  const startHidden = process.argv.includes('--hidden') && !!readSettings().tray;
  win = new BrowserWindow({
    width: 920, height: 620, minWidth: 780, minHeight: 540, title: 'ZenDNS', backgroundColor: '#121826', show: false, icon: iconPath,
    frame: false, // no native title bar: the window is one seamless surface, controls are drawn in the page
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile('index.html');
  win.once('ready-to-show', () => { if (!startHidden) win.show(); });
  const state = () => win.webContents.send('win-state', win.isMaximized());
  win.on('maximize', state); win.on('unmaximize', state);
  // Closing the window either hides it to the tray or quits, depending on the setting.
  win.on('close', e => { if (!quitting && readSettings().tray) { e.preventDefault(); win.hide(); } });
  ipcMain.on('win', (e, a) => {
    if (e.sender !== win.webContents) return;
    if (a === 'min') win.minimize();
    else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
    else if (a === 'close') win.close();
  });

  tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 32, height: 32 }));
  tray.setToolTip('ZenDNS');
  tray.on('click', showWin);
  buildTray();
});
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => app.quit());

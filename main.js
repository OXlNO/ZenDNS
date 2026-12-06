'use strict';

const { app, BrowserWindow, ipcMain, Menu, Tray, Notification, nativeImage, shell, dialog } = require('electron');
const { execFile } = require('child_process');
const dns = require('dns');
const net = require('net');
const path = require('path');
const fs = require('fs');
const https = require('https');
const S = require('./shared');
const probe = require('./dnsprobe');

const GITHUB = 'https://github.com/OXlNO/ZenDNS';
const RELEASES_API = 'https://api.github.com/repos/OXlNO/ZenDNS/releases/latest';
const TASK = 'ZenDNS';
const ALL = '__all__';
const REG4 = 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\';
const REG6 = 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip6\\Parameters\\Interfaces\\';
const UPDATE_EVERY = 6 * 60 * 60 * 1000;   // remember a check for six hours

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const ps = (cmd, timeout = 30000) => new Promise((ok, no) =>
  execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', "$ErrorActionPreference='Stop'; " + cmd],
    { windowsHide: true, timeout, maxBuffer: 4 * 1024 * 1024 },
    (e, out, err) => e ? no(new Error(String(err || e.message).trim().split('\n')[0])) : ok(String(out).trim())));

const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
const json = s => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const esc = s => String(s).replace(/'/g, "''");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const handle = (ch, fn) => ipcMain.handle(ch, async (_, ...a) => {
  try { return { ok: true, data: await fn(...a) }; }
  catch (e) { log('ERROR', ch, e.message); return { ok: false, error: e.message }; }
});

// ---------------------------------------------------------------------------
// Log file: %APPDATA%\ZenDNS\zendns.log
// ---------------------------------------------------------------------------
const logFile = () => path.join(app.getPath('userData'), 'zendns.log');
function log(...parts) {
  try {
    const f = logFile();
    if (fs.existsSync(f) && fs.statSync(f).size > 512 * 1024) fs.renameSync(f, f + '.old');
    fs.appendFileSync(f, new Date().toISOString() + '  ' + parts.join(' ') + '\r\n');
  } catch { /* logging must never break the app */ }
}

// ---------------------------------------------------------------------------
// Settings file: temp file + rename, one backup, recover from the backup
// ---------------------------------------------------------------------------
const statePath = () => path.join(app.getPath('userData'), 'zendns.json');

function writeAtomic(target, text) {
  const tmp = target + '.tmp';
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, text); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  if (fs.existsSync(target)) { try { fs.copyFileSync(target, target + '.bak'); } catch { } }
  fs.renameSync(tmp, target);
}

function readState() {
  const p = statePath();
  const tryRead = f => {
    const t = fs.readFileSync(f, 'utf8');
    if (!t.trim()) throw new Error('empty');
    const o = JSON.parse(t);
    if (!o || typeof o !== 'object') throw new Error('shape');
    return o;
  };
  try { return { data: tryRead(p), recovered: false, broken: false }; } catch { }
  try {
    const data = tryRead(p + '.bak');
    log('state file was unreadable, restored the backup copy');
    try { writeAtomic(p, JSON.stringify(data)); } catch { }
    return { data, recovered: true, broken: true };
  } catch { }
  return { data: {}, recovered: false, broken: fs.existsSync(p) };
}

const readData = () => readState().data;
const readSettings = () => readData().settings || {};

function saveData(mutate) {
  const cur = readData();
  mutate(cur);
  writeAtomic(statePath(), JSON.stringify(cur));
  return cur;
}

// ---------------------------------------------------------------------------
// Adapters. Virtual and VPN adapters are detected so "all adapters" can skip them.
// ---------------------------------------------------------------------------
const VIRTUAL_KEYWORDS = [
  'vmware', 'hyper-v', 'virtual', 'vethernet', 'virtualbox', 'tap-', 'tap adapter', 'tun',
  'wireguard', 'tailscale', 'zerotier', 'openvpn', 'wintun', 'loopback', 'npcap', 'bluetooth',
  'vpn', 'pseudo', 'teredo', 'isatap', '6to4', 'hamachi', 'radmin', 'softether', 'docker',
  'wan miniport', 'default switch', 'sangfor', 'fortinet', 'anyconnect', 'globalprotect',
  'clash', 'v2ray', 'xray', 'sing-box', 'wintun', 'nordlynx', 'protonvpn', 'mullvad'
];

// Adapters plus their current DNS state, read in a single PowerShell call.
// Doing it in one pass matters: every invocation costs the better part of a
// second just to start the shell, and the window cannot finish drawing until
// this resolves.
const ADAPTERS_PS = `
$ProgressPreference='SilentlyContinue'
$def=''
try { $def=[string](Get-NetRoute -AddressFamily IPv4 -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric,ifMetric | Select-Object -First 1).InterfaceAlias } catch {}
$hasDoh=[bool](Get-Command Get-DnsClientDohServerAddress -ErrorAction SilentlyContinue)
$list=@(Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Up' -and $_.ifType -ne 24 } | ForEach-Object {
  $isV=[bool]$_.Virtual
  if (-not $isV) { foreach ($k in @(${VIRTUAL_KEYWORDS.map(k => `'${k}'`).join(',')})) { if ($_.InterfaceDescription -match [regex]::Escape($k) -or $_.Name -match [regex]::Escape($k)) { $isV=$true; break } } }
  $n=[string]$_.Name
  $g=[string]$_.InterfaceGuid
  $v4=@((Get-DnsClientServerAddress -InterfaceAlias $n -AddressFamily IPv4 -ErrorAction SilentlyContinue).ServerAddresses)
  $v6=@((Get-DnsClientServerAddress -InterfaceAlias $n -AddressFamily IPv6 -ErrorAction SilentlyContinue).ServerAddresses)
  $m=[bool](Get-ItemProperty "${REG4}$g" -ErrorAction SilentlyContinue).NameServer
  $d=@()
  if ($hasDoh -and ($v4.Count + $v6.Count) -gt 0) {
    foreach ($ip in @($v4 + $v6)) { try { if ((Get-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction Stop).DohTemplate) { $d+=$ip } } catch {} }
  }
  [pscustomobject]@{ name=$n; desc=[string]$_.InterfaceDescription; guid=$g; virtual=$isV; def=($n -eq $def); v4=$v4; v6=$v6; m=$m; doh=$d }
})
@{ adapters=$list; def=$def } | ConvertTo-Json -Depth 5 -Compress`;

let cache = null;   // adapter list, filled once at start-up

const initP = ps(ADAPTERS_PS).then(s => {
  const o = json(s) || {};
  cache = arr(o.adapters);
  return { adapters: cache, def: String(o.def || '') };
});
initP.catch(() => { });

const adapters = async () => {
  const o = json(await ps(ADAPTERS_PS)) || {};
  cache = arr(o.adapters);
  return { adapters: cache, def: String(o.def || '') };
};

const physical = list => list.filter(a => !a.virtual);
const isVirtual = name => (cache || []).some(a => a.name === name && a.virtual);

// Which adapters does a selection mean? "__all__" = every real (non virtual) adapter.
async function targets(sel) {
  if (!cache) { try { await initP; } catch { } }
  if (!cache || !cache.length) { try { await adapters(); } catch { } }
  const list = cache || [];
  if (sel === ALL) {
    const real = physical(list);
    if (!real.length) throw new Error('No active network adapters.');
    return real.map(a => a.name);
  }
  if (!list.some(a => a.name === sel)) {
    try { await adapters(); } catch { }
    if (!(cache || []).some(a => a.name === sel)) throw new Error('Unknown network adapter.');
  }
  return [sel];
}

const aliasList = names => names.map(n => `'${esc(n)}'`).join(',');

// Read the DNS state of the given adapters in one PowerShell call.
const STATE_PS = names => `
$ProgressPreference='SilentlyContinue'
$out=@()
foreach ($x in @(${aliasList(names)})) {
  $ad=Get-NetAdapter -Name $x -ErrorAction SilentlyContinue
  if (-not $ad) { continue }
  $g=[string]$ad.InterfaceGuid
  $v4=@((Get-DnsClientServerAddress -InterfaceAlias $x -AddressFamily IPv4 -ErrorAction SilentlyContinue).ServerAddresses)
  $v6=@((Get-DnsClientServerAddress -InterfaceAlias $x -AddressFamily IPv6 -ErrorAction SilentlyContinue).ServerAddresses)
  $m=(Get-ItemProperty "${REG4}$g" -ErrorAction SilentlyContinue).NameServer
  $d=@()
  if (Get-Command Get-DnsClientDohServerAddress -ErrorAction SilentlyContinue) {
    foreach ($ip in @($v4 + $v6)) { try { if ((Get-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction Stop).DohTemplate) { $d+=$ip } } catch {} }
  }
  $out += [pscustomobject]@{ n=[string]$x; v4=$v4; v6=$v6; m=[bool]$m; doh=$d }
}
@($out) | ConvertTo-Json -Depth 5 -Compress`;

const readStateRows = async names => arr(json(await ps(STATE_PS(names))));

/** Turn the raw PowerShell rows into one description the window can draw. */
function aggregate(rows) {
  const list = arr(rows).filter(Boolean).map(r => {
    const servers = S.cleanServers([...arr(r.v4), ...arr(r.v6)]);
    return {
      name: String(r.n || ''),
      manual: !!r.m,
      servers,
      doh: S.cleanServers(arr(r.doh)),
      virtual: isVirtual(String(r.n || ''))
    };
  });
  if (!list.length) return { manual: false, servers: [], doh: [], mixed: false, adapters: [] };

  const union = S.cleanServers(list.flatMap(a => a.servers));
  const dohUnion = S.cleanServers(list.flatMap(a => a.doh));
  const signatures = new Set(list.map(a => (a.manual ? 'm:' : 'a:') + a.servers.join(',')));
  return {
    manual: list[0].manual,
    servers: union,
    doh: dohUnion,
    mixed: list.length > 1 && signatures.size > 1,
    adapters: list
  };
}

// ---------------------------------------------------------------------------
// Apply / reset
// ---------------------------------------------------------------------------
const DOH_CMD = 'Add-DnsClientDohServerAddress';

function applyBody(names, addrs, tpl, clear6, drop) {
  const dropList = S.cleanServers(arr(drop));
  return `
$ProgressPreference='SilentlyContinue'
$names=@(${aliasList(names)})
$addrs=@(${addrs.map(a => `'${a}'`).join(',')})
$tpl='${esc(tpl)}'
$clear6=$${clear6 ? 'true' : 'false'}
$drop=@(${dropList.map(a => `'${a}'`).join(',')})
if ($drop.Count -gt 0 -and (Get-Command Remove-DnsClientDohServerAddress -ErrorAction SilentlyContinue)) {
  foreach ($ip in $drop) { Remove-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction SilentlyContinue }
}
$prev=@()
foreach ($x in $names) {
  $ad=Get-NetAdapter -Name $x -ErrorAction Stop
  $g=[string]$ad.InterfaceGuid
  $prev += [pscustomobject]@{
    n=$x
    g=$g
    v4=@((Get-DnsClientServerAddress -InterfaceAlias $x -AddressFamily IPv4 -ErrorAction SilentlyContinue).ServerAddresses)
    v6=@((Get-DnsClientServerAddress -InterfaceAlias $x -AddressFamily IPv6 -ErrorAction SilentlyContinue).ServerAddresses)
    m=[bool](Get-ItemProperty "${REG4}$g" -ErrorAction SilentlyContinue).NameServer
  }
}
Set-DnsClientServerAddress -InterfaceAlias $names -ServerAddresses $addrs -ErrorAction Stop
if ($clear6) { foreach ($x in $names) { & netsh.exe interface ipv6 set dnsservers "name=$x" source=static address=none | Out-Null } }
$d='none'
if ($tpl -ne '') {
  if (Get-Command ${DOH_CMD} -ErrorAction SilentlyContinue) {
    $d='on'
    foreach ($ip in $addrs) {
      try { Add-DnsClientDohServerAddress -ServerAddress $ip -DohTemplate $tpl -AllowFallbackToUdp $false -AutoUpgrade $true -ErrorAction Stop | Out-Null }
      catch { $d='failed' }
    }
  } else { $d='unsupported' }
}
& ipconfig.exe /flushdns | Out-Null
$after=@()
foreach ($p in $prev) {
  $x=$p.n
  $g=$p.g
  if (-not $g) {
    $ad=Get-NetAdapter -Name $x -ErrorAction SilentlyContinue
    if (-not $ad) { continue }
    $g=[string]$ad.InterfaceGuid
  }
  $after += [pscustomobject]@{
    n=$x
    v4=@((Get-DnsClientServerAddress -InterfaceAlias $x -AddressFamily IPv4 -ErrorAction SilentlyContinue).ServerAddresses)
    v6=@((Get-DnsClientServerAddress -InterfaceAlias $x -AddressFamily IPv6 -ErrorAction SilentlyContinue).ServerAddresses)
    m=[bool](Get-ItemProperty "${REG4}$g" -ErrorAction SilentlyContinue).NameServer
  }
}
@{ prev=$prev; after=$after; doh=$d } | ConvertTo-Json -Depth 6 -Compress`;
}

async function runApply(names, addrs, tpl, clear6, drop) {
  const o = json(await ps(applyBody(names, addrs, tpl, clear6, drop), 45000)) || {};
  return { prev: arr(o.prev), after: arr(o.after), doh: o.doh || 'none' };
}

function restoreBody(prev) {
  return prev.map(p => {
    const n = esc(p.n);
    const list = S.cleanServers([...arr(p.v4), ...arr(p.v6)]);
    if (p.m && list.length) return `Set-DnsClientServerAddress -InterfaceAlias '${n}' -ServerAddresses (${list.map(i => `'${i}'`).join(',')}) -ErrorAction SilentlyContinue`;
    return `Set-DnsClientServerAddress -InterfaceAlias '${n}' -ResetServerAddresses -ErrorAction SilentlyContinue`;
  }).join('; ');
}

async function restore(prev, dohIps) {
  if (!prev.length) return;
  const drop = S.cleanServers(dohIps || []);
  const dropPs = drop.length
    ? `foreach ($ip in @(${drop.map(i => `'${i}'`).join(',')})) { Remove-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction SilentlyContinue }`
    : '';
  await ps(`$ProgressPreference='SilentlyContinue'; ${dropPs}; ${restoreBody(prev)}; & ipconfig.exe /flushdns | Out-Null; 'ok'`, 45000);
  log('restored previous DNS on ' + prev.map(p => p.n).join(', '));
}

const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const tcp = (host, port, ms) => new Promise((ok, no) => {
  const s = net.connect({ host, port });
  s.setTimeout(ms, () => { s.destroy(); no(new Error('timeout')); });
  s.on('connect', () => { s.destroy(); ok(); });
  s.on('error', () => { s.destroy(); no(new Error('error')); });
});

async function dnsWorks(server) {
  // A single probe against the server that was just configured. Waiting for the
  // OS resolver instead would stall on its own cache and the retry ladder, so
  // the whole check stays inside a couple of seconds.
  const name = probeName();
  const targets = server && S.isIPv4(server) ? [server] : null;
  try {
    if (targets) {
      const r = await probe.query(targets[0], name, 1, 1500);
      if (r && r.answers && r.answers.length) return true;
    }
  } catch { }
  // fall back to the system resolver for the case where the server does not
  // answer but the machine still has a working path out
  for (const wait of [150, 600]) {
    await sleep(wait);
    try { await within(dns.promises.lookup('www.microsoft.com'), 2000); return true; } catch { }
  }
  return false;
}
const hasInternet = () =>
  Promise.any(['1.1.1.1', '8.8.8.8', '9.9.9.9', '208.67.222.222'].map(ip => tcp(ip, 443, 2500))).then(() => true, () => false);

async function applyDns(sel, list, o = {}) {
  const addrs = S.cleanServers(arr(list));
  if (!addrs.length) throw new Error('Invalid DNS addresses.');
  if (addrs.length > 4) throw new Error('Too many DNS addresses.');
  const names = await targets(sel);
  const tpl = o.doh && S.isValidDoh(o.doh) ? String(o.doh).trim() : '';
  const includeV6 = !!o.includeV6;
  const clear6 = includeV6 && !addrs.some(S.isIPv6);
  const t0 = Date.now();

  const first = await runApply(names, addrs, tpl, clear6);
  const prev = first.prev;                       // kept untouched, so a rollback is always correct
  let r = first;
  let dohState = r.doh;
  let retried = false;

  // Windows or the network refused DoH: try once more without it, and say so.
  const retryWithoutDoh = async () => {
    log('DoH was refused, retrying without it');
    r = await runApply(names, addrs, '', clear6, addrs);
    dohState = 'retried';
    retried = true;
  };
  if (tpl && dohState === 'failed') await retryWithoutDoh();

  let state = aggregate(r.after);
  let rolledBack = false;
  let offline = false;

  // The check that decides whether to roll back is deliberately cheap: one
  // probe against the server that was just configured. Only when that fails
  // is the slower system-level check run, and it is run once, not twice.
  if (o.rollback !== false) {
    const alive = await dnsWorks(addrs.find(S.isIPv4));
    if (!alive) {
      if (!retried && tpl) {
        log('internet did not come back, retrying without DoH');
        await retryWithoutDoh();
        state = aggregate(r.after);
      }
      if (!(await dnsWorks(addrs.find(S.isIPv4))) && (await hasInternet())) {
        await restore(prev, addrs);
        state = aggregate(await readStateRows(names));
        rolledBack = true;
      } else if (!(await hasInternet())) {
        offline = true;   // the whole connection is down, so the DNS is not to blame
      }
    }
  }

  saveData(d => {
    d.dohApplied = S.cleanServers([...(arr(d.dohApplied)), ...(dohState === 'none' || dohState === 'retried' ? [] : addrs)]);
  });
  log(`apply [${addrs.join(', ')}] on ${names.join(', ')} -> ${state.servers.join(', ') || 'empty'}${dohState !== 'none' ? ' doh=' + dohState : ''} in ${Date.now() - t0} ms`);
  return { state, doh: dohState, retried, rolledBack, offline };
}

async function resetDns(sel) {
  const names = await targets(sel);
  const tracked = S.cleanServers(arr(readData().dohApplied));
  const current = aggregate(await readStateRows(names));
  const drop = S.cleanServers([...tracked, ...current.servers, ...current.doh]);
  const dropPs = drop.length
    ? `if (Get-Command Remove-DnsClientDohServerAddress -ErrorAction SilentlyContinue) { foreach ($ip in @(${drop.map(i => `'${i}'`).join(',')})) { Remove-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction SilentlyContinue } }`
    : '';
  await ps(`
$ProgressPreference='SilentlyContinue'
${dropPs}
foreach ($x in @(${aliasList(names)})) {
  $g=''
  try { $g=[string](Get-NetAdapter -Name $x).InterfaceGuid } catch {}
  Set-DnsClientServerAddress -InterfaceAlias $x -ResetServerAddresses -ErrorAction SilentlyContinue
  if ($g -ne '') {
    Remove-ItemProperty "${REG4}$g" -Name NameServer -ErrorAction SilentlyContinue
    Remove-ItemProperty "${REG6}$g" -Name NameServer -ErrorAction SilentlyContinue
  }
}
& ipconfig.exe /flushdns | Out-Null
'ok'`, 45000);
  saveData(d => { d.dohApplied = []; });
  const state = aggregate(await readStateRows(names));
  log(`reset to automatic on ${names.join(', ')}`);
  return state;
}

// ---------------------------------------------------------------------------
// Speed test.
//
// The measurement is made with a real UDP query straight to the server, using
// a name that the server has never seen. Node's dns.Resolver cannot be used
// here: it goes through the Windows resolver, whose cache answered the second
// and later lookups instantly, which made every server report the same ~1 ms.
//
// Each sample uses a different random address under sslip.io, a public
// wildcard domain, so the resolver has to do the full lookup every time.
// ---------------------------------------------------------------------------
// Three samples per address is enough for a median that is not thrown off by a
// single slow packet, and it finishes the whole list in about half the time
// five samples took. Taking the median also throws away the occasional
// first-sample cache hit, because one very fast value cannot move the middle
// of three.
const TEST_SAMPLES = 3;
const TEST_TIMEOUT = 2500;

/** A fresh name for every sample, so nothing is ever served from a cache. */
function freshProbeName() {
  const ip = [1, 2, 3, 1 + ((Math.random() * 253) | 0)].join('.');
  return ip + '.sslip.io';
}

/**
 * A name for the "is the DNS alive" check.
 *
 * This one is deliberately fixed rather than random: the check is about
 * whether the server answers at all, and a stable name lets the resolver's
 * own cache work in our favour instead of against us.
 */
function probeName() {
  return 'www.microsoft.com';
}

// ---------------------------------------------------------------------------
// Transparent DNS interception
//
// Some VPN and proxy clients (v2rayN, xray, Clash, WARP and friends) answer
// every DNS query locally, whatever address it was sent to. When that happens
// every "server" comes back in about the same one or two milliseconds, because
// the reply never left the machine, and the numbers say nothing about the
// servers themselves.
//
// Asking a reserved, unroutable address proves something answered. 192.0.2.0/24
// is TEST-NET-1: no device on the internet may answer it. But plenty of ISPs
// transparently proxy port 53, and that answers too, from further away and
// after forwarding the query on. So the answer alone is not enough to warn
// about: a local client replies in about a millisecond, an upstream proxy in
// tens of them, and only the first case makes the timings meaningless.
// ---------------------------------------------------------------------------
const TEST_NET = '192.0.2.1';
const LOCAL_INTERCEPT_MS = 12;
let interceptCache = null;
let interceptAt = 0;

async function dnsIntercepted() {
  if (interceptCache !== null && Date.now() - interceptAt < 60000) return interceptCache;
  const r = await probe.query(TEST_NET, freshProbeName(), 1, 2000);
  interceptCache = !!r.ok && r.ms != null && r.ms < LOCAL_INTERCEPT_MS;
  interceptAt = Date.now();
  if (interceptCache) log('DNS is answered locally in ' + Math.round(r.ms) + ' ms: a VPN or proxy is intercepting port 53');
  return interceptCache;
}

async function sampleIp(ip) {
  const v6 = String(ip).includes(':');
  const times = [];
  let lost = 0;
  for (let i = 0; i < TEST_SAMPLES; i++) {
    const name = freshProbeName();
    const t = process.hrtime.bigint();
    let ok = false;
    if (v6) {
      // The UDP socket used here is IPv4 only, so an IPv6 server is measured
      // through the system resolver instead.
      try {
        const r = new dns.promises.Resolver({ timeout: TEST_TIMEOUT, tries: 1 });
        r.setServers([ip]);
        await r.resolve4(name);
        ok = true;
      } catch { }
    } else {
      const res = await probe.query(ip, name, 1, TEST_TIMEOUT);
      ok = !!res.ok;
    }
    if (ok) times.push(Number(process.hrtime.bigint() - t) / 1e6);
    else lost++;
  }
  if (!times.length) return { ip, ms: null, jitter: null, loss: 100 };
  const sorted = [...times].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  // jitter is the average gap between neighbouring samples
  let jit = 0;
  for (let i = 1; i < times.length; i++) jit += Math.abs(times[i] - times[i - 1]);
  return {
    ip,
    ms: Math.max(1, Math.round(median)),
    jitter: times.length > 1 ? Math.round(jit / (times.length - 1)) : 0,
    loss: Math.round(lost / TEST_SAMPLES * 100)
  };
}

// ---------------------------------------------------------------------------
// Update check (the only network call the app makes on its own)
// ---------------------------------------------------------------------------
function httpsJson(url) {
  return new Promise((ok, no) => {
    const req = https.get(url, { headers: { 'User-Agent': 'ZenDNS/' + app.getVersion(), Accept: 'application/vnd.github+json' }, timeout: 12000 }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return ok(httpsJson(r.headers.location)); }
      if (r.statusCode !== 200) { r.resume(); return no(new Error('HTTP ' + r.statusCode)); }
      let d = '';
      r.setEncoding('utf8');
      r.on('data', c => d += c);
      r.on('end', () => { const o = json(d); o ? ok(o) : no(new Error('Bad answer')); });
    });
    req.on('timeout', () => { req.destroy(); no(new Error('timeout')); });
    req.on('error', no);
  });
}

async function checkUpdate(force) {
  const cur = app.getVersion();
  const saved = readData().update || {};
  if (!force && saved.at && Date.now() - saved.at < UPDATE_EVERY && saved.latest) {
    return { current: cur, latest: saved.latest, newer: S.compareVersions(saved.latest, cur) > 0, url: saved.url || GITHUB + '/releases', cached: true };
  }
  try {
    const rel = await httpsJson(RELEASES_API);
    const latest = String(rel.tag_name || rel.name || '').replace(/^v/i, '').trim();
    const url = String(rel.html_url || GITHUB + '/releases');
    if (!latest) throw new Error('No version in the release');
    saveData(d => { d.update = { at: Date.now(), latest, url }; });
    const newer = S.compareVersions(latest, cur) > 0;
    log('update check: current ' + cur + ', latest ' + latest + (newer ? ' (newer)' : ''));
    return { current: cur, latest, newer, url };
  } catch (e) {
    log('update check failed: ' + e.message);
    return { current: cur, latest: saved.latest || '', newer: false, url: GITHUB + '/releases', error: e.message };
  }
}

// Auto-update is used only when electron-updater is installed (installer build).
function tryAutoUpdate() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoDownload = true;
    autoUpdater.on('error', e => log('auto-update error: ' + (e && e.message)));
    autoUpdater.checkForUpdatesAndNotify().catch(() => { });
    log('electron-updater is available, automatic updates enabled');
  } catch { /* not installed - the manual check in Settings is used instead */ }
}

// ---------------------------------------------------------------------------
// Window, tray, single instance
// ---------------------------------------------------------------------------
let win = null;
let tray = null;
let quitting = false;
let caps = { doh: false, build: 0 };
let trayData = { labels: {}, msg: {}, favs: [], rollback: true, active: false };
const iconPath = path.join(__dirname, 'icon.png');

const showWin = () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); };
const refreshUi = () => { if (win && !win.isDestroyed()) win.webContents.send('refresh'); };
const notify = body => { if (body && Notification.isSupported()) new Notification({ title: 'ZenDNS', body, icon: iconPath }).show(); };
const fmt = (s, v = {}) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

// The tray always shows the same icon. It used to be greyed out whenever no
// DNS was applied, which read as "disabled" and was hard to pick out in a
// crowded notification area. A single 32 px image, rendered once, is plenty:
// Windows scales it down for the smaller DPI steps.
let trayIconCache = null;
function trayIcon() {
  if (trayIconCache) return trayIconCache;
  try {
    trayIconCache = nativeImage.createFromPath(iconPath).resize({ width: 32, height: 32, quality: 'best' });
  } catch {
    trayIconCache = nativeImage.createFromPath(iconPath);
  }
  return trayIconCache;
}

async function trayApply(f) {
  const M = trayData.msg;
  try {
    const r = await applyDns(ALL, f.ips, { rollback: trayData.rollback, doh: f.doh, includeV6: f.ips.some(S.isIPv6) });
    notify(r.rolledBack ? fmt(M.rolled, { n: f.name }) : r.offline ? M.offline : fmt(M.applied, { n: f.name }));
  } catch (e) { notify(fmt(M.failed, { e: e.message })); }
  refreshUi();
}
async function trayReset() {
  try { await resetDns(ALL); notify(trayData.msg.reset); }
  catch (e) { notify(fmt(trayData.msg.failed, { e: e.message })); }
  refreshUi();
}
async function trayFlush() {
  try { await new Promise((ok, no) => execFile('ipconfig.exe', ['/flushdns'], { windowsHide: true, timeout: 10000 }, e => e ? no(e) : ok())); notify(trayData.msg.flushed); }
  catch (e) { notify(fmt(trayData.msg.failed, { e: e.message })); }
}

function buildTray() {
  if (!tray) return;
  const L = trayData.labels;
  const favs = trayData.favs;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: L.open || 'Open ZenDNS', click: showWin },
    { type: 'separator' },
    {
      label: L.favs || 'Favorites', submenu: favs.length
        ? favs.map(f => ({ label: f.name, click: () => trayApply(f) }))
        : [{ label: L.noFavs || 'No favorites yet', enabled: false }]
    },
    { label: L.auto || 'Use automatic DNS', click: trayReset },
    { label: L.flush || 'Flush DNS cache', click: trayFlush },
    { type: 'separator' },
    { label: L.quit || 'Quit', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.setImage(trayIcon());
  // the tooltip stays plain so the taskbar hover shows only the app name
  tray.setToolTip('ZenDNS');
}

ipcMain.on('tray', (e, d) => {
  if (!win || e.sender !== win.webContents || !d) return;
  const str = (o, n = 120) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.slice(0, n)]));
  trayData = {
    labels: str(d.labels), msg: str(d.msg, 240), rollback: d.rollback !== false,
    active: !!d.active, name: typeof d.name === 'string' ? d.name.slice(0, 60) : '',
    favs: arr(d.favs).filter(f => f && typeof f.name === 'string' && arr(f.ips).length && arr(f.ips).every(S.isIP))
      .slice(0, 30).map(f => ({ name: f.name.slice(0, 40), ips: S.cleanServers(f.ips).slice(0, 4), doh: f.doh && S.isValidDoh(f.doh) ? f.doh : null }))
  };
  buildTray();
});

// ---------------------------------------------------------------------------
// Start with Windows. Administrator rights mean a scheduled task, not a Run entry.
// ---------------------------------------------------------------------------
const launchCmd = () => {
  const hide = !!readSettings().tray;      // only start hidden when the tray is on
  const args = hide ? '--hidden' : '';
  return app.isPackaged
    ? { exe: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args }
    : { exe: process.execPath, args: `"${app.getAppPath()}"${args ? ' ' + args : ''}` };
};
const startupState = async () => (await ps(`[bool](Get-ScheduledTask -TaskName '${TASK}' -ErrorAction SilentlyContinue)`, 15000)) === 'True';

// ---------------------------------------------------------------------------
// IPC
// ---------------------------------------------------------------------------
handle('init', async () => {
  const o = await initP;
  const def = o.def && o.adapters.some(a => a.name === o.def && !a.virtual) ? o.def : (physical(o.adapters)[0] || {}).name || '';
  const sel = def || (physical(o.adapters).length ? ALL : '');
  let state = null;
  if (sel) {
    // The DNS state already came back with the adapter list, so there is no
    // second round trip here.
    const names = sel === ALL ? physical(o.adapters).map(a => a.name) : [sel];
    const rows = o.adapters
      .filter(a => names.includes(a.name))
      .map(a => ({ n: a.name, v4: arr(a.v4), v6: arr(a.v6), m: !!a.m, doh: arr(a.doh) }));
    try { state = aggregate(rows); } catch { }
  }
  return { adapters: o.adapters, def, sel, state, caps };
});
handle('version', () => app.getVersion());
handle('caps', () => caps);
handle('github', () => shell.openExternal(GITHUB));
// Only https links to the project's own pages are allowed through, so a value
// that somehow got tampered with cannot open an arbitrary address.
const ALLOWED_HOSTS = /^([\w-]+\.)?(github\.com|zendns\.ir)$/i;
handle('openExternal', url => {
  let u;
  try { u = new URL(String(url)); } catch { throw new Error('Invalid link.'); }
  if (u.protocol !== 'https:' || !ALLOWED_HOSTS.test(u.hostname)) throw new Error('Blocked link.');
  return shell.openExternal(u.toString());
});
handle('adapters', adapters);
handle('state', async sel => aggregate(await readStateRows(await targets(sel))));
handle('apply', (sel, list, o) => applyDns(sel, list, o || {}));
handle('reset', sel => resetDns(sel));
handle('flush', () => new Promise((ok, no) =>
  execFile('ipconfig.exe', ['/flushdns'], { windowsHide: true, timeout: 10000 }, e => e ? no(new Error(e.message)) : ok(true))));
handle('test', async ips => {
  const list = S.cleanServers(arr(ips)).slice(0, 4);
  if (!list.length) throw new Error('Invalid address.');
  // A local interceptor answers for every server, so the timing has to be
  // flagged as unreliable rather than presented as a real measurement.
  const intercepted = await dnsIntercepted();
  const rows = await Promise.all(list.map(sampleIp));
  const alive = rows.filter(r => r.ms != null).sort((a, b) => a.ms - b.ms);
  if (!alive.length) return { ms: null, jitter: null, loss: 100, ip: list[0], ips: rows, intercepted };
  const best = alive[0];
  return { ms: best.ms, jitter: best.jitter, loss: best.loss, ip: best.ip, ips: rows, intercepted };
});

// "Leak test": which servers answer right now, and which resolver the outside world sees.
handle('leak', async sel => {
  const state = aggregate(await readStateRows(await targets(sel)));
  const configured = state.servers;

  // Which of the configured servers actually answer? A raw query to each one
  // proves it is really in charge, rather than just listed in the settings.
  const answers = await Promise.all(configured.map(async ip => {
    const t = process.hrtime.bigint();
    if (String(ip).includes(':')) {
      try {
        const r = new dns.promises.Resolver({ timeout: 2500, tries: 1 });
        r.setServers([ip]);
        await r.resolve4('example.com');
        return { ip, ok: true, ms: Math.round(Number(process.hrtime.bigint() - t) / 1e6) };
      } catch { return { ip, ok: false, ms: null }; }
    }
    const res = await probe.query(ip, 'example.com', 1, 2500);
    return { ip, ok: !!res.ok, ms: res.ms == null ? null : Math.round(res.ms) };
  }));

  // What the rest of the internet sees as our resolver.
  //
  // The lookup has to be sent through the server we configured, not through
  // the system resolver. Sending it through the system resolver meant the
  // answer came from the internet provider's own resolver, which reported
  // that provider's address and made a perfectly good setup look like a leak.
  let egress = [];
  let egressChecked = false;
  const probeServers = configured.filter(ip => !String(ip).includes(':'));
  const via = probeServers.length ? probeServers : S.cleanServers(dns.getServers());
  for (const ip of via) {
    try {
      const res = await probe.query(ip, 'o-o.myaddr.l.google.com', 16, 3000);
      const found = res.answers.map(a => String(a).replace(/"/g, '').trim()).filter(S.isIP);
      if (found.length) { egress = found; egressChecked = true; break; }
    } catch { }
  }
  if (!egressChecked) {
    // Fall back to the system resolver so the dialog can still say something.
    try {
      const r = new dns.promises.Resolver({ timeout: 2500, tries: 1 });
      const sys = S.cleanServers(dns.getServers());
      if (sys.length) r.setServers(sys);
      const txt = await r.resolveTxt('o-o.myaddr.l.google.com');
      egress = txt.map(parts => parts.join('').replace(/"/g, '').trim()).filter(S.isIP);
      egressChecked = egress.length > 0;
    } catch (e) { log('leak: egress lookup failed: ' + e.message); }
  }

  log('leak test: ' + configured.join(', ') + ' | seen as ' + (egress.join(', ') || 'unknown'));
  return { configured, answers, egress, checked: egressChecked, mixed: state.mixed };
});

handle('resetnet', async () => {
  log('network reset requested');
  const out = await ps(`
$ProgressPreference='SilentlyContinue'
& ipconfig.exe /flushdns | Out-Null
& netsh.exe winsock reset | Out-Null
& netsh.exe int ip reset | Out-Null
'ok'`, 60000);
  log('network reset done: ' + out);
  return { restart: true };
});

handle('update', force => checkUpdate(!!force));
handle('net', () => hasInternet());
handle('openlog', async () => {
  const f = logFile();
  try { if (!fs.existsSync(f)) fs.writeFileSync(f, ''); await shell.openPath(f); return f; }
  catch (e) { throw new Error('Could not open the log file: ' + e.message); }
});
handle('opengithub', () => shell.openExternal(GITHUB));

// --- storage ---------------------------------------------------------------
handle('load', async () => {
  const st = readState();
  const d = st.data;
  return {
    custom: arr(d.custom).filter(p => p && typeof p.name === 'string' && arr(p.ips).length && arr(p.ips).every(S.isIP)),
    favs: arr(d.favs).filter(x => typeof x === 'string'),
    settings: d.settings || null,
    recovered: st.recovered,
    broken: st.broken
  };
});

handle('save', async d => {
  saveData(cur => {
    if (d && d.custom) {
      cur.custom = arr(d.custom)
        .filter(p => p && typeof p.name === 'string' && arr(p.ips).length && arr(p.ips).length <= 4 && arr(p.ips).every(S.isIP))
        .slice(0, 200)
        .map(p => ({
          id: String(p.id || 'c' + Date.now()),
          name: String(p.name).slice(0, 40),
          cat: 'Custom',
          ips: S.cleanServers(p.ips).slice(0, 4),
          doh: p.doh && S.isValidDoh(p.doh) ? p.doh : null,
          custom: true
        }));
    }
    if (d && d.favs) cur.favs = arr(d.favs).filter(x => typeof x === 'string').slice(0, 200);
    if (d && d.settings) {
      const s = d.settings;
      cur.settings = {
        theme: ['dark', 'light', 'system'].includes(s.theme) ? s.theme : 'dark',
        accent: typeof s.accent === 'string' ? s.accent.slice(0, 20) : 'violet',
        lang: s.lang === 'fa' ? 'fa' : 'en',
        density: s.density === 'compact' ? 'compact' : 'comfortable',
        auto: !!s.auto, v6: !!s.v6, rollback: s.rollback !== false,
        doh: !!s.doh, tray: !!s.tray, motion: s.motion !== false
      };
    }
  });
  return true;
});

// --- export / import ------------------------------------------------------
handle('export', async () => {
  const d = readData();
  const payload = {
    app: 'ZenDNS', kind: 'dns-list', version: 1,
    exported: new Date().toISOString(),
    custom: arr(d.custom), favs: arr(d.favs)
  };
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Export your DNS list',
    defaultPath: path.join(app.getPath('documents'), 'zendns-list.json'),
    filters: [{ name: 'JSON', extensions: ['json'] }]
  });
  if (canceled || !filePath) return { canceled: true };
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2));
  log('exported list to ' + filePath);
  return { path: filePath, custom: payload.custom.length, favs: payload.favs.length };
});

handle('import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: 'Import a DNS list',
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }]
  });
  if (canceled || !filePaths || !filePaths.length) return { canceled: true };
  let o;
  try { o = json(fs.readFileSync(filePaths[0], 'utf8')); } catch { throw new Error('That file is not valid JSON.'); }
  if (!o || typeof o !== 'object') throw new Error('That file is not a ZenDNS list.');
  const incoming = arr(o.custom)
    .filter(p => p && typeof p.name === 'string' && arr(p.ips).length && arr(p.ips).length <= 4 && arr(p.ips).every(S.isIP))
    .map(p => ({
      id: String(p.id || 'c' + Date.now() + Math.random().toString(36).slice(2, 6)),
      name: String(p.name).slice(0, 40), cat: 'Custom',
      ips: S.cleanServers(p.ips).slice(0, 4),
      doh: p.doh && S.isValidDoh(p.doh) ? p.doh : null, custom: true
    }));
  const favs = arr(o.favs).filter(x => typeof x === 'string');
  if (!incoming.length && !favs.length) throw new Error('That file has no servers or favorites in it.');
  const out = saveData(cur => {
    const seen = new Set(arr(cur.custom).map(p => p.ips.join(',')));
    const merged = arr(cur.custom).slice();
    for (const p of incoming) { if (!seen.has(p.ips.join(','))) { merged.push(p); seen.add(p.ips.join(',')); } }
    cur.custom = merged.slice(0, 200);
    cur.favs = [...new Set([...arr(cur.favs), ...favs])].slice(0, 200);
  });
  log('imported ' + incoming.length + ' servers from ' + filePaths[0]);
  return { custom: arr(out.custom).length, favs: arr(out.favs).length };
});

// --- start with Windows ---------------------------------------------------
handle('startup:get', startupState);
handle('startup:set', async on => {
  if (on) {
    const { exe, args } = launchCmd();
    await ps(`$a=New-ScheduledTaskAction -Execute '${esc(exe)}' -Argument '${esc(args)}'; ` +
      `$u=[Security.Principal.WindowsIdentity]::GetCurrent().Name; $t=New-ScheduledTaskTrigger -AtLogOn -User $u; $t.Delay='PT10S'; ` +
      `$p=New-ScheduledTaskPrincipal -UserId $u -LogonType Interactive -RunLevel Highest; ` +
      `$s=New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero); ` +
      `Register-ScheduledTask -TaskName '${TASK}' -Action $a -Trigger $t -Principal $p -Settings $s -Force | Out-Null`, 30000);
    log('start with Windows enabled');
  } else {
    await ps(`Unregister-ScheduledTask -TaskName '${TASK}' -Confirm:$false -ErrorAction SilentlyContinue`, 15000);
    log('start with Windows disabled');
  }
  return startupState();
});

// Re-register the task when the tray setting changes, so "start hidden" stays correct.
ipcMain.on('startup:refresh', async () => {
  try { if (await startupState()) { const { exe, args } = launchCmd(); await ps(`$a=New-ScheduledTaskAction -Execute '${esc(exe)}' -Argument '${esc(args)}'; Set-ScheduledTask -TaskName '${TASK}' -Action $a | Out-Null`, 20000); } } catch { }
});

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
app.setAppUserModelId('ZenDNS');
const VER = app.getVersion();
const gotLock = app.requestSingleInstanceLock({ version: VER });
if (!gotLock) {
  if (process.argv.includes('--retried')) app.quit();
  else setTimeout(() => { app.relaunch({ args: process.argv.slice(1).concat('--retried') }); app.exit(0); }, 2500);
} else app.on('second-instance', (e, argv, cwd, data) => {
  if (data && data.version && data.version !== VER) { quitting = true; app.quit(); }
  else showWin();
});

function savedBounds() {
  const w = readData().win;
  if (!w || !Number.isFinite(w.width) || !Number.isFinite(w.height)) return null;
  return {
    width: Math.max(880, Math.min(2400, Math.round(w.width))),
    height: Math.max(600, Math.min(1600, Math.round(w.height))),
    x: Number.isFinite(w.x) ? Math.round(w.x) : undefined,
    y: Number.isFinite(w.y) ? Math.round(w.y) : undefined,
    max: !!w.max
  };
}

let saveTimer = null;
function rememberWindow() {
  if (!win || win.isDestroyed()) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (!win || win.isDestroyed()) return;
    const b = win.getNormalBounds ? win.getNormalBounds() : win.getBounds();
    saveData(d => { d.win = { x: b.x, y: b.y, width: b.width, height: b.height, max: win.isMaximized() }; });
  }, 500);
}

app.whenReady().then(async () => {
  if (!gotLock) return;
  Menu.setApplicationMenu(null);

  const b = savedBounds() || { width: 1000, height: 700 };
  const startHidden = process.argv.includes('--hidden') && !!readSettings().tray;

  win = new BrowserWindow({
    width: b.width, height: b.height, x: b.x, y: b.y,
    minWidth: 880, minHeight: 600,
    title: 'ZenDNS',
    backgroundColor: '#00000000',
    transparent: true,          // lets the window itself have rounded corners
    frame: false,               // the title bar is drawn inside the page
    roundedCorners: true,
    hasShadow: true,
    show: false,
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  win.loadFile('index.html');
  win.once('ready-to-show', () => {
    if (b.max) win.maximize();
    if (!startHidden) win.show();
  });

  const sendState = () => { if (win && !win.isDestroyed()) win.webContents.send('win-state', win.isMaximized()); };
  win.on('maximize', sendState);
  win.on('unmaximize', sendState);
  win.on('resize', rememberWindow);
  win.on('move', rememberWindow);
  win.on('close', e => {
    rememberWindow();
    if (!quitting && readSettings().tray) { e.preventDefault(); win.hide(); }
  });

  ipcMain.on('win', (e, a) => {
    if (e.sender !== win.webContents) return;
    if (a === 'min') win.minimize();
    else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
    else if (a === 'close') win.close();
  });

  // DoH support: Windows 11 (build 22000+) with the DNS client cmdlets.
  try {
    const o = json(await ps(`$b=[Environment]::OSVersion.Version; @{build=$b.Build; cmd=[bool](Get-Command ${DOH_CMD} -ErrorAction SilentlyContinue)} | ConvertTo-Json -Compress`, 20000)) || {};
    caps = { build: Number(o.build) || 0, doh: !!o.cmd && Number(o.build) >= 22000 };
  } catch { caps = { build: 0, doh: false }; }
  log('started v' + VER + ' build ' + caps.build + ' doh=' + caps.doh);

  tray = new Tray(trayIcon());
  tray.setToolTip('ZenDNS');
  tray.on('click', showWin);
  buildTray();

  tryAutoUpdate();
  checkUpdate(false).then(u => { if (win && !win.isDestroyed()) win.webContents.send('update-state', u); }).catch(() => { });
});

app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => app.quit());

const IC = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  cloud: '<path d="M7.5 18a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.6 1.47A3.75 3.75 0 0 1 17 18z"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',
  lockcheck: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M9.5 15.5l1.7 1.7 3.3-3.4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
  plane: '<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14L21 3"/>',
  gamepad: '<rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7 10.5v4M5 12.5h4M16 11h.01M18 14h.01"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  sliders: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>',
  dash: '<path d="M7 12h10"/>',
  dots: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
  family: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.4"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M15 15.2a4.5 4.5 0 0 1 5.5 3.8"/>',
  server: '<rect x="3.5" y="4" width="17" height="6.5" rx="2"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="2"/><path d="M7.5 7.2h.01M7.5 16.8h.01"/>',
  eyeoff: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M4 4l16 16"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
  rocket: '<path d="M14 4c3-.5 5.5-.3 6 .2.5.5.7 3-.2 6l-6.3 6.3-4-4z"/><path d="M9.7 12.3L6 13l-2 3 4 .5M11.7 14.3L11 18l-3 2-.5-4"/><circle cx="15.5" cy="8.5" r="1.3"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>',
  wave: '<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>',
  hex: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 9.5v5M9.8 10.8l4.4 2.4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  layers: '<path d="M12 4l9 5-9 5-9-5z"/><path d="M3 14l9 5 9-5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 12.5a9.5 9.5 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 19.5h.01"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19l8-8"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-1 5 4 11M15 4l1 5-4 11"/>',
  network: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M12 7.2v4.3M12 11.5l-5.5 5M12 11.5l5.5 5"/>',
  cloudcheck: '<path d="M7.5 18a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.6 1.47A3.75 3.75 0 0 1 17 18z"/><path d="M10 13.5l1.7 1.7 3-3.2"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.5 2 2 3.5 2s2.5-.5 3.5-2M9 9.5h.01M15 9.5h.01"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  wind: '<path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3M3 19h7"/>',
  shieldoff: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M4 4l16 16"/>',
  funnel: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18V6H3zM12 6v14M12 6c-1-3-5-3-4-.5M12 6c1-3 5-3 4-.5"/>',
  megaphone: '<path d="M4 10v4h3l8 4V6L7 10zM18 9a4 4 0 0 1 0 6"/>',
  eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  flag: '<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  wmin: '<path d="M7 12h10"/>',
  wmax: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.8"/>',
  wrestore: '<rect x="5.5" y="8.5" width="10" height="10" rx="1.8"/><path d="M8.5 8.5V7a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 18.5 7v7a1.5 1.5 0 0 1-1.5 1.5h-1.5"/>',
  wclose: '<path d="M7 7l10 10M17 7L7 17"/>',
  auto: '<g class="spin" fill="none" stroke="url(#gradAcc)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.25 9.18A8.25 8.25 0 0 1 19.75 9.18"/><path d="M20.6 6.83L19.75 9.18 17.59 7.93"/><path d="M19.75 14.82A8.25 8.25 0 0 1 4.25 14.82"/><path d="M3.4 17.17L4.25 14.82 6.41 16.07"/></g><path d="M12 7.5l1.3 3.2L16.5 12l-3.2 1.3L12 16.5l-1.3-3.2L7.5 12l3.2-1.3z" fill="url(#gradAcc)" stroke="none"/>'
};
const icon = (n, s = 20) => {
  const w = document.createElement('span');
  w.innerHTML = `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;
  return w.firstChild;
};

const BUILTIN = [
  // Global
  { id: 'google', name: 'Google Public DNS', cat: 'Global', game: 1, ic: 'globe', c: '#6ea8fe', ips: ['8.8.8.8', '8.8.4.4'], v6: ['2001:4860:4860::8888', '2001:4860:4860::8844'] },
  { id: 'cloudflare', name: 'Cloudflare', cat: 'Global', game: 1, ic: 'cloud', c: '#f6a04d', ips: ['1.1.1.1', '1.0.0.1'], v6: ['2606:4700:4700::1111', '2606:4700:4700::1001'] },
  { id: 'opendns', name: 'OpenDNS', cat: 'Global', ic: 'umbrella', c: '#f2b23a', ips: ['208.67.222.222', '208.67.220.220'] },
  { id: 'comodo', name: 'Comodo Secure DNS', cat: 'Global', ic: 'lockcheck', c: '#58c9a0', ips: ['8.26.56.26', '8.20.247.20'] },
  { id: 'level3', name: 'Level3 (Lumen)', cat: 'Global', game: 1, ic: 'layers', c: '#8ab4f8', ips: ['4.2.2.1', '4.2.2.2'] },
  { id: 'verisign', name: 'Verisign Public DNS', cat: 'Global', ic: 'compass', c: '#7dd3c0', ips: ['64.6.64.6', '64.6.65.6'] },
  { id: 'neustar', name: 'Neustar UltraDNS', cat: 'Global', ic: 'hex', c: '#c4a6ff', ips: ['156.154.70.1', '156.154.71.1'] },
  { id: 'controld', name: 'Control D', cat: 'Global', game: 1, ic: 'rocket', c: '#ff8fb1', ips: ['76.76.2.0', '76.76.10.0'] },
  { id: 'dnssb', name: 'DNS.SB', cat: 'Global', ic: 'network', c: '#6ee7d8', ips: ['185.222.222.222', '45.11.45.11'] },
  { id: 'yandex', name: 'Yandex DNS', cat: 'Global', ic: 'target', c: '#ff7b7b', ips: ['77.88.8.8', '77.88.8.1'] },
  { id: 'dyn', name: 'Oracle Dyn', cat: 'Global', ic: 'wave', c: '#6fd0ff', ips: ['216.146.35.35', '216.146.36.36'] },
  { id: 'quad101', name: 'Quad101', cat: 'Global', ic: 'cpu', c: '#ffb86b', ips: ['101.101.101.101', '101.102.103.104'] },
  { id: 'he', name: 'Hurricane Electric', cat: 'Global', ic: 'wind', c: '#7fb8ff', ips: ['74.82.42.42'] },
  { id: 'quad9u', name: 'Quad9 Unfiltered', cat: 'Global', ic: 'shieldoff', c: '#c9a8ff', ips: ['9.9.9.10', '149.112.112.10'] },
  { id: 'adguardnf', name: 'AdGuard Non-filtering', cat: 'Global', ic: 'funnel', c: '#8fdc9f', ips: ['94.140.14.140', '94.140.14.141'] },
  { id: 'freedns', name: 'FreeDNS', cat: 'Global', ic: 'gift', c: '#ff9b7a', ips: ['37.235.1.174', '37.235.1.177'] },
  // Privacy & safety
  { id: 'uncensored', name: 'UncensoredDNS', cat: 'Privacy', ic: 'megaphone', c: '#ffb347', ips: ['91.239.100.100', '89.233.43.71'] },
  { id: 'dnswatch', name: 'DNS.WATCH', cat: 'Privacy', ic: 'eye', c: '#70d6ff', ips: ['84.200.69.80', '84.200.70.40'] },
  { id: 'safedns', name: 'SafeDNS', cat: 'Privacy', ic: 'lock', c: '#9ad17a', ips: ['195.46.39.39', '195.46.39.40'] },
  { id: 'cznic', name: 'CZ.NIC ODVR', cat: 'Privacy', ic: 'flag', c: '#ff7f9f', ips: ['193.17.47.1', '185.43.135.1'] },
  { id: 'quad9', name: 'Quad9', cat: 'Privacy', ic: 'shield', c: '#b392f0', ips: ['9.9.9.9', '149.112.112.112'], v6: ['2620:fe::fe', '2620:fe::9'] },
  { id: 'adguard', name: 'AdGuard DNS', cat: 'Privacy', ic: 'ban', c: '#68d391', ips: ['94.140.14.14', '94.140.15.15'] },
  { id: 'adguardfam', name: 'AdGuard Family', cat: 'Privacy', ic: 'family', c: '#7be08f', ips: ['94.140.14.15', '94.140.15.16'] },
  { id: 'cleanbrowsing', name: 'CleanBrowsing Security', cat: 'Privacy', ic: 'sparkle', c: '#6cc3e8', ips: ['185.228.168.9', '185.228.169.9'] },
  { id: 'cbfamily', name: 'CleanBrowsing Family', cat: 'Privacy', ic: 'heart', c: '#ff8aa8', ips: ['185.228.168.168', '185.228.169.168'] },
  { id: 'cfmalware', name: 'Cloudflare Security', cat: 'Privacy', ic: 'cloudcheck', c: '#f6a04d', ips: ['1.1.1.2', '1.0.0.2'] },
  { id: 'cffamily', name: 'Cloudflare Family', cat: 'Privacy', ic: 'smile', c: '#ffc857', ips: ['1.1.1.3', '1.0.0.3'] },
  { id: 'opendnsfam', name: 'OpenDNS FamilyShield', cat: 'Privacy', ic: 'home', c: '#f2b23a', ips: ['208.67.222.123', '208.67.220.123'] },
  { id: 'alternate', name: 'Alternate DNS', cat: 'Privacy', ic: 'eyeoff', c: '#9fe0a8', ips: ['76.76.19.19', '76.223.122.150'] },
  { id: 'dns0', name: 'DNS0.EU', cat: 'Privacy', ic: 'leaf', c: '#7ddc9a', ips: ['193.110.81.0', '185.253.5.0'] },
  // Regional (Iran)
  { id: 'shecan', name: 'Shecan', cat: 'Regional', ic: 'key', c: '#f2c94c', ips: ['178.22.122.100', '185.51.200.2'] },
  { id: '403', name: '403.online', cat: 'Regional', ic: 'unlock', c: '#ef8a7a', ips: ['10.202.10.202', '10.202.10.102'] },
  { id: 'begzar', name: 'Begzar', cat: 'Regional', ic: 'plane', c: '#5fd8c4', ips: ['185.55.226.26', '185.55.225.25'] },
  { id: 'radar', name: 'Radar Game', cat: 'Regional', game: 1, ic: 'gamepad', c: '#e879b9', ips: ['10.202.10.10', '10.202.10.11'] },
  { id: 'electro', name: 'Electro', cat: 'Regional', game: 1, ic: 'bolt', c: '#ffd54a', ips: ['78.157.42.100', '78.157.42.101'] },
  { id: 'pishgaman', name: 'Pishgaman', cat: 'Regional', ic: 'wifi', c: '#79d9e8', ips: ['5.202.100.100', '5.202.100.101'] },
  { id: 'shatel', name: 'Shatel', cat: 'Regional', ic: 'gem', c: '#ff9ec7', ips: ['85.15.1.14', '85.15.1.15'] }
];
// "Gaming" is a filter (p.game), not a category on the provider itself.
const CATS = ['All', 'Global', 'Privacy', 'Regional', 'Gaming', 'Custom'];
const inCat = (p, c) => c === 'All' || (c === 'Gaming' ? !!p.game : p.cat === c);
// accent name -> [main, second] (second color is used for gradients)
const ACC = {
  jade: ['#5fd4b0', '#5fa8ff'], sky: ['#6cb6ff', '#a78bfa'], violet: ['#b392f0', '#ff8ad1'], amber: ['#f0b95f', '#ff7a7a'],
  rose: ['#ff7a9c', '#ffb36b'], coral: ['#ff8a65', '#ffd166'], lime: ['#a3e635', '#34d399'], cyan: ['#22d3ee', '#818cf8'],
  indigo: ['#818cf8', '#c084fc'], pink: ['#f472b6', '#a78bfa']
};
const ALL = '__all__';
const S = {
  q: '',
  adapters: [], adapter: null, custom: [], cur: null, res: {}, cat: 'All', testing: false, ready: false,
  set: { theme: 'dark', accent: 'indigo', lang: 'en', auto: false, v6: false }
};

const $ = s => document.querySelector(s);
const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; k.flat().forEach(x => e.append(x)); return e; };
const t = (k, v = {}) => { let s = T[S.set.lang][k] ?? T.en[k] ?? k; for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
const all = () => [...BUILTIN, ...S.custom];
const meta = p => ({ ic: p.ic || 'star', c: p.c || '#9aa7c2' });
const call = async p => { const r = await p; if (!r.ok) throw new Error(r.error); return r.data; };
const validIp = s => /^(\d{1,3}\.){3}\d{1,3}$/.test(s) ? s.split('.').every(n => +n < 256) : /^[0-9a-f:]+$/i.test(s) && s.includes(':');
const servers = p => [...p.ips, ...(S.set.v6 && p.v6 ? p.v6 : [])];
const activeProv = () => S.cur && S.cur.manual ? all().find(p => p.ips.every(ip => S.cur.servers.includes(ip))) : null;
const persist = () => { if (S.ready) zen.save({ custom: S.custom, settings: S.set }); };

let tt;
function toast(m, bad) {
  const x = $('#toast'); x.textContent = m; x.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(tt); tt = setTimeout(() => x.className = '', 4500);
}

function paintHero() {
  const o = $('#orb'), L = $('#orbLetter'), H = $('#heroTitle'), sub = $('#heroSub');
  const set = (cls, ic, c) => { o.className = 'orb ' + cls; o.style.setProperty('--c', c || ''); L.replaceChildren(icon(ic, ic === 'auto' ? 42 : 30)); };
  if (!S.adapter) { set('', 'dash'); H.textContent = t('noAdapter'); sub.textContent = t('noAdapterSub'); sub.style.direction = 'inherit'; return; }
  sub.style.direction = '';
  if (!S.cur) { set('', 'dots'); H.textContent = t('reading'); sub.textContent = ''; return; }
  if (S.cur.manual) {
    const m = activeProv(), mt = m ? meta(m) : { ic: 'sliders', c: '#9aa7c2' };
    set('on', mt.ic, mt.c); H.textContent = m ? m.name : t('customDns');
  } else { set('auto', 'auto'); H.textContent = t('autoDns'); }
  sub.textContent = S.cur.servers.length ? S.cur.servers.join(', ') : t('routerProvided');
}

function paintChips() {
  const c = $('#chips'); c.replaceChildren();
  CATS.forEach(n => {
    const b = el('button', '', t(n)); b.setAttribute('aria-pressed', n === S.cat);
    b.onclick = () => { S.cat = n; paintChips(); paintList(); };
    c.append(b);
  });
}

function paintList() {
  const ul = $('#list'); ul.replaceChildren();
  const q = S.q.trim().toLowerCase();
  const hay = p => [p.name, ...p.ips, ...(p.v6 || []), p.custom ? t('ownServer') : t('n.' + p.id)].join(' ').toLowerCase();
  let items = all().filter(p => inCat(p, S.cat) && (!q || hay(p).includes(q)));
  if (!items.length) { ul.append(el('li', 'empty', t(q || S.cat !== 'Custom' ? 'noResults' : 'emptyCustom'))); return; }
  if (Object.keys(S.res).length && !S.testing) items = [...items].sort((a, b) => (S.res[a.id] ?? 1e9) - (S.res[b.id] ?? 1e9));
  const best = !S.testing ? Object.entries(S.res).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1])[0]?.[0] : null;
  const act = activeProv()?.id;
  items.forEach(p => {
    const r = S.res[p.id], mt = meta(p);
    const row = el('li', 'row' + (p.id === act ? ' active' : ''));
    const pi = el('div', 'pi', icon(mt.ic, 20)); pi.style.setProperty('--c', mt.c);
    row.append(pi);
    row.append(el('div', 'nm', el('div', 'nr', el('strong', '', p.name), p.id === best ? el('span', 'tag', t('fastest')) : ''), el('span', 'note', p.custom ? t('ownServer') : t('n.' + p.id))));
    row.append(el('div', 'ips', ...p.ips.map(i => el('span', '', i))));
    const lat = el('div', 'lat');
    if (r === undefined) lat.append(el('span', 'ms mute', S.testing ? t('testing') : t('notTested')));
    else if (r === null) lat.append(el('span', 'ms bad', t('noReply')));
    else {
      const f = el('i'); f.style.width = Math.max(6, 100 - Math.min(r, 300) / 3) + '%';
      f.style.background = r < 60 ? 'var(--acc)' : r < 150 ? 'var(--amber)' : 'var(--rose)';
      lat.append(el('div', 'meter', f), el('span', 'ms', r + ' ms'));
    }
    row.append(lat);
    const acts = el('div', 'acts');
    if (p.id === act) acts.append(el('span', 'inuse', t('inuse')));
    else { const b = el('button', 'primary sm', t('apply')); b.disabled = !S.adapter; b.onclick = () => apply(p, b); acts.append(b); }
    if (p.custom) { const d = el('button', 'ghost sm icon', icon('trash', 16)); d.title = t('remove'); d.setAttribute('aria-label', t('remove')); d.onclick = () => removeCustom(p); acts.append(d); }
    row.append(acts);
    ul.append(row);
  });
}

const paint = () => { paintHero(); paintChips(); paintList(); };
const setTest = () => { const b = $('#testBtn'); b.textContent = S.testing ? t('testing') : t('test'); b.disabled = S.testing; };

async function refresh() {
  if (S.adapter) { try { S.cur = await call(zen.current(S.adapter)); } catch (e) { S.cur = null; toast(e.message, true); } }
  else S.cur = null;
  paint();
}

async function apply(p, b) {
  b.disabled = true; b.textContent = t('applying');
  try { S.cur = await call(zen.apply(S.adapter, servers(p))); toast(t(S.adapter === ALL ? 'tNowAll' : 'tNow', { n: p.name })); paint(); }
  catch (e) { toast(t('tFail', { e: e.message }), true); await refresh(); }
}

async function removeCustom(p) {
  S.custom = S.custom.filter(x => x.id !== p.id); persist(); paintList(); toast(t('tRemoved', { n: p.name }));
}

async function testAll() {
  if (S.testing) return;
  S.testing = true; S.res = {}; setTest(); paintList();
  await Promise.all(all().map(async p => {
    const r = await zen.test(p.ips[0]);
    S.res[p.id] = r.ok ? r.data : null; paintList();
  }));
  S.testing = false; setTest(); paintList();
  const top = Object.entries(S.res).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1])[0];
  if (top) toast(t('tFastest', { n: all().find(x => x.id === top[0]).name, ms: top[1] }));
  else toast(t('tNone'), true);
}

function fillAdapters() {
  const sel = $('#adapter'); sel.replaceChildren();
  if (S.adapters.length) sel.append(new Option(t('allAdapters'), ALL));
  S.adapters.forEach(a => sel.append(new Option(a.Name + (a.InterfaceDescription ? ' (' + a.InterfaceDescription + ')' : ''), a.Name)));
  sel.value = S.adapter || ''; sel.disabled = !S.adapter;
}

function seg(box, opts, cur, fn) {
  box.replaceChildren(...opts.map(([v, l]) => {
    const b = el('button', '', l); b.type = 'button'; b.setAttribute('aria-pressed', v === cur); b.onclick = () => fn(v); return b;
  }));
}
function paintSettings() {
  seg($('#segTheme'), [['dark', t('dark')], ['light', t('light')]], S.set.theme, v => { S.set.theme = v; applySettings(); });
  seg($('#segLang'), [['en', 'English'], ['fa', 'فارسی']], S.set.lang, v => { S.set.lang = v; applySettings(); });
  $('#swatches').replaceChildren(...Object.entries(ACC).map(([k, [a, b2]]) => {
    const b = el('button'); b.type = 'button'; b.style.background = `linear-gradient(135deg, ${a}, ${b2})`; b.setAttribute('aria-label', k); b.setAttribute('aria-pressed', k === S.set.accent);
    b.onclick = () => { S.set.accent = k; applySettings(); }; return b;
  }));
  $('#autoTest').checked = S.set.auto;
}

function applySettings(save = true) {
  const d = document.documentElement, s = S.set;
  d.dataset.theme = s.theme; d.dataset.accent = s.accent; d.lang = s.lang; d.dir = 'ltr';
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  $('#v6').checked = s.v6; $('#q').placeholder = t('search');
  fillAdapters(); paint(); paintSettings(); setTest();
  if (save) persist();
}

$('#testBtn').onclick = testAll;
$('#q').oninput = e => { S.q = e.target.value; paintList(); };
$('#q').onkeydown = e => { if (e.key === 'Escape') { e.target.value = ''; S.q = ''; paintList(); e.target.blur(); } };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); $('#q').focus(); $('#q').select(); } });
// custom window controls (the native title bar is gone)
const wc = (id, ic, act) => { const b = $(id); b.replaceChildren(icon(ic, 16)); b.onclick = () => zen.win(act); return b; };
wc('#wMin', 'wmin', 'min'); wc('#wClose', 'wclose', 'close'); wc('#wMax', 'wmax', 'max');
zen.onWinState(m => $('#wMax').replaceChildren(icon(m ? 'wrestore' : 'wmax', 16)));
$('#v6').onchange = e => { S.set.v6 = e.target.checked; persist(); };
$('#autoTest').onchange = e => { S.set.auto = e.target.checked; persist(); };
$('#setBtn').onclick = () => $('#sdlg').showModal();
$('#sdone').onclick = () => $('#sdlg').close();
$('#reset').onclick = async () => {
  if (!S.adapter) return;
  try { S.cur = await call(zen.reset(S.adapter)); toast(t('tReset')); paint(); } catch (e) { toast(t('tResetFail', { e: e.message }), true); refresh(); }
};
$('#flush').onclick = async () => {
  try { await call(zen.flush()); toast(t('tFlush')); } catch (e) { toast(t('tFlushFail', { e: e.message }), true); }
};
$('#addBtn').onclick = () => { $('#cf').reset(); $('#err').textContent = ''; $('#dlg').showModal(); };
$('#cancel').onclick = () => $('#dlg').close();
$('#cf').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target), name = f.get('name').trim();
  const ips = [f.get('a').trim(), f.get('b').trim()].filter(Boolean);
  if (!name || !ips.length || !ips.every(validIp)) { $('#err').textContent = t('errAdd'); return; }
  S.custom.push({ id: 'c' + Date.now(), name, cat: 'Custom', ips, custom: true });
  persist(); $('#dlg').close(); S.cat = 'Custom'; paint(); toast(t('tAdded', { n: name }));
};
$('#adapter').onchange = e => { S.adapter = e.target.value; S.cur = null; refresh(); };

(async () => {
  $('#setIc').append(icon('sliders', 18)); $('#qIc').append(icon('search', 15));
  zen.version().then(r => { if (r.ok) $('#ver').textContent = 'v' + r.data; });
  const init = zen.init();  // starts immediately; PowerShell is already warming up in the main process
  try { const d = await call(zen.load()); S.custom = d.custom || []; if (d.settings) Object.assign(S.set, d.settings); } catch {}
  applySettings(false);
  try {
    const d = await call(init);
    S.adapters = d.adapters || []; S.adapter = S.adapters.length ? ALL : null; S.cur = d.cur || null;
  } catch (e) { toast(e.message, true); }
  S.ready = true;
  applySettings(false);
  if (S.adapter && !S.cur) await refresh();
  if (S.set.auto) testAll();
})();

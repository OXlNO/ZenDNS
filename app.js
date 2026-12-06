/* app.js - everything the window does. */
'use strict';

const SH = window.ZenShared;
const BUILTIN = window.ZEN_PROVIDERS;
const ALL = '__all__';
/* i18n.js declares T as a top-level const: it is visible here but is not a window property. */
const TEXT = (typeof T !== 'undefined' && T) ? T : { en: {} };

/* ------------------------------------------------------------------ icons */
const IC = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  x: '<path d="M7 7l10 10M17 7L7 17"/>',
  chevron: '<path d="M6 9.5l6 6 6-6"/>',
  auto: '<path d="M4.3 9.4A8.2 8.2 0 0 1 19.6 9.2"/><path d="M20.5 5.9l-.9 3.5-3.5-.9"/><path d="M19.7 14.6A8.2 8.2 0 0 1 4.4 14.8"/><path d="M3.5 18.1l.9-3.5 3.5.9"/><path d="M12 9.6l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
  sliders: '<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/>',
  broom: '<path d="M14 4l6 6M17 7l-6.5 6.5"/><path d="M10.5 13.5l-5 5c-1 1-1 2.5 0 3.5s2.5 1 3.5 0l5-5z"/><path d="M8 16l3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 12l5-5"/><path d="M12 3.5v2"/>',
  gauge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12l3.6-3.6"/><path d="M12 3.5v2M3.5 12h2M20.5 12h-2"/>',
  bolt: '<path d="M13 2.5L4.5 13.5H11l-1 8 9-11.5H12.5z"/>',
  split: '<path d="M12 4v6M12 10l-4 4v6M12 10l4 4v6"/><circle cx="12" cy="3.5" r="1.4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  cloud: '<path d="M7.5 18a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.6 1.47A3.75 3.75 0 0 1 17 18z"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',
  lockcheck: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3M9.5 15.5l1.7 1.7 3.3-3.4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  github: '<path d="M9 19c-4.3 1.3-4.3-2.5-6-3m12 5v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.8a5.3 5.3 0 0 0-1.5-3.7 4.9 4.9 0 0 0-.1-3.7s-1.2-.4-3.9 1.5a13.4 13.4 0 0 0-7 0C4.1 1.9 2.9 2.3 2.9 2.3a4.9 4.9 0 0 0-.1 3.7A5.3 5.3 0 0 0 1.3 9.7c0 5.2 3.2 6.4 6.2 6.8a3.4 3.4 0 0 0-.9 2.6V20"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
  shieldoff: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M4 4l16 16"/>',
  shieldx: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
  plane: '<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14L21 3"/>',
  gamepad: '<rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7 10.5v4M5 12.5h4M16 11h.01M18 14h.01"/>',
  star: '<path d="M12 3.4l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.5 9.6l5.9-.9z"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M4 4l16 16"/><path d="M9.6 9.7A3 3 0 0 0 12 15a3 3 0 0 0 2.4-1.2"/><path d="M6.3 6.6C3.9 8.2 2.5 12 2.5 12S6 18.2 12 18.2c1.5 0 2.8-.4 4-1M17.7 14.4c2.3-1.7 3.8-2.4 3.8-2.4S18 5.8 12 5.8c-.6 0-1.2.1-1.7.2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>',
  family: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.4"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M15 15.2a4.5 4.5 0 0 1 5.5 3.8"/>',
  server: '<rect x="3.5" y="4" width="17" height="6.5" rx="2.5"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="2.5"/><path d="M7.5 7.2h.01M7.5 16.8h.01"/>',
  eyeoff: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M4 4l16 16"/>',
  eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
  rocket: '<path d="M14 4c3-.5 5.5-.3 6 .2.5.5.7 3-.2 6l-6.3 6.3-4-4z"/><path d="M9.7 12.3L6 13l-2 3 4 .5M11.7 14.3L11 18l-3 2-.5-4"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>',
  wave: '<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>',
  hex: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 9.5v5M9.8 10.8l4.4 2.4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  layers: '<path d="M12 4l9 5-9 5-9-5z"/><path d="M3 14l9 5 9-5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="3"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 12.5a9.5 9.5 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 19.5h.01"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19l8-8"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-1 5 4 11M15 4l1 5-4 11"/>',
  network: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M12 7.2v4.3M12 11.5l-5.5 5M12 11.5l5.5 5"/>',
  cloudcheck: '<path d="M7.5 18a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.6 1.47A3.75 3.75 0 0 1 17 18z"/><path d="M10 13.5l1.7 1.7 3-3.2"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.5 2 2 3.5 2s2.5-.5 3.5-2M9 9.5h.01M15 9.5h.01"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  wind: '<path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3M3 19h7"/>',
  funnel: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="3"/><path d="M3 9h18V6H3zM12 6v14M12 6c-1-3-5-3-4-.5M12 6c1-3 5-3 4-.5"/>',
  megaphone: '<path d="M4 10v4h3l8 4V6L7 10zM18 9a4 4 0 0 1 0 6"/>',
  flag: '<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
  incognito: '<path d="M3 13h18M5.5 13l1.6-6.2a1.5 1.5 0 0 1 1.5-1.1h6.8a1.5 1.5 0 0 1 1.5 1.1L18.5 13"/><circle cx="8" cy="17" r="2.5"/><circle cx="16" cy="17" r="2.5"/><path d="M10.5 17h3"/>',
  cross: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M12 8v8M8 12h8"/>',
  mountain: '<path d="M3 19l6-10 4 6 2-3 6 7z"/><path d="M15 7.5h.01"/>',
  lifebuoy: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6 6l3.5 3.5M18 6l-3.5 3.5M6 18l3.5-3.5M18 18l-3.5-3.5"/>',
  phone: '<path d="M6 3h3l1.5 4-2 1.5a11 11 0 0 0 6 6L16 12.5l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  wmin: '<path d="M7 12h10"/>',
  wmax: '<rect x="6.5" y="6.5" width="11" height="11" rx="3"/>',
  wrestore: '<rect x="5.5" y="8.5" width="10" height="10" rx="3"/><path d="M8.5 8.5V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1.5"/>',
  wclose: '<path d="M7 7l10 10M17 7L7 17"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  alert: '<path d="M12 4l8.5 15h-17z"/><path d="M12 10v4M12 17h.01"/>',
  dots: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
  dash: '<path d="M7 12h10"/>'
};

function svgIcon(name, size = 18) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', size);
  s.setAttribute('height', size);
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '1.7');
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.innerHTML = IC[name] || '';
  return s;
}
function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-ic]').forEach(i => {
    const svg = svgIcon(i.dataset.ic, Number(i.dataset.size || 18));
    if (i.getAttribute('class')) svg.setAttribute('class', i.getAttribute('class'));
    if (i.id) svg.id = i.id;
    if (i.hasAttribute('aria-hidden')) svg.setAttribute('aria-hidden', 'true');
    i.replaceWith(svg);
  });
}

/* ------------------------------------------------------------------ state */
const ACCENTS = ['violet', 'indigo', 'sky', 'jade', 'amber', 'rose'];
const CATS = ['All', 'Global', 'Privacy', 'Regional', 'Gaming'];

const S = {
  q: '', searchOpen: false, cat: 'All', sel: null, testing: false,
  adapters: [], adapter: '', def: '',
  custom: [], favs: [], cur: null, res: {}, det: {},
  testTotal: 0, testDone: 0, lastTest: null, intercepted: false,
  hideDead: false, summary: false, ready: false, startup: null,
  caps: { doh: false, build: 0 }, ver: '', update: null, netOk: true,
  editId: null, customSeed: 0,
  set: {
    theme: 'dark', accent: 'violet', lang: 'en', density: 'comfortable',
    auto: false, v6: false, rollback: true, doh: false, tray: false, motion: true
  }
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  kids.flat().forEach(k => n.append(k));
  return n;
};

function t(key, vars = {}) {
  const en = TEXT.en || {};
  const table = TEXT[S.set.lang] || en;
  const pick = tb => {
    if (!tb) return undefined;
    if (tb[key] != null) return tb[key];                       // "n.google"
    return key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), tb);
  };
  let s = pick(table);
  if (s == null) s = pick(en);
  if (s == null) s = key;
  return String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
}

const call = async p => { const r = await p; if (!r || !r.ok) throw new Error((r && r.error) || 'Unknown error'); return r.data; };
const all = () => [...BUILTIN, ...S.custom];
const byId = id => all().find(p => p.id === id) || null;
const servers = p => [...p.ips, ...(S.set.v6 && p.v6 ? p.v6 : [])];
const isFav = p => S.favs.includes(p.id);
const meta = p => ({ ic: p.ic || 'sliders', c: p.c || '#9aa7c2' });

/* the provider Windows is really using right now */
function activeProvider() {
  if (!S.cur || !S.cur.manual) return null;
  const have = new Set(S.cur.servers.map(x => x.toLowerCase()));
  return all().find(p => p.ips.length && p.ips.every(ip => have.has(ip.toLowerCase()))) || null;
}

/* ------------------------------------------------------------------ toast */
let toastTimer = null;
function toast(msg, bad) {
  const x = $('#toast');
  x.textContent = msg;
  x.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { x.className = ''; }, 4600);
}

/* ------------------------------------------------------------------ tooltip */
let tipEl = null;
let tipTimer = 0;
let tipOwner = null;      // the element whose title is currently taken off
let tipSaved = '';

function showTip(target, text) {
  if (!text) return;
  if (!tipEl) { tipEl = el('div'); tipEl.id = 'tip'; document.body.append(tipEl); }
  tipEl.textContent = text;
  const r = target.getBoundingClientRect();
  tipEl.style.left = '0px'; tipEl.style.top = '0px';
  const w = tipEl.offsetWidth;
  const h = tipEl.offsetHeight;
  let left = r.left + r.width / 2 - w / 2;
  left = Math.max(8, Math.min(window.innerWidth - w - 8, left));
  let top = r.top - h - 8;
  if (top < 8) top = r.bottom + 8;
  tipEl.style.left = left + 'px';
  tipEl.style.top = top + 'px';
  tipEl.classList.add('on');
}

function hideTip() {
  clearTimeout(tipTimer);
  tipTimer = 0;
  if (tipEl) tipEl.classList.remove('on');
  // give the native attribute back, so nothing is lost
  if (tipOwner) {
    if (tipSaved && !tipOwner.hasAttribute('title')) tipOwner.setAttribute('title', tipSaved);
    tipOwner = null;
    tipSaved = '';
  }
}

/*
 * Windows draws its own box for a title attribute and it cannot be styled, so
 * every title is intercepted here and shown in #tip instead. The attribute is
 * taken off the element while the box is up, otherwise both appear at once, and
 * it is put back on hide.
 */
const tipTarget = node => (node && node.closest ? node.closest('[title],[data-tip]') : null);

document.addEventListener('mouseover', e => {
  const target = tipTarget(e.target);
  if (!target || target === tipOwner) return;
  const text = target.dataset.tip || target.getAttribute('title') || '';
  if (!text.trim()) return;
  if (target.hasAttribute('title')) {
    tipSaved = text;
    tipOwner = target;
    target.removeAttribute('title');
  }
  clearTimeout(tipTimer);
  // a short delay, so moving the pointer across the list does not flash boxes
  tipTimer = setTimeout(() => showTip(target, text), 380);
});

document.addEventListener('mouseout', e => {
  const target = tipTarget(e.target);
  if (!target) return;
  const to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('[title],[data-tip]') : null;
  if (to !== target) hideTip();
});

document.addEventListener('mousedown', hideTip, true);
window.addEventListener('scroll', hideTip, true);
window.addEventListener('blur', hideTip);

/* ------------------------------------------------------------------ hero */
function paintHero() {
  const orb = $('#orb'), ic = $('#orbIc'), H = $('#heroTitle'), sub = $('#heroSub'), badges = $('#badges');
  const setOrb = (cls, name, color, size = 44) => {
    orb.className = 'orb' + (cls ? ' ' + cls : '');
    if (color) orb.style.setProperty('--c', color); else orb.style.removeProperty('--c');
    ic.replaceChildren(svgIcon(name, size));
  };

  badges.replaceChildren();

  if (!S.adapter) {
    // Before the first read comes back this is not a real answer yet, so show
    // a neutral placeholder instead of telling the user nothing was found.
    if (!S.ready) {
      setOrb('off', 'dots', '', 36);
      H.textContent = t('reading');
      sub.textContent = '';
      sub.removeAttribute('data-tip');
      return;
    }
    setOrb('off', 'dash', '', 36);
    H.textContent = t('noAdapter');
    sub.textContent = t('noAdapterSub');
    sub.removeAttribute('data-tip');
    return;
  }
  if (!S.cur) {
    setOrb('off', 'dots', '', 36);
    H.textContent = t('reading');
    sub.textContent = '';
    return;
  }
  if (S.cur.mixed) {
    setOrb('mixed', 'split', 'var(--warn)', 40);
    H.textContent = t('mixed');
    sub.textContent = t('mixedSub');
  } else if (S.cur.manual) {
    const p = activeProvider();
    const m = p ? meta(p) : { ic: 'sliders', c: 'var(--acc-text)' };
    setOrb('on', m.ic, m.c, 44);
    H.textContent = p ? p.name : t('customDns');
    sub.textContent = SH.displayList(S.cur.servers, S.set.v6).text || t('routerProvided');
  } else {
    setOrb('auto', 'auto', 'var(--acc-text)', 46);
    H.textContent = t('autoDns');
    sub.textContent = SH.displayList(S.cur.servers, S.set.v6).text || t('routerProvided');
  }

  const full = SH.displayList(S.cur.servers, S.set.v6).full;
  if (full) sub.setAttribute('data-tip', full); else sub.removeAttribute('data-tip');

  if (S.cur.doh && S.cur.doh.length) badges.append(el('span', 'badge acc', svgIcon('lock', 12), el('span', '', t('encryptedDoh'))));
  if (S.set.v6) badges.append(el('span', 'badge', svgIcon('network', 12), el('span', '', t('ipv6On'))));
  if (S.adapter === ALL && S.cur.adapters && S.cur.adapters.length > 1) {
    badges.append(el('span', 'badge', el('span', '', t('adaptersCount', { n: S.cur.adapters.length }))));
  }
}

function orbState(kind) {
  const orb = $('#orb');
  if (!orb) return;
  if (kind === 'pulse' && S.set.motion) { orb.classList.add('pulse'); setTimeout(() => orb.classList.remove('pulse'), 1000); }
  if (kind === 'shake' && S.set.motion) { orb.classList.add('shake'); setTimeout(() => orb.classList.remove('shake'), 500); }
}
const RING_LEN = 345.6;   // circumference of the progress circle

/**
 * Drives the ring around the status circle.
 *
 *   orbWorking(true, 0.4)  determinate: the arc fills to 40% and stays there
 *   orbWorking(true)       indeterminate: an arc travels round and round
 *   orbWorking(false)      hidden again
 */
function orbWorking(on, progress) {
  const orb = $('#orb'), ring = $('#orbProg');
  if (!orb || !ring) return;
  const determinate = on && typeof progress === 'number' && isFinite(progress);
  orb.classList.toggle('working', !!on);
  orb.classList.toggle('det', !!determinate);
  orb.classList.toggle('indet', !!on && !determinate);
  if (determinate) {
    const p = Math.max(0, Math.min(1, progress));
    ring.style.setProperty('--p', String(RING_LEN * (1 - p)));
  } else {
    ring.style.removeProperty('--p');
    ring.style.strokeDashoffset = '';
  }
}

/* ------------------------------------------------------------------ adapters */
function paintAdapterSelect() {
  const sel = $('#adapter');
  sel.replaceChildren();
  const phys = S.adapters.filter(a => !a.virtual);
  const virt = S.adapters.filter(a => a.virtual);
  if (phys.length > 1) sel.append(new Option(t('allAdapters'), ALL));
  for (const a of phys) sel.append(new Option(a.name, a.name));
  if (virt.length) {
    const g = document.createElement('optgroup');
    g.label = t('virtualGroup');
    for (const a of virt) g.append(new Option(a.name, a.name));
    sel.append(g);
  }
  sel.value = S.adapter || '';
  sel.disabled = !S.adapters.length;
}

/* ------------------------------------------------------------------ tabs */
function catCount(c) {
  if (c === 'All') return all().length;
  if (c === 'Gaming') return all().filter(p => p.game).length;
  if (c === 'Custom') return S.custom.length;
  return all().filter(p => p.cat === c).length;
}
const inCat = (p, c) => c === 'All' || (c === 'Gaming' ? !!p.game : p.cat === c);

function paintTabs() {
  const box = $('#tabs');
  const cats = CATS.concat(S.custom.length ? ['Custom'] : []);
  box.replaceChildren();
  for (const c of cats) {
    const b = el('button', '', el('span', '', t('tabs.' + c)), el('span', 'cnt', String(catCount(c))));
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(S.cat === c));
    b.onclick = () => { S.cat = c; paintTabs(); renderList(); };
    box.append(b);
  }
}

/* ------------------------------------------------------------------ list */
const rows = new Map();     // id -> <li>
let lastOrder = [];

const rankOf = id => {
  const r = S.res[id];
  if (r == null) return Number.POSITIVE_INFINITY;
  if (S.cat === 'Gaming') return r.ms + 2 * (r.jitter || 0) + 3 * (r.loss || 0);
  return r.ms;
};

function rowKeyOrder(items) { return items.map(p => p.id); }

function buildRow(p) {
  const li = el('li', 'row');
  li.dataset.id = p.id;
  li.tabIndex = 0;

  const pi = el('div', 'pi');
  const nm = el('div', 'nm');
  const nr = el('div', 'nr');
  const strong = el('strong');
  const tag = el('span', 'tag', t('fastest'));
  const lk = el('span', 'lk', svgIcon('lock', 13));
  const fav = el('button', 'fav');
  fav.type = 'button';
  fav.append(svgIcon('star', 15));
  fav.onclick = e => { e.stopPropagation(); toggleFav(p); };
  nr.append(strong, tag, lk, fav);
  const note = el('span', 'note');
  nm.append(nr, note);

  const ips = el('div', 'ips');
  const lat = el('div', 'lat');
  const lr = el('div', 'lr');
  const dot = el('span', 'dot');
  const ms = el('span', 'ms');
  lr.append(dot, ms);
  const meter = el('div', 'meter', el('i'));
  lat.append(lr, meter);

  const acts = el('div', 'acts');

  li.append(pi, nm, ips, lat, acts);
  li.addEventListener('click', () => { S.sel = p.id; paintSelection(); });
  return li;
}

function paintRow(li, p, ctx) {
  const mt = meta(p);
  const fav = isFav(p);
  const act = ctx.activeId;
  const r = S.res[p.id];
  const det = S.det[p.id];

  const pi = li.children[0];
  pi.style.setProperty('--c', mt.c);
  if (!pi.firstChild || pi.dataset.ic !== mt.ic) { pi.replaceChildren(svgIcon(mt.ic, 20)); pi.dataset.ic = mt.ic; }

  const nr = li.children[1].children[0];
  const strong = nr.children[0];
  if (strong.textContent !== p.name) strong.textContent = p.name;

  const tag = nr.children[1];
  const isBest = ctx.bestId === p.id;
  tag.style.display = isBest ? '' : 'none';
  const tagTxt = t('fastest');
  if (tag.textContent !== tagTxt) tag.textContent = tagTxt;

  const lk = nr.children[2];
  lk.style.display = p.doh ? '' : 'none';
  lk.classList.toggle('on', !!p.doh && S.set.doh);
  lk.title = t('dohTip');

  const favBtn = nr.children[3];
  favBtn.classList.toggle('on', fav);
  favBtn.title = t(fav ? 'unfav' : 'fav');
  favBtn.setAttribute('aria-label', favBtn.title);
  favBtn.setAttribute('aria-pressed', String(fav));
  favBtn.firstChild.setAttribute('fill', fav ? 'currentColor' : 'none');

  const note = li.children[1].children[1];
  const noteTxt = p.custom ? t('ownServer') : t('n.' + p.id);
  if (note.textContent !== noteTxt) note.textContent = noteTxt === 'n.' + p.id ? '' : noteTxt;

  const ips = li.children[2];
  const key = p.ips.join(',');
  if (ips.dataset.key !== key) {
    ips.replaceChildren(...p.ips.map(ip => el('span', '', ip)));
    ips.dataset.key = key;
  }

  const lat = li.children[3];
  const dot = lat.children[0].children[0];
  const msEl = lat.children[0].children[1];
  const meter = lat.children[1];
  const bar = meter.firstChild;

  if (r === undefined) {
    dot.className = 'dot';
    msEl.className = 'ms mute2';
    msEl.textContent = S.testing ? t('testing') : t('notTested');
    meter.style.display = 'none';
    li.dataset.tip = '';
  } else if (r == null) {
    dot.className = 'dot r';
    msEl.className = 'ms bad';
    msEl.textContent = t('noReply');
    meter.style.display = 'none';
    li.dataset.tip = '';
  } else {
    const v = r.ms;
    // Green up to 100 ms, amber up to 200 ms, red beyond that. The old bands
    // (30 / 80) painted most working servers red, which read as a failure when
    // it was really just a normal round trip.
    const tone = v < 100 ? 'g' : v < 200 ? 'a' : 'r';
    dot.className = 'dot ' + tone;
    msEl.className = 'ms';
    countTo(msEl, v);
    meter.style.display = '';
    const pct = Math.max(6, 100 - Math.min(v, 300) / 3);
    bar.style.width = pct + '%';
    bar.style.background = v < 100 ? 'var(--ok)' : v < 200 ? 'var(--warn)' : 'var(--bad)';
    li.dataset.tip = det ? t('latTip', { ms: v, j: det.jitter, l: det.loss }) : '';
  }

  const acts = li.children[4];
  // the language is part of the key so a language switch rebuilds the labels
  const actKey = (p.id === act ? 'inuse' : 'apply') + (p.custom ? '+c' : '') + (S.testing ? '+t' : '') + '|' + S.set.lang;
  if (acts.dataset.key !== actKey) {
    acts.replaceChildren();
    const testBtn = el('button', 'iconbtn');
    testBtn.type = 'button';
    testBtn.title = t('testThis');
    testBtn.setAttribute('aria-label', testBtn.title);
    testBtn.append(svgIcon('bolt', 15));
    testBtn.onclick = e => { e.stopPropagation(); testOne(p); };
    acts.append(testBtn);

    if (p.id === act) {
      acts.append(el('span', 'inuse', t('inuse')));
    } else {
      const b = el('button', 'primary sm', t('apply'));
      b.type = 'button';
      b.disabled = !S.adapter;
      b.onclick = e => { e.stopPropagation(); applyProvider(p, b); };
      acts.append(b);
    }
    if (p.custom) {
      const e1 = el('button', 'iconbtn');
      e1.type = 'button'; e1.title = t('edit'); e1.setAttribute('aria-label', t('edit'));
      e1.append(svgIcon('edit', 15));
      e1.onclick = ev => { ev.stopPropagation(); openCustom(p); };
      const d1 = el('button', 'iconbtn bad');
      d1.type = 'button'; d1.title = t('remove'); d1.setAttribute('aria-label', t('remove'));
      d1.append(svgIcon('trash', 15));
      d1.onclick = ev => { ev.stopPropagation(); removeCustom(p); };
      acts.append(e1, d1);
    }
    acts.dataset.key = actKey;
  }

  li.classList.toggle('active', p.id === act);
  li.classList.toggle('sel', p.id === S.sel);
}

/* latency numbers count up instead of jumping */
const counting = new WeakMap();
function countTo(node, value) {
  if (!S.set.motion) { node.textContent = value + ' ms'; return; }
  const from = counting.get(node);
  if (from === value) return;
  counting.set(node, value);
  if (from == null || Math.abs(from - value) < 2) { node.textContent = value + ' ms'; return; }
  const t0 = performance.now();
  const dur = 380;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    node.textContent = Math.round(from + (value - from) * eased) + ' ms';
    if (k < 1 && counting.get(node) === value) requestAnimationFrame(step);
    else node.textContent = value + ' ms';
  };
  requestAnimationFrame(step);
}

function paintSelection() {
  for (const [id, li] of rows) li.classList.toggle('sel', id === S.sel);
}

function visibleItems() {
  const q = S.q.trim().toLowerCase();
  const hay = p => [p.name, ...p.ips, ...(p.v6 || []), p.custom ? t('ownServer') : t('n.' + p.id)].join(' ').toLowerCase();
  let items = all().filter(p => inCat(p, S.cat) && (!q || hay(p).includes(q)));
  if (S.hideDead) items = items.filter(p => S.res[p.id] !== null || S.res[p.id] === undefined);
  return items;
}

function sortItems(items) {
  // While a test is running the order stays put, so nothing jumps around.
  const tested = !S.testing && Object.keys(S.res).length > 0;
  const copy = [...items];
  if (tested) copy.sort((a, b) => rankOf(a.id) - rankOf(b.id));
  copy.sort((a, b) => (isFav(b) ? 1 : 0) - (isFav(a) ? 1 : 0));
  return copy;
}

function renderList(animate = false) {
  const ul = $('#list');
  const items = sortItems(visibleItems());

  if (!items.length) {
    ul.replaceChildren();
    rows.clear();
    const empty = $('#empty');
    empty.hidden = false;
    empty.textContent = t(S.q ? 'noResults' : S.cat === 'Custom' ? 'emptyCustom' : 'noResults');
    return;
  }
  $('#empty').hidden = true;

  const ctx = { activeId: activeProvider()?.id, bestId: S.intercepted ? null : bestId() };

  const oldRects = new Map();
  if (animate && S.set.motion) {
    for (const [id, li] of rows) if (li.isConnected) oldRects.set(id, li.getBoundingClientRect());
  }

  // build the wanted sequence: headings + rows
  const favs = items.filter(isFav);
  const rest = items.filter(p => !isFav(p));
  const seq = [];
  // When a VPN or proxy answers DNS locally every server looks equally fast,
  // so the timings are disclosed as unreliable instead of ranked.
  if (S.intercepted) seq.push({ notice: t('tIntercept') });
  if (favs.length) {
    seq.push({ head: t('favorites') });
    favs.forEach(p => seq.push({ p }));
    if (rest.length) seq.push({ head: S.cat === 'All' ? t('allServersSorted') : t('allServers') });
  } else if (S.cat === 'All') {
    seq.push({ head: t('allServersSorted') });
  }
  rest.forEach(p => seq.push({ p }));

  const frag = document.createDocumentFragment();
  for (const step of seq) {
    if (step.head) { frag.append(el('li', 'ghead', step.head)); continue; }
    if (step.notice) { frag.append(el('li', 'notice', el('i', '', svgIcon('radar', 14)), el('span', '', step.notice))); continue; }
    const p = step.p;
    let li = rows.get(p.id);
    if (!li) { li = buildRow(p); rows.set(p.id, li); }
    paintRow(li, p, ctx);
    frag.append(li);
  }
  ul.replaceChildren(frag);

  if (animate && S.set.motion && oldRects.size) {
    for (const [id, li] of rows) {
      if (!li.isConnected) continue;
      const before = oldRects.get(id);
      if (!before) continue;
      const after = li.getBoundingClientRect();
      const dy = before.top - after.top;
      if (Math.abs(dy) > 2) {
        li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
      }
    }
  }

  // forget rows that are no longer used
  for (const id of [...rows.keys()]) if (!items.some(p => p.id === id)) rows.delete(id);
  lastOrder = rowKeyOrder(items);
}

function bestId() {
  if (S.testing) return null;
  let best = null;
  for (const [id, r] of Object.entries(S.res)) {
    if (!r) continue;
    if (!best || r.ms < best.ms) best = { id, ms: r.ms };
  }
  return best ? best.id : null;
}

/* ------------------------------------------------------------------ summary */
/*
 * The summary bar that used to sit above the list has been removed, together
 * with the "Hide dead servers" and "Apply fastest" toolbar buttons. Nothing is
 * left to paint here, but the call sites stay so the order of painting in
 * paintAll() still reads the same.
 */
function paintSummary() { }

/* ------------------------------------------------------------------ status bar */
function paintStatus() {
  const dot = $('#netDot');
  dot.className = 'dot ' + (S.netOk ? 'g' : 'r');
  $('#netTxt').textContent = S.netOk ? t('internetOk') : t('internetNo');

  // The bar is only as wide as the left island, so it shows the short form
  // ("just now") and keeps the full sentence in the tooltip.
  const lt = $('#lastTest');
  if (!S.lastTest) {
    lt.textContent = t('notTestedYet');
    lt.title = '';
  } else {
    const p = byId(S.lastTest.id);
    const mins = Math.floor((Date.now() - S.lastTest.at) / 60000);
    const when = mins < 1 ? t('justNow') : mins < 60 ? t('minutesAgo', { n: mins }) : t('hoursAgo', { n: Math.floor(mins / 60) });
    lt.textContent = when;
    lt.title = t('lastTest', { when, name: p ? p.name : '', ms: S.lastTest.ms });
  }

  const upd = $('#updBtn');
  if (S.update && S.update.newer) {
    // The version is shorter than the words "update available" and says more,
    // which keeps the slim bar from truncating everything else.
    upd.textContent = 'v' + S.update.latest;
    upd.classList.add('upd');
    upd.title = t('updateAvailable') + ' — v' + S.update.latest;
  } else {
    upd.textContent = S.update && !S.update.error ? t('upToDate') : '—';
    upd.classList.remove('upd');
    upd.title = '';
  }
}

/* ------------------------------------------------------------------ test */
function updateTestBtn() {
  const b = $('#testBtn');
  const label = $('#testLabel');
  b.disabled = S.testing;
  if (S.testing) label.textContent = S.testTotal ? t('testProgress', { a: S.testDone, b: S.testTotal }) : t('testing');
  else label.textContent = t('test');
}

async function testOne(p) {
  const li = rows.get(p.id);
  if (li) {
    const msEl = li.children[3].children[0].children[1];
    msEl.className = 'ms mute2';
    msEl.textContent = t('testing');
  }
  orbWorking(true);
  try {
    const r = await call(zen.test(p.ips));
    if (r.intercepted) S.intercepted = true;
    S.res[p.id] = r.ms != null ? r : null;
    if (r.ms != null) S.det[p.id] = r;
    if (r.ms != null) S.lastTest = { at: Date.now(), id: p.id, ms: r.ms };
  } catch { S.res[p.id] = null; }
  orbWorking(false);
  S.summary = true;
  renderList(true);
  paintSummary();
  paintStatus();
}

async function testAll() {
  if (S.testing) return;
  const items = all();
  S.testing = true;
  S.res = {}; S.det = {};
  S.intercepted = false;
  S.testTotal = items.length; S.testDone = 0;
  S.summary = false;
  updateTestBtn();
  orbWorking(true, 0);
  renderList();

  const queue = [...items];
  // Eight at a time keeps the sockets busy without swamping the connection,
  // and finishes the list noticeably sooner than six did.
  const BATCH = 8;
  const worker = async () => {
    while (queue.length) {
      const p = queue.shift();
      try {
        const r = await call(zen.test(p.ips));
        if (r.intercepted) S.intercepted = true;
        S.res[p.id] = r.ms != null ? r : null;
        if (r.ms != null) S.det[p.id] = r;
      } catch { S.res[p.id] = null; }
      S.testDone++;
      updateTestBtn();
      orbWorking(true, S.testDone / S.testTotal);
      renderList();
    }
  };
  await Promise.all(Array.from({ length: Math.min(BATCH, items.length) }, worker));

  S.testing = false;
  S.summary = true;
  updateTestBtn();
  orbWorking(false);
  renderList(true);
  const best = bestId();
  if (S.intercepted) {
    // The numbers are all the local interceptor's, so no winner is announced.
    if (best) S.lastTest = { at: Date.now(), id: best, ms: S.res[best].ms };
    toast(t('tIntercept'), true);
  } else if (best) {
    S.lastTest = { at: Date.now(), id: best, ms: S.res[best].ms };
    toast(t('tFastest', { n: byId(best).name, ms: S.res[best].ms }));
  } else {
    toast(t('tNone'), true);
  }
  paintSummary();
  paintStatus();
  syncTray();
}

/* ------------------------------------------------------------------ apply */
async function applyProvider(p, btn) {
  if (!S.adapter) return;
  const label = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = t('applying'); }
  orbWorking(true);   // applying: no real progress to report
  try {
    const r = await call(zen.apply(S.adapter, servers(p), {
      rollback: S.set.rollback,
      doh: S.set.doh && p.doh ? p.doh : null,
      includeV6: S.set.v6
    }));
    S.cur = r.state;
    if (r.rolledBack) {
      toast(t('tRolled', { n: p.name }), true);
      orbState('shake');
    } else if (r.offline) {
      toast(t('tOffline', { n: p.name }), true);
      orbState('shake');
    } else {
      let msg = t(S.adapter === ALL ? 'tAppliedAll' : 'tApplied', { n: p.name });
      if (r.retried) msg += ' ' + t('tDohRetried');
      toast(msg);
      orbState('pulse');
    }
    paintAll();
    checkNet();
  } catch (e) {
    toast(t('tFail', { e: e.message }), true);
    orbState('shake');
    try { S.cur = await call(zen.state(S.adapter)); } catch { }
    paintAll();
  } finally {
    orbWorking(false);
    if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = label || t('apply'); }
    renderList();
  }
}

async function resetToAuto() {
  if (!S.adapter) return;
  orbWorking(true);   // resetting: no real progress to report
  try {
    S.cur = await call(zen.reset(S.adapter));
    toast(t('tReset'));
    orbState('pulse');
  } catch (e) {
    toast(t('tResetFail', { e: e.message }), true);
    orbState('shake');
  } finally {
    orbWorking(false);
    paintAll();
    checkNet();
  }
}

async function flushCache() {
  try { await call(zen.flush()); toast(t('tFlush')); }
  catch (e) { toast(t('tFlushFail', { e: e.message }), true); }
}

/* ------------------------------------------------------------------ paint */
function paintAll() {
  paintHero();
  paintTabs();
  renderList();
  paintSummary();
  paintStatus();
  syncTray();
}

function syncTray() {
  if (!S.ready) return;
  const raw = k => {
    const table = TEXT[S.set.lang] || TEXT.en;
    return table[k] ?? TEXT.en[k] ?? k;
  };
  const act = activeProvider();
  zen.tray({
    rollback: S.set.rollback,
    active: !!(S.cur && S.cur.manual),
    name: act ? act.name : (S.cur && S.cur.manual ? raw('customDns') : raw('autoDns')),
    labels: { open: raw('trOpen'), favs: raw('trFavs'), noFavs: raw('trNoFavs'), auto: raw('useAuto'), flush: raw('flush'), quit: raw('trQuit') },
    msg: { applied: raw('tAppliedAll'), rolled: raw('tRolled'), offline: raw('tOffline'), failed: raw('tFail'), reset: raw('tReset'), flushed: raw('tFlush') },
    favs: all().filter(isFav).map(p => ({ name: p.name, ips: servers(p), doh: S.set.doh && p.doh ? p.doh : null }))
  });
}

/* ------------------------------------------------------------------ settings */
const ACC_COLORS = {
  violet: ['#7C3AED', '#8B5CF6'], indigo: ['#4F46E5', '#6366F1'], sky: ['#0284C7', '#0EA5E9'],
  jade: ['#059669', '#10B981'], amber: ['#D97706', '#F59E0B'], rose: ['#E11D48', '#F43F5E']
};

function seg(box, opts, current, onPick) {
  box.replaceChildren(...opts.map(([value, label]) => {
    const b = el('button', '', label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(value === current));
    b.onclick = () => onPick(value);
    return b;
  }));
}

function paintSettings() {
  const s = S.set;
  seg($('#segTheme'), [['dark', t('dark')], ['light', t('light')], ['system', t('system')]], s.theme, v => { s.theme = v; applySettings(); });
  seg($('#segDensity'), [['comfortable', t('comfortable')], ['compact', t('compact')]], s.density, v => { s.density = v; applySettings(); });
  seg($('#segLang'), [['en', 'English'], ['fa', 'فارسی']], s.lang, v => { s.lang = v; applySettings(); });

  $('#swatches').replaceChildren(...ACCENTS.map(k => {
    const [a, b] = ACC_COLORS[k];
    const btn = el('button');
    btn.type = 'button';
    btn.style.background = `linear-gradient(135deg, ${a}, ${b})`;
    btn.setAttribute('aria-label', k);
    btn.setAttribute('aria-pressed', String(k === s.accent));
    btn.onclick = () => { s.accent = k; applySettings(); };
    return btn;
  }));

  $('#optAuto').checked = s.auto;
  $('#optTray').checked = s.tray;
  $('#optMotion').checked = s.motion;
  $('#optRollback').checked = s.rollback;
  $('#optV6').checked = s.v6;
  $('#optDoh').checked = s.doh && S.caps.doh;
  $('#optDoh').disabled = !S.caps.doh;
  $('#dohHint').textContent = S.caps.doh ? t('dohHint') : t('dohUnsupported');
  // The version line doubles as the update indicator, so the About tab says
  // plainly when a newer release exists instead of only flashing a toast.
  const verLine = S.ver ? 'v' + S.ver : '';
  $('#verBig').textContent = S.update && S.update.newer ? verLine + '  →  v' + S.update.latest : verLine;
  $('#verBig').className = S.update && S.update.newer ? 'mute2 upd' : 'mute2';
}

function applySettings(save = true) {
  const d = document.documentElement;
  const s = S.set;
  const theme = s.theme === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : s.theme;
  d.dataset.theme = theme;
  d.dataset.accent = s.accent;
  d.dataset.density = s.density;
  d.dataset.motion = s.motion ? 'on' : 'off';
  d.lang = s.lang;
  // The layout stays left to right in every language, including Persian: only
  // the words change. Mirroring the whole window moved every control to the
  // opposite side, which is disorienting if you are used to the English
  // arrangement. Individual fields that hold addresses keep dir="ltr" already.
  d.dir = 'ltr';

  $$('[data-i]').forEach(node => {
    const key = node.dataset.i;
    const txt = t(key);
    if (node.textContent !== txt) node.textContent = txt;
  });
  $('#q').placeholder = t('search');
  $('#searchBtn').title = t('searchTip');
  $('#testBtn').title = t('testTip');
  $('#orb').setAttribute('aria-hidden', 'true');
  paintAdapterSelect();
  paintAll();
  paintSettings();
  updateTestBtn();
  if (save) persist();
}

function persist() {
  if (!S.ready) return;
  zen.save({ custom: S.custom, favs: S.favs, settings: S.set });
  syncTray();
}

/* ------------------------------------------------------------------ modals */
let openStack = [];

function openModal(id) {
  const m = $(id);
  if (!m) return;
  m.hidden = false;
  m.classList.remove('closing');
  openStack.push(m);
  const focusable = m.querySelector('input, button.primary, button');
  if (focusable) setTimeout(() => focusable.focus(), 60);
}
function closeModal(m) {
  if (!m || m.hidden) return;
  m.classList.add('closing');
  const done = () => {
    m.hidden = true;
    m.classList.remove('closing');
    openStack = openStack.filter(x => x !== m);
  };
  if (S.set.motion) setTimeout(done, 160); else done();
}
function closeTop() {
  const m = openStack[openStack.length - 1];
  if (m) closeModal(m);
}

/* generic yes/no dialog */
function confirmBox(title, text, okLabel) {
  return new Promise(resolve => {
    const wrap = el('div', 'modal');
    const back = el('div', 'backdrop');
    const dlg = el('div', 'dialog');
    dlg.style.width = 'min(440px, calc(100vw - 40px))';
    const head = el('header', 'dhead', el('h2', '', title));
    const body = el('div');
    body.style.cssText = 'padding:2px 22px 8px;color:var(--mute);font-size:13px;line-height:1.55';
    body.textContent = text;
    const foot = el('footer', 'dfoot');
    const no = el('button', 'ghost', t('cancel') || 'Cancel');
    const yes = el('button', 'primary', okLabel);
    no.type = 'button'; yes.type = 'button';
    foot.append(no, yes);
    dlg.append(head, body, foot);
    wrap.append(back, dlg);
    document.body.append(wrap);
    const finish = v => { wrap.remove(); resolve(v); };
    no.onclick = () => finish(false);
    back.onclick = () => finish(false);
    yes.onclick = () => finish(true);
    yes.focus();
  });
}

/* ------------------------------------------------------------------ custom DNS */
function openCustom(p) {
  S.editId = p ? p.id : null;
  const f = $('#customForm');
  f.reset();
  $('#customErr').textContent = '';
  $('#customTitle').textContent = t(p ? 'customEdit' : 'customAdd');
  for (let n = 1; n <= 4; n++) {
    const lbl = $('#lblA' + n);
    lbl.textContent = t('addrN', { n }) + (n === 1 ? '' : ' · ' + t('addrOpt'));
  }
  if (p) {
    f.elements.name.value = p.name;
    for (let n = 1; n <= 4; n++) f.elements['a' + n].value = p.ips[n - 1] || '';
    f.elements.doh.value = p.doh || '';
  }
  openModal('#customModal');
}

function submitCustom(e) {
  e.preventDefault();
  const f = $('#customForm');
  const err = $('#customErr');
  const name = f.elements.name.value.trim();
  const raw = [1, 2, 3, 4].map(n => f.elements['a' + n].value.trim()).filter(Boolean);
  const doh = f.elements.doh.value.trim();

  if (!name) { err.textContent = t('errName'); return; }
  if (!raw.length || !raw.every(SH.isIP)) { err.textContent = t('errIp'); return; }
  const seen = new Set();
  for (const ip of raw) {
    const k = ip.toLowerCase();
    if (seen.has(k)) { err.textContent = t('errDup'); return; }
    seen.add(k);
  }
  if (doh && !SH.isValidDoh(doh)) { err.textContent = t('errDoh'); return; }

  const clash = S.custom.find(x => x.id !== S.editId && x.ips.join(',') === raw.join(','));
  if (clash) { err.textContent = t('errDup'); return; }

  if (S.editId) {
    const cur = S.custom.find(x => x.id === S.editId);
    if (cur) { cur.name = name; cur.ips = raw; cur.doh = doh || null; }
    delete S.res[S.editId]; delete S.det[S.editId];
    toast(t('tEdited', { n: name }));
  } else {
    const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    S.custom.push({ id, name, cat: 'Custom', ips: raw, doh: doh || null, custom: true });
    S.cat = 'All';
    S.q = ''; $('#q').value = '';
    S.sel = id;
    toast(t('tAdded', { n: name }));
  }
  persist();
  closeModal($('#customModal'));
  paintAll();
  const li = rows.get(S.sel);
  if (li) li.scrollIntoView({ block: 'nearest', behavior: S.set.motion ? 'smooth' : 'auto' });
}

function removeCustom(p) {
  S.custom = S.custom.filter(x => x.id !== p.id);
  S.favs = S.favs.filter(x => x !== p.id);
  delete S.res[p.id]; delete S.det[p.id];
  persist();
  paintAll();
  toast(t('tRemoved', { n: p.name }));
}

/* Add or remove a provider from the favorites list, then remember it. */
function toggleFav(p) {
  if (!p || !p.id) return;
  if (isFav(p)) {
    S.favs = S.favs.filter(x => x !== p.id);
    toast(t('tUnfaved', { n: p.name }));
  } else {
    S.favs = [...S.favs, p.id];
    toast(t('tFaved', { n: p.name }));
  }
  persist();
  paintAll();
  syncTray();
}

/* ------------------------------------------------------------------ leak test */

/*
 * Resolvers often report their egress address as a different one from the
 * address you configured. Cloudflare, for example, answers as 172.64.0.0/13
 * even though you asked for 1.1.1.1, and Google's may come back as a
 * 172.217.0.0/16 address rather than 8.8.8.8. Comparing the two literally
 * therefore reported a leak for a perfectly good setup, so the check is done
 * by network range instead.
 */
const EGRESS_RANGES = [
  { net: '1.1.1.0/24', from: 1, to: 1 },
  { net: '1.0.0.0/24', from: 1, to: 0 },
  { net: '8.8.8.0/24', from: 8, to: 8 },
  { net: '8.8.4.0/24', from: 8, to: 4 },
  { net: '9.9.9.0/24', from: 9, to: 9 },
  { net: '9.9.10.0/24', from: 9, to: 10 },
  { net: '149.112.112.0/24', from: 149, to: 112 },
  { net: '208.67.222.0/24', from: 208, to: 67 },
  { net: '208.67.220.0/24', from: 208, to: 67 },
  { net: '64.6.64.0/24', from: 64, to: 6 },
  { net: '94.140.14.0/24', from: 94, to: 140 },
  { net: '94.140.15.0/24', from: 94, to: 140 },
  { net: '185.228.168.0/24', from: 185, to: 228 },
  { net: '185.228.169.0/24', from: 185, to: 228 },
  { net: '76.76.2.0/24', from: 76, to: 76 },
  { net: '76.76.19.0/24', from: 76, to: 76 },
  { net: '45.90.28.0/24', from: 45, to: 90 },
  { net: '195.46.39.0/24', from: 195, to: 46 },
  { net: '185.222.222.0/24', from: 185, to: 222 },
  { net: '80.80.80.0/24', from: 80, to: 80 }
];

/** Does this egress address belong to the same network as the server we set? */
function sameNetwork(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  if (pa.length !== 4 || pb.length !== 4) return false;
  if (pa.some(x => !Number.isFinite(x)) || pb.some(x => !Number.isFinite(x))) return false;
  for (const r of EGRESS_RANGES) {
    if (pa[0] === r.from && pa[1] === r.to && pb[0] === r.from && pb[1] === r.to) return true;
  }
  return false;
}

async function runLeak() {
  const body = $('#leakBody');
  body.replaceChildren(el('p', 'lnote', t('leakRunning')));
  openModal('#leakModal');
  let r;
  try { r = await call(zen.leak(S.adapter)); }
  catch (e) { body.replaceChildren(el('p', 'lnote', e.message)); return; }

  body.replaceChildren();
  const active = activeProvider();

  const sec1 = el('div', 'lsec');
  sec1.append(el('h3', '', t('leakUsing')));
  if (!r.configured.length) sec1.append(el('p', 'lnote', t('leakNone')));
  for (const row of r.answers) {
    const line = el('div', 'lrow');
    line.append(el('span', 'ip', row.ip));
    const st = el('span', 'st ' + (row.ok ? 'ok' : 'no'), row.ok ? t('leakOk') + (row.ms != null ? ' · ' + row.ms + ' ms' : '') : t('leakFail'));
    line.append(st);
    sec1.append(line);
  }
  body.append(sec1);

  if (r.egress.length) {
    const sec2 = el('div', 'lsec');
    sec2.append(el('h3', '', t('leakSeen')));
    for (const ip of r.egress) sec2.append(el('div', 'lrow', el('span', 'ip', ip)));
    body.append(sec2);
  }

  if (active) {
    const have = new Set(r.configured.map(x => x.toLowerCase()));
    const same = r.egress.length
      ? r.egress.every(ip =>
        have.has(ip.toLowerCase()) ||
        servers(active).some(s => s.toLowerCase() === ip.toLowerCase()) ||
        r.configured.some(c => sameNetwork(ip, c)) ||
        servers(active).some(s => sameNetwork(ip, s)))
      : active.ips.every(ip => have.has(ip.toLowerCase()));
    const v = el('div', 'verdict ' + (same ? 'good' : 'bad'), svgIcon(same ? 'check' : 'alert', 16), el('span', '', same ? t('leakMatch') : t('leakDifferent')));
    body.append(v);
  } else if (r.egress.length) {
    body.append(el('div', 'verdict good', svgIcon('check', 16), el('span', '', t('leakMatch'))));
  }
  body.append(el('p', 'lnote', t('leakNote')));
}

/* ------------------------------------------------------------------ network check */
let netTimer = null;
async function checkNet() {
  try { S.netOk = await call(zen.net()); } catch { S.netOk = false; }
  paintStatus();
}

/* ------------------------------------------------------------------ init */
function fillIcons() {
  hydrateIcons(document);
}

async function boot() {
  fillIcons();
  $('#q').placeholder = t('search');

  // If the bridge to the main process is missing there is nothing this window
  // can do, so say so instead of showing an empty screen.
  if (typeof zen === 'undefined' || !zen) {
    const box = $('#empty');
    if (box) {
      box.hidden = false;
      box.textContent = 'ZenDNS could not start. Please close it and open it again.';
    }
    document.body.classList.add('boot-failed');
    return;
  }

  // window buttons
  const wire = (id, name, action) => {
    const b = $(id);
    b.replaceChildren(svgIcon(name, 18));
    b.onclick = () => zen.win(action);
  };
  wire('#wMin', 'wmin', 'min');
  wire('#wMax', 'wmax', 'max');
  wire('#wClose', 'wclose', 'close');
  zen.onWinState(m => {
    $('#shell').classList.toggle('max', !!m);
    $('#wMax').replaceChildren(svgIcon(m ? 'wrestore' : 'wmax', 18));
    $('#wMax').title = m ? 'Restore' : 'Maximize';
  });

  zen.version().then(r => { if (r.ok) { S.ver = r.data; paintStatus(); paintSettings(); } });
  zen.caps().then(r => { if (r.ok) { S.caps = r.data; paintSettings(); } });
  zen.onUpdate(u => { S.update = u; paintStatus(); });
  zen.onRefresh(() => refresh());

  // stored data first, so the first paint already has the right colours
  try {
    const d = await call(zen.load());
    S.custom = (d.custom || []).map(p => ({ ...p, cat: 'Custom', custom: true }));
    S.favs = d.favs || [];
    if (d.settings) Object.assign(S.set, d.settings);
    if (d.recovered) toast(t('tRecovered'), true);
  } catch { }

  applySettings(false);

  try {
    const d = await call(zen.init());
    S.adapters = d.adapters || [];
    S.def = d.def || '';
    S.adapter = d.sel || '';
    S.cur = d.state || null;
    S.caps = d.caps || S.caps;
  } catch (e) { toast(e.message, true); }

  S.ready = true;
  applySettings(false);
  checkNet();
  netTimer = setInterval(checkNet, 60000);

  if (S.adapter && !S.cur) refresh();
  if (S.set.auto) setTimeout(() => testAll(), 400);

  zen.startupGet().then(r => { S.startup = r.ok ? r.data : false; paintStartup(); }).catch(() => { });
}

function paintStartup() {
  const box = $('#optStartup');
  box.checked = !!S.startup;
  box.disabled = S.startup === null || S.startup === undefined;
}

async function refresh() {
  if (!S.adapter) { S.cur = null; paintAll(); return; }
  try { S.cur = await call(zen.state(S.adapter)); }
  catch (e) { S.cur = null; }
  paintAll();
  checkNet();
}

/* ------------------------------------------------------------------ events */
/* The top edge of the list only fades once it has been scrolled, so the first
   rows are never dimmed while the list is at rest. */
{
  const lw = $('.listwrap');
  if (lw) {
    const sync = () => lw.classList.toggle('is-scrolled', lw.scrollTop > 2);
    lw.addEventListener('scroll', sync, { passive: true });
    sync();
  }
}

$('#testBtn').onclick = () => testAll();
$('#autoBtn').onclick = () => resetToAuto();
$('#flushBtn').onclick = () => flushCache();
$('#addBtn').onclick = () => openCustom(null);
$('#leakBtn').onclick = () => runLeak();
$('#setBtn').onclick = () => { paintSettings(); openModal('#settingsModal'); };
$('#setDone').onclick = () => closeModal($('#settingsModal'));

$('#adapter').onchange = e => { S.adapter = e.target.value; S.cur = null; paintHero(); refresh(); };

// search
function setSearch(open) {
  S.searchOpen = open;
  $('#sbar').classList.toggle('open', open);
  $('#sbar').inert = !open;
  $('#searchBtn').setAttribute('aria-pressed', String(open));
  if (open) setTimeout(() => $('#q').focus(), 80);
  else if (S.q) { S.q = ''; $('#q').value = ''; renderList(); }
}
$('#searchBtn').onclick = () => setSearch(!S.searchOpen);
$('#q').oninput = e => { S.q = e.target.value; renderList(); };
$('#qClear').onclick = () => {
  if (S.q) { S.q = ''; $('#q').value = ''; renderList(); $('#q').focus(); }
  else setSearch(false);
};

// settings tabs
function showPane(name) {
  $$('.stab').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.tab === name)));
  $$('.spane').forEach(p => { p.hidden = p.dataset.pane !== name; });
}

/** Opens Settings on a given tab, e.g. openSettings('about'). */
function openSettings(name) {
  paintSettings();
  openModal('#settingsModal');
  if (name) showPane(name);
}

$$('.stab').forEach(b => {
  b.onclick = () => {
    showPane(b.dataset.tab);
  };
});

// settings switches
$('#optAuto').onchange = e => { S.set.auto = e.target.checked; persist(); };
$('#optTray').onchange = e => {
  S.set.tray = e.target.checked;
  persist();
  zen.startupRefresh();
};
$('#optMotion').onchange = e => { S.set.motion = e.target.checked; applySettings(); };
$('#optRollback').onchange = e => { S.set.rollback = e.target.checked; persist(); };
$('#optV6').onchange = e => { S.set.v6 = e.target.checked; applySettings(); };
$('#optDoh').onchange = e => {
  if (!S.caps.doh) { e.target.checked = false; toast(t('dohUnsupported'), true); return; }
  S.set.doh = e.target.checked;
  persist();
  renderList();
};
$('#optStartup').onchange = async e => {
  const want = e.target.checked;
  e.target.disabled = true;
  try { S.startup = await call(zen.startupSet(want)); }
  catch (err) { toast(t('tStartupFail', { e: err.message }), true); }
  paintStartup();
};

$('#resetNet').onclick = async () => {
  const ok = await confirmBox(t('resetNetwork'), t('resetNetworkHint'), t('resetNetwork'));
  if (!ok) return;
  try {
    await call(zen.resetnet());
    toast(t('tNetReset'));
  } catch (e) { toast(e.message, true); }
};
$('#checkUpd').onclick = async () => {
  $('#checkUpd').disabled = true;
  $('#checkUpd').textContent = t('checking');
  try {
    const u = await call(zen.update(true));
    S.update = u;
    paintStatus();
    paintSettings();     // so the version line shows the newer release too
    if (u.newer) toast(t('updateAvailable') + ' — v' + u.latest);
    else toast(t('upToDate') + ' · v' + u.current);
  } catch (e) { toast(e.message, true); }
  $('#checkUpd').disabled = false;
  $('#checkUpd').textContent = t('checkUpdates');
};
$('#openLog').onclick = async () => { try { await call(zen.openlog()); } catch (e) { toast(e.message, true); } };
$('#ghBtn').onclick = () => zen.github();
$('#webBtn').onclick = () => zen.openExternal('https://zendns.ir');
$('#updBtn').onclick = () => {
  // When a newer version exists the click goes straight to the release page;
  // otherwise it opens Settings on the About tab, where the version and the
  // update check live.
  if (S.update && S.update.newer) zen.openExternal(S.update.url || 'https://github.com/OXlNO/ZenDNS/releases');
  else openSettings('about');
};
$('#exportBtn').onclick = async () => {
  try {
    const r = await call(zen.exportList());
    if (!r.canceled) toast(t('tExported', { n: r.custom, path: r.path.split(/[\\/]/).pop() }));
  } catch (e) { toast(e.message, true); }
};
$('#importBtn').onclick = async () => {
  try {
    const r = await call(zen.importList());
    if (r.canceled) return;
    const d = await call(zen.load());
    S.custom = (d.custom || []).map(p => ({ ...p, cat: 'Custom', custom: true }));
    S.favs = d.favs || [];
    paintAll();
    toast(t('tImported', { n: r.custom }));
  } catch (e) { toast(e.message, true); }
};

// custom dialog
$('#customForm').addEventListener('submit', submitCustom);

// modal closing
document.addEventListener('click', e => {
  const closer = e.target.closest('[data-close]');
  if (closer) {
    const m = closer.closest('.modal');
    if (m) closeModal(m);
  }
});

// keyboard
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
  if (e.key === 'Escape') {
    if (openStack.length) { e.preventDefault(); closeTop(); return; }
    if (S.searchOpen) { setSearch(false); return; }
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault(); setSearch(true); $('#q').select(); return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') {
    e.preventDefault(); testAll(); return;
  }
  if (typing) return;
  if (e.key === 'Enter' && S.sel && !openStack.length) {
    const p = byId(S.sel);
    if (p) { e.preventDefault(); applyProvider(p, null); }
    return;
  }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !openStack.length) {
    const ids = [...rows.keys()].filter(id => rows.get(id).isConnected);
    if (!ids.length) return;
    e.preventDefault();
    const i = ids.indexOf(S.sel);
    const next = e.key === 'ArrowDown' ? Math.min(ids.length - 1, i + 1) : Math.max(0, i - 1);
    S.sel = ids[next];
    paintSelection();
    rows.get(S.sel).scrollIntoView({ block: 'nearest' });
  }
});

window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
  if (S.set.theme === 'system') applySettings(false);
});

boot();

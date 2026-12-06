/*
 * shared.js - logic used by BOTH the window (renderer) and the background part (main).
 *
 * The most important thing in this file is cleanServers(): it is the ONE place that
 * decides which DNS addresses are "real" and which are Windows placeholders. The status
 * circle, the "is this provider in use" check, the tray icon and the rollback code all
 * call it, so they can never disagree with each other.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ZenShared = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const HEX4 = /^[0-9a-f]{1,4}$/i;

  function isIPv4(s) {
    if (typeof s !== 'string') return false;
    const p = s.split('.');
    if (p.length !== 4) return false;
    return p.every(x => /^\d{1,3}$/.test(x) && Number(x) <= 255);
  }

  function isIPv6(s) {
    if (typeof s !== 'string') return false;
    if (s.indexOf(':') === -1) return false;
    if (!/^[0-9a-f:.]+$/i.test(s)) return false;
    let body = s;
    const tail = body.slice(body.lastIndexOf(':') + 1);
    if (tail.indexOf('.') !== -1) {
      if (!isIPv4(tail)) return false;
      body = body.slice(0, body.lastIndexOf(':') + 1) + '0:0';
    }
    const halves = body.split('::');
    if (halves.length > 2) return false;
    const groups = str => (str ? str.split(':') : []);
    const head = groups(halves[0]);
    if (halves.length === 1) return head.length === 8 && head.every(g => HEX4.test(g));
    const rest = groups(halves[1]);
    if (![...head, ...rest].every(g => HEX4.test(g))) return false;
    return head.length + rest.length <= 7;
  }

  const isIP = s => isIPv4(s) || isIPv6(s);

  // "fe80::1%12" -> "fe80::1"
  function stripZone(s) {
    if (typeof s !== 'string') return '';
    const i = s.indexOf('%');
    const t = (i === -1 ? s : s.slice(0, i)).trim();
    return t;
  }

  const firstHextet = ip => {
    const s = ip.replace(/^::/, '0::');
    const h = s.split(':')[0];
    return parseInt(h || '0', 16);
  };

  const isLoopback = ip => ip === '::1' || /^127\./.test(ip);
  const isUnspecified = ip => ip === '::' || ip === '0.0.0.0';
  // 169.254.x.x is the IPv4 "no address yet" range; useless as a DNS server.
  const isLinkLocal4 = ip => /^169\.254\./.test(ip);
  const isLinkLocal6 = ip => {
    const h = firstHextet(ip);
    return h >= 0xfe80 && h <= 0xfebf;
  };
  // Windows still returns the deprecated site-local fec0::/10 placeholders.
  const isSiteLocal6 = ip => {
    const h = firstHextet(ip);
    return h >= 0xfec0 && h <= 0xfeff;
  };
  const isMulticast6 = ip => firstHextet(ip) >= 0xff00;
  // fc00::/7 - private, never a public DNS server
  const isUniqueLocal6 = ip => {
    const h = firstHextet(ip);
    return h >= 0xfc00 && h <= 0xfdff;
  };
  // Only true, routable addresses are worth showing under the status circle.
  const isGlobal6 = ip => {
    if (!isIPv6(ip)) return false;
    const h = firstHextet(ip);
    return h >= 0x2000 && h <= 0x3fff;
  };

  /**
   * Clean a raw list of DNS servers coming from Windows.
   *  1. drop the "%zone" suffix
   *  2. drop fec0: placeholders, fe80: link-local, loopback and "no address" entries
   *  3. drop duplicates
   * The order of the real servers is kept.
   */
  function cleanServers(list) {
    const out = [];
    const seen = new Set();
    for (const raw of Array.isArray(list) ? list : list == null ? [] : [list]) {
      const ip = stripZone(raw);
      if (!ip || !isIP(ip)) continue;
      if (isLoopback(ip) || isUnspecified(ip) || isLinkLocal4(ip)) continue;
      if (isIPv6(ip) && (isSiteLocal6(ip) || isLinkLocal6(ip) || isMulticast6(ip))) continue;
      const key = ip.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(ip);
    }
    return out;
  }

  const v4only = l => cleanServers(l).filter(isIPv4);
  const v6only = l => cleanServers(l).filter(isIPv6);

  /**
   * What to print under the status circle.
   * IPv4 always; IPv6 only when "Include IPv6" is on and the address is a real global one.
   * At most two addresses, then "+N".
   */
  function displayList(list, includeV6) {
    const clean = cleanServers(list);
    const allowed = clean.filter(ip => isIPv4(ip) || (includeV6 && isGlobal6(ip)));
    // IPv4 first (the addresses people recognise), then IPv6; order kept inside each family.
    const shown = [...allowed.filter(isIPv4), ...allowed.filter(ip => !isIPv4(ip))];
    const visible = shown.slice(0, 2);
    return {
      all: clean,
      visible,
      hidden: Math.max(0, shown.length - visible.length),
      text: visible.length ? visible.join(', ') : '',
      full: clean.join(', ')
    };
  }

  /** https://host/path - nothing else. Used before every DoH command. */
  function isValidDoh(url) {
    if (typeof url !== 'string') return false;
    const s = url.trim();
    if (!s || s.length > 300) return false;
    if (!/^https:\/\//i.test(s)) return false;
    if (/[\s"'`<>\\]/.test(s)) return false;
    const rest = s.slice(8);
    if (!rest) return false;
    const host = rest.split(/[/?#]/)[0];
    if (!host || host.indexOf('@') !== -1) return false;
    const name = host.split(':')[0];
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(name)) return false;
    return true;
  }

  /** 1.2.3 < 1.2.4 ; ignores a leading "v" and any -beta suffix. */
  function compareVersions(a, b) {
    const norm = v => String(v || '0').replace(/^v/i, '').split('-')[0].split('.').map(n => parseInt(n, 10) || 0);
    const x = norm(a), y = norm(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const d = (x[i] || 0) - (y[i] || 0);
      if (d) return d > 0 ? 1 : -1;
    }
    return 0;
  }

  return {
    isIPv4, isIPv6, isIP, stripZone, cleanServers, v4only, v6only, displayList,
    isValidDoh, compareVersions,
    isLoopback, isLinkLocal6, isSiteLocal6, isGlobal6, isUniqueLocal6
  };
});

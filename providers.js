/*
 * providers.js - the built-in server list.
 *
 * Reviewed for 1.5.0:
 *   - removed Oracle Dyn (216.146.35.35/.36.36): the free Dyn resolver was retired.
 *   - removed Freenom World (80.80.80.80/.81.81): Freenom's public resolver was retired.
 *   - added the published IPv6 addresses wherever a provider offers them.
 */
(function (root) {
  const BUILTIN = [
    // ---- Global -------------------------------------------------------------
    { id: 'google', name: 'Google Public DNS', cat: 'Global', game: 1, ic: 'globe', c: '#6ea8fe', ips: ['8.8.8.8', '8.8.4.4'], v6: ['2001:4860:4860::8888', '2001:4860:4860::8844'] },
    { id: 'cloudflare', name: 'Cloudflare', cat: 'Global', game: 1, ic: 'cloud', c: '#f6a04d', ips: ['1.1.1.1', '1.0.0.1'], v6: ['2606:4700:4700::1111', '2606:4700:4700::1001'] },
    { id: 'opendns', name: 'OpenDNS', cat: 'Global', ic: 'umbrella', c: '#f2b23a', ips: ['208.67.222.222', '208.67.220.220'], v6: ['2620:119:35::35', '2620:119:53::53'] },
    { id: 'comodo', name: 'Comodo Secure DNS', cat: 'Global', ic: 'lockcheck', c: '#58c9a0', ips: ['8.26.56.26', '8.20.247.20'] },
    { id: 'level3', name: 'Level3 (Lumen)', cat: 'Global', game: 1, ic: 'layers', c: '#8ab4f8', ips: ['4.2.2.1', '4.2.2.2'] },
    { id: 'verisign', name: 'Verisign Public DNS', cat: 'Global', ic: 'compass', c: '#7dd3c0', ips: ['64.6.64.6', '64.6.65.6'] },
    { id: 'neustar', name: 'Neustar UltraDNS', cat: 'Global', ic: 'hex', c: '#c4a6ff', ips: ['156.154.70.1', '156.154.71.1'] },
    { id: 'controld', name: 'Control D', cat: 'Global', game: 1, ic: 'rocket', c: '#ff8fb1', ips: ['76.76.2.0', '76.76.10.0'], v6: ['2606:1a40::', '2606:1a40:1::'] },
    { id: 'dnssb', name: 'DNS.SB', cat: 'Global', ic: 'network', c: '#6ee7d8', ips: ['185.222.222.222', '45.11.45.11'], v6: ['2a09::', '2a11::'] },
    { id: 'yandex', name: 'Yandex DNS', cat: 'Global', ic: 'target', c: '#ff7b7b', ips: ['77.88.8.8', '77.88.8.1'], v6: ['2a02:6b8::2:242'] },
    { id: 'quad101', name: 'Quad101', cat: 'Global', ic: 'cpu', c: '#ffb86b', ips: ['101.101.101.101', '101.102.103.104'], v6: ['2001:b000:168::1', '2001:b000:168::2'] },
    { id: 'he', name: 'Hurricane Electric', cat: 'Global', ic: 'wind', c: '#7fb8ff', ips: ['74.82.42.42'], v6: ['2001:470:20::2'] },
    { id: 'quad9u', name: 'Quad9 Unfiltered', cat: 'Global', ic: 'shieldoff', c: '#c9a8ff', ips: ['9.9.9.10', '149.112.112.10'], v6: ['2620:fe::10', '2620:fe::fe:10'] },
    { id: 'adguardnf', name: 'AdGuard Non-filtering', cat: 'Global', ic: 'funnel', c: '#8fdc9f', ips: ['94.140.14.140', '94.140.14.141'], v6: ['2a10:50c0::1:ff', '2a10:50c0::2:ff'] },
    { id: 'freedns', name: 'FreeDNS', cat: 'Global', ic: 'gift', c: '#ff9b7a', ips: ['37.235.1.174', '37.235.1.177'] },

    // ---- Privacy & safety ---------------------------------------------------
    { id: 'uncensored', name: 'UncensoredDNS', cat: 'Privacy', ic: 'megaphone', c: '#ffb347', ips: ['91.239.100.100', '89.233.43.71'] },
    { id: 'dnswatch', name: 'DNS.WATCH', cat: 'Privacy', ic: 'eye', c: '#70d6ff', ips: ['84.200.69.80', '84.200.70.40'] },
    { id: 'safedns', name: 'SafeDNS', cat: 'Privacy', ic: 'lock', c: '#9ad17a', ips: ['195.46.39.39', '195.46.39.40'] },
    { id: 'cznic', name: 'CZ.NIC ODVR', cat: 'Privacy', ic: 'flag', c: '#ff7f9f', ips: ['193.17.47.1', '185.43.135.1'] },
    { id: 'quad9', name: 'Quad9', cat: 'Privacy', ic: 'shield', c: '#b392f0', ips: ['9.9.9.9', '149.112.112.112'], v6: ['2620:fe::fe', '2620:fe::9'] },
    { id: 'adguard', name: 'AdGuard DNS', cat: 'Privacy', ic: 'ban', c: '#68d391', ips: ['94.140.14.14', '94.140.15.15'], v6: ['2a10:50c0::ad1:ff', '2a10:50c0::ad2:ff'] },
    { id: 'adguardfam', name: 'AdGuard Family', cat: 'Privacy', ic: 'family', c: '#7be08f', ips: ['94.140.14.15', '94.140.15.16'], v6: ['2a10:50c0::dad:ff', '2a10:50c0::bad:ff'] },
    { id: 'cleanbrowsing', name: 'CleanBrowsing Security', cat: 'Privacy', ic: 'sparkle', c: '#6cc3e8', ips: ['185.228.168.9', '185.228.169.9'], v6: ['2a0d:2a00:1::', '2a0d:2a00:2::'] },
    { id: 'cbfamily', name: 'CleanBrowsing Family', cat: 'Privacy', ic: 'heart', c: '#ff8aa8', ips: ['185.228.168.168', '185.228.169.168'], v6: ['2a0d:2a00:1::2', '2a0d:2a00:2::2'] },
    { id: 'cfmalware', name: 'Cloudflare Security', cat: 'Privacy', ic: 'cloudcheck', c: '#f6a04d', ips: ['1.1.1.2', '1.0.0.2'], v6: ['2606:4700:4700::1112', '2606:4700:4700::1002'] },
    { id: 'cffamily', name: 'Cloudflare Family', cat: 'Privacy', ic: 'smile', c: '#ffc857', ips: ['1.1.1.3', '1.0.0.3'], v6: ['2606:4700:4700::1113', '2606:4700:4700::1003'] },
    { id: 'opendnsfam', name: 'OpenDNS FamilyShield', cat: 'Privacy', ic: 'home', c: '#f2b23a', ips: ['208.67.222.123', '208.67.220.123'], v6: ['2620:119:35::123', '2620:119:53::123'] },
    { id: 'alternate', name: 'Alternate DNS', cat: 'Privacy', ic: 'eyeoff', c: '#9fe0a8', ips: ['76.76.19.19', '76.223.122.150'] },
    { id: 'dns0', name: 'DNS0.EU', cat: 'Privacy', ic: 'leaf', c: '#7ddc9a', ips: ['193.110.81.0', '185.253.5.0'] },
    { id: 'mullvad', name: 'Mullvad DNS', cat: 'Privacy', ic: 'incognito', c: '#ffd24a', ips: ['194.242.2.2'], v6: ['2a07:e340::2'] },
    { id: 'mullvadad', name: 'Mullvad Ad-blocking', cat: 'Privacy', ic: 'shieldx', c: '#ffb04a', ips: ['194.242.2.3'], v6: ['2a07:e340::3'] },
    { id: 'controldads', name: 'Control D Adblock', cat: 'Privacy', ic: 'gauge', c: '#ff7eb6', ips: ['76.76.2.2', '76.76.10.2'], v6: ['2606:1a40::2', '2606:1a40:1::2'] },
    { id: 'digitalegesellschaft', name: 'Digitale Gesellschaft', cat: 'Privacy', ic: 'cross', c: '#ff6b6b', ips: ['185.95.218.42', '185.95.218.43'] },
    { id: 'ciracs', name: 'CIRA Canadian Shield', cat: 'Privacy', ic: 'mountain', c: '#ff8a80', ips: ['149.112.121.20', '149.112.122.20'] },
    { id: 'yandexsafe', name: 'Yandex Safe', cat: 'Privacy', ic: 'lifebuoy', c: '#ffb36b', ips: ['77.88.8.88', '77.88.8.2'] },

    // ---- Regional (Iran) ----------------------------------------------------
    { id: 'shecan', name: 'Shecan', cat: 'Regional', ic: 'key', c: '#f2c94c', ips: ['178.22.122.100', '185.51.200.2'] },
    { id: '403', name: '403.online', cat: 'Regional', ic: 'unlock', c: '#ef8a7a', ips: ['10.202.10.202', '10.202.10.102'] },
    { id: 'begzar', name: 'Begzar', cat: 'Regional', ic: 'plane', c: '#5fd8c4', ips: ['185.55.226.26', '185.55.225.25'] },
    { id: 'radar', name: 'Radar Game', cat: 'Regional', game: 1, ic: 'gamepad', c: '#e879b9', ips: ['10.202.10.10', '10.202.10.11'] },
    { id: 'electro', name: 'Electro', cat: 'Regional', game: 1, ic: 'bolt', c: '#ffd54a', ips: ['78.157.42.100', '78.157.42.101'] },
    { id: 'pishgaman', name: 'Pishgaman', cat: 'Regional', ic: 'wifi', c: '#79d9e8', ips: ['5.202.100.100', '5.202.100.101'] },
    { id: 'shatel', name: 'Shatel', cat: 'Regional', ic: 'gem', c: '#ff9ec7', ips: ['85.15.1.14', '85.15.1.15'] },
    { id: 'tci', name: 'TCI (Mokhaberat)', cat: 'Regional', ic: 'phone', c: '#6fc5ff', ips: ['217.218.127.127', '217.218.155.155'] }
  ];

  // DNS-over-HTTPS endpoints (used when "Encrypted DNS" is on and Windows supports it)
  const DOH = {
    google: 'https://dns.google/dns-query',
    cloudflare: 'https://cloudflare-dns.com/dns-query',
    cfmalware: 'https://security.cloudflare-dns.com/dns-query',
    cffamily: 'https://family.cloudflare-dns.com/dns-query',
    quad9: 'https://dns.quad9.net/dns-query',
    quad9u: 'https://dns10.quad9.net/dns-query',
    adguard: 'https://dns.adguard-dns.com/dns-query',
    adguardfam: 'https://family.adguard-dns.com/dns-query',
    adguardnf: 'https://unfiltered.adguard-dns.com/dns-query',
    opendns: 'https://doh.opendns.com/dns-query',
    opendnsfam: 'https://doh.familyshield.opendns.com/dns-query',
    cleanbrowsing: 'https://doh.cleanbrowsing.org/doh/security-filter/',
    cbfamily: 'https://doh.cleanbrowsing.org/doh/family-filter/',
    controld: 'https://freedns.controld.com/p0',
    controldads: 'https://freedns.controld.com/p2',
    dnssb: 'https://doh.dns.sb/dns-query',
    dns0: 'https://dns0.eu/',
    cznic: 'https://odvr.nic.cz/doh',
    mullvad: 'https://dns.mullvad.net/dns-query',
    mullvadad: 'https://adblock.dns.mullvad.net/dns-query',
    digitalegesellschaft: 'https://dns.digitale-gesellschaft.ch/dns-query',
    ciracs: 'https://protected.canadianshield.cira.ca/dns-query'
  };
  BUILTIN.forEach(p => { p.doh = DOH[p.id] || null; });

  if (typeof module === 'object' && module.exports) module.exports = BUILTIN;
  else root.ZEN_PROVIDERS = BUILTIN;
})(typeof globalThis !== 'undefined' ? globalThis : this);

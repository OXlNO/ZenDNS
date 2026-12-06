/*
 * Self-test for the shared logic. Run with:  npm test
 * No network, no Electron - it only checks the pure functions.
 */
const S = require('../shared');

let pass = 0;
let fail = 0;

function eq(name, got, want) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(want);
  if (a === b) { pass++; return; }
  fail++;
  console.log('FAIL  ' + name + '\n      got:  ' + a + '\n      want: ' + b);
}
function ok(name, cond) {
  if (cond) { pass++; return; }
  fail++;
  console.log('FAIL  ' + name);
}

// --- the exact case from the bug report -------------------------------------
eq('cleanServers: bug report sample',
  S.cleanServers(['fec0:0:0:ffff::1%1', 'fec0:0:0:ffff::2%1', '192.168.1.1', 'fe80::1%12', '8.8.8.8', '8.8.8.8']),
  ['192.168.1.1', '8.8.8.8']);

// --- other shapes Windows produces ------------------------------------------
eq('cleanServers: loopback + unspecified removed',
  S.cleanServers(['::1', '127.0.0.1', '0.0.0.0', '::', '1.1.1.1']), ['1.1.1.1']);
eq('cleanServers: order kept, duplicates collapsed',
  S.cleanServers(['9.9.9.9', '1.1.1.1', '9.9.9.9']), ['9.9.9.9', '1.1.1.1']);
eq('cleanServers: garbage ignored',
  S.cleanServers(['', 'not-an-ip', null, undefined, 42, '1.2.3.4.5', '8.8.8.8']), ['8.8.8.8']);
eq('cleanServers: global IPv6 kept',
  S.cleanServers(['2606:4700:4700::1111']), ['2606:4700:4700::1111']);
eq('cleanServers: 169.254 dropped',
  S.cleanServers(['169.254.10.1', '8.8.4.4']), ['8.8.4.4']);
eq('cleanServers: accepts a single string', S.cleanServers('8.8.8.8'), ['8.8.8.8']);
eq('cleanServers: null-safe', S.cleanServers(null), []);

// --- what the circle prints --------------------------------------------------
const d1 = S.displayList(['192.168.1.1', 'fe80::1%12', 'fec0:0:0:ffff::1'], false);
eq('display: IPv4 only when IPv6 is off', d1.visible, ['192.168.1.1']);
eq('display: nothing valid -> empty text', S.displayList(['fec0:0:0:ffff::1']).text, '');

const d2 = S.displayList(['192.168.1.1', '2606:4700:4700::1111', '8.8.8.8'], true);
eq('display: two addresses max', d2.visible, ['192.168.1.1', '8.8.8.8']);
eq('display: counts the rest', d2.hidden, 1);

const d3 = S.displayList(['1.1.1.1', '2a02:6b8::2:242'], true);
eq('display: IPv6 shown when on', d3.visible, ['1.1.1.1', '2a02:6b8::2:242']);
eq('display: tooltip has everything', d3.full, '1.1.1.1, 2a02:6b8::2:242');

// --- address validation ------------------------------------------------------
ok('isIPv4 valid', S.isIPv4('8.8.4.4'));
ok('isIPv4 rejects 999', !S.isIPv4('999.1.1.1'));
ok('isIPv4 rejects short', !S.isIPv4('1.1.1'));
ok('isIPv6 full', S.isIPv6('2001:4860:4860::8888'));
ok('isIPv6 compressed', S.isIPv6('::1'));
ok('isIPv6 embedded v4', S.isIPv6('::ffff:192.168.1.1'));
ok('isIPv6 rejects double ::', !S.isIPv6('1::2::3'));
ok('isIPv6 rejects 9 groups', !S.isIPv6('1:2:3:4:5:6:7:8:9'));
ok('isIPv6 rejects zone', !S.isIPv6('fe80::1%12'));

// --- DoH URL validation ------------------------------------------------------
ok('doh https ok', S.isValidDoh('https://dns.google/dns-query'));
ok('doh plain http rejected', !S.isValidDoh('http://dns.google/dns-query'));
ok('doh credentials rejected', !S.isValidDoh('https://user:pw@dns.google/q'));
ok('doh spaces rejected', !S.isValidDoh('https://dns.google/ dns-query'));
ok('doh quote rejected', !S.isValidDoh("https://dns.google/'x"));
ok('doh empty rejected', !S.isValidDoh(''));
ok('doh single word rejected', !S.isValidDoh('https://localhost'));

// --- version compare ---------------------------------------------------------
eq('version newer', S.compareVersions('1.5.0', '1.4.2'), 1);
eq('version same', S.compareVersions('v1.5.0', '1.5.0'), 0);
eq('version older', S.compareVersions('1.4.2', '1.5.0'), -1);
eq('version 1.10 > 1.9', S.compareVersions('1.10.0', '1.9.9'), 1);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

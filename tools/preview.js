/*
 * tools/preview.js - renders the window offscreen and saves screenshots.
 * Only used during development:  npx electron tools/preview.js
 */
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '.preview');

const MOCK = `
const { contextBridge } = require('electron');
const ok = data => Promise.resolve({ ok: true, data });
const providers = [
  { id:'cloudflare', name:'Cloudflare', cat:'Global', ips:['1.1.1.1','1.0.0.1'], v6:['2606:4700:4700::1111','2606:4700:4700::1001'], doh:'https://cloudflare-dns.com/dns-query', ic:'cloud', c:'#f6a04d', game:1 },
  { id:'google', name:'Google Public DNS', cat:'Global', ips:['8.8.8.8','8.8.4.4'], v6:['2001:4860:4860::8888'], doh:'https://dns.google/dns-query', ic:'globe', c:'#6ea8fe', game:1 },
  { id:'quad9', name:'Quad9', cat:'Privacy', ips:['9.9.9.9','149.112.112.112'], v6:['2620:fe::fe'], doh:'https://dns.quad9.net/dns-query', ic:'shield', c:'#b392f0' },
  { id:'adguard', name:'AdGuard DNS', cat:'Privacy', ips:['94.140.14.14','94.140.15.15'], doh:'https://dns.adguard-dns.com/dns-query', ic:'ban', c:'#68d391' },
  { id:'opendns', name:'OpenDNS', cat:'Global', ips:['208.67.222.222','208.67.220.220'], v6:['2620:119:35::35'], doh:'https://doh.opendns.com/dns-query', ic:'umbrella', c:'#f2b23a' },
  { id:'shecan', name:'Shecan', cat:'Regional', ips:['178.22.122.100','185.51.200.2'], ic:'key', c:'#f2c94c' }
];
const rows = providers.map((p,i) => ({
  n: 'Ethernet', manual: true,
  v4: i === 0 ? ['1.1.1.1','1.0.0.1'] : ['192.168.1.1'],
  v6: i === 0 ? ['2606:4700:4700::1111'] : ['fec0:0:0:ffff::1%1','fe80::1%12'],
  m: true, doh: i === 0 ? ['1.1.1.1'] : []
}));
contextBridge.exposeInMainWorld('zen', {
  init: () => ok({
    adapters: [
      { name:'Ethernet', desc:'Intel(R) Ethernet Connection', virtual:false, def:true },
      { name:'Wi-Fi', desc:'Intel(R) Wi-Fi 6 AX201', virtual:false, def:false },
      { name:'VMware Network Adapter VMnet8', desc:'VMware Virtual Ethernet Adapter', virtual:true, def:false }
    ],
    def:'Ethernet', sel:'__all__',
    state: { manual:true, servers:['1.1.1.1','1.0.0.1','2606:4700:4700::1111'], doh:['1.1.1.1'], mixed:false, adapters: rows },
    caps: { doh:true, build:22631 }
  }),
  version: () => ok('1.5.0'),
  caps: () => ok({ doh:true, build:22631 }),
  github: () => ok(true),
  adapters: () => ok([]),
  state: () => ok({ manual:true, servers:['1.1.1.1','1.0.0.1'], doh:['1.1.1.1'], mixed:false, adapters: rows }),
  apply: () => ok({ state:{ manual:true, servers:['1.1.1.1'], doh:[], mixed:false, adapters: rows }, doh:'on' }),
  reset: () => ok({ manual:false, servers:['192.168.1.1'], doh:[], mixed:false, adapters: rows }),
  flush: () => ok(true),
  test: ips => ok({ ms: 12 + Math.round(Math.random()*60), jitter: 3, loss: 0, ip: ips[0], ips: [] }),
  leak: () => ok({ configured:['1.1.1.1','1.0.0.1'], answers:[{ip:'1.1.1.1',ok:true,ms:12},{ip:'1.0.0.1',ok:true,ms:14}], egress:['1.1.1.1'], mixed:false }),
  resetnet: () => ok({ restart:true }),
  net: () => ok(true),
  update: () => ok({ current:'1.5.0', latest:'1.5.0', newer:false, url:'' }),
  openlog: () => ok(''),
  exportList: () => ok({ canceled:true }),
  importList: () => ok({ canceled:true }),
  load: () => ok({ custom:[{ id:'c1', name:'My office DNS', cat:'Custom', ips:['10.0.0.1','10.0.0.2'], custom:true }], favs:['cloudflare','quad9'], settings:{ theme:'dark', accent:'violet', lang:'en', density:'comfortable', auto:false, v6:true, rollback:true, doh:true, tray:true, motion:true } }),
  save: () => ok(true),
  startupGet: () => ok(true),
  startupSet: () => ok(true),
  startupRefresh: () => {},
  tray: () => {},
  onRefresh: () => {},
  onUpdate: () => {},
  win: () => {},
  onWinState: () => {}
});
`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'mock.js'), MOCK);

app.commandLine.appendSwitch('force-color-profile', 'srgb');
app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1000, height: 700, show: false,
    backgroundColor: '#0A0714',
    webPreferences: {
      preload: path.join(OUT, 'mock.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      offscreen: false
    }
  });
  await win.loadFile(path.join(ROOT, 'index.html'));
  await win.webContents.insertCSS('*,*::before,*::after{animation:none !important;transition:none !important}');
  await new Promise(r => setTimeout(r, 900));

  const shot = async (name) => {
    const img = await win.capturePage();
    fs.writeFileSync(path.join(OUT, name + '.png'), img.toPNG());
    console.log('saved', name);
  };

  await win.webContents.executeJavaScript('document.querySelector("#testBtn").click(); 0');
  await new Promise(r => setTimeout(r, 1800));
  await shot('01-main');

  await win.webContents.executeJavaScript('document.querySelector("#setBtn").click(); 0');
  await new Promise(r => setTimeout(r, 500));
  await shot('02-settings');

  await win.webContents.executeJavaScript('document.querySelector("[data-tab=network]").click(); 0');
  await new Promise(r => setTimeout(r, 400));
  await shot('03-settings-network');

  await win.webContents.executeJavaScript('document.querySelector("[data-close]").click(); document.documentElement.dataset.theme="light"; 0');
  await new Promise(r => setTimeout(r, 600));
  await shot('04-light');

  await win.webContents.executeJavaScript('document.documentElement.dataset.theme="dark"; document.querySelector("#setBtn").click(); document.querySelectorAll("#segLang button")[1].click(); document.querySelector("#setDone").click(); 0');
  await new Promise(r => setTimeout(r, 700));
  await shot('05-persian');

  await win.webContents.executeJavaScript('document.querySelector("#setBtn").click(); document.querySelectorAll("#segLang button")[0].click(); document.querySelector("#setDone").click(); document.querySelector("#leakBtn").click(); 0');
  await new Promise(r => setTimeout(r, 700));
  await shot('06-leak');

  app.quit();
});

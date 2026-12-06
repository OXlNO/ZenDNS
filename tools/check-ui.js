/*
 * A full end-to-end check of the app window.
 *
 * Loads the real index.html with the real preload, so the bridge to the main
 * process is there, then asks the page what it managed to draw.
 *
 * Run with:  electron tools/check-ui.js
 */
const path = require('path');
const { app, BrowserWindow } = require('electron');

const ROOT = path.join(__dirname, '..');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1280, height: 760, show: false,
    webPreferences: {
      preload: path.join(ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const problems = [];
  win.webContents.on('console-message', (e, level, message) => {
    if (level >= 2) problems.push(message);
  });

  await win.loadFile(path.join(ROOT, 'index.html'));
  await new Promise(r => setTimeout(r, 3500));

  const probe = await win.webContents.executeJavaScript(`(() => {
    const q = s => document.querySelector(s);
    const bar = q('.statusbar');
    const brand = q('.wordmark');
    return {
      rows: document.querySelectorAll('.row').length,
      tabs: document.querySelectorAll('.tabs button').length,
      brandText: brand ? brand.textContent.trim() : null,
      brandGradient: brand ? getComputedStyle(brand).backgroundImage.slice(0, 30) : null,
      logoMarkPresent: !!q('.mark'),
      statusBarHeight: bar ? Math.round(bar.getBoundingClientRect().height) : 0,
      statusBarRadius: bar ? getComputedStyle(bar).borderTopLeftRadius : null,
      statusBarBottom: bar ? Math.round(window.innerHeight - bar.getBoundingClientRect().bottom) : null,
      orbSize: q('.orb') ? Math.round(q('.orb').getBoundingClientRect().width) : 0,
      nunito: document.fonts.check('12px Nunito'),
      vazirmatn: document.fonts.check('12px Vazirmatn'),
      settingsModalHidden: q('#settingsModal') ? q('#settingsModal').hidden : null,
      // any element sticking out of the window?
      overflowing: [...document.querySelectorAll('body *')].filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1);
      }).map(el => el.className || el.tagName).slice(0, 6)
    };
  })()`);

  console.log('PROBE ' + JSON.stringify(probe, null, 2));
  console.log('CONSOLE_PROBLEMS ' + JSON.stringify(problems.slice(0, 8)));

  // open the settings dialog and check it fits
  await win.webContents.executeJavaScript('document.querySelector("#setBtn").click(); 0');
  await new Promise(r => setTimeout(r, 600));
  const modal = await win.webContents.executeJavaScript(`(() => {
    const m = document.querySelector('#settingsModal');
    const d = m.querySelector('.sheet') || m.querySelector('.settings') || m.firstElementChild;
    const r = d.getBoundingClientRect();
    const pane = m.querySelector('.spanes');
    return {
      visible: !m.hidden,
      width: Math.round(r.width), height: Math.round(r.height),
      centered: Math.abs((r.left + r.width / 2) - window.innerWidth / 2) < 4,
      contentScrolls: pane ? pane.scrollHeight > pane.clientHeight + 1 : null,
      tabs: m.querySelectorAll('.stab').length
    };
  })()`);
  console.log('MODAL ' + JSON.stringify(modal, null, 2));

  app.exit(0);
}).catch(e => { console.error('FAILED', e); app.exit(1); });

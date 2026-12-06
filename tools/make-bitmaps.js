/*
 * ZenDNS installer artwork.
 *
 * Draws the NSIS header and sidebar bitmaps in the new violet, rounded style
 * so the installer matches the app. Everything is hand-drawn into raw
 * buffers, no image library needed.
 *
 * Run with:  npm run bitmaps
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BUILD = path.join(ROOT, 'build');

/* ------------------------------------------------------------------ palette */
const VIOLET = [124, 58, 237];      // #7C3AED
const VIOLET_HI = [139, 92, 246];   // #8B5CF6
const PINK = [168, 85, 247];        // #A855F7
const DEEP = [15, 11, 26];          // #0F0B1A  window base
const PANEL = [23, 18, 42];         // #17122A
const TEXT_LIGHT = [196, 181, 253]; // #C4B5FD

/* ------------------------------------------------------------------ canvas */
class Canvas {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.buf = Buffer.alloc(w * h * 3, 0);
  }
  /** Blend one pixel. */
  px(x, y, rgb, a) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    const i = (y * this.w + x) * 3;
    if (a >= 1) {
      this.buf[i] = rgb[0]; this.buf[i + 1] = rgb[1]; this.buf[i + 2] = rgb[2];
    } else {
      this.buf[i] = Math.round(this.buf[i] * (1 - a) + rgb[0] * a);
      this.buf[i + 1] = Math.round(this.buf[i + 1] * (1 - a) + rgb[1] * a);
      this.buf[i + 2] = Math.round(this.buf[i + 2] * (1 - a) + rgb[2] * a);
    }
  }
  /** Fill the whole canvas with a vertical gradient. */
  gradientV(top, bottom) {
    for (let y = 0; y < this.h; y++) {
      const t = this.h > 1 ? y / (this.h - 1) : 0;
      const c = [
        Math.round(top[0] + (bottom[0] - top[0]) * t),
        Math.round(top[1] + (bottom[1] - top[1]) * t),
        Math.round(top[2] + (bottom[2] - top[2]) * t)
      ];
      for (let x = 0; x < this.w; x++) this.px(x, y, c, 1);
    }
  }
  /** Filled rounded rectangle, with soft edges. */
  roundRect(x0, y0, w, h, r, rgb, alpha = 1) {
    for (let y = Math.floor(y0); y < Math.ceil(y0 + h); y++) {
      for (let x = Math.floor(x0); x < Math.ceil(x0 + w); x++) {
        const cov = rectCoverage(x, y, x0, y0, w, h, r);
        if (cov > 0) this.px(x, y, rgb, alpha * cov);
      }
    }
  }
  /** Soft radial glow. */
  glow(cx, cy, radius, rgb, strength = 0.5) {
    for (let y = Math.max(0, cy - radius); y < Math.min(this.h, cy + radius); y++) {
      for (let x = Math.max(0, cx - radius); x < Math.min(this.w, cx + radius); x++) {
        const d = Math.hypot(x - cx, y - cy) / radius;
        if (d >= 1) continue;
        const a = Math.pow(1 - d, 2.4) * strength;
        this.px(x, y, rgb, a);
      }
    }
  }
  /** Anti-aliased filled circle. */
  circle(cx, cy, r, rgb, alpha = 1) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const cov = circleCoverage(x, y, cx, cy, r);
        if (cov > 0) this.px(x, y, rgb, alpha * cov);
      }
    }
  }
  /** Anti-aliased text drawn from a tiny built-in 5x7 font, scaled up.
   `rgb` may be a single colour or a function (x, y) => [r, g, b] for a
   gradient fill. */
  text(str, x0, y0, scale, rgb, alpha = 1, spacing = 1) {
    const colorAt = typeof rgb === 'function' ? rgb : () => rgb;
    // never let text run past the edge of the canvas
    const maxW = this.w - x0 - 2;
    let full = str;
    if (this.textWidth(str, scale, spacing) > maxW) {
      while (full.length > 1 && this.textWidth(full + '..', scale, spacing) > maxW) full = full.slice(0, -1);
      full = full + '..';
    }
    let cx = x0;
    for (const ch of full) {
      const low = FONT_LOWER[ch];
      const g = low || FONT[ch];
      const rows = g ? g.length : 0;
      if (g) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < 5; c++) {
            if (!(g[r] & (1 << (4 - c)))) continue;
            for (let sy = 0; sy < scale; sy++) {
              for (let sx = 0; sx < scale; sx++) {
                const px = cx + c * scale + sx;
                const py = y0 + r * scale + sy;
                this.px(px, py, colorAt(px, py), alpha);
              }
            }
          }
        }
      }
      cx += (5 + spacing) * scale;
    }
    return cx - x0;
  }
  textWidth(str, scale, spacing = 1) {
    return str.length * (5 + spacing) * scale - spacing * scale;
  }
  /** Write a 24-bit uncompressed BMP (bottom-up, as NSIS expects). */
  writeBmp(file) {
    const rowSize = Math.ceil(this.w * 3 / 4) * 4;
    const pixelSize = rowSize * this.h;
    const off = 14 + 40;
    const bmp = Buffer.alloc(off + pixelSize, 0);
    bmp.write('BM', 0, 'ascii');
    bmp.writeUInt32LE(bmp.length, 2);
    bmp.writeUInt32LE(off, 10);
    bmp.writeUInt32LE(40, 14);
    bmp.writeInt32LE(this.w, 18);
    bmp.writeInt32LE(this.h, 22);
    bmp.writeUInt16LE(1, 26);
    bmp.writeUInt16LE(24, 28);
    bmp.writeUInt32LE(0, 30);
    bmp.writeUInt32LE(pixelSize, 34);
    for (let y = 0; y < this.h; y++) {
      const srcY = this.h - 1 - y;                 // BMP rows are bottom-up
      const rowStart = off + y * rowSize;
      for (let x = 0; x < this.w; x++) {
        const si = (srcY * this.w + x) * 3;
        const di = rowStart + x * 3;
        bmp[di] = this.buf[si + 2];               // BGR
        bmp[di + 1] = this.buf[si + 1];
        bmp[di + 2] = this.buf[si + 0];
      }
    }
    fs.writeFileSync(file, bmp);
    console.log(path.basename(file) + '  ' + this.w + 'x' + this.h + '  ' + bmp.length + ' bytes');
  }
}

/* ------------------------------------------------------------------ helpers */
function rectCoverage(x, y, x0, y0, w, h, r) {
  const x1 = x0 + w, y1 = y0 + h;
  const px = x + 0.5, py = y + 0.5;
  if (px < x0 || px > x1 || py < y0 || py > y1) return 0;
  const S = 3;
  let hits = 0;
  for (let sy = 0; sy < S; sy++) {
    for (let sx = 0; sx < S; sx++) {
      const qx = px + (sx + 0.5) / S - 0.5;
      const qy = py + (sy + 0.5) / S - 0.5;
      let inside = true;
      const cs = [
        [qx < x0 + r && qy < y0 + r, x0 + r - qx, y0 + r - qy],
        [qx > x1 - r && qy < y0 + r, qx - (x1 - r), y0 + r - qy],
        [qx < x0 + r && qy > y1 - r, x0 + r - qx, qy - (y1 - r)],
        [qx > x1 - r && qy > y1 - r, qx - (x1 - r), qy - (y1 - r)]
      ];
      for (const [corner, dx, dy] of cs) {
        if (corner && dx * dx + dy * dy > r * r) { inside = false; break; }
      }
      if (inside) hits++;
    }
  }
  return hits / (S * S);
}
function circleCoverage(x, y, cx, cy, r) {
  const px = x + 0.5, py = y + 0.5;
  const S = 4;
  let hits = 0;
  for (let sy = 0; sy < S; sy++) {
    for (let sx = 0; sx < S; sx++) {
      const dx = px + (sx + 0.5) / S - 0.5 - cx;
      const dy = py + (sy + 0.5) / S - 0.5 - cy;
      if (dx * dx + dy * dy <= r * r) hits++;
    }
  }
  return hits / (S * S);
}

/* A compact 5x7 pixel font, enough for the words used on the artwork. */
const FONT = {
  'A': [0x0E, 0x11, 0x11, 0x1F, 0x11, 0x11, 0x11], 'B': [0x1E, 0x11, 0x11, 0x1E, 0x11, 0x11, 0x1E],
  'C': [0x0E, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0E], 'D': [0x1E, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1E],
  'E': [0x1F, 0x10, 0x10, 0x1E, 0x10, 0x10, 0x1F], 'F': [0x1F, 0x10, 0x10, 0x1E, 0x10, 0x10, 0x10],
  'G': [0x0E, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0F], 'H': [0x11, 0x11, 0x11, 0x1F, 0x11, 0x11, 0x11],
  'I': [0x0E, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0E], 'J': [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0C],
  'K': [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11], 'L': [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1F],
  'M': [0x11, 0x1B, 0x15, 0x15, 0x11, 0x11, 0x11], 'N': [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  'O': [0x0E, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0E], 'P': [0x1E, 0x11, 0x11, 0x1E, 0x10, 0x10, 0x10],
  'Q': [0x0E, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0D], 'R': [0x1E, 0x11, 0x11, 0x1E, 0x14, 0x12, 0x11],
  'S': [0x0F, 0x10, 0x10, 0x0E, 0x01, 0x01, 0x1E], 'T': [0x1F, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  'U': [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0E], 'V': [0x11, 0x11, 0x11, 0x11, 0x11, 0x0A, 0x04],
  'W': [0x11, 0x11, 0x11, 0x15, 0x15, 0x1B, 0x11], 'X': [0x11, 0x11, 0x0A, 0x04, 0x0A, 0x11, 0x11],
  'Y': [0x11, 0x11, 0x0A, 0x04, 0x04, 0x04, 0x04], 'Z': [0x1F, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1F],
  ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 0x0C, 0x0C],
  '-': [0, 0, 0, 0x1F, 0, 0, 0], '!': [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  ':': [0, 0x0C, 0x0C, 0, 0x0C, 0x0C, 0], '/': [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  '+': [0, 0x04, 0x04, 0x1F, 0x04, 0x04, 0], '•': [0, 0, 0x0E, 0x0E, 0x0E, 0, 0]
};

/* Lowercase letters, hand drawn as 5x7 shapes (same cell height as the
   capitals but with a smaller x-height) so they read as real lowercase. */
const FONT_LOWER = {
  'a': [0x00, 0x00, 0x0E, 0x11, 0x1F, 0x11, 0x0F],
  'b': [0x10, 0x10, 0x1E, 0x11, 0x11, 0x11, 0x1E],
  'c': [0x00, 0x00, 0x0E, 0x10, 0x10, 0x11, 0x0E],
  'd': [0x01, 0x01, 0x0F, 0x11, 0x11, 0x11, 0x0F],
  'e': [0x00, 0x00, 0x0E, 0x11, 0x1F, 0x10, 0x0E],
  'f': [0x06, 0x08, 0x1E, 0x08, 0x08, 0x08, 0x08],
  'g': [0x00, 0x00, 0x0F, 0x11, 0x11, 0x01, 0x0E],
  'h': [0x10, 0x10, 0x1E, 0x11, 0x11, 0x11, 0x11],
  'i': [0x04, 0x00, 0x0C, 0x04, 0x04, 0x04, 0x0E],
  'j': [0x02, 0x00, 0x06, 0x02, 0x02, 0x12, 0x0C],
  'k': [0x10, 0x10, 0x12, 0x1C, 0x12, 0x11, 0x11],
  'l': [0x0C, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0E],
  'm': [0x00, 0x00, 0x1A, 0x15, 0x15, 0x15, 0x15],
  'n': [0x00, 0x00, 0x1E, 0x11, 0x11, 0x11, 0x11],
  'o': [0x00, 0x00, 0x0E, 0x11, 0x11, 0x11, 0x0E],
  'p': [0x00, 0x00, 0x1E, 0x11, 0x11, 0x10, 0x10],
  'q': [0x00, 0x00, 0x0F, 0x11, 0x11, 0x01, 0x01],
  'r': [0x00, 0x00, 0x16, 0x19, 0x10, 0x10, 0x10],
  's': [0x00, 0x00, 0x0F, 0x10, 0x0E, 0x01, 0x1E],
  't': [0x04, 0x04, 0x0E, 0x04, 0x04, 0x05, 0x02],
  'u': [0x00, 0x00, 0x11, 0x11, 0x11, 0x13, 0x0D],
  'v': [0x00, 0x00, 0x11, 0x11, 0x11, 0x0A, 0x04],
  'w': [0x00, 0x00, 0x11, 0x11, 0x15, 0x15, 0x0A],
  'x': [0x00, 0x00, 0x11, 0x0A, 0x04, 0x0A, 0x11],
  'y': [0x00, 0x00, 0x11, 0x11, 0x01, 0x02, 0x1C],
  'z': [0x00, 0x00, 0x1F, 0x02, 0x04, 0x08, 0x1F]
};

/* ------------------------------------------------------------------ artwork */

/** A simple left-to-right gradient across a span of pixels. */
function gradientAcross(x0, width, stops) {
  return (x) => {
    const t = Math.max(0, Math.min(1, (x - x0) / Math.max(1, width)));
    for (let i = 0; i < stops.length - 1; i++) {
      const [p0, c0] = stops[i];
      const [p1, c1] = stops[i + 1];
      if (t >= p0 && t <= p1) {
        const k = (t - p0) / Math.max(1e-6, p1 - p0);
        return [
          Math.round(c0[0] + (c1[0] - c0[0]) * k),
          Math.round(c0[1] + (c1[1] - c0[1]) * k),
          Math.round(c0[2] + (c1[2] - c0[2]) * k)
        ];
      }
    }
    return stops[stops.length - 1][1];
  };
}

/* The name gradient, matching the app: violet -> light violet -> pink. */
const NAME_STOPS = [[0, VIOLET_HI], [0.52, [192, 132, 252]], [1, PINK]];

function makeHeader() {
  const w = 150, h = 57;
  const c = new Canvas(w, h);
  c.gradientV([26, 18, 48], [15, 11, 26]);
  c.glow(w * 0.5, h * 0.42, 58, VIOLET, 0.40);

  // the name only, with one simple gradient across it
  const scale = 3;
  const wordW = c.textWidth('ZenDNS', scale, 1);
  const wx = Math.round((w - wordW) / 2);
  c.text('ZenDNS', wx, 12, scale, gradientAcross(wx, wordW, NAME_STOPS));

  const tag = 'ONE CLICK DNS SWITCH';
  const tw = c.textWidth(tag, 1, 1);
  c.text(tag, Math.round((w - tw) / 2), 40, 1, TEXT_LIGHT, 0.9);
  return c;
}

function makeSidebar(file, label) {
  const w = 164, h = 314;
  const c = new Canvas(w, h);
  c.gradientV([30, 21, 55], [15, 11, 26]);

  // a soft violet glow behind the name
  c.glow(w / 2, 70, 74, VIOLET, 0.50);
  c.glow(w / 2, 70, 38, PINK, 0.26);

  // the name, with one simple gradient across it
  const scale = 4;
  const wordW = c.textWidth('ZenDNS', scale, 1);
  const wx = Math.round((w - wordW) / 2);
  c.text('ZenDNS', wx, 52, scale, gradientAcross(wx, wordW, NAME_STOPS));

  const s2 = c.textWidth('DNS SWITCHER', 1, 1);
  c.text('DNS SWITCHER', (w - s2) / 2, 100, 1, TEXT_LIGHT, 0.9);

  // a divider made of a soft line, not a hard rule
  for (let x = 34; x < w - 34; x++) {
    const a = 0.22 * (1 - Math.abs(x - w / 2) / (w / 2));
    for (let y = 118; y < 120; y++) c.px(x, y, VIOLET_HI, a);
  }

  // three feature rows, each a rounded card
  const rows = [
    ['ONE CLICK', 'Change DNS'],
    ['SPEED TEST', 'Find the best'],
    ['ENCRYPTED', 'DoH ready']
  ];
  let y = 140;
  for (const [a, b] of rows) {
    c.roundRect(16, y, w - 32, 40, 13, PANEL, 0.85);
    c.circle(33, y + 20, 8, VIOLET_HI, 0.95);
    c.text(a, 48, y + 8, 1, [255, 255, 255]);
    // the descriptor sits on a second line, drawn in the lowercase shapes
    c.text(b, 48, y + 22, 1, [182, 176, 208], 0.92);
    y += 46;
  }

  // the version line at the bottom
  const v = 'v1.5.0';
  const vw = c.textWidth(v, 1, 1);
  c.text(v, (w - vw) / 2, h - 20, 1, [140, 132, 170], 0.9);

  return c;
}

/* ------------------------------------------------------------------ main */
function main() {
  fs.mkdirSync(BUILD, { recursive: true });
  makeHeader().writeBmp(path.join(BUILD, 'installerHeader.bmp'));
  makeSidebar('installer', 'install').writeBmp(path.join(BUILD, 'installerSidebar.bmp'));
  makeSidebar('uninstaller', 'uninstall').writeBmp(path.join(BUILD, 'uninstallerSidebar.bmp'));
}

main();

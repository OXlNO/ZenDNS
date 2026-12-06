'use strict';

/*
 * Builds the Windows icon set from a square piece of artwork.
 *
 * The artwork is a full-bleed rounded square: the Z sits on a dark tile, but
 * the file itself is opaque RGB and the corners are simply black. Black
 * corners would show up as a black square on a light taskbar, so the tile is
 * cut out here with a real alpha channel, using the same corner radius as the
 * rest of the app.
 *
 * Sizes written: 16, 24, 32, 48, 64 and 256 pixels, which covers the taskbar,
 * the small taskbar preview, the window and the notification area.
 *
 * Only Node's built-in zlib is used, so no extra packages are needed.
 * Run it with:  npm run icons
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const OUT_PNG = path.join(ROOT, 'icon.png');
const OUT_ICO = path.join(ROOT, 'build', 'icon.ico');
const SIZES = [16, 24, 32, 48, 64, 256];

// Corner radius as a fraction of the edge. 0.26 is the same rounding the
// window and the panels use, so the icon belongs to the same family.
const CORNER = 0.26;

// ---------------------------------------------------------------------------
// PNG reading
// ---------------------------------------------------------------------------

function readPng(file) {
  const buf = Buffer.isBuffer(file) ? file : fs.readFileSync(file);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a png');
  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idat = [];
  let palette = null, trns = null;

  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.slice(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (data[12] !== 0) throw new Error('interlaced png is not supported');
    } else if (type === 'PLTE') palette = Buffer.from(data);
    else if (type === 'tRNS') trns = Buffer.from(data);
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (bitDepth !== 8) throw new Error('only 8 bit png is supported');

  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error('unsupported colour type ' + colorType);

  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = channels;
  const stride = width * bpp;
  const out = Buffer.alloc(height * stride);
  let rp = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[rp++];
    const line = raw.slice(rp, rp + stride); rp += stride;
    const cur = out.slice(y * stride, (y + 1) * stride);
    const prev = y ? out.slice((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
      }
      cur[x] = v & 0xff;
    }
  }

  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    let r, g, b, a = 255;
    if (colorType === 0) { r = g = b = out[i]; }
    else if (colorType === 2) { r = out[i * 3]; g = out[i * 3 + 1]; b = out[i * 3 + 2]; }
    else if (colorType === 3) {
      const p = out[i];
      r = palette[p * 3]; g = palette[p * 3 + 1]; b = palette[p * 3 + 2];
      if (trns && p < trns.length) a = trns[p];
    } else if (colorType === 4) { r = g = b = out[i * 2]; a = out[i * 2 + 1]; }
    else { r = out[i * 4]; g = out[i * 4 + 1]; b = out[i * 4 + 2]; a = out[i * 4 + 3]; }
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = a;
  }
  return { width, height, data: rgba };
}

// ---------------------------------------------------------------------------
// PNG writing
// ---------------------------------------------------------------------------

function crc32(buf) {
  let c, crc = 0xFFFFFFFF;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xFF;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    crc = c ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePng(img) {
  const { width, height, data } = img;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    data.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

// ---------------------------------------------------------------------------
// Resizing and masking
// ---------------------------------------------------------------------------

/** Box filter resize with alpha-weighted colour averaging. */
function resize(img, size) {
  const { width, height, data } = img;
  const out = Buffer.alloc(size * size * 4);
  const sx = width / size, sy = height / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * width + xx) * 4;
          const al = data[i + 3] / 255;
          r += data[i] * al; g += data[i + 1] * al; b += data[i + 2] * al;
          a += data[i + 3]; n++;
        }
      }
      const o = (y * size + x) * 4;
      const af = a / n;
      if (af > 0) {
        const k = a / 255;
        out[o] = Math.min(255, Math.round(r / k));
        out[o + 1] = Math.min(255, Math.round(g / k));
        out[o + 2] = Math.min(255, Math.round(b / k));
      }
      out[o + 3] = Math.round(af);
    }
  }
  return { width: size, height: size, data: out };
}

/**
 * Rounds the corners to the app's own radius.
 *
 * The artwork is opaque, so its corners are black rather than transparent.
 * Cutting them to a rounded rect both removes that black and gives the icon
 * the same silhouette as the window.
 */
function roundCorners(img) {
  const size = img.width;
  const height = img.height;
  const data = img.data;
  const out = Buffer.from(data);
  const radius = size * CORNER;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = x < radius ? radius - x : (x > size - radius ? x - (size - radius) : 0);
      const dy = y < radius ? radius - y : (y > size - radius ? y - (size - radius) : 0);
      if (!dx && !dy) continue;
      const dist = Math.sqrt(dx * dx + dy * dy);
      // a one pixel soft edge keeps the corners from looking cut out
      const edge = Math.max(0, Math.min(1, (radius - dist) + 0.5));
      out[i + 3] = Math.round(out[i + 3] * edge);
    }
  }
  return { width: size, height, data: out };
}

// ---------------------------------------------------------------------------
// ICO writing
// ---------------------------------------------------------------------------

function encodeIco(entries) {
  const dir = Buffer.alloc(6 + 16 * entries.length);
  dir.writeUInt16LE(0, 0);
  dir.writeUInt16LE(1, 2);
  dir.writeUInt16LE(entries.length, 4);
  const datas = [];
  let offset = dir.length;
  entries.forEach((e, i) => {
    const o = 6 + i * 16;
    dir[o] = e.size >= 256 ? 0 : e.size;
    dir[o + 1] = e.size >= 256 ? 0 : e.size;
    dir[o + 2] = 0;
    dir[o + 3] = 0;
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(e.png.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += e.png.length;
    datas.push(e.png);
  });
  return Buffer.concat([dir, ...datas]);
}

/**
 * A preview sheet so the icon can be judged at the sizes it is really used at:
 * the taskbar, the small taskbar preview and the notification area, on both a
 * dark and a light background.
 */
function buildContactSheet(entries) {
  const SW = 560, SH = 220;
  const sheet = Buffer.alloc(SW * SH * 4);
  for (let i = 0; i < SW * SH; i++) {
    const y = (i / SW) | 0;
    const c = y < 110 ? [32, 32, 38] : [235, 235, 240];
    sheet[i * 4] = c[0]; sheet[i * 4 + 1] = c[1]; sheet[i * 4 + 2] = c[2]; sheet[i * 4 + 3] = 255;
  }
  let cx = 20;
  for (const e of entries) {
    const img = readPng(Buffer.from(e.png));
    const s = img.width;
    const yOff = s <= 32 ? 70 - Math.round(s / 2) : s <= 64 ? 40 : 0;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const si = (y * s + x) * 4;
        const a = img.data[si + 3] / 255;
        if (a <= 0) continue;
        const dx = cx + x, dy = yOff + y;
        if (dx < 0 || dy < 0 || dx >= SW || dy >= SH) continue;
        const di = (dy * SW + dx) * 4;
        sheet[di] = Math.round(sheet[di] * (1 - a) + img.data[si] * a);
        sheet[di + 1] = Math.round(sheet[di + 1] * (1 - a) + img.data[si + 1] * a);
        sheet[di + 2] = Math.round(sheet[di + 2] * (1 - a) + img.data[si + 2] * a);
        sheet[di + 3] = 255;
      }
    }
    cx += s + 18;
  }
  const big = readPng(Buffer.from(entries[entries.length - 1].png));
  const BS = 110;
  for (let y = 0; y < BS; y++) {
    for (let x = 0; x < BS; x++) {
      const si = (((y * big.height / BS) | 0) * big.width + ((x * big.width / BS) | 0)) * 4;
      const a = big.data[si + 3] / 255;
      const dx = 400 + x, dy = 95 + y;
      const di = (dy * SW + dx) * 4;
      if (a <= 0) continue;
      sheet[di] = Math.round(sheet[di] * (1 - a) + big.data[si] * a);
      sheet[di + 1] = Math.round(sheet[di + 1] * (1 - a) + big.data[si + 1] * a);
      sheet[di + 2] = Math.round(sheet[di + 2] * (1 - a) + big.data[si + 2] * a);
      sheet[di + 3] = 255;
    }
  }
  return { width: SW, height: SH, data: sheet };
}

// ---------------------------------------------------------------------------

function main() {
  const candidates = [
    process.env.ZENDNS_ICON,
    path.join(ROOT, 'screenshots', 'icon.png'),
    path.join(ROOT, 'build', 'artwork.png'),
    'C:\\Users\\LOQ\\Desktop\\icon.png'
  ].filter(Boolean);

  const src = candidates.find(p => fs.existsSync(p));
  if (!src) {
    console.log('No artwork found. Put it at screenshots/icon.png or set ZENDNS_ICON.');
    console.log('Keeping the existing icon.');
    return;
  }

  const art = readPng(src);
  if (art.width !== art.height) throw new Error('the artwork must be square');

  const entries = SIZES.map(size => {
    const rounded = roundCorners(resize(art, size));
    return { size, png: encodePng(rounded) };
  });

  fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
  fs.writeFileSync(OUT_ICO, encodeIco(entries));
  fs.writeFileSync(OUT_PNG, entries[entries.length - 1].png);

  console.log('source        ' + src);
  console.log('artwork       ' + art.width + 'x' + art.height);
  console.log('corner radius ' + Math.round(CORNER * 100) + '% of the edge');
  console.log('build/icon.ico  ' + SIZES.join(', ') + ' px');
  console.log('icon.png        ' + SIZES[SIZES.length - 1] + ' px');

  if (process.env.ZENDNS_SHEET) {
    fs.writeFileSync(process.env.ZENDNS_SHEET, encodePng(buildContactSheet(entries)));
    console.log('contact sheet ' + process.env.ZENDNS_SHEET);
  }
}

main();

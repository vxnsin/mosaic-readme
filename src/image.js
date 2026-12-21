// Loads an image (jpeg / png) and boils it down to a small grid of colours.
import { decodeJpeg } from './jpeg.js';
import { decodePng } from './png.js';

export async function loadImage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; mosaic-readme)' } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  return decodeImage(buf);
}

export function decodeImage(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return decodePng(buf);
  if (buf[0] === 0xff && buf[1] === 0xd8) return decodeJpeg(buf);
  throw new Error('unknown image format');
}

// Averages the image into cols × rows cells (centre crop to the target ratio).
// returns [[r,g,b], …] row by row
export function toGrid(img, cols, rows) {
  const want = cols / rows, have = img.width / img.height;
  let sw = img.width, sh = img.height, sx = 0, sy = 0;
  if (have > want) { sw = img.height * want; sx = (img.width - sw) / 2; } else { sh = img.width / want; sy = (img.height - sh) / 2; }
  const out = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const x0 = Math.floor(sx + (x * sw) / cols), x1 = Math.max(x0 + 1, Math.floor(sx + ((x + 1) * sw) / cols));
    const y0 = Math.floor(sy + (y * sh) / rows), y1 = Math.max(y0 + 1, Math.floor(sy + ((y + 1) * sh) / rows));
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const i = (yy * img.width + xx) * 4, a = img.data[i + 3] / 255;
      r += img.data[i] * a; g += img.data[i + 1] * a; b += img.data[i + 2] * a; n++;
    }
    out.push([r / n, g / n, b / n]);
  }
  return out;
}

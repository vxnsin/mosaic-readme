// Turns a colour grid into pixel tiles with a fine darker grout, like vensin.dev.
// Tiles pop in scattered from top left to bottom right, just before each wave a
// little red ░▒▓ noise flickers. Same-coloured tiles of one wave share a <path>,
// so even a 40×40 avatar stays small.
import { C, rng } from './svg.js';

const hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// 4 bit per channel is plenty at this size and merges many tiles into one path
const quant = ([r, g, b], q) => [r, g, b].map(v => Math.min(255, Math.round(v / q) * q));

const ORDERS = {
  diag: (x, y, w, h) => (x / w + y / h) / 2,
  rows: (x, y, w, h) => y / h,
  center: (x, y, w, h) => Math.min(1, Math.hypot(x / w - 0.5, y / h - 0.5) / 0.7),
  random: () => 0.5
};

/**
 * @param {object} o
 * @param {string} o.id unique id prefix
 * @param {(number[]|string|null)[]} o.cells colours row by row ([r,g,b], '#hex' or null = empty)
 */
export function mosaic(o) {
  const { id, x = 0, y = 0, cols, rows, cell = 6, cells, delay = 0.2, dur = 1.2, seed = id, order = 'diag', waves = 10, q = 16, grout = 0.45, noise = true, jitter = 0.35 } = o;
  const rand = rng(seed), ord = ORDERS[order] || ORDERS.diag;
  const buckets = Array.from({ length: waves }, () => new Map());
  const noiseCells = Array.from({ length: waves }, () => []);
  cells.forEach((c, i) => {
    if (!c) return;
    const cx = i % cols, cy = Math.floor(i / cols);
    const t = Math.min(0.999, Math.max(0, ord(cx, cy, cols, rows) * (1 - jitter) + rand() * jitter));
    const b = Math.floor(t * waves);
    const col = typeof c === 'string' ? c : hex(quant(c, q));
    const d = `M${cx * cell} ${cy * cell}h${cell}v${cell}h-${cell}z`;
    const m = buckets[b];
    m.set(col, (m.get(col) || '') + d);
    if (noise && rand() < 0.35) noiseCells[b].push([cx, cy]);
  });
  const step = dur / waves;
  let body = '';
  buckets.forEach((m, b) => {
    if (!m.size) return;
    const at = (delay + b * step).toFixed(2);
    if (noiseCells[b].length) {
      const nd = noiseCells[b].map(([cx, cy]) => {
        const s = Math.max(1, Math.round(cell * (0.35 + rand() * 0.4)));
        return `M${cx * cell + (cell - s) / 2} ${cy * cell + (cell - s) / 2}h${s}v${s}h-${s}z`;
      }).join('');
      body += `<path class="nz" d="${nd}" fill="${b % 3 ? C.redDim : C.red}" opacity="0" style="animation:noise ${(step * 2.2).toFixed(2)}s linear ${Math.max(0, at - step * 1.6).toFixed(2)}s"/>`;
    }
    body += `<g opacity="0" style="animation:pop .01s ${at}s forwards">`;
    for (const [col, d] of m) body += `<path fill="${col}" d="${d}"/>`;
    body += '</g>';
  });
  // grout: one pattern over the whole area darkens the right/bottom pixel line of every tile
  const pid = `${id}-g`;
  const groutSvg = grout && cell >= 4
    ? `<pattern id="${pid}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><path d="M${cell - 0.5} 0V${cell}M0 ${cell - 0.5}H${cell}" stroke="#000" stroke-opacity="${grout}"/></pattern>`
      + `<rect width="${cols * cell}" height="${rows * cell}" fill="url(#${pid})" opacity="0" style="animation:pop .01s ${delay}s forwards"/>`
    : '';
  return `<g transform="translate(${x} ${y})">${body}${groutSvg}</g>`;
}

/** "?" placeholder when an image could not be loaded */
export function missingCells(cols, rows) {
  const Q = ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'];
  const ox = Math.floor((cols - 5) / 2), oy = Math.floor((rows - 6) / 2);
  return Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols - ox, y = Math.floor(i / cols) - oy;
    if (Q[y] && Q[y][x] === '#') return C.red;
    return (i % cols + Math.floor(i / cols)) % 2 ? '#111' : '#0b0b0b';
  });
}

import { C, W, doc, esc, rng } from '../svg.js';
import { mosaic } from '../mosaic.js';

// a strip of fading tiles, a sign-off line and a blinking cursor
export const defaults = { text: '© {year} · no tracking, just tiles' };
export const alt = o => o.text;

export function render(o) {
  const cols = 105, rows = 2, cell = 8, rand = rng('footer');
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = Math.abs(x / (cols - 1) - 0.5) * 2, r = rand();
    cells.push(r > t * 0.9 + 0.08 ? (r > 0.93 ? C.red : r > 0.75 ? '#6a1212' : '#1a1a1a') : null);
  }
  const H = 64;
  let body = mosaic({ id: 'ft', x: 0, y: 0, cols, rows, cell, cells, delay: 0.1, dur: 1, order: 'center', q: 1, noise: false });
  body += `<text x="${W / 2}" y="44" font-size="11" class="d" text-anchor="middle">${esc(o.text)}<tspan class="r cur"> █</tspan></text>`;
  return doc(W, H, body);
}

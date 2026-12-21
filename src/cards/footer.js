import { C, W, doc, esc, prompt, rng, textWidth, typed } from '../svg.js';
import { mosaic } from '../mosaic.js';

// end of session: a thin strip of fading tiles, "$ exit" typed out, logout line, small print on the right
export const defaults = { user: 'vensin', host: 'arch', left: 'logout · see you on vensin.dev', right: '© {year} vensin · rebuilt {date}' };
export const alt = o => o.right;

export function render(o) {
  const cols = 140, rows = 1, cell = 6, rand = rng('footer');
  const cells = Array.from({ length: cols }, (_, x) => {
    const t = Math.abs(x / (cols - 1) - 0.5) * 2, r = rand();
    return r > t * 0.95 ? (r > 0.9 ? C.red : r > 0.6 ? '#6a1212' : '#1c1c1c') : null;
  });
  const H = 70;
  let body = mosaic({ id: 'ft', x: 0, y: 0, cols, rows, cell, cells, delay: 0.1, dur: 0.9, order: 'center', q: 1, noise: false, grout: 0 });
  const [p, pw] = prompt(2, 34, o.user, o.host, 12);
  body += p + typed('ex', 2 + pw, 34, 'exit', 12, 0.6, '', 0.12);
  body += `<text x="2" y="54" font-size="11" class="d in" style="animation-delay:1.3s">${esc(o.left)}</text>`;
  body += `<text x="${W - 2}" y="54" font-size="11" class="d in" text-anchor="end" style="animation-delay:1.3s">${esc(o.right)}</text>`;
  body += `<rect x="${2 + pw + textWidth('exit', 12) + 3}" y="25" width="7" height="12" fill="${C.red}" class="cur"/>`;
  return doc(W, H, body);
}

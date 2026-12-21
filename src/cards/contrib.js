import { C, W, doc, esc, frame } from '../svg.js';
import { mosaic } from '../mosaic.js';

// contribution calendar as big red tiles that build up from the left
export const defaults = { title: 'git log --graph' };
export const alt = () => 'github contribution graph';
const LV = ['#121212', '#3d0b0b', '#7a1414', '#c41f1f', C.red];

export function render(o, ctx) {
  const g = ctx.data.github, cell = 14, weeks = 53;
  const days = g?.days?.slice(-weeks * 7) ?? [];
  // align to weekday columns (sunday first, like github)
  const pad = days.length ? new Date(days[0].date + 'T00:00:00Z').getUTCDay() : 0;
  const cols = Math.ceil((days.length + pad) / 7) || weeks, rows = 7;
  const cells = new Array(cols * rows).fill(null);
  days.forEach((d, i) => { const k = i + pad, x = Math.floor(k / 7), y = k % 7; cells[y * cols + x] = LV[d.level] || LV[0]; });
  if (!days.length) for (let i = 0; i < cells.length; i++) cells[i] = LV[(i * 7) % 5 === 0 ? 1 : 0];
  const gw = cols * cell, x0 = Math.round((W - gw) / 2), H = 44 + rows * cell + 74;
  let body = mosaic({ id: 'cg', x: x0, y: 48, cols, rows, cell, cells, delay: 0.2, dur: 1.8, order: 'diag', jitter: 0.2, q: 1, grout: 0.9 });
  const yS = 48 + rows * cell + 30;
  const stats = g ? [[String(g.contributions), 'contributions this year'], [`${g.streak}d`, 'current streak'], [String(g.best?.count ?? 0), 'best day'], [String(g.prs ?? 0), 'pull requests']] : [['-', 'no data']];
  const colW = (W - 60 - 150) / stats.length;
  stats.forEach(([v, l], i) => {
    const x = 30 + i * colW;
    body += `<g class="in" style="animation-delay:${(1.6 + i * 0.12).toFixed(2)}s"><text x="${x}" y="${yS}" font-size="18" class="b">${esc(v)}</text><text x="${x}" y="${yS + 18}" font-size="11" class="d">${esc(l)}</text></g>`;
  });
  // legend
  const lx = W - 30 - 5 * 12 - 64, ly = yS + 14;
  body += `<g class="in" style="animation-delay:1.9s"><text x="${lx}" y="${ly}" font-size="10" class="d">less</text>${LV.map((c, i) => `<rect x="${lx + 30 + i * 12}" y="${ly - 9}" width="10" height="10" fill="${c}"/>`).join('')}<text x="${lx + 30 + 5 * 12 + 4}" y="${ly}" font-size="10" class="d">more</text></g>`;
  return doc(W, H, frame(W, H, o.title, body));
}

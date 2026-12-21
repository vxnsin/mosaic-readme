import { W, doc, esc, frame, truncate } from '../svg.js';
import { mosaic, missingCells } from '../mosaic.js';
import { episodeLabel } from '../util.js';

// recently watched: covers as pixel mosaics
export const defaults = { title: 'ls ~/anime/recent', count: 6 };
export const alt = (o, ctx) => `recently watched: ${(ctx.data.anime || []).slice(0, o.count).map(a => a.title).join(', ')}`;
export const COVER = { cols: 20, rows: 29, cell: 5 };

export function render(o, ctx) {
  const list = (ctx.data.anime || []).slice(0, o.count), n = Math.max(1, list.length);
  const { cols, rows, cell } = COVER, cw = cols * cell, gap = Math.floor((W - 60 - n * cw) / Math.max(1, n - 1));
  const H = 44 + rows * cell + 58;
  let body = '';
  list.forEach((a, i) => {
    const x = 30 + i * (cw + Math.min(gap, 40)), d = 0.2 + i * 0.25;
    body += mosaic({ id: `an${i}`, x, y: 46, cols, rows, cell, cells: a.cells || missingCells(cols, rows), delay: d, dur: 1.1, order: 'diag' });
    body += `<g class="in" style="animation-delay:${(d + 0.9).toFixed(2)}s"><text x="${x}" y="${46 + rows * cell + 18}" font-size="11" class="b">${esc(truncate(a.title, cw, 11))}</text>`
      + `<text x="${x}" y="${46 + rows * cell + 33}" font-size="10" class="r">${esc(episodeLabel(a) || 'watching')}</text></g>`;
  });
  if (!list.length) body += `<text x="30" y="70" font-size="12" class="d">nothing watched lately. suspicious.</text>`;
  return doc(W, H, frame(W, H, o.title, body));
}

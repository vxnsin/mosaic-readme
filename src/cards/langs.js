import { C, W, doc, esc, frame } from '../svg.js';
import { mosaic } from '../mosaic.js';

// language share as a bar of tiles, colours from github linguist
export const defaults = { title: 'langs --all', count: 8 };
export const alt = () => 'most used languages';

export function render(o, ctx) {
  const langs = (ctx.data.github?.topLanguages ?? []).slice(0, o.count);
  const cols = 78, rows = 3, cell = 10, x0 = Math.round((W - cols * cell) / 2);
  const cells = [];
  let k = 0;
  const per = langs.map(l => Math.max(1, Math.round(l.share * cols)));
  while (per.reduce((a, b) => a + b, 0) > cols) per[per.indexOf(Math.max(...per))]--;
  const colOf = [];
  langs.forEach((l, i) => { for (let n = 0; n < per[i]; n++) colOf.push(l.color); });
  while (colOf.length < cols) colOf.push('#121212');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push(colOf[x]);
  const legendRows = Math.ceil(langs.length / 4), H = 44 + rows * cell + 24 + legendRows * 22 + 16;
  let body = mosaic({ id: 'lg', x: x0, y: 46, cols, rows, cell, cells, delay: 0.2, dur: 1.2, order: 'diag', jitter: 0.25, q: 1 });
  const colW = (cols * cell) / 4;
  langs.forEach((l, i) => {
    const x = x0 + (i % 4) * colW, y = 46 + rows * cell + 30 + Math.floor(i / 4) * 22;
    body += `<g class="in" style="animation-delay:${(1 + i * 0.07).toFixed(2)}s"><rect x="${x}" y="${y - 9}" width="9" height="9" fill="${l.color}"/><text x="${x + 15}" y="${y}" font-size="12">${esc(l.name)}</text><text x="${x + colW - 16}" y="${y}" font-size="11" class="d" text-anchor="end">${(l.share * 100).toFixed(1)}%</text></g>`;
  });
  if (!langs.length) body += `<text x="${x0}" y="${46 + rows * cell + 30}" font-size="12" class="d">no data</text>`;
  return doc(W, H, frame(W, H, o.title, body));
}

import { C, W, doc, esc, frame, truncate } from '../svg.js';
import { mosaic, missingCells } from '../mosaic.js';

// neofetch-style: avatar as pixel mosaic on the left, facts on the right
export const defaults = {
  title: 'fetch', user: 'vensin', host: 'github',
  rows: [
    { label: 'coding', value: 'since {since}' },
    { label: 'repos', value: '{github.repos} public' },
    { label: 'stars', value: '{github.stars}' },
    { label: 'this year', value: '{github.contributions} contributions' },
    { label: 'streak', value: '{github.streak} days' },
    { label: 'last push', value: '{github.lastPush}' },
    { label: 'watching', value: '{anime.latest}' }
  ]
};
export const alt = o => `${o.user}@${o.host}`;

export function render(o, ctx) {
  const cols = 36, rows = 36, cell = 6, H = 44 + rows * cell + 24;
  const cells = ctx.data.avatar || missingCells(cols, rows);
  let body = mosaic({ id: 'av', x: 24, y: 44, cols, rows, cell, cells, delay: 0.2, dur: 1.6, order: 'diag' });
  const x = 24 + cols * cell + 34, y0 = 62;
  const head = `${o.user}@${o.host}`;
  body += `<text x="${x}" y="${y0}" font-size="14" class="in" style="animation-delay:.3s"><tspan class="r b" style="fill:${C.red}">${esc(o.user)}</tspan><tspan class="d">@</tspan><tspan class="b">${esc(o.host)}</tspan></text>`;
  body += `<text x="${x}" y="${y0 + 16}" font-size="12" class="d in" style="animation-delay:.35s">${'─'.repeat(Math.min(40, head.length + 4))}</text>`;
  const labelW = 92, maxW = W - x - labelW - 28;
  o.rows.filter(r => r.value && !/\{[\w.]+\}/.test(r.value)).forEach((r, i) => {
    const y = y0 + 40 + i * 21;
    body += `<g class="in" style="animation-delay:${(0.45 + i * 0.09).toFixed(2)}s"><text x="${x}" y="${y}" font-size="12" class="r">${esc(r.label)}</text>`
      + `<text x="${x + labelW}" y="${y}" font-size="12">${esc(truncate(r.value, maxW, 12))}</text></g>`;
  });
  // neofetch colour blocks as tiles
  const pal = ['#111', '#3a0a0a', '#6a1212', '#a31818', C.red, C.pink, '#8a8a8a', C.fg];
  body += mosaic({ id: 'pal', x, y: H - 46, cols: pal.length * 3, rows: 2, cell: 9, cells: Array.from({ length: pal.length * 6 }, (_, i) => pal[Math.floor((i % (pal.length * 3)) / 3)]), delay: 1.2, dur: 0.6, order: 'rows', q: 1, noise: false });
  return doc(W, H, frame(W, H, `${o.user}@${o.host}: ~ $ ${o.title}`, body));
}

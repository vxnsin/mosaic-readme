import { C, W, doc, esc, frame, prompt, textWidth } from '../svg.js';
import { mosaic } from '../mosaic.js';
import { pixelText } from '../font.js';

export const defaults = { title: '~', wordmark: 'hello', subtitle: '', user: 'vensin', host: 'arch', typewriter: [], chips: [] };
export const alt = o => [o.wordmark, o.subtitle, ...(o.typewriter || [])].filter(Boolean).join(' · ');

// cycling typewriter: every line types, stays, vanishes; SMIL so it loops forever.
// returns the text plus a cursor whose x follows the typed width.
function cycle(id, x, y, lines, size) {
  if (!lines.length) return { svg: '', cursor: '' };
  const slot = 3.6, T = lines.length * slot, cur = { k: [], v: [] };
  const svg = lines.map((line, i) => {
    const w = textWidth(line, size) + 2, n = [...line].length, typeDur = Math.min(1.6, n * 0.05);
    const ks = [], vs = [];
    const t0 = (i * slot) / T, t1 = (i * slot + typeDur) / T, t2 = ((i + 1) * slot - 0.15) / T;
    ks.push(t0); vs.push(0);
    for (let k = 1; k <= n; k++) { ks.push(t0 + ((t1 - t0) * k) / n); vs.push(+((w * k) / n).toFixed(1)); }
    ks.push(t2); vs.push(+w.toFixed(1));
    cur.k.push(...ks); cur.v.push(...vs);
    const K = [0, ...ks, Math.min(0.9999, t2 + 0.0005), 1].map(Number), V = [0, ...vs, 0, 0];
    const keep = K.map((k, idx) => idx === 0 || k > K[idx - 1]);
    const KK = K.filter((_, idx) => keep[idx]), VV = V.filter((_, idx) => keep[idx]);
    return `<clipPath id="${id}${i}"><rect x="${x}" y="${y - size}" height="${size * 1.6}" width="0"><animate attributeName="width" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${KK.map(k => k.toFixed(4)).join(';')}" values="${VV.join(';')}"/></rect></clipPath>`
      + `<text x="${x}" y="${y}" font-size="${size}" clip-path="url(#${id}${i})">${esc(line)}</text>`;
  }).join('');
  const K = [0, ...cur.k, 1], V = [0, ...cur.v, cur.v[cur.v.length - 1]];
  const keep = K.map((k, idx) => idx === 0 || k > K[idx - 1]);
  const cursor = `<rect x="${x + 1}" y="${y - size + 2}" width="8" height="${size + 1}" fill="${C.red}" opacity=".85" class="cur"><animate attributeName="x" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${K.filter((_, idx) => keep[idx]).map(k => k.toFixed(4)).join(';')}" values="${V.filter((_, idx) => keep[idx]).map(v => (x + 1 + v).toFixed(1)).join(';')}"/></rect>`;
  return { svg, cursor };
}

export function render(o) {
  const H = 200, cell = 9;
  const dot = o.wordmark.indexOf('.');
  const wm = pixelText(o.wordmark, { on: C.fg, accent: i => (dot >= 0 && i >= dot ? C.red : null) });
  const wmW = wm.cols * cell;
  let body = mosaic({ id: 'hw', x: 30, y: 46, cols: wm.cols, rows: wm.rows, cell, cells: wm.cells, delay: 0.15, dur: 1.1, order: 'diag', q: 1 });
  if (o.subtitle) body += `<text x="${30 + wmW + 18}" y="${46 + wm.rows * cell - 2}" font-size="14" class="r in" style="animation-delay:1.3s">${esc(o.subtitle)}</text>`;
  const [p, pw] = prompt(30, 152, o.user, o.host, 13);
  body += `<g class="in" style="animation-delay:1.1s">${p}<tspan/></g>`;
  const tw = cycle('tw', 30 + pw, 152, o.typewriter, 13);
  body += `<g class="in" style="animation-delay:1.3s">${tw.svg}${tw.cursor}</g>`;
  let cx = 30;
  const chips = (o.chips || []).map(c => {
    const w = textWidth(c, 11) + 18, s = `<g class="in" style="animation-delay:1.6s"><rect x="${cx + 0.5}" y="170.5" width="${w}" height="18" fill="none" stroke="${C.line}"/><text x="${cx + 9}" y="183" font-size="11" class="m">${esc(c)}</text></g>`;
    cx += w + 8; return s;
  }).join('');
  return doc(W, H, frame(W, H, `${o.user}@${o.host}: ${o.title}`, body + chips));
}

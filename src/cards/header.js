import { C, W, doc, esc, frame, prompt, textWidth, typed } from '../svg.js';
import { mosaic } from '../mosaic.js';
import { pixelText } from '../font.js';

export const defaults = { title: '~', wordmark: 'hello', subtitle: '', user: 'vensin', host: 'arch', typewriter: [], chips: [] };
export const alt = o => [o.wordmark, o.subtitle, ...(o.typewriter || [])].filter(Boolean).join(' · ');

// typewriter: each line types in, holds, gets backspaced, then the next one starts.
// SMIL so it loops forever; the cursor's x follows the typed width.
function cycle(id, x, y, lines, size) {
  if (!lines.length) return { svg: '', cursor: '', T: 0, slot: 0 };
  const slot = 4.2, T = lines.length * slot, curK = [], curV = [];
  const uniq = (K, V) => { const k = [], v = []; K.forEach((t, i) => { if (!k.length || t > k[k.length - 1]) { k.push(t); v.push(V[i]); } else v[v.length - 1] = V[i]; }); return [k, v]; };
  const svg = lines.map((line, i) => {
    const w = textWidth(line, size), n = [...line].length;
    const typeDur = Math.min(1.7, n * 0.06), delDur = Math.min(0.7, n * 0.025);
    const a = i * slot, t0 = a + 0.15, t1 = t0 + typeDur, t3 = a + slot - 0.2, t2 = t3 - delDur;
    const K = [], V = [];
    K.push(a); V.push(0);
    for (let k = 1; k <= n; k++) { K.push(t0 + (typeDur * k) / n); V.push((w * k) / n); }
    K.push(t2); V.push(w);
    for (let k = n - 1; k >= 0; k--) { K.push(t2 + (delDur * (n - k)) / n); V.push((w * k) / n); }
    curK.push(...K); curV.push(...V);
    const [kk, vv] = uniq([0, ...K, T].map(t => t / T), [0, ...V, 0]);
    return `<clipPath id="${id}${i}"><rect x="${x}" y="${y - size}" height="${size * 1.6}" width="0"><animate attributeName="width" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kk.map(k => k.toFixed(4)).join(';')}" values="${vv.map(v => v.toFixed(1)).join(';')}"/></rect></clipPath>`
      + `<text x="${x}" y="${y}" font-size="${size}" class="b" clip-path="url(#${id}${i})">${esc(line)}</text>`;
  }).join('');
  const [ck, cv] = uniq([0, ...curK, T].map(t => t / T), [0, ...curV, 0]);
  const cursor = `<rect x="${x + 2}" y="${y - size + 1}" width="${size * 0.6}" height="${size + 2}" fill="${C.red}"><animate attributeName="x" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${ck.map(k => k.toFixed(4)).join(';')}" values="${cv.map(v => (x + 2 + v).toFixed(1)).join(';')}"/><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1s" repeatCount="indefinite"/></rect>`;
  return { svg, cursor, T, slot };
}

export function render(o) {
  const H = 214, cell = 9;
  const dot = o.wordmark.indexOf('.');
  const wm = pixelText(o.wordmark, { on: C.fg, accent: i => (dot >= 0 && i >= dot ? C.red : null) });
  const wmW = wm.cols * cell;
  let body = mosaic({ id: 'hw', x: 30, y: 46, cols: wm.cols, rows: wm.rows, cell, cells: wm.cells, delay: 0.15, dur: 1.1, order: 'diag', q: 1 });
  if (o.subtitle) body += `<text x="${30 + wmW + 18}" y="${46 + wm.rows * cell - 2}" font-size="14" class="r in" style="animation-delay:1.3s">${esc(o.subtitle)}</text>`;
  // $ whoami  →  > <cycling role>
  const [p, pw] = prompt(30, 140, o.user, o.host, 13);
  body += `<g class="in" style="animation-delay:1.1s">${p}</g>` + typed('wh', 30 + pw, 140, o.command || 'whoami', 13, 1.25, 'm', 0.07);
  const tw = cycle('tw', 48, 162, o.typewriter, 14);
  body += `<g class="in" style="animation-delay:1.9s"><text x="30" y="162" font-size="14" class="r">›</text>${tw.svg}${tw.cursor}</g>`;
  // one tile per line, the current one lights up red
  if (o.typewriter.length > 1) {
    const n = o.typewriter.length, tx = W - 30 - n * 12;
    body += `<g class="in" style="animation-delay:1.9s">` + o.typewriter.map((_, i) => {
      const a = (i * tw.slot) / tw.T, b = ((i + 1) * tw.slot) / tw.T;
      const kt = [0, a, b, 1].filter((v, k, arr) => k === 0 || v > arr[k - 1]);
      const vals = kt.map(t => (t >= a && t < b ? C.red : '#222'));
      return `<rect x="${tx + i * 12}" y="152" width="9" height="9" fill="#222"><animate attributeName="fill" dur="${tw.T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${kt.map(t => t.toFixed(4)).join(';')}" values="${vals.join(';')}"/></rect>`;
    }).join('') + '</g>';
  }
  let cx = 30;
  const chips = (o.chips || []).map((c, i) => {
    const w = textWidth(c, 11) + 22, s = `<g class="in" style="animation-delay:${(2 + i * 0.1).toFixed(1)}s"><rect x="${cx + 0.5}" y="182.5" width="${w}" height="18" fill="#0a0a0a" stroke="${C.line}"/><rect x="${cx + 7}" y="189" width="4" height="4" fill="${C.red}"/><text x="${cx + 15}" y="195" font-size="11" class="m">${esc(c)}</text></g>`;
    cx += w + 8; return s;
  }).join('');
  return doc(W, H, frame(W, H, `${o.user}@${o.host}: ${o.title}`, body + chips));
}

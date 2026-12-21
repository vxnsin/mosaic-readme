// Shared look: black terminal windows, white/red text, ░▒▓█ glyphs, pixel tiles.
// System monospace only (no font download), so widths are estimated at 0.6em.

export const W = 840;
export const C = {
  bg: '#000', panel: '#050505', line: '#1e1e1e', fg: '#e8e8e8', dim: '#4a4a4a', mid: '#8a8a8a', red: '#ff2a2a', redDim: '#6a1212', pink: '#ff8c8c'
};
export const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

export function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
const wide = ch => { const cp = ch.codePointAt(0); return cp >= 0x1100 && !(cp >= 0x2500 && cp <= 0x259f) && !(cp >= 0xff61 && cp <= 0xff9f); };
export const textWidth = (t, size) => [...String(t)].reduce((s, ch) => s + (wide(ch) ? 1 : 0.6), 0) * size;
export function truncate(t, max, size) {
  t = String(t ?? '');
  if (textWidth(t, size) <= max) return t;
  let out = '';
  for (const ch of t) { if (textWidth(out + ch + '…', size) > max) break; out += ch; }
  return out.trimEnd() + '…';
}
export function wrap(t, max, size) {
  const lines = []; let cur = '';
  for (const w of String(t).split(/\s+/)) {
    const c = cur ? `${cur} ${w}` : w;
    if (textWidth(c, size) <= max || !cur) cur = c; else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// deterministic random, so unchanged data gives identical bytes (stable camo cache)
export function rng(seed) {
  let s = typeof seed === 'number' ? seed : [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const BASE_CSS = `
text{font-family:${MONO};fill:${C.fg}}
.d{fill:${C.dim}}.m{fill:${C.mid}}.r{fill:${C.red}}.p{fill:${C.pink}}.b{font-weight:700;fill:#fff}
.cur{animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.in{opacity:0;animation:fadeIn .5s ease forwards}
@keyframes fadeIn{to{opacity:1}}
@keyframes pop{to{opacity:1}}
@keyframes noise{0%{opacity:0}10%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}.nz{display:none}}
`;

/** a full svg document */
export function doc(width, height, body, css = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">`
    + `<style>${BASE_CSS}${css}</style>${body}</svg>`;
}

/** terminal window like the site: thin border, title bar with three dots, red corner marks */
export function frame(width, height, title, body) {
  const k = 10;
  const corners = [[0, 0, 1, 1], [width, 0, -1, 1], [0, height, 1, -1], [width, height, -1, -1]]
    .map(([x, y, sx, sy]) => `<path d="M${x + 0.5 * sx} ${y + k * sy}V${y + 0.5 * sy}H${x + k * sx}" stroke="${C.red}" fill="none"/>`).join('');
  return `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" fill="${C.panel}" stroke="${C.line}"/>`
    + `<rect x="1" y="1" width="${width - 2}" height="26" fill="#0a0a0a"/><path d="M1 27.5H${width - 1}" stroke="${C.line}"/>`
    + [0, 1, 2].map(i => `<circle cx="${16 + i * 13}" cy="14" r="3.5" fill="${i ? C.line : C.red}"/>`).join('')
    + `<text x="62" y="18" font-size="11" class="m">${esc(title)}</text>`
    + corners + body;
}

/** "vensin@arch $ " prompt; returns [svg, width] */
export function prompt(x, y, user = 'vensin', host = 'arch', size = 13) {
  const parts = [[user, 'r'], ['@', 'd'], [host, 'm'], [' $ ', 'r']];
  let svg = `<text x="${x}" y="${y}" font-size="${size}">`, w = 0;
  for (const [t, c] of parts) { svg += `<tspan class="${c}">${esc(t)}</tspan>`; w += textWidth(t, size); }
  return [svg + '</text>', w];
}

/** text that types itself out (clip grows in steps) */
export function typed(id, x, y, text, size, delay, cls = '', speed = 0.045) {
  const w = textWidth(text, size), n = Math.max(1, [...text].length), dur = (n * speed).toFixed(2);
  return `<clipPath id="${id}"><rect x="${x}" y="${y - size}" width="0" height="${size * 1.5}"><animate attributeName="width" from="0" to="${w + 2}" begin="${delay}s" dur="${dur}s" fill="freeze" calcMode="discrete" values="${Array.from({ length: n + 1 }, (_, i) => ((w + 2) * i / n).toFixed(1)).join(';')}"/></rect></clipPath>`
    + `<text x="${x}" y="${y}" font-size="${size}" class="${cls}" clip-path="url(#${id})">${esc(text)}</text>`;
}

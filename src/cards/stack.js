import { C, W, doc, esc, frame, textWidth } from '../svg.js';

// "~/stack/<group>" with every item as a little box: brand icon + name
export const defaults = { title: 'ls ~/stack', groups: [] };
export const alt = o => `tech stack: ${o.groups.flatMap(g => g.items.map(i => (typeof i === 'string' ? i : i.name))).join(', ')}`;

function icon(ic, x, y, s) {
  if (!ic) return `<rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" fill="${C.red}"/><rect x="${x + 2}" y="${y + 2}" width="${(s - 4) / 2}" height="${(s - 4) / 2}" fill="#fff" opacity=".25"/>`;
  return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24"><path fill="${ic.color}" d="${ic.d}"/></svg>`;
}

export function render(o, ctx) {
  const icons = ctx.data.icons || {};
  let y = 52, body = '', n = 0;
  for (const g of o.groups) {
    body += `<text x="30" y="${y}" font-size="12" class="in" style="animation-delay:${(0.15 + n * 0.03).toFixed(2)}s"><tspan class="r">~/stack/</tspan><tspan>${esc(g.label)}</tspan><tspan class="d">  ${g.items.length} items</tspan></text>`;
    y += 14;
    let x = 30;
    for (const it of g.items) {
      const name = typeof it === 'string' ? it : it.name, w = textWidth(name, 11) + 40;
      if (x + w > W - 30) { x = 30; y += 30; }
      body += `<g class="in" style="animation-delay:${(0.2 + n * 0.035).toFixed(2)}s"><rect x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="23" fill="#0a0a0a" stroke="${C.line}"/>`
        + icon(icons[name], x + 8, y + 5, 14) + `<text x="${x + 29}" y="${y + 16}" font-size="11">${esc(name)}</text></g>`;
      x += w + 6; n++;
    }
    y += 48;
  }
  const H = y - 10;
  return doc(W, H, frame(W, H, o.title, body));
}

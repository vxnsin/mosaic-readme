import { C, W, doc, esc, frame, textWidth } from '../svg.js';

// "ls ~/stack/<group>" with every item as a little box
export const defaults = { title: 'ls ~/stack', groups: [] };
export const alt = o => `tech stack: ${o.groups.flatMap(g => g.items.map(i => (typeof i === 'string' ? i : i.name))).join(', ')}`;

export function render(o) {
  let y = 52, body = '', n = 0;
  for (const g of o.groups) {
    body += `<text x="30" y="${y}" font-size="12" class="in" style="animation-delay:${(0.15 + n * 0.04).toFixed(2)}s"><tspan class="r">~/stack/</tspan><tspan>${esc(g.label)}</tspan></text>`;
    y += 14;
    let x = 30;
    for (const it of g.items) {
      const name = typeof it === 'string' ? it : it.name, w = textWidth(name, 11) + 18;
      if (x + w > W - 30) { x = 30; y += 26; }
      body += `<g class="in" style="animation-delay:${(0.2 + n * 0.035).toFixed(2)}s"><rect x="${x + 0.5}" y="${y + 0.5}" width="${w}" height="19" fill="#0a0a0a" stroke="${C.line}"/><text x="${x + 9}" y="${y + 14}" font-size="11">${esc(name)}</text></g>`;
      x += w + 6; n++;
    }
    y += 44;
  }
  const H = y - 8;
  return doc(W, H, frame(W, H, o.title, body));
}

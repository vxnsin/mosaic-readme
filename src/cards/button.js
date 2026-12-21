import { C, doc, esc, textWidth } from '../svg.js';

// small inline link box: "~/label ↗"
export const defaults = { label: 'link', link: '' };
export const inline = true;
export const width = o => Math.ceil(textWidth(`~/${o.label} ↗`, 12) + 28);
export const alt = o => o.label;

export function render(o) {
  const w = width(o), h = 30, ext = /^https?:/.test(o.link) && !/vensin\.dev/.test(o.link);
  return doc(w, h, `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="#050505" stroke="${C.line}"/>`
    + `<path d="M0.5 7V0.5H7M${w - 0.5} ${h - 7}V${h - 0.5}H${w - 7}" stroke="${C.red}" fill="none"/>`
    + `<text x="14" y="19.5" font-size="12"><tspan class="r">~/</tspan><tspan>${esc(o.label)}</tspan><tspan class="d">${ext ? ' ↗' : ' ↵'}</tspan></text>`);
}

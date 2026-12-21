#!/usr/bin/env node
// Renders every card of a mosaic-readme config to SVG and writes the README.
//
//   node bin/cli.js --config mosaic.config.json --out dist --readme README.md \
//     [--template README.template.md] [--base-url https://raw.../output] [--sample]
//
// env: GITHUB_TOKEN (github data)
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderCards, buildReadme } from '../src/index.js';
import { loadGithub } from '../src/providers/github.js';
import { loadAnime } from '../src/providers/anime.js';
import { loadImage, toGrid } from '../src/image.js';
import { COVER } from '../src/cards/anime.js';
import { sampleData } from '../src/sample.js';
import { loadIcons } from '../src/icons.js';

const args = argv => {
  const o = {};
  for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  return o;
};
const settle = async (label, p) => { try { return await p; } catch (e) { console.warn(`::warning::${label}: ${e.message}`); return null; } };
const grid = (label, url, cols, rows) => settle(label, loadImage(url).then(img => toGrid(img, cols, rows)));

async function main() {
  const opts = args(process.argv.slice(2));
  const config = JSON.parse(await readFile(opts.config || 'mosaic.config.json', 'utf8'));
  const outDir = opts.out || 'dist';
  const types = new Set((config.cards || []).map(c => c.type));
  let data;
  if (opts.sample) data = await sampleData();
  else {
    const user = config.github?.user;
    const [github, anime] = await Promise.all([
      user ? settle('github', loadGithub({ user, token: process.env.GITHUB_TOKEN, excludeLanguages: config.github.excludeLanguages })) : null,
      config.anime?.source && (types.has('anime') || types.has('fetch')) ? settle(`anime (${config.anime.source})`, loadAnime(config.anime, { cache: {} })) : null
    ]);
    const avatarUrl = github?.avatar || (user ? `https://github.com/${user}.png?size=160` : null);
    const avatar = types.has('fetch') && avatarUrl ? await grid('avatar', avatarUrl, 36, 36) : null;
    const list = (anime || []).slice(0, 8);
    for (const a of list) if (a.cover) a.cells = await grid(`cover "${a.title}"`, a.cover, COVER.cols, COVER.rows);
    data = { now: new Date(), github, anime: list, avatar };
  }
  const stackNames = (config.cards || []).filter(c => c.type === 'stack').flatMap(c => (c.groups || []).flatMap(g => g.items.map(i => (typeof i === 'string' ? i : i.name))));
  if (stackNames.length) data.icons = await settle('icons', loadIcons(stackNames)) || {};
  const rendered = renderCards(config, data);
  await mkdir(outDir, { recursive: true });
  const hashes = {};
  for (const card of rendered) {
    await writeFile(path.join(outDir, `${card.id}.svg`), card.svg, 'utf8');
    hashes[card.id] = createHash('sha1').update(card.svg).digest('hex').slice(0, 10);
    console.log(`rendered ${card.id} (${card.type}, ${(card.svg.length / 1024).toFixed(1)} kB)`);
  }
  if (opts.readme) {
    const base = String(opts['base-url'] || '.').replace(/\/$/, '');
    const template = opts.template ? await readFile(opts.template, 'utf8') : null;
    const previous = await readFile(opts.readme, 'utf8').catch(() => null);
    const readme = buildReadme(config, rendered, card => `${base}/${card.id}.svg?v=${hashes[card.id]}`, template, previous);
    if (readme !== previous) { await writeFile(opts.readme, readme, 'utf8'); console.log(`wrote ${opts.readme}`); }
  }
}

main().catch(e => { console.error(`::error::${e.message}`); process.exitCode = 1; });

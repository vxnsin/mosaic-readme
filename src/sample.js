// Offline sample data for --sample (docs, CI without a token, trying out configs).
import { rng } from './svg.js';

export async function sampleData() {
  const r = rng('sample'), now = new Date('2026-12-20T12:00:00Z');
  const days = Array.from({ length: 371 }, (_, i) => {
    const date = new Date(now - (370 - i) * 86400000).toISOString().slice(0, 10), v = r();
    const count = v < 0.35 ? 0 : Math.floor(v * v * 14);
    return { date, count, level: count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 9 ? 3 : 4 };
  });
  // a red/white gradient face so the avatar mosaic has something to show
  const avatar = Array.from({ length: 36 * 36 }, (_, i) => {
    const x = i % 36, y = Math.floor(i / 36), d = Math.hypot(x - 18, y - 16);
    return d < 11 ? [235, 225, 220] : d < 13 ? [255, 42, 42] : [20 + y * 2, 8, 10];
  });
  const cover = (h) => Array.from({ length: 20 * 29 }, (_, i) => { const y = Math.floor(i / 20); return [h * 0.6 + y * 3, 30 + y * 2, 60 + (i % 20) * 6]; });
  return {
    now,
    avatar,
    github: {
      login: 'octo', followers: 12, repos: 24, stars: 31, contributions: 1234, commits: 980, prs: 21, streak: 9,
      best: { count: 23, date: '2026-10-02' }, days,
      topLanguages: [['TypeScript', '#3178c6', 0.31], ['Rust', '#dea584', 0.22], ['Python', '#3572A5', 0.14], ['Java', '#b07219', 0.11], ['JavaScript', '#f1e05a', 0.09], ['Go', '#00ADD8', 0.06], ['C++', '#f34b7d', 0.04], ['Lua', '#000080', 0.03]].map(([name, color, share]) => ({ name, color, share })),
      lastPush: { name: 'mosaic-readme', at: '2026-12-19T20:00:00Z' }, recent: []
    },
    anime: [['Frieren', 1, 28], ['Hunter x Hunter', 6, 148], ['Dandadan', 2, 12], ['Kaiju No. 8', 2, 11], ['Solo Leveling', 2, 13], ['Blue Lock', 2, 14]]
      .map(([title, season, episode], i) => ({ title, season, episode, cells: cover(i * 40) }))
  };
}

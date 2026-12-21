// Brand icons from simple-icons (jsDelivr), fetched at render time and inlined as a path.
// Names map to simple-icons slugs; unknown ones get a small red tile instead.
const ALIAS = {
  'c++': 'cplusplus', 'c#': 'csharp', java: 'openjdk', 'next.js': 'nextdotjs', nextjs: 'nextdotjs', 'node.js': 'nodedotjs', node: 'nodedotjs',
  'react native': 'react', 'arch linux': 'archlinux', arch: 'archlinux', 'raspberry pi': 'raspberrypi', 'vs code': 'vscodium', tailwind: 'tailwindcss',
  'github actions': 'githubactions', postgres: 'postgresql', 'intellij idea': 'intellijidea', 'spotify api': 'spotify', vue: 'vuedotjs', 'nuxt': 'nuxtdotjs'
};
// brand colours; very dark brands are drawn light so they show on black
const COLOR = {
  typescript: '#3178C6', javascript: '#F7DF1E', rust: '#DEA584', openjdk: '#F89820', python: '#3776AB', go: '#00ADD8', cplusplus: '#00599C', lua: '#5B6DFF',
  nextdotjs: '#E8E8E8', react: '#61DAFB', nodedotjs: '#5FA04E', fastapi: '#009688', tauri: '#FFC131', sqlite: '#5BA6E0', redis: '#FF4438', mongodb: '#47A248',
  mysql: '#4479A1', archlinux: '#1793D1', hyprland: '#58E1FF', docker: '#2496ED', raspberrypi: '#C51A4A', git: '#F05032', kotlin: '#7F52FF', swift: '#F05138',
  dart: '#0175C2', flutter: '#02569B', csharp: '#9B4F96', php: '#777BB4', ruby: '#CC342D', express: '#E8E8E8', tailwindcss: '#06B6D4', godotengine: '#478CBF',
  linux: '#FCC624', debian: '#D70A53', postgresql: '#4169E1', githubactions: '#2088FF', vuedotjs: '#4FC08D', svelte: '#FF3E00', blender: '#F5792A'
};
export const slugOf = name => (ALIAS[name.toLowerCase()] || name.toLowerCase()).replace(/[^a-z0-9]/g, '');

export async function loadIcons(names) {
  const out = {};
  await Promise.all([...new Set(names)].map(async name => {
    const slug = slugOf(name);
    try {
      const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@13/icons/${slug}.svg`);
      if (!res.ok) return;
      const d = (await res.text()).match(/<path d="([^"]+)"/)?.[1];
      if (d) out[name] = { d, color: COLOR[slug] || '#E8E8E8' };
    } catch { /* offline: tile fallback */ }
  }));
  return out;
}

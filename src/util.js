// "{years} years" -> "8 years". Unknown keys stay as they are.
export function fill(text, vars) {
  return String(text ?? '').replace(/\{([\w.]+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
}
export function yearsSince(since, now) {
  const s = new Date(since);
  return Number.isNaN(s.getTime()) ? '' : Math.floor((now - s) / (365.25 * 86400000));
}
export function ago(date, now) {
  const days = Math.floor((now - new Date(date)) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}
export const episodeLabel = a => [a.season != null ? `s${a.season}` : null, a.episode != null ? `e${a.episode}` : null].filter(Boolean).join(' ');

export function variables(data, config = {}) {
  const now = data.now, latest = data.anime?.[0], push = data.github?.lastPush;
  return {
    year: now.getFullYear(),
    date: now.toISOString().slice(0, 10),
    years: config.since ? yearsSince(config.since, now) : '',
    since: config.since ? new Date(config.since).getFullYear() : '',
    'anime.latest': latest ? [latest.title, episodeLabel(latest)].filter(Boolean).join(' ') : 'nothing, for once',
    'github.lastPush': push ? `${push.name} · ${ago(push.at, now)}` : 'somewhere',
    'github.user': config.github?.user || '',
    'github.contributions': data.github?.contributions ?? '',
    'github.repos': data.github?.repos ?? '',
    'github.stars': data.github?.stars ?? '',
    'github.streak': data.github?.streak ?? ''
  };
}

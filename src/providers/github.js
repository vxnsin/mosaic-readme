// GitHub data over GraphQL (needs a token; the action's GITHUB_TOKEN works).
const QUERY = `query($login: String!) {
  user(login: $login) {
    login
    avatarUrl(size: 160)
    createdAt
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes {
        name
        description
        url
        pushedAt
        stargazerCount
        primaryLanguage { name color }
        languages(first: 8, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

export async function loadGithub({ user, token, excludeLanguages = [] }) {
  if (!token) throw new Error('no github token, skipping github data');
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'mosaic-readme' },
    body: JSON.stringify({ query: QUERY, variables: { login: user } })
  });
  const body = await res.json();
  if (body.errors) throw new Error(body.errors.map(e => e.message).join('; '));
  if (!body.data?.user) throw new Error(`github user "${user}" not found`);
  const u = body.data.user, repos = u.repositories.nodes;
  const skip = new Set(excludeLanguages.map(l => l.toLowerCase()));
  const langs = new Map();
  for (const r of repos) for (const { size, node } of r.languages.edges) {
    if (skip.has(node.name.toLowerCase())) continue;
    const e = langs.get(node.name) || { name: node.name, color: node.color || '#8b949e', size: 0 };
    e.size += size; langs.set(node.name, e);
  }
  const total = [...langs.values()].reduce((s, l) => s + l.size, 0) || 1;
  const col = u.contributionsCollection;
  const days = col.contributionCalendar.weeks.flatMap(w => w.contributionDays.map(d => ({ date: d.date, count: d.contributionCount, level: LEVEL[d.contributionLevel] ?? 0 })));
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) { if (days[i].count > 0) streak++; else if (i < days.length - 1) break; }
  const best = days.reduce((a, d) => (d.count > a.count ? d : a), { count: 0, date: '' });
  return {
    login: u.login,
    avatar: u.avatarUrl,
    createdAt: u.createdAt,
    followers: u.followers.totalCount,
    repos: u.repositories.totalCount,
    stars: repos.reduce((s, r) => s + r.stargazerCount, 0),
    contributions: col.contributionCalendar.totalContributions,
    commits: col.totalCommitContributions + col.restrictedContributionsCount,
    prs: col.totalPullRequestContributions,
    days, streak, best,
    topLanguages: [...langs.values()].sort((a, b) => b.size - a.size).slice(0, 8).map(l => ({ name: l.name, color: l.color, share: l.size / total })),
    lastPush: repos[0] ? { name: repos[0].name, at: repos[0].pushedAt } : null,
    recent: repos.slice(0, 8).map(r => ({ name: r.name, description: r.description, url: r.url, pushedAt: r.pushedAt, stars: r.stargazerCount, language: r.primaryLanguage?.name || null, color: r.primaryLanguage?.color || null }))
  };
}

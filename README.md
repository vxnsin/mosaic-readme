# mosaic-readme

Terminal-style cards for your GitHub profile README. Every image is a **pixel mosaic** that builds itself tile by tile: your avatar, anime covers, the contribution graph, even the wordmark. Black windows, white and red text, `░▒▓█` noise right before each tile pops in. Same look as [vensin.dev](https://vensin.dev).

Live on [github.com/vxnsin](https://github.com/vxnsin). The sibling of [cozy-readme](https://github.com/vxnsin/cozy-readme): same setup, different mood.

- **no dependencies.** JPEG and PNG are decoded in plain JS, so the action installs nothing
- **one GitHub Action** renders the SVGs every night, puts them on an `output` branch (force-pushed, never grows) and rewrites your README
- **animated, but calm.** CSS and SMIL only, respects `prefers-reduced-motion`
- **deterministic.** Unchanged data gives identical bytes, so GitHub's image cache stays warm

## Cards

| type | what it shows |
| --- | --- |
| `header` | pixel-tile wordmark, a prompt with a typewriter that cycles through lines, chips |
| `fetch` | neofetch-style: your avatar as a mosaic plus facts (repos, stars, streak, last push, …) |
| `langs` | language share as a bar of tiles, linguist colours |
| `stack` | `ls ~/stack/<group>` with every item as a little box |
| `contrib` | the contribution calendar as big red tiles, plus totals and streak |
| `anime` | recently watched, covers as mosaics (anilist, kitsu, myanimelist or aniworld) |
| `button` | small inline link like `~/projects ↵`, several in a row share a line |
| `footer` | a strip of fading tiles and a sign-off with a blinking cursor |

## Setup

1. Create your profile repo (`<you>/<you>`) if you don't have one.
2. Add `mosaic.config.json` (start from [`examples/vxnsin.config.json`](examples/vxnsin.config.json)).
3. Add `.github/workflows/mosaic-readme.yml`:

```yaml
name: mosaic-readme

on:
  schedule:
    - cron: '0 0 * * *'
  workflow_dispatch:
  push:
    paths: ['mosaic.config.json', '.github/workflows/mosaic-readme.yml']

permissions:
  contents: write

jobs:
  mosaic:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: vxnsin/mosaic-readme@v1
```

Run it once from the Actions tab. The README is rebuilt from your config; if you want to keep your own text, put `<!-- mosaic:cards -->` (all cards) or `<!-- mosaic:<id> -->` markers in it and only those spots get filled.

### Inputs

| input | default | |
| --- | --- | --- |
| `config` | `mosaic.config.json` | path to the config |
| `template` | | README template with `{{cards}}` / `{{card:<id>}}` |
| `readme` | `README.md` | file to write |
| `output_branch` | `output` | where the SVGs go |
| `github_token` | `github.token` | a PAT also counts private contributions |

## Config

```jsonc
{
  "since": "2018-01-01",                       // for {since} and {years}
  "github": { "user": "you", "excludeLanguages": ["HTML", "CSS"] },
  "anime": { "source": "anilist", "user": "you", "count": 6 },   // optional
  "cards": [
    { "type": "header", "wordmark": "you.dev", "subtitle": "hi", "typewriter": ["developer", "cat person"], "chips": ["coding since {since}"] },
    { "type": "button", "id": "nav-site", "label": "you.dev", "link": "https://you.dev" },
    { "type": "fetch", "user": "you", "host": "github" },
    { "type": "langs" },
    { "type": "contrib" },
    { "type": "footer", "text": "© {year} you" }
  ]
}
```

Text fields understand `{year}`, `{since}`, `{years}`, `{github.repos}`, `{github.stars}`, `{github.contributions}`, `{github.streak}`, `{github.lastPush}` and `{anime.latest}`. `fetch` rows whose value can't be filled are left out.

## Local

```bash
node bin/cli.js --config examples/vxnsin.config.json --out out --readme out/README.md --sample
```

`--sample` uses built-in demo data; without it, set `GITHUB_TOKEN`.

## License

MIT

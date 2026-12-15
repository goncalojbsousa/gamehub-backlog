# Game9K Discovery Pipeline (offline)

**Generate/collect → validate → commit as data → Portal chấm duyệt.**
The same committed-data philosophy as
[`xuankhanh1612/ai-browser-games`](https://github.com/xuankhanh1612/ai-browser-games):
nothing calls a model API at runtime; candidates are produced offline,
validated in CI, and reviewed by the Game9K Portal
([`/playground`](https://game9khub.vercel.app/playground)) before players
ever see them.

```
candidates/*.json ──► scripts/validate.mjs ──► CI (discovery-validate.yml)
       │                                            │
       │                                            ▼
       │                              Game9K Portal curation (5 criteria)
       │                                            │
       └── scripts/generate.mjs (needs keys, manual)┘
                                                     ▼
                                     import into gamehub-backlog catalogue
```

## Candidate file shape

```jsonc
// candidates/<slug>.json
{
  "source": "openrouter",            // where it came from (or "manual")
  "model": "some/model-id",          // null for hand-picked entries
  "generatedAt": "2026-12-15",
  "games": [
    {
      "id": "unique-slug",           // stable, URL-safe
      "title": "Game title",
      "description": "≥12 words of real description (Portal c1/c5)",
      "category": "puzzle",           // one of Game9K's 14 arcade categories
      "image": "https://…",           // HTTPS (Portal c3)
      "url": "https://…"              // HTTPS embed, sandbox-ready (Portal c4)
    }
  ]
}
```

`validate.mjs` enforces the schema **and re-runs the Portal's five
criteria** (profile words, skill/virtue axis, HTTPS image, HTTPS embed,
≥25-word description) so a candidate that would fail
`/playground` never lands in the repo.

## Running

```bash
node tools/discovery/scripts/validate.mjs     # no keys needed
OPENROUTER_API_KEY=… node tools/discovery/scripts/generate.mjs   # manual, offline
```

## Status / next steps

- ✅ schema + validator + CI wired in `gamehub-backlog`
- 🟡 generation script present but **dormant** — needs an OpenRouter or
  Together key and a human run (same operational model as ai-browser-games)
- 📌 decision (2026-12-15): **stays in `gamehub-backlog`** — while
  generation is manual, one repo is fine (no duplicated history, no
  cross-repo copy for the Portal → catalogue import). The empty
  [`game9k-discovery`](https://github.com/xuankhanh1612/game9k-discovery)
  repo is reserved for the split **when automated pushes start**
  (needs write permission first; then move the folder and keep the
  workflow paths).

# Open-source tooling Game9K can reuse for studio submission, automated QA of HTML5 builds, and a multi-portal publishing SDK

> Research date: 2026-12-17. **Method and access notes.** Repo metadata (stars, licence key, last push date, language, archived flag) comes from `gh search repos` run on 2026-12-17; "last push" is the date of the most recent push to any branch, not a release date. Where the notes say "LICENSE file read", the licence text was downloaded from `raw.githubusercontent.com` or the npm tarball and checked; otherwise the licence is GitHub's automatic detection only. Playgama Bridge's API was read from its published npm package `@playgama/bridge@2.5.3` (type definitions and bundle). **Blocked in this session (DNS not on the network allowlist):** `itch.io`, `docs.crazygames.com`, `sdk.poki.com`, `supabase.com`, `developer.mozilla.org`. Facts about those sites below come from search-engine extracts or from docs mirrored on GitHub, and are marked as such. The GitHub REST API (`gh api repos/...`) was also refused for repos not attached to the session, so commit-level activity could not be read; push dates are the only activity signal.
>
> **Game9K context checked in the repo:** studios currently submit an **https URL to a build they host themselves** (`src/lib/playground/inspector.ts` validates `https:` and has `LOAD_LIMIT_MS = 5_000`, and checks `round_start`/`round_end` order from `public/g/g9k.js`). Game iframes in `src/app/play/[id]/play-game-frame.tsx` and the test tool use `sandbox="allow-scripts allow-same-origin ..."`. There is no file-upload path yet.

## Q1. Which projects are maintained (push in 2025–2026) and permissively licensed, and which must be flagged (GPL/AGPL/LGPL/MPL/custom)?

### Takeaway
There is **no maintained, permissively licensed, self-hostable "itch.io / Poki in a box"** on GitHub: the full portal CMS that exists (CloudArcade) is GPL-3.0 and stale, and jam sites are either small PHP apps or carry a custom clause. What *is* reusable is (a) itch.io's MIT **butler/wharf** build-push tooling as a design model, (b) MIT engine plugins and the MIT **AdLad** ad-abstraction library for the SDK layer, and (c) a strong Apache/MIT/BSD **QA toolchain** (Playwright, Puppeteer, Lighthouse CI, size-limit, YARA, retire.js, nsfwjs, sharp, csp-evaluator, yauzl). The best-known multi-portal SDK, **Playgama Bridge core, is LGPL-3.0** (its engine wrappers are MIT), and **ClamAV is GPL-2.0** — both must be flagged.

### Cited Findings

**Group 1 — portal / hosting / upload / jam platforms**

| Project | URL | Licence | Stars / last push | Stack | Status for Game9K |
|---|---|---|---|---|---|
| itch.io butler (CLI that pushes builds to channels) | https://github.com/itchio/butler | MIT (GitHub detection) | 1,021★ / 2026-12-15 | Go | Maintained, permissive. Reuse the *design* (channels, user versions, diff upload, dry-run); the server side is not open. |
| itch.io wharf (build-diff protocol, reference impl.) | https://github.com/itchio/wharf | MIT (GitHub detection) | 192★ / 2026-12-12 | Go | Maintained, permissive. Overkill for small HTML5 zips; the idea of "only changed bytes" is useful. |
| itch desktop app | https://github.com/itchio/itch | MIT (GitHub detection) | 2,950★ / 2026-12-09 | TypeScript | Player client only; not a portal backend. |
| itch.io issue tracker/docs | https://github.com/itchio/itch.io | none detected | 288★ / 2024-05-24 | — | Not code. The itch.io website itself is closed source. |
| Game Jolt frontend | https://github.com/gamejolt/gamejolt | MIT (repo nav) | 260★ / 2026-11-25 | Vue, TypeScript, Vite | README: "the whole frontend for Game Jolt. It powers the site and the desktop app." Backend not published (not confirmed either way on the page). UI reference only. |
| Game Jolt CLI | https://github.com/gamejolt/cli | MIT (GitHub detection) | 27★ / 2021-09-23 | Go | Stale. |
| Alakajam! jam website | https://github.com/alakajam-team/alakajam | **"Modified MIT License"** (LICENSE file read) | 31★ / 2026-12-08 | Node 22, TypeScript, SQLite or PostgreSQL, Vite, Vitest, Playwright, optional `sharp` | Maintained. Licence = MIT **plus** "Any website based on the Software shall not use the Alakajam! name or logo without express permission". Permissive in practice, but it is a custom clause — flag. |
| Jammer Core (runs ldjam.com / Ludum Dare) | https://github.com/JammerCore/JammerCore (pointer from https://github.com/LudumDare/ldjam.com) | **Not verified** (LICENSE not found at `master/LICENSE`) | not visible in search | PHP + JS | README lists `public-api` (api.ldjam.com) and a separate `public-static` host `static.jam.vg`. Licence unknown — do not adopt until checked. |
| Ludum Dare homepage | https://github.com/LudumDare/ludumdare.com | MIT (GitHub detection) | 19★ / 2025-04-04 | HTML | Info site only. |
| One Hour Game Jam site | https://github.com/OneHourGameJam/OneHourGameJam | MIT (LICENSE file read) | 29★ / 2024-12-20 | PHP 5.6–8.1, MySQL | Small, last push late 2024; jam scheduling/entries reference only. |
| CompoHub (jam listing) | https://github.com/leafo/compohub | "other" | 60★ / 2017-03-28 | CoffeeScript | Stale. |
| CloudArcade (HTML5 game CMS) | https://github.com/codeplay-code/CloudArcade | **GPL-3.0** (LICENSE file read) | 22★ / 2023-10-17 | PHP | **Flag: GPL, stale.** Do not adopt. |
| H2OGame (PHP arcade script) | https://github.com/pH-7/H2OGame | none detected | 29★ / 2017-07-03 | PHP | No licence = all rights reserved. Exclude. |

- GitHub searches for "html5 game portal", "itch.io clone", "game upload platform", "game portal nextjs" returned only 0–3★ personal projects without licences (e.g. `konovod/isho`, 0★, "itch.io clone using vibecode") — [GitHub search results, 2026-12-17](https://github.com/search?q=itch.io+clone&type=repositories).

**Group 2 — multi-portal / ad-abstraction SDKs and engine plugins**

| Project | URL | Licence | Stars / last push | Stack | Notes |
|---|---|---|---|---|---|
| **Playgama Bridge** (core JS SDK) | https://github.com/Playgama/bridge ; npm `@playgama/bridge` | **LGPL-3.0** (LICENSE file read in repo and npm tarball; package.json says `LGPL-3.0-or-later`) | 98★ / 2026-12-17; npm 2.5.3 published 2026-12-12 | TypeScript, webpack/Vite, Vitest | **Flag: LGPL.** Loading it unmodified from CDN as a separate file is the usual LGPL-compliant use; copying its code into g9k.js would pull LGPL obligations. Study the API, do not vendor the code. |
| Playgama Bridge for Unity | https://github.com/Playgama/bridge-unity | MIT (GitHub detection) | 63★ / 2026-12-10 | C# | Engine wrapper; permissive. |
| Playgama Bridge for Godot 4 | https://github.com/Playgama/bridge-godot-4 | MIT (GitHub detection; LICENSE starts "Copyright 2024, LeadToChanges L.L.C-FZ") | 49★ / 2026-12-10 | GDScript | Permissive wrapper. |
| Playgama Bridge for Defold / GDevelop / GameMaker | https://github.com/Playgama/bridge-defold , https://github.com/Playgama/bridge-gdevelop , https://github.com/Playgama/bridge-gamemaker | MIT (GitHub detection) | 39★ / 37★ / 22★, all 2026-12-10 | C++/JS | Permissive wrappers. |
| Playgama bridge-config-editor | https://github.com/Playgama/bridge-config-editor | MIT | 5★ / 2026-12-04 | — | Editor for `playgama-bridge-config.json`. |
| Playgama hide-mobile-safari-tabs | https://github.com/Playgama/hide-mobile-safari-tabs | **none detected** | 42★ / 2025-11-06 | HTML | "A simple workaround to emulate fullscreen for web apps & games on iPhone". No licence = cannot copy. |
| **AdLad** (ad-SDK manager for web games) | https://github.com/Pelican-Party/AdLad | MIT (README) | 11★ / 2026-12-08 | JavaScript | Small but maintained, permissive, closest match to a "portal-neutral" API. Plugins: crazygames (MIT, 2026-11-19), google-ad-placement (MIT, 2023-12-06), adinplay (MIT, 2026-02-03), facebookinstant (MIT, 2024-03-26); playgama plugin has no licence. |
| Defold Poki SDK extension | https://github.com/defold/extension-poki-sdk | MIT (LICENSE file read) | 39★ / 2026-10-31 | C++/Lua/JS | Official Defold; also "supplies Poki-specific HTML5 loading, build, and bundle integration". |
| Defold CrazyGames extension | https://github.com/defold/extension-crazygames | MIT (LICENSE file read) | 16★ / 2026-09-07 | C++/Lua | Official Defold. |
| Defold GameDistribution SDK | https://github.com/defold/gd-sdk-defold | MIT | 0★ / 2024-06-06 | — | Low activity. |
| Godot Poki SDK | https://github.com/vkbsb/godot-poki-sdk | MIT (LICENSE file read) | 21★ / 2026-06-03 | GDScript | Community. |
| GameDistribution HTML5 SDK | https://github.com/GameDistribution/GD-HTML5 | MIT (LICENSE file read) | 35★ / 2026-10-29 | JS | Portal's own SDK; event model documented in README. |
| GameDistribution Unity SDK | https://github.com/GameDistribution/gd-sdk-unity | MIT | 14★ / 2026-03-31 | C# | — |
| Poki CLI | https://github.com/poki/poki-cli | ISC (README) | 26★ / 2026-12-16 | TypeScript | Build-upload CLI for Poki for Developers (see Q2). |
| Poki netlib | https://github.com/poki/netlib | ISC | 94★ / 2026-12-17 | Go | P2P multiplayer for web games; relevant to Game9K's free invite rooms. |
| Poki phaser-plugin | https://github.com/poki/phaser-plugin | ISC | 3★ / 2026-07-16 | JS | "Early experiments". |
| CrazyGames unity-optimizations-package | https://github.com/CrazyGamesCom/unity-optimizations-package | **LGPL-3.0**, archived | 165★ / 2025-09-29 | C# | **Flag: LGPL + archived.** |
| mlm-games/playgama-bridge | https://github.com/mlm-games/playgama-bridge | **MPL-2.0** | 0★ / 2026-10-07 | — | Flag: weak copyleft, tiny. |

- I did not find a CrazyGames-owned GitHub org with an open SDK (`gh search` for owner `crazygames` returned "user does not exist"; `CrazyGamesCom` holds only the archived Unity package and a pages repo) — [GitHub CrazyGamesCom](https://github.com/CrazyGamesCom).

**Group 3 — QA / validation tooling for HTML5 builds**

| Project | URL | Licence | Stars / last push | Use in Game9K |
|---|---|---|---|---|
| Playwright | https://github.com/microsoft/playwright | Apache-2.0 | 102,733★ / 2026-12-17 | Headless smoke test of a build: open in mobile/desktop viewports, wait for `round_start`, tap, screenshot. |
| Puppeteer | https://github.com/puppeteer/puppeteer | Apache-2.0 | 95,959★ / 2026-12-17 | Alternative to Playwright. |
| puppeteer-cluster | https://github.com/thomasdondorf/puppeteer-cluster | MIT | 3,517★ / 2026-03-01 | Parallel runs for batch checks of many games. |
| Lighthouse | https://github.com/GoogleChrome/lighthouse | Apache-2.0 | 31,385★ / 2026-12-17 | Perf audit of the game page. |
| Lighthouse CI | https://github.com/GoogleChrome/lighthouse-ci | Apache-2.0 | 7,191★ / 2026-12-16 | Assertions/budgets per URL. |
| treosh lighthouse-ci-action | https://github.com/treosh/lighthouse-ci-action | MIT | 1,291★ / 2026-12-10 | GitHub Action wrapper. |
| web-vitals | https://github.com/GoogleChrome/web-vitals | Apache-2.0 | 8,725★ / 2026-11-12 | Field metrics in the player page. |
| size-limit | https://github.com/ai/size-limit | MIT | 7,062★ / 2026-11-10 | Byte/time budget for Game9K's own JS (g9k.js). |
| bundlesize / bundlesize2 | https://github.com/siddharthkp/bundlesize , https://github.com/siddharthkp/bundlesize2 | MIT | 4,461★ / 2026-07-29; 55★ / 2026-12-15 | Per-file size budgets. |
| yauzl (unzip for Node) | https://github.com/thejoshwolfe/yauzl | MIT | 834★ / 2026-06-07 | Stream-read zip central directory to enforce file-count/size/path rules before extracting (zip-bomb and path-traversal guard). |
| YARA / YARA-X | https://github.com/VirusTotal/yara , https://github.com/VirusTotal/yara-x | BSD-3-Clause | 10,118★ / 2026-12-05; 1,423★ / 2026-12-17 | Pattern scanning of uploaded JS (miners, known malware, crypto-wallet code, external ad scripts). |
| Yara-Rules community rules | https://github.com/Yara-Rules/rules | **GPL-2.0** | 4,986★ / 2024-04-17 | **Flag: GPL + stale.** Write own rules instead. |
| ClamAV | https://github.com/Cisco-Talos/clamav | **GPL-2.0** | 7,881★ / 2026-12-16 | **Flag: GPL.** Running it as a separate scanning service (not linking its code) is the common pattern, but this is a licence decision for the owner. |
| retire.js | https://github.com/RetireJS/retire.js | Apache-2.0 | 4,230★ / 2026-12-11 | Detect bundled JS libraries with known CVEs in a build. |
| csp-evaluator | https://github.com/google/csp-evaluator | Apache-2.0 | 408★ / 2026-05-26 | Lint the CSP Game9K sets on the game-hosting origin. |
| nsfwjs | https://github.com/infinitered/nsfwjs | MIT | 9,043★ / 2026-10-29 | Classify submitted thumbnails and auto-captured gameplay screenshots before human review. |
| sharp | https://github.com/lovell/sharp | Apache-2.0 | 32,928★ / 2026-12-16 | Resize/convert screenshots to WebP/AVIF thumbnails. |

- Searches for ready-made "HTML5 game QA" open-source tools ("canvas game test playwright", "webgl game screenshot automation", "html5 games sdk wrapper") returned only 0–6★ personal repos (e.g. `guiguihui/point-game`, "HTML5 canvas game demo with an AI self-test harness (Playwright)", no licence) — [GitHub search](https://github.com/search?q=canvas+game+test+playwright&type=repositories). There is no established open-source "portal QA bot"; Game9K would assemble one from the tools above.

### Inferences
- Permissive, maintained and directly reusable: butler/wharf (design), AdLad, Defold/Godot/GD MIT plugins, Playgama engine wrappers (MIT), Poki CLI/netlib (ISC), and the whole Group 3 list except ClamAV and Yara-Rules.
- Flag list for the owner: Playgama Bridge core (LGPL-3.0), CrazyGames Unity optimizations (LGPL-3.0, archived), mlm-games/playgama-bridge (MPL-2.0), CloudArcade (GPL-3.0), ClamAV (GPL-2.0), Yara-Rules (GPL-2.0), Alakajam (MIT with name/logo clause), JammerCore (unverified), and every repo with no licence (H2OGame, hide-mobile-safari-tabs, poki/npm-sdk, adlad-plugin-playgama).
- Because no permissive full portal exists, Game9K should keep building its own submission/review pipeline on Next.js + Supabase and borrow patterns, not code, from Group 1.

### Gaps
- JammerCore licence and activity could not be verified (repo not returned by GitHub search; `LICENSE` 404 at `master`).
- Commit-level activity (vs. push date) and open-issue health were not readable because the GitHub REST API was refused for unattached repos.
- Whether Game Jolt's backend is open was not confirmed either way.
- No Construct 3 / Phaser plugin for Poki or CrazyGames with a verified permissive licence and 2025–26 activity was found (`AvixGames/poki-c3-plugin` has no licence and last push 2023-12-18; `c3addoncommunity/Plugin-PlaygamaBridge-SDK-v2` is MIT but 0★).

## Q2. What specific features and patterns are worth copying for Game9K's submit → launchpad → QA → publish flow and for g9k.js?

### Takeaway
Copy five patterns: (1) **serve every studio build from a separate, cookie-less origin** (itch.io serves HTML5 games from `html-classic.itch.zone`), which also makes Game9K's current `allow-scripts allow-same-origin` iframe sandbox safe; (2) **channels + auto-incremented build numbers + optional user version + dry-run/preview**, as in butler and the Poki CLI's `versions upload --dry-run --wait --format json`; (3) **automatic checks before any human review** using hard numeric limits like the portals use (CrazyGames: initial download ≤ 50 MB, ≤ 20 MB for mobile homepage, total ≤ 250 MB, ≤ 1,500 files); (4) for g9k.js, a **lifecycle-message + ad-state + storage + capability-flag** model like Playgama Bridge/AdLad, with a **QA-tool platform mode** that talks to the portal over postMessage; (5) **plugin/adapter selection by query string** so one build runs on Game9K and elsewhere.

### Cited Findings

**Separate sandbox origin for uploaded games**
- itch.io embeds HTML5 games in an iframe, but the files are served from `html-classic.itch.zone`, not itch.io; staff posts advise adding itch.zone to CORS/sitelock settings, and itch.io added a JS sitelock that warns when its CDN-hosted game is loaded from a non-itch.io URL. These come from forum/devlog posts; the official HTML5 docs page does not name the domain — [search extract over itch.io posts and docs](https://itch.io/docs/creators/html5) (page itself blocked in this session; see also [itch.io devlog on iframes](https://itch.io/devlog/1032354/this-is-how-weve-put-a-game-inside-a-game-yes-its-iframes.amp)).
- Ludum Dare's Jammer Core separates its API (`api.ldjam.com`) and a static-files host (`static.jam.vg`) from the main site — [JammerCore README](https://github.com/JammerCore/JammerCore) (pointer: [LudumDare/ldjam.com](https://github.com/LudumDare/ldjam.com)).
- GameDistribution's self-hosted mode requires uploading a zipped `index.html` containing an iframe with the query variable `GD_SDK_REFERRER_URL` set to the parent URL — i.e. the SDK learns the embedding page from a URL parameter, not from same-origin access — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5).

**Versioned uploads, channels, dry runs**
- butler: `butler push directory user/game:channel`; pushing to a new channel creates a new file on the game page, pushing to an existing one updates it "once the build is processed"; channel names auto-tag platforms (`win`, `linux`, `mac`/`osx`, `android`) and kebab-case is recommended; by default the backend assigns an auto-incrementing integer per channel, `--userversion` / `--userversion-file` set a human version string; `--dry-run` lists files without uploading; `butler push-preview` classifies files as NEW / MODIFIED / DELETED / SAME against the channel's previous build; `--hidden` only works when creating a channel; builds over 30 GB uncompressed are rejected — [butler docs: pushing.md](https://github.com/itchio/butler/blob/master/docs/pushing.md).
- butler/wharf: a local rsync-style block diff is uploaded first (build playable as soon as upload ends), then the backend re-diffs with bsdiff + high-quality Brotli (can take ~30 min for large games); typical push has "maybe 5% to 20% fresh data" — [butler docs: pushing.md](https://github.com/itchio/butler/blob/master/docs/pushing.md).
- Poki for Developers CLI: `init` writes `poki.json` (game ID + build dir); `versions upload` is "the recommended path for automated pipelines", reports structured results and supports `--wait`, `--dry-run`, `--format json`; login is a one-time browser OAuth done by the human so credentials stay out of an agent sandbox; the CLI is described as "built mainly for LLMs"; deprecated `upload` now exits non-zero on failure; ISC licence — [poki/poki-cli README](https://github.com/poki/poki-cli).
- Playgama markets an agent integration that can "create a game, upload builds and covers, edit in-app items and leaderboards, and publish a sandbox link to play" from a developer cabinet — [Playgama bridge-godot-4 README](https://github.com/Playgama/bridge-godot-4). Its SDK has a dedicated `playgama_sandbox` platform ID — [@playgama/bridge 2.5.3 type definitions](https://www.npmjs.com/package/@playgama/bridge).

**Automatic checks with hard numbers (before human review)**
- CrazyGames technical requirements (search extract of the official page, not read directly): initial download ≤ 50 MB; ≤ 20 MB to be eligible for the mobile homepage; total build ≤ 250 MB; ≤ 1,500 files; externally hosted files loaded correctly do not count toward the initial download — [CrazyGames Technical requirements](https://docs.crazygames.com/requirements/technical/), [CrazyGames optimization tips](https://docs.crazygames.com/resources/optimization-tips/) (blocked here; verify before quoting publicly).
- Lighthouse CI assertions are eslint-style (`off`/`warn`/`error`), can check `minScore`, `maxLength`, `maxNumericValue` per audit (e.g. `["warn", {"maxNumericValue": 4000}]`), category scores (e.g. `"categories:performance": ["warn", {"minScore": 0.9}]`), accept a `budgetsFile`, and aggregate multiple runs (`optimistic`, `median-run`, …) — [lighthouse-ci docs/configuration.md](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md).

**Common SDK API model (for g9k.js)**
- Playgama Bridge 2.5.3 exposes modules `platform, player, storage, advertisement, social, device, leaderboards, payments, achievements, remoteConfig, clipboard, notifications, analytics, dailyRewards, tasks, crossPromo, multiplayer`; games call `bridge.initialize()`; the config file `playgama-bridge-config.json` sits next to `index.html`; loaded from CDN only the current platform's adapter is downloaded — [Playgama/bridge README](https://github.com/Playgama/bridge), [npm type definitions `PlaygamaBridge.d.ts`](https://www.npmjs.com/package/@playgama/bridge).
- Lifecycle messages sent via `platform.sendMessage(...)`: `game_ready`, `level_started`, `level_completed`, `level_failed`, `level_paused`, `level_resumed`, `in_game_loading_started`, `in_game_loading_stopped`, `gameplay_started`, `gameplay_stopped`, `player_got_achievement`; plus `setLoadingProgress(percent)` — [npm `modules/platform/constants.d.ts`](https://www.npmjs.com/package/@playgama/bridge).
- Ads: `showInterstitial(placement?)`, `showRewarded(placement?)`, `showBanner(position, placement?)`, `checkAdBlock()`, `setMinimumDelayBetweenInterstitial(...)`; state machines INTERSTITIAL `loading→opened→closed|failed`, REWARDED adds `rewarded`, BANNER `loading|shown|hidden|failed`; events `interstitial_state_changed`, `rewarded_state_changed`, `banner_state_changed`, `audio_state_changed`, `pause_state_changed`, `visibility_state_changed`, `orientation_state_changed` — [npm `publicConstants.d.ts`](https://www.npmjs.com/package/@playgama/bridge).
- Storage: `storage.get(key|keys)`, `storage.set(key|keys, value|values)`; capability flags such as `isPlayerAuthorizationSupported`, `isPaymentsSupported`, `isRewardedSupported`, `isShareSupported`, `isAchievementsSupported` let a game hide features a portal lacks; outside platforms "calls return safe defaults" — [npm types](https://www.npmjs.com/package/@playgama/bridge), [Playgama/bridge README](https://github.com/Playgama/bridge).
- Platform detection: a list of `PLATFORM_DETECTORS`, each a predicate over `{url, hostname, hash, searchParams, referrer, win}`, with an option to force a platform ID; IDs include `poki`, `crazy_games`, `game_distribution`, `yandex`, `youtube`, `gamesnacks`, `portal` (a generic "PortalSDK" adapter with `requestAd`, `requestRewardAd`, `gameReady`, `getValue`/`setValue`), `mock`, and **`qa_tool`** — [npm `platformDetectors.d.ts`, `platform-bridges/*.d.ts`](https://www.npmjs.com/package/@playgama/bridge).
- The `qa_tool` adapter turns every SDK call into a message the QA host can observe/answer, with actions including `ping` (liveness), `get_performance_resources`, `get_data_from_storage`/`set_data_to_storage`, `audio_state`, `pause_state`, `check_adblock`, `get_player`, `get_language`, `clean_cache` — [npm `QaToolPlatformBridge.d.ts`](https://www.npmjs.com/package/@playgama/bridge).
- AdLad (MIT): `new AdLad({ plugins: [crazyGamesPlugin()] })`; `showFullScreenAd()` / `showRewardedAd()` return `{ didShowAd, errorReason }`; `gameplayStart()`, `gameplayStop()`, `loadStart()`, `loadStop()` with repeated identical calls de-duplicated; `needsPause` / `needsMute` with change listeners; active plugin chosen by order, by option, or by query string `?adlad=<plugin>`; build flags tree-shake unused plugins — [Pelican-Party/AdLad README](https://github.com/Pelican-Party/AdLad).
- GameDistribution events: `SDK_READY`, `SDK_ERROR`, `SDK_GAME_START`, `SDK_GAME_PAUSE`, consent events `SDK_GDPR_TRACKING`, `SDK_GDPR_TARGETING`, `SDK_GDPR_THIRD_PARTY`; ads via Google IMA — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5).

**Developer-facing tooling**
- Defold's Poki extension bundles portal-specific HTML5 loading/build integration, not just API bindings — [defold/extension-poki-sdk](https://github.com/defold/extension-poki-sdk).
- Playgama ships a Vite plugin `playgamaBridge({ mode: 'cdn' | 'local' })` — [npm `vite/index.d.ts`](https://www.npmjs.com/package/@playgama/bridge).

### Inferences
Concrete recommendations for Game9K (Next.js 15 + Supabase + Prisma):
1. **Hosting origin.** Before accepting uploaded zips, serve builds from a dedicated domain (e.g. a `*.g9kgames…` / `play-usercontent` host on Supabase Storage + CDN, never the main domain). Today's `sandbox="allow-scripts allow-same-origin"` gives the game full same-origin powers *of whatever origin it is served from*; it is only safe because builds are on studios' own domains. If Game9K ever hosts zips on its main origin, that combination would let a game read Game9K cookies/localStorage. Add a strict CSP on the hosting origin and lint it with csp-evaluator.
2. **Upload path.** Signed, short-lived upload URLs to a private bucket (Supabase Storage supports signed upload URLs; docs blocked here, so check expiry/permissions in the Supabase docs), then a server job unzips with yauzl and enforces: `index.html` at root, file count ≤ ~1,500, initial-download and total-size caps modelled on CrazyGames, no absolute/`..` paths, no symlinks, compression-ratio cap (zip-bomb guard).
3. **Versioning.** Adopt butler's model: per game, channels `qa` → `launchpad` (soft launch) → `live`; auto-incremented build number per channel plus optional studio "user version"; promotion = pointing a channel at an existing immutable build (instant rollback). Offer a `push-preview`-style diff (new/modified/deleted files) in the studio dashboard, and a `--dry-run`-style "check only" upload.
4. **Automated pre-review QA bot** (runs before the 4-commitment human QA): Playwright headless on 390×844 touch and 1440×900 → record time to first `round_start`, verify `round_start`/`round_end` order (already in `inspector.ts`), count external hosts contacted (flag ad/tracker/crypto domains), take screenshots → sharp thumbnails → nsfwjs score; retire.js + YARA (BSD) on JS files; Lighthouse CI assertions for the play page. Output a pass/warn/fail report the human reviewer sees.
5. **g9k.js.** Keep Game9K's own small MIT/own-code SDK, but align its vocabulary with the de-facto model so studios can map it easily: `gameReady/loadingProgress`, `gameplayStart/Stop` (map to existing `round_start/round_end`), pause/mute signals from the host, storage get/set, capability flags, and an explicit **QA mode** where every call is echoed to the parent via postMessage (like Playgama's `qa_tool` adapter, including a liveness `ping`). Since Game9K is ad-light, an ad module could be a no-op returning `{ didShowAd:false }` as AdLad does, which lets studios ship the same build to Poki/CrazyGames.
6. **Interop.** Publish a small AdLad plugin or a Playgama `portal`-style shim for Game9K so studios already using those wrappers can target Game9K with a query-string switch. Do not copy Playgama core code (LGPL).

### Gaps
- Supabase signed-upload-URL parameters (expiry, upsert, RLS requirements) could not be read (supabase.com blocked).
- Poki's own QA rules and exact SDK method docs (sdk.poki.com) and CrazyGames' full requirements page could not be read directly; CrazyGames numbers above are from a search-engine extract of the official page.
- itch.io's official HTML5 upload limits (file count, size, filename length) could not be read (itch.io blocked); only the separate-domain fact via forum posts is cited.
- No open-source developer-analytics dashboard specific to game portals was found; Game9K's existing studio stats page remains the reference.
- No evidence found on how itch.io/Game Jolt implement moderation queues internally (closed source).

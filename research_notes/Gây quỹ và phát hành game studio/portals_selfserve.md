# How self-serve HTML5 portals take games from studios: Y8, itch.io, Newgrounds, GameMonetize, Kongregate, Armor Games, Playgama, Yandex Games (fact sheet for Game9K)

> Research date: 2026-12-17. **Source-access note:** `itch.io`, `y8.com`, `newgrounds.com`, `yandex.com` and `docs.playgama.com` are blocked by this session's network allowlist, so their pages could not be opened. For those platforms, findings come from **search-engine extracts** of their official pages (marked "search extract") and, where noted, third-party guides or forum posts. Pages that were **read in full**: `gamemonetize.com/developers`, `/faq`, `/sdk`, and the GitHub READMEs / LICENSE files of GameMonetize SDK, Playgama Bridge, NewgroundsIO-JS and Y8 AFP SDK (fetched from raw.githubusercontent.com). Licences of other repos come from GitHub search metadata. Anything third-party or old is flagged. Crypto/NFT/gambling platforms are excluded; note that GameMonetize itself offers a USDT payout option (flagged below).

## 1. Status: which platforms accept new HTML5 games from studios (late 2026)?

### Takeaway
Fully self-serve and open: **itch.io, Newgrounds, GameMonetize, Y8** (Y8 upload is open; monetisation needs an approved studio). Open with an application/review step: **Playgama** (developer portal + QA) and **Yandex Games** (console + moderation, 3–5 working days). **Kongregate** closed public uploads in 2020; its 2025–26 help centre describes uploads only for *approved* developers. **Armor Games** has developer docs saying it accepts HTML5 games, but no current public submission page was found.

### Cited Findings
- Kongregate stopped accepting new game uploads in July 2020 (Flash end-of-life, layoffs); existing games stayed playable and devs could still update them — [Game Developer](https://www.gamedeveloper.com/game-platforms/kongregate-shuts-off-game-submissions-as-flash-s-final-days-approach); [Engadget](https://www.engadget.com/kongregate-stops-accepting-new-games-july-22nd-191508621.html); [PC Gamer](https://pcgamer.com/browser-game-portal-kongregate-is-no-longer-accepting-new-games)
- Kongregate was sold to developer Monumental in 2024 — [Wikipedia: Kongregate](https://en.wikipedia.org/wiki/Kongregate) (secondary)
- Kongregate's current help centre says "approved game developers can upload their games using the Developer Portal", developers must become a registered Kongregate developer "approved by Kongregate"; after upload the game appears in "Preview" mode — [Kongregate help: UPLOAD Step 3 (Alpha)](https://blog.kongregate.com/hc/en-us/articles/44404778564109-UPLOAD-How-to-complete-the-game-information-Step-3-Alpha); [Kongregate help: SUBMISSION – How do I submit a game](https://blog.kongregate.com/hc/en-us/articles/44395849259661-SUBMISSION-How-do-I-submit-a-game-to-Kongregate-It-s-Easy) (search extracts; undated). A Google Form titled "Kongregate Game Submissions" also appears in search — [Google Form](https://docs.google.com/forms/d/e/1FAIpQLScJjPuHzV-B2GDetqFR_r4F7Nlc29TZ8RFcAUb9JUG0oIxkJg/viewform) (could not verify it is official).
- Armor Games developer docs: "We currently accept only HTML5 games; as well as the ability to host your game in <iframe/> if it's multiplayer, an MMO, or other special cases" (page undated) — [Armor Games developers overview](https://developers.armorgames.com/docs/introduction/overview). The publishing arm Armor Games Studios invites devs to "get in touch" but shows no submission form — [Armor Games Studios publishing](https://www.armorgamesstudios.com/publishing); [about](https://armorgamesstudios.com/about)
- Y8: "Upload Your Game to Y8" page exists; a studio is needed only for monetisation, and studio approval requires at least one game live/approved on Y8 — [Y8 upload](https://www.y8.com/upload); [Y8 Revenue Sharing](https://it.y8.com/revshare) (search extracts)
- Yandex Games: in 2025, 24,000 games were published and 29,000 removed (Yandex Games' Nikita Bokarev) — [WN Hub](https://wnhub.io/news/other/item-49945). Yandex was changing moderation of new projects because "developers are submitting too many applications" (mid-2026) — [WN Hub](https://wnhub.io/news/other/item-51215)

### Inferences
- The two "classic" portals (Kongregate, Armor Games) have effectively moved from open upload to invite/curation. The live self-serve models to copy are itch.io (anyone uploads, curation via discovery), Newgrounds (anyone uploads, community votes), and GameMonetize/Yandex/Playgama (anyone uploads, staff QA before going live).

### Gaps
- No dated 2025–26 announcement that Kongregate reopened submissions to the public; whether the Google Form is official is unknown.
- Whether Armor Games currently answers unsolicited submissions is unknown (only an unofficial forum post points to a staff email, not used here).

## 2. Upload flow: self-serve vs application, required fields, zip/URL, review, updates

### Takeaway
Best-practice pattern across platforms: **create game record → get a Game ID → integrate SDK with that ID → upload a ZIP with `index.html` at root → automated "verify" check → submit for human review → feedback loop → live**. itch.io is the outlier with instant publishing and a CLI (butler) for versioned channel uploads with delta patches.

### Cited Findings
**GameMonetize (read in full)**
- Flow: Dashboard > My games > "Add game" (type title; title can be changed later) → open the game to get its unique "GameId" → integrate SDK → "Verify Game" button checks integration → "send game to the activation" → "Our content manager will review your game and approve your game" — [GameMonetize SDK page](https://gamemonetize.com/sdk)
- Upload: "Root folder of .ZIP file must include index.html and game files"; Game Management > My games > select game > drop file; Step 5 "REQUEST ACTIVATION"; self-hosted games need email contact — [GameMonetize SDK README](https://github.com/MonetizeGame/GameMonetize.com-SDK)
- Branding and external links in games are allowed ("We don't restrict developers") — [GameMonetize FAQ](https://gamemonetize.com/faq)
- QA claim: "all developer profiles are always verified… our editors also keep eyes on all games for quality control, so all games must loading and works without any errors" — [GameMonetize FAQ](https://gamemonetize.com/faq)
- Catalog exposed to publishers as XML/JSON feed with URLs, description, tags — [GameMonetize FAQ](https://gamemonetize.com/faq)

**Y8**
- Upload via developer portal, then "Request Review"; check the "Feedback" section for review updates/requests; if changes are requested, update and resubmit; once approved it goes live. Game ID always required, App ID required for ads; both found in the portal's SDK Initialization section — [DEV Community guide by a Y8 account](https://dev.to/mohamed_gani_y8/how-to-submit-your-game-to-y8com-and-integrate-the-y8-sdk-39bn) (search extract)
- App ID is created by registering an application at account.y8.com/applications; Game ID is given "by the Y8 team once your game is approved" — [Y8 AFP SDK README](https://github.com/Y8Games/y8-afp-ads-sdk-javascript)
- Older forum description of the form: zip file or URL, width and height, title, description, instructions (user-written, ~2 years old) — [Y8 forum: Upload a game](https://forum.y8.com/t/upload-a-game/60886)

**itch.io**
- `butler push <dir-or-zip> user/game:channel`; without an override each channel gets an auto-incrementing integer version; `--userversion 1.1.0` or `--userversion-file` sets your own — [itch.io butler docs: Pushing builds](https://itch.io/docs/butler/pushing) (search extract)
- Channel names should stay constant across releases; versions go in `--userversion`, not in channel names (forum answer) — [itch.io forum: how to handle different channels per version](https://itch.io/t/1644418/how-to-handle-different-channels-per-version)
- Butler can also sync builds from Steam — [itch.io docs: Syncing builds from Steam](https://itch.io/docs/butler/steam-sync.html)

**Newgrounds**
- Submissions go live immediately, then enter "judgment" where users vote 0–5 stars; below the threshold at the end of judgment they are "blammed" (deleted) — [Wikipedia: Newgrounds](https://en.wikipedia.org/wiki/Newgrounds) (secondary)
- Even after passing judgment a submission "may… still be removed by moderators if it breaks the rules stated on the submission form" — [Newgrounds wiki: games and movies](https://www.newgrounds.com/wiki/help-information/content-submission/games-and-movies) (search extract)
- HTML5 games are uploaded as a zip; index.html must be at the zip root or a 403 appears (2018 tutorial) — [Construct tutorial: publish to Newgrounds](https://www.construct.net/en/tutorials/publish-game-newgrounds-27)

**Kongregate**
- Upload step requires game info, technical details, and acceptance of the Game License & Upload Agreement; then "Preview" mode — [Kongregate help: UPLOAD Step 3](https://blog.kongregate.com/hc/en-us/articles/44404778564109-UPLOAD-How-to-complete-the-game-information-Step-3-Alpha); [Game License & Upload Agreement](https://blog.kongregate.com/hc/en-us/articles/44438112016397-Game-License-Upload-Agreement)
- A pre-upload checklist exists ("Review before uploading a game"), which flags e.g. a missing AI declaration — [Kongregate help: SUBMISSION – Review before uploading](https://blog.kongregate.com/hc/en-us/articles/44215514279693-SUBMISSION-Review-before-uploading-a-game)

**Playgama**
- "Integrate the free Playgama Bridge SDK once, then submit your game through the developer portal at developer.playgama.com. Our team reviews it, runs built-in QA, and distributes it across the partner network" — [Playgama Business FAQ](https://playgama.com/blog/business-faqs/alternatives-to-gamedistribution-for-html5-distribution/) (search extract; exact FAQ page uncertain); [Playgama for developers](https://playgama.com/developers)
- Playgama runs an MCP server so coding agents can "create a game, upload builds and covers, edit in-app items and leaderboards, and publish a sandbox link to play" — [Playgama Bridge README](https://github.com/Playgama/bridge); [PocketGamer.biz](https://www.pocketgamer.biz/playgama-launches-tools-for-ai-agents-to-publish-and-improve-games/)
- For YouTube Playables via Playgama: upload a ZIP; "The only requirement — Playgama Bridge SDK must be inside" — [Playgama: publish on YouTube Playables](https://playgama.com/publish-your-game-on-youtube-playables/) (search extract)

**Yandex Games**
- Upload in the console by filling a "draft"; all language and platform versions go into one ZIP — [Yandex: Upload a game](https://yandex.com/dev/games/doc/en/console/add-new-game); [Yandex: Filling out the draft](https://yandex.com/dev/games/doc/en/console/add-new-game/draft) (search extracts)
- There is a testing step in the console before moderation — [Yandex: Testing](https://yandex.com/dev/games/doc/en/console/test-game)
- Moderation "usually takes 3–5 working days"; rejection reasons are emailed to the Yandex ID address — [Yandex: Full list of requirements](https://yandex.com/dev/games/doc/en/concepts/requirements); [Yandex: Age rating](https://yandex.com/dev/games/doc/en/requirements/2/7) (search extracts)

### Inferences
- Game9K's `/studio/submit` could copy GameMonetize's "Verify Game" button: an automated pre-check (index.html at root, SDK init detected, pause/mute hook present, loads without console errors) before a human reviewer sees it. Yandex reports most rejections are UI/SDK/technical (see section 4), so automating those checks saves reviewer time.
- Y8's "Feedback" thread per submission is a cheap way to run the reject → fix → resubmit loop without email.
- A butler-style "channel + version" model (e.g. `web` channel, semver label, history of builds) would let Game9K roll back a bad studio build.

### Gaps
- Exact required fields (thumbnail sizes, screenshots, tags, orientation, controls) for Y8, Newgrounds, itch.io and Yandex could not be read because those sites are blocked; Yandex's draft page and Y8's portal are the places to confirm.
- Y8 and GameMonetize review times are not published in anything found.
- itch.io's butler patching (wharf delta uploads) details were not retrievable beyond the search extract.

## 3. SDK / API requirements and official repos (licences)

### Takeaway
Every ad-funded portal requires a small SDK with **pause+mute on ad start, resume on ad end**, plus **interstitial/rewarded ad calls**; Yandex also requires a **"game ready" signal**. Newgrounds.io and Y8 add accounts, leaderboards, achievements/medals and cloud saves. Playgama Bridge (LGPL-3.0) is the one open-source multi-platform abstraction; Newgrounds.io JS is MIT; GameMonetize and Y8 SDK repos show no licence.

### Cited Findings
**GameMonetize SDK** — repo `MonetizeGame/GameMonetize.com-SDK`, last updated 2026-12-03, no licence in GitHub metadata — [GitHub](https://github.com/MonetizeGame/GameMonetize.com-SDK)
- Set `window.SDK_OPTIONS = { gameId, onEvent }` and load `https://api.gamemonetize.com/sdk.js`. Mandatory: add GameId; "pause AND mute your game within the SDK_GAME_PAUSE event… background audio through video advertisements is forbidden"; resume in `SDK_GAME_START`. Ads shown via `sdk.showBanner()` — [GameMonetize SDK README](https://github.com/MonetizeGame/GameMonetize.com-SDK)
- SDKs exist for HTML5/JS, Construct 2, Construct 3, Unity3D (last update Feb 2026) — [GameMonetize SDK page](https://gamemonetize.com/sdk); repos [Construct3](https://github.com/MonetizeGame/GameMonetize.com-SDK-Construct3), [Unity3D](https://github.com/MonetizeGame/GameMonetize.com-SDK-Unity3D)

**Y8 SDK** — repo `Y8Games/y8-afp-ads-sdk-javascript` — [GitHub](https://github.com/Y8Games/y8-afp-ads-sdk-javascript)
- Load `https://cdn.y8.com/minimal-sdk/2-0/y8.min.js`, wait for `y8sdk.ready`, call `y8Sdk.init(appConfig{appId, autoLogin}, adConfig{gameId, preloadAdBreaks, sound})`. API: `login/logout/getUser/onAuth` (Y8 account), `showAd({type:"start"|"reward", beforeAd, afterAd, adViewed, adDismissed, adBreakDone})`, `saveLeaderboardScore`, `showLeaderboard`, `awardAchievement` (name must match dashboard) — [Y8 AFP SDK README](https://github.com/Y8Games/y8-afp-ads-sdk-javascript)
- Two monetisation modes in the SDK: AFP (AdSense for Platforms, paid by Google) and Manual Revenue Share (dev invoices Y8) — [Y8 AFP SDK README](https://github.com/Y8Games/y8-afp-ads-sdk-javascript) (search extract)
- Other Y8 repos: Unity lightweight SDK, Haxe SDK, WebGL template, Construct 2 plugin (no licence shown) — [Y8Games on GitHub](https://github.com/Y8Games)
- Licence of the AFP SDK repo: not determined (not returned by GitHub search; README has no licence section).

**Newgrounds.io**
- Features: site-locking, version control, medals, scoreboards; cloud saves added later — [Newgrounds wiki: Newgrounds.io](https://www.newgrounds.com/wiki/creator-resources/newgrounds-apis/newgrounds-io) (search extract); [newgrounds.io](https://newgrounds.io/)
- The API "no longer requires the game to be hosted on Newgrounds.com to use medals and scoreboards" — [newgrounds.io](https://newgrounds.io/) (search extract)
- Official JS library `PsychoGoldfishNG/NewgroundsIO-JS`, MIT, "Copyright (c) 2022 Newgrounds Inc.", CDN via jsDelivr, works with any JS/TS framework; bundles CryptoJS — [NewgroundsIO-JS README](https://github.com/PsychoGoldfishNG/NewgroundsIO-JS)
- Official AS2 library announced March 2025 — [PsychoGoldfish news post](https://psychogoldfish.newgrounds.com/news/post/1520366) (search extract)
- Engine plugins: Construct 3 (leaderboards, medals, cloud saves), GDevelop (scores, medals) — [Construct addon](https://www.construct.net/en/make-games/addons/1374/newgroundsio-api/documentation); [GDevelop wiki](https://wiki.gdevelop.io/gdevelop5/extensions/newgrounds-api)
- LittleJS plugin encrypts medal unlocks/scores with WebCrypto (needs https or localhost) — [LittleJS docs](https://killedbyapixel.github.io/LittleJS/docs/Newgrounds.NewgroundsPlugin.html)

**Playgama Bridge** — repo `Playgama/bridge`, **LGPL-3.0** (LICENSE file) — [GitHub](https://github.com/Playgama/bridge)
- "One SDK to publish HTML5 games on 20+ web platforms"; load from CDN `https://bridge.playgama.com/v2/stable/playgama-bridge.js` ("only the adapter of the current platform is downloaded") or `npm i @playgama/bridge`; put `playgama-bridge-config.json` next to index.html; call `bridge.initialize()` before any API; API covers ads, saves, payments, leaderboards — [Playgama Bridge README](https://github.com/Playgama/bridge)
- Tooling: Chrome DevTools "Bridge" panel; config editor (MIT) — [README](https://github.com/Playgama/bridge); [bridge-config-editor](https://github.com/Playgama/bridge-config-editor)
- Bridge distribution reach "over 300m users" (press) — [PocketGamer.biz](https://www.pocketgamer.biz/playgama-expands-bridge-sdk-distribution-to-over-300m-users)
- "Interstitials are mandatory for revenue share. Without them games can be rejected during moderation" — [Tessl registry skill page](https://tessl.io/registry/skills/github/popey/gamedev.sh-skills/playgama-bridge-js-sdk) (third-party; not confirmed in Playgama docs)

**Yandex Games SDK**
- Requirement 1.19: initialise the SDK as on the "Connection and usage" page, and call `LoadingAPI.ready()` "at the moment when the user can start playing" (example: `ysdk.features.LoadingAPI?.ready()` after `YaGames.init`). Tying it to a fixed timer instead of real readiness is flagged in moderation — [Yandex req. 1.19 SDK methods](https://yandex.com/dev/games/doc/en/requirements/1/19); [Yandex: Game start / Game Ready](https://yandex.com/dev/games/doc/en/sdk/sdk-gameready); [Yandex release notes (RU)](https://yandex.ru/dev/games/doc/ru/release-notes.md) (search extracts)
- Gameplay markup (gameplay start/stop events) — [Yandex: Game loading and gameplay markup](https://yandex.com/dev/games/doc/en/sdk/sdk-game-events)
- No official Yandex SDK repo was found on GitHub; community MIT ports exist: Godot `BasilYes/godot-yandex-games-sdk` (124★), Defold `indiesoftby/defold-yagames`, Unity `forcepusher/com.bananaparty.yandexgames` — [Godot](https://github.com/BasilYes/godot-yandex-games-sdk); [Defold](https://github.com/indiesoftby/defold-yagames); [Unity](https://github.com/forcepusher/com.bananaparty.yandexgames)

**Kongregate / itch.io**
- Kongregate: only old community wrappers (e.g. Haxe `kong.hx`, last push 2023) appeared; no current official JS API repo found — [kong.hx](https://github.com/djcsdy/kong.hx)
- itch.io has no required SDK for HTML5 games (no source found stating one is required); butler is its upload tool — [butler docs](https://itch.io/docs/butler/pushing)

### Inferences
- Game9K could define a tiny "Game9K bridge" contract (init, gameReady, pause/mute on overlay, resume, submitScore, unlockBadge, save/load) mirroring Yandex `LoadingAPI.ready()` + GameMonetize pause/mute events. Or adopt/contribute an adapter to **Playgama Bridge** (LGPL-3.0 allows use from unmodified library builds in proprietary games; modifications to the library itself must be shared — confirm with a lawyer). Newgrounds.io JS (MIT) is a model for medals/scoreboards/cloud-save API design.
- "Game ready" timing is directly useful for Game9K's existing slow-load (F4) metric: studios would report real time-to-playable.

### Gaps
- Licences of Y8 AFP SDK and GameMonetize SDK repos are not stated (GitHub shows none, which legally means "all rights reserved").
- Newgrounds.io component list (sessions, gateway, events, loader) not read in full (site blocked).

## 4. Technical limits (size, files, iframe, mobile, fullscreen)

### Takeaway
Common denominators: ZIP with a single root `index.html`; Yandex caps at **100 MB uncompressed** and forbids spaces/Cyrillic in file names; itch.io caps by zip size, per-file size and **1,000 files** (raisable on request); itch.io lets the dev pick embed size, fullscreen button and "mobile friendly" flag.

### Cited Findings
- Yandex: uncompressed archive ≤ **100 MB**; exactly one `index.html` at root; file/folder names must not contain spaces or Cyrillic characters — [Yandex: Filling out the draft](https://yandex.com/dev/games/doc/en/console/add-new-game/draft); [Yandex: Upload a game](https://yandex.com/dev/games/doc/en/console/add-new-game) (search extracts). No file-count limit found for games.
- Yandex: if the game fails in a listed browser/OS, moderation rejects it — [Yandex: Full list of requirements](https://yandex.com/dev/games/doc/en/concepts/requirements) (search extract)
- itch.io: zip 500 MB, individual files 200 MB (user report); file count raised from 500 to **1,000** by itch.io staff "to encourage people from uploading projects that aren't optimized for play in the browser"; limits sometimes lifted on request — [itch.io forum: 1000 files limit](https://itch.io/t/2334067/1000-files-limit); [need more files for html5 upload](https://itch.io/t/1257250/need-more-files-for-html5-upload); [500 file limit](https://itch.io/t/587093/500-file-limit) (forum posts 2019–2025; official HTML5 docs not readable)
- itch.io embed options: Fullscreen button (corner button), "Mobile friendly" flag; phones always launch HTML5 games full-window — [PlayCanvas manual: Publishing on itch.io](https://developer.playcanvas.com/user-manual/publishing/itch-io/). Without the flag, mobile visitors see a warning but can still launch — [GameBrief](https://www.gamebrief.net/blog/itch-io-games-on-phone) (third-party). A user reported the fullscreen button did nothing on iPhone Safari — [itch.io post](https://itch.io/post/8305913)
- GameMonetize: ZIP root must include index.html — [GameMonetize SDK README](https://github.com/MonetizeGame/GameMonetize.com-SDK)
- Newgrounds: zip with root index.html (2018) — [Construct tutorial](https://www.construct.net/en/tutorials/publish-game-newgrounds-27); a community wiki lists a 3,000 MB HTML5 zip limit but the page is very old — [Wikigrounds: Submission to Newgrounds](https://newgrounds.wiki.gg/wiki/Submission_to_Newgrounds) (unofficial, outdated)
- Armor Games: HTML5 hosted, or iframe for multiplayer/MMO — [Armor Games developers overview](https://developers.armorgames.com/docs/introduction/overview)

### Inferences
- Game9K's iPhone full-screen fallback (already built) solves the exact problem itch.io users complain about; Game9K could ask studios to declare orientation and "mobile tested" like itch.io's flag, and auto-test it.
- A Yandex-style cap (e.g. ≤100 MB, no spaces/non-ASCII names, one root index.html) is a simple, enforceable rule for Game9K's uploader.

### Gaps
- Official current itch.io HTML5 limits (and SharedArrayBuffer/cross-origin-isolation option) could not be read; Y8, GameMonetize and Playgama size limits not found.

## 5. Content policies, rejection reasons, age ratings

### Takeaway
Yandex has the most explicit, numbered rulebook (age rating 0+/6+/12+/16+/18+ checked by moderators; rejections emailed with reasons; ~72% of rejections are UI/SDK/technical). Kongregate now requires AI-use disclosure in the game description. Newgrounds relies on community judgment plus moderators.

### Cited Findings
- Yandex age rating (req. 2.7): developer picks 0+, 6+, 12+, 16+ or 18+; moderators reject if content doesn't match, considering realism, character depiction, weapons and violence mechanics; a quality-control service re-checks unfair blocks — [Yandex: Age rating](https://yandex.com/dev/games/doc/en/requirements/2/7) (search extract)
- Yandex content (section 8): erotic content allowed only without pornography and with an age label; unpleasant content allowed if legal and age-labelled; games rejected if promo materials focus on prohibited content — [Yandex: Erotica and discrimination](https://yandex.com/dev/games/doc/en/requirements/8/3/5); [Unpleasant and shocking content](https://yandex.com/dev/games/doc/en/requirements/8/3/6)
- "72% of rejections are due to problematic UI and SDK, as well as technical flaws" (Yandex, mid-2026 report) — [WN Hub](https://wnhub.io/news/other/item-51215)
- Kongregate: developers should state in the player-facing description that AI was used and how; Content Standards allow AI tools if outputs don't infringe IP and training data was lawfully obtained; Kongregate may use anonymised gameplay data for its AI/ML — [Kongregate help: AI disclosure](https://blog.kongregate.com/hc/en-us/articles/44273865068557-AI-Do-I-need-to-disclose-when-my-game-uses-AI-generated-content); [Developer Content Standards](https://blog.kongregate.com/hc/en-us/articles/44202499794445-STANDARDS-Developer-Content-Standards); [AI Data Use summary](https://blog.kongregate.com/hc/en-us/articles/44395117471245-DATA-AI-Data-Use-Developer-Summary)
- Newgrounds: judgment keeps stolen content, spam and prohibited material out of the public area, relying on users and moderators — [Wikipedia: Newgrounds](https://en.wikipedia.org/wiki/Newgrounds); moderators can remove after judgment — [Newgrounds wiki: games and movies](https://www.newgrounds.com/wiki/help-information/content-submission/games-and-movies)
- GameMonetize: background audio during video ads forbidden (mute required) — [GameMonetize SDK README](https://github.com/MonetizeGame/GameMonetize.com-SDK)

### Inferences
- Game9K's no-gambling rule (no card/casino/slot games) is stricter than all of these; it should be written as a numbered rule studios see before upload, like Yandex's numbered requirements, with a rejection email that cites the rule number.
- An AI-use disclosure field (Kongregate style) is cheap to add to the studio form.

### Gaps
- itch.io quality guidelines / NSFW tagging rules and Y8 content policy not readable (sites blocked).

## 6. Monetisation, revenue share, payouts

### Takeaway
Ad-funded distributors: **GameMonetize 45%** to developer (90% if dev also hosts), Net30, $30 minimum; **Y8 50/50** (AFP paid by Google via AdSense, or manual invoices); **Playgama up to 90%** (tiers 70→80→90 on some channels). Store model: **itch.io open revenue share (default 10%, adjustable to 0%)**, payout direct or collected. Yandex pays ad + IAP income but no public % was found. Newgrounds funds creators through monthly prizes and Supporter subscriptions rather than a current ad split (not confirmed).

### Cited Findings
- GameMonetize: "45% Revenue share for developers / 45% for publishers"; dev who is also publisher gets "45% + 45% = 90%"; NET30 "within 25 days of the previous month"; PayPal or USDT ERC20; minimum payout **$30**, carried forward if not reached — [GameMonetize FAQ](https://gamemonetize.com/faq); "clean and life-time revenue share"; exclusive games get "exclusive deals… higher eCPM" — [GameMonetize developers](https://gamemonetize.com/developers); [SDK page](https://gamemonetize.com/sdk). Note: USDT is a crypto payout option; publisher counts are inconsistent across its own pages (3,500+ vs 7,500+ vs 19,500+).
- Y8: "For Manual Partnerships, Y8 uses a flat 50/50 revenue share"; under AFP the same 50/50 applies but earnings are paid by Google via the developer's AdSense; AFP enabled only after the first game is approved; if a game is removed or partnership ends, two months' transition during which the game stays viewable but earns no revenue — [Y8 Revenue Sharing](https://it.y8.com/revshare) (search extract; page has some inconsistent "Method 1/2" text)
- itch.io: seller-set "Open Revenue Sharing", default 10%, slider to 0%; Stripe fee $0.30 + 2.9%; worked example $10 sale → $8.41; two payout modes "Direct to you" (PayPal/Stripe) and "Collected by itch.io" (bulk payout later) — [itch.io docs: payments](https://itch.io/docs/creators/payments); [itch.io FAQ](https://itch.io/developers/faq) (search extracts). Payoneer added as payout option (itch.io forum post) — [itch.io forum](https://itch.io/t/2604718/any-worked-examples-of-end-to-end-payout-fees). $5 minimum in collected mode (third-party blog, unconfirmed) — [Lilach Bullock](https://www.lilachbullock.com/how-much-itch-io-pays-creators-after-fees/)
- Playgama: "up to 90%" — [GDevelop blog](https://gdevelop.io/blog/playgama-spotlight-empowering-web-games); YouTube Playables tiers 70% → 80% → 90% — [Playgama FAQ: YouTube Playables](https://playgama.com/blog/?p=14168); Wrap product 80/20 on net site revenue — [Playgama Wrap](https://playgama.com/wrap/); sources: banner, interstitial, rewarded, IAP — [Playgama for developers](https://playgama.com/developers) (search extracts; conflicting tiers by channel)
- Yandex: ad income pooled from all partner ad networks; revenue visible in console Metrics → Monetization → Revenue — [Yandex: Advertisement](https://yandex.com/dev/games/doc/en/console/adv-monetization); [Yandex: Metrics](https://yandex.com/dev/games/doc/en/concepts/metric). Developer IAP revenue +75% vs 2024 (Yandex exec, 2025) — [WN Hub](https://wnhub.io/news/monetization/item-47819)
- Newgrounds: Supporter upgrade (ad-free) at $25/year, introduced as ad income fell — [Gameranx](https://gameranx.com/updates/id/9428/article/newgrounds-seeking-support-to-stay-alive); forum threads describe monthly prize pools tied to supporter counts and a *future* rev-share system (undated) — [NG forum 1430059](https://www.newgrounds.com/bbs/topic/1430059/1)
- Industry note: portals "set their own rates" — check each portal's terms for threshold and exclusivity — [Playgama Business FAQ](https://playgama.com/blog/?p=14157)

### Inferences
- For Game9K (Vietnam), the simplest fair model to publish is a GameMonetize/Y8-style fixed split (e.g. 50%+) with a low payout threshold and a clear "transition period" clause like Y8's, plus a bonus/exclusive tier for games that are only on Game9K.

### Gaps
- No official Yandex revenue-share percentage or payout threshold found; no official Playgama terms page readable; Newgrounds' current creator payments not confirmed.
- Whether Y8 requires exclusivity: one search summary said no, but the source was unclear — unverified.

## 7. Community / discovery features that give new games first players

### Takeaway
Three proven mechanisms: **itch.io "New & popular"** (popularity score that boosts new and recently updated projects; devlog updates "refresh" a game) plus jams and human curation; **Newgrounds "Under Judgment"** (every new game is shown to voters before it is kept); **distribution networks** (GameMonetize/Playgama push one upload to thousands of sites).

### Cited Findings
- itch.io "New & popular" is "adjusted to push older or stale projects down to make it easier for newer projects to rank higher"; "Popular" combines private signals to resist cheating; a major update via devlog can "refresh" a game's date — [itch.io New & popular](https://itch.io/games/new-and-popular/last-30-days) (search extract of sort help text)
- itch.io uses human curators and said it is "not super-interested" in replacing them with algorithms — [itch.io blog: how we curate](https://itch.io/blog/27336/how-we-curate); [PC Gamer](https://www.pcgamer.com/uk/itchio-says-its-not-super-interested-in-replacing-human-curators-with-algorithms); itch.io also runs a randomizer and recommendations — [itch.io randomizer](https://itch.io/updates/the-itchio-randomizer); [recommended games](https://itch.io/updates/try-out-some-recommended-games)
- Newgrounds: Under Judgment entries shown in the purple column of the Classic Portal and dedicated listings; voters rate 0–5 — [NG Movie & Game Hub Updates Part 3](https://www.newgrounds.com/bbs/topic/1461375) (search extract); [Wikipedia](https://en.wikipedia.org/wiki/Newgrounds)
- Newgrounds medals/scoreboards (Newgrounds.io) give players reasons to return — [newgrounds.io](https://newgrounds.io/)
- GameMonetize distributes to "3,500+ publishers… some exclusive" — [GameMonetize FAQ](https://gamemonetize.com/faq); Playgama Bridge to 20+ platforms — [Playgama Bridge README](https://github.com/Playgama/bridge)
- Y8: Y8 account login, leaderboards and achievements via SDK — [Y8 AFP SDK README](https://github.com/Y8Games/y8-afp-ads-sdk-javascript)

### Inferences
- Game9K already has a "soft test" (E2) for studio games; a public "Under Judgment"-style shelf ("Game mới chờ bạn chấm") with a minimum number of plays before a decision would give every new studio game guaranteed first players, while keeping the portal curated (matches Game9K's "portal curates and champions studios" positioning).
- A "New & popular" row that decays by age, and a devlog/update post that re-surfaces a game, are low-cost to build on Game9K's existing rows.

### Gaps
- itch.io jam mechanics and how jam entries rank were not found; no data on how many first players a new game gets on any platform.

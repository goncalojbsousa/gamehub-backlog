# How studios submit and publish HTML5 games on Poki, CrazyGames, GameDistribution and GamePix (as of Dec 2026)

> Method note: in this session, direct page fetches to sdk.poki.com, developers.poki.com, docs.crazygames.com and gamedistribution.com failed (those hosts are not in the session's allowed network list). The facts below about those portals come from search-engine extracts of the official pages (URL cited is the official page the extract came from), plus files read directly from the official GameDistribution GitHub repo. Wording was not checked against the full page, so exact numbers should be re-checked on the official page before they are copied into Game9K's own rules. Where only third-party sources were found, this is said in the bullet.

## 1. Submission flow (apply/upload, review stages, timelines, exclusivity, after acceptance)

### Takeaway
All four portals use a staged pipeline: a technical/QA check, then a limited-traffic soft launch measured by real-player metrics, then a full launch with ads and promotion. Poki is the most curated (closed beta for its developer platform, exclusive by default); CrazyGames is open self-upload with a no-ads "Basic Launch" test; GameDistribution and GamePix are open, non-curated syndication networks with SDK-first upload.

### Cited Findings
**Poki**
- Poki for Developers and its playtesting tools are in closed beta with limited access; other developers submit through a game submission form, and "our team checks every game and decides whether it is a fit for Poki or not" — [Poki docs: Working With Poki](https://sdk.poki.com/index.html)
- Pipeline levels in the docs: Level 2 Feedback & Playtesting, Level 3 Player Fit Test, Web Fit Test, then Final Poki Review — [Playtesting](https://sdk.poki.com/playtesting); [Player Fit Test](https://sdk.poki.com/player-fit); [Web Fit Test](https://sdk.poki.com/web-fit-test.html)
- Each playtest gives 10 video recordings plus button inputs, console output, play duration, country and device type — [Playtesting](https://sdk.poki.com/playtesting)
- Player Fit Test: automated, 500 players, no footage; to advance, average playtime must be above 3 minutes and at least 25% of gameplays must pass 3 minutes — [Player Fit Test](https://sdk.poki.com/player-fit)
- Web Fit Test: game shown to about 10,000 players on a small set of category pages; measured on average time on page and conversion to play (counted from the first `gameplayStart()`); passing only signals potential fit and leads to Final Poki Review — [Web Fit Test](https://sdk.poki.com/web-fit-test.html)
- Release process after acceptance: Technical Test (usually optional, capped at roughly 5k gameplays/day in the new-games category) → Soft Release (Poki watches conversion to play, engagement, errors, ad monetization, player feedback) → Global Release (promotion, worldwide audience) — [Release Process](https://sdk.poki.com/releaseprocess)
- New global releases are promoted for 2–3 weeks; after that placement depends on total gameplays, engagement time and conversion to play; no single metric guarantees homepage placement — [How Does Poki Promote My Game](https://sdk.poki.com/game-promotion)
- Deal types: Web Exclusive (preferred, default term 5 years) or Non-Exclusive. Exclusivity covers the open web only; Steam, mobile app stores and consoles are outside it, but Discord and YouTube Playables count as web — [Deal Types](https://sdk.poki.com/deals)
- A non-exclusive deal reportedly means a one-time flat license fee — single third-party source, unverified: [Playgama blog](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)
- Poki runs A/B thumbnail tests; "total playtime" (conversion to play × average playtime) is the main thumbnail metric — [A/B Thumbnail Tests](https://sdk.poki.com/ab-thumbnail-tests.html)

**CrazyGames**
- Two stages: Basic Launch and Full Launch. Basic Launch lets a game go live without customising it for CrazyGames; it is a temporary test with limited audience for 7 to 21 days; SDK optional; no monetization — [CrazyGames requirements intro](https://docs.crazygames.com/requirements/intro/)
- After the initial QA check the game moves into Basic Launch, a soft launch "where we test how your game performs with real players before giving it a wider rollout"; ads are off in Basic Launch to keep engagement metrics clean and measure true interest and retention — [Requirements intro](https://docs.crazygames.com/requirements/intro/); [FAQ](https://docs.crazygames.com/faq/)
- Basic Launch requires basic visual QA checks and PEGI 12 compliance; Full Launch requires the SDK, a gameplay-start event, and that the game lands directly in gameplay, plus a Full QA review; monetization and revenue share start at Full Launch — [Requirements intro](https://docs.crazygames.com/requirements/intro/)
- A third-party listing calls the Basic Launch a "2-week trial"; the official docs say 7–21 days — [cinevva guide](https://app.cinevva.com/guides/publish-game-crazygames) vs [official intro](https://docs.crazygames.com/requirements/intro/)
- Upload is through the CrazyGames Developer Portal (developer.crazygames.com) — third-party description: [portalready.world CrazyGames](https://portalready.world/portals/crazygames/)
- Leaderboards are "only available for invited games" — [Leaderboards](https://docs.crazygames.com/sdk/leaderboards/)

**GameDistribution (Azerion)**
- Self-hosted games: upload a zipped `index.html` that holds an iframe to the hosted game with query variable `GD_SDK_REFERRER_URL` set to the parent URL (example `index_iframe.html` in repo) — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5)
- QA review before activation "up to 3 weeks"; updates re-reviewed "up to 2 weeks"; you must verify the SDK before activation — third-party: [portalready.world GameDistribution](https://portalready.world/portals/gamedistribution/)
- Older Construct tutorial: QA mostly focuses on playability; QA results sent back if major bugs found (date not verified, treat as old) — [Construct tutorial](https://www.construct.net/en/tutorials/getting-started-2722)
- Support goes through an Azerion service desk — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5)

**GamePix**
- Register on the GamePix Dashboard, integrate the SDK, submit the game — [GamePix developers page](https://partners.gamepix.com/developers)
- Distribution is non-exclusive; developer keeps all rights — [GamePix developers page](https://partners.gamepix.com/developers)
- One unverified source reports Xsolla acquired GamePix in 2026; terms may change — [yelzkizi.org](https://yelzkizi.org/xsolla-gamepix-acquisition-10000-games-2026/) (not confirmed by a primary source)

### Inferences
- The common best-practice pattern Game9K can copy: (1) intake form/invite → (2) automated + human technical QA → (3) small-traffic soft launch with fixed audience size and fixed window (Poki ~5k gameplays/day; CrazyGames 7–21 days) → (4) promotion window (Poki 2–3 weeks) → (5) ongoing placement by metrics. Game9K's existing E1 invite submission + E2 soft-test + E3 QA already matches this shape; the main missing pieces are published numeric gates and a fixed promotion window.
- Poki's gate is measurable and simple: avg playtime > 3 min AND ≥ 25% of sessions > 3 min. This is a good template for a small portal with low traffic, because it needs only hundreds of sessions.
- Ads-off soft launch (CrazyGames) is a good idea for Game9K too: it keeps engagement data clean.

### Gaps
- Poki review timelines (days/weeks per stage) were not found.
- CrazyGames numeric thresholds to move from Basic to Full Launch were not found in the extracts.
- GameDistribution and GamePix official review timelines and stage names could not be verified from their own sites (host blocked; only third-party data).

## 2. SDK (name, loading, required calls, ads, save data, accounts, leaderboards, repos)

### Takeaway
All four SDKs follow the same core contract: signal loading done, signal gameplay start/stop, request interstitial and rewarded ads only at natural breaks, and pause + mute while an ad plays. CrazyGames v3 is the richest (data sync, user accounts, leaderboards); GameDistribution is event-callback based on Google IMA; GamePix is thin with little public documentation.

### Cited Findings
**Poki SDK**
- Engine guides exist for HTML5, Unity, Godot, Phaser, Cocos, Defold, GameMaker, GDevelop, Construct 3 — [sdk.poki.com/html5](https://sdk.poki.com/html5/); [Unity](https://sdk.poki.com/unity.html); [Godot](https://sdk.poki.com/godot); [Construct 3](https://sdk.poki.com/construct3)
- `gameLoadingFinished()`: call once all files are loaded and the game can show its menu/first screen — [sdk.poki.com/html5](https://sdk.poki.com/html5/)
- Death/revive pattern: `gameplayStop()` → `rewardedBreak()` → `gameplayStart()`; next level: `gameplayStop()` → `commercialBreak()` → `gameplayStart()` — [General Info](https://sdk.poki.com/sdk-documentation.html)
- `commercialBreak()` may not show an ad: Poki decides when the user is ready for another ad, so signal as many opportunities as possible; developers must not add their own ad timers — [sdk.poki.com/html5](https://sdk.poki.com/html5/); [Requirements](https://sdk.poki.com/new-requirements.html)
- `rewardedBreak()` takes optional settings (size, `onStart` callback) and returns a promise resolving to `withReward`; tell players beforehand that an ad is coming; interacting with a rewarded break resets the ad timer — [sdk.poki.com/html5](https://sdk.poki.com/html5/)
- Mute audio and disable input during either break type; Poki also mutes game audio during ad playback automatically — [GDevelop guide](https://sdk.poki.com/gdevelop); [Requirements](https://sdk.poki.com/new-requirements.html)
- Game events page exists in docs — [Game Events](https://sdk.poki.com/game-events)
- Official/linked repos: [poki/phaser-plugin](https://www.github.com/poki/phaser-plugin) (official Phaser 3 plugin); [defold/template-html5-poki](https://github.com/defold/template-html5-poki) and the Defold Poki extension with sample game "Starbreaker" — [defold.com/extension-poki-sdk](https://defold.com/extension-poki-sdk); community: [poki-pixijs-template](https://github.com/erikdubbelboer/poki-pixijs-template)

**CrazyGames SDK v3**
- Init: `await window.CrazyGames.SDK.init()` before use, ideally during the loading screen — [SDK intro](https://docs.crazygames.com/sdk/intro/)
- Game module (gameplay start/stop, loading start/stop, happytime) is documented on the Game page — [SDK Game](https://docs.crazygames.com/sdk/game/). Exact method names `game.loadingStart/Stop`, `game.gameplayStart/Stop`, `game.happytime()` and `ad.requestAd('midgame'|'rewarded', callbacks{adStarted, adFinished, adError})` are confirmed only via third-party integrations — [GDevelop wiki](https://wiki.gdevelop.io/gdevelop5/extensions/crazy-games-ad-api/); [portalready event checker](https://portalready.world/tools/sdk-event-order-checker/)
- Event order rules (community checker, matches CG ad rules): request ads only after `gameplayStop`; every ad request ends with `adFinished` or `adError`; no gameplay events while an ad plays — [portalready.world](https://portalready.world/tools/sdk-event-order-checker/)
- Data module: per-user data synced across devices, localStorage-like API (strings, use JSON.stringify/parse); falls back to localStorage if user not logged in; `init` preloads all game data — [SDK Data](https://docs.crazygames.com/sdk/data/)
- Leaderboards: client encrypts the score with a 32-byte base64 key and calls `CrazyGames.SDK.user.submitScore`; cooldown setting; server Leaderboards API takes up to 100 scores per request with a secret key; invited games only — [Leaderboards client](https://docs.crazygames.com/sdk/leaderboards-client/); [Leaderboards API](https://docs.crazygames.com/sdk/leaderboards-api/)
- Account integration requirements page and banners module exist — [Account integration](https://docs.crazygames.com/requirements/account-integration/); [Banners](https://docs.crazygames.com/sdk/banners/)
- Initial download size is measured from start of loading to first gameplay start when SDK is integrated — [Requirements intro](https://docs.crazygames.com/requirements/intro/)
- Official demo project for GameMaker SDK is a download linked from docs (not GitHub) — [GameMaker intro](https://docs.crazygames.com/sdk/gamemaker/intro)

**GameDistribution HTML5 SDK**
- Loaded via CDN; config is a global `window["GD_OPTIONS"] = { debug, gameId, advertisementSettings:{autoplay}, onEvent(event) }` set before the loader script (script id `gamedistribution-jssdk`) — [GD-HTML5 index.html](https://github.com/GameDistribution/GD-HTML5/blob/master/index.html)
- SDK events: `SDK_READY`, `SDK_ERROR`, `SDK_GAME_START` (resume), `SDK_GAME_PAUSE` (pause), `SDK_GDPR_TRACKING`, `SDK_GDPR_TARGETING`, `SDK_GDPR_THIRD_PARTY`; plus all Google IMA ad events (`CONTENT_PAUSE_REQUESTED`, `CONTENT_RESUME_REQUESTED`, `COMPLETE`, `SKIPPED`, `USER_CLOSE`, etc.); "the SDK should gracefully fail" — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5)
- Debug: `gdsdk.openConsole()` in browser console; namespace `gdsdk` — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5)
- Ads: `gdsdk.showAd()` for interstitial, `showAd('rewarded')` for rewarded — third-party: [web-game-kit issue #11](https://github.com/iCodeWoodsGames/web-game-kit/issues/11); SDK reportedly does not enforce a minimum delay between interstitials — [gamedev.sh](https://gamedev.sh/skills/game-distribution-js-sdk) (third-party)
- Official repos: [GD-HTML5](https://github.com/GameDistribution/GD-HTML5) (README badge says v1.3.0; feature docs in its wiki), [gd-sdk-unity](https://github.com/GameDistribution/gd-sdk-unity); Azerion's [h5-ad-wrapper](https://github.com/azerion/h5-ad-wrapper) has a GD provider

**GamePix SDK**
- SDK covers HTML5 JavaScript and engine plugins (Unity, Godot, Construct) — [GamePix developers](https://partners.gamepix.com/developers)
- GDevelop extension exposes init-done condition and `lang()` (player's preferred language) — [GDevelop GamePix SDK](https://wiki.gdevelop.io/gdevelop5/extensions/game-pix-sdk/)

### Inferences
- A Game9K SDK should expose the intersection: `init()`, `loadingFinished()`, `gameplayStart()/Stop()`, `commercialBreak()` (portal decides frequency, Poki-style), `rewardedBreak() → Promise<boolean>`, `happytime()`, a `data` module with localStorage fallback, `user`, leaderboard `submitScore`, and `onPause/onResume` + mute callbacks. Poki's "portal decides ad frequency" model is better for players than GD's "game controls frequency".
- Game9K can offer compatibility shims (accept Poki/CrazyGames call names and map them) so studios already integrated with those SDKs can upload without rework. This is an inference, not an observed practice.

### Gaps
- Official GamePix SDK method names (e.g. loaded/interstitial/rewarded/localStorage) could not be verified; no official GitHub repo found.
- CrazyGames user module calls (getUser, auth listener) not confirmed in extracts.
- Poki SDK script URL and init call not captured (host blocked).
- No official CrazyGames GitHub SDK repo found.

## 3. Technical requirements (size, load, mobile, links, ads, audio, localisation, iframe, analytics, content)

### Takeaway
Size budgets: Poki targets < 8 MB initial download; CrazyGames allows ≤ 50 MB initial (≤ 20 MB for mobile homepage), ≤ 250 MB total, ≤ 1,500 files. Both forbid own ads, outgoing links and cross-promotion, and require pause/mute on ads. GameDistribution and GamePix publish no comparable size limits.

### Cited Findings
**Poki**
- Target initial download under 8 MB; Unity games follow separate optimization guidelines — [Requirements](https://sdk.poki.com/new-requirements.html)
- Third-party claims of a 5 MB guideline, ≤ 1,500 files, ≤ 20 s to gameplay, runs on a 4 GB Chromebook: not verified on the official page — [cinevva](https://app.cinevva.com/guides/publish-game-poki); [Medium](https://medium.com/@saifulislam_91641/how-we-made-and-launched-our-first-game-on-poki-a-game-dev-journey-121b3ff97358)
- Game must scale to cover the full canvas on all devices, 16:9 aspect, sizes 640x360, 836x470 or 1031x580 — [Requirements](https://sdk.poki.com/new-requirements.html)
- External requests blocked by default (e.g. Google Fonts, external CDNs must be removed); allowed hosts are requested under Settings → Custom Content Security Policy; external links need a hosted privacy policy linked in-game — [External Resources](https://sdk.poki.com/external-resources)
- No other ads in the build; remove splash screens and outgoing links; studio logo may go on loading screen — [Requirements](https://sdk.poki.com/new-requirements.html)
- Third-party analytics (e.g. GameAnalytics) case by case; Google Analytics and other Google products blocked — [Requirements](https://sdk.poki.com/new-requirements.html); [FAQ](https://sdk.poki.com/faq)
- No Google/Facebook/email login systems — third-party: [cinevva](https://app.cinevva.com/guides/publish-game-poki) (unverified)

**CrazyGames**
- Initial download ≤ 50 MB; total ≤ 250 MB (50 MB without SDK); ≤ 1,500 files; mobile homepage eligibility needs initial download ≤ 20 MB — [Requirements intro](https://docs.crazygames.com/requirements/intro/); [Technical](https://docs.crazygames.com/requirements/technical/)
- Readable across iframe sizes, consistent physics across refresh rates, English localisation, intuitive controls, load quickly, no errors/crashes — [Gameplay](https://docs.crazygames.com/requirements/gameplay/)
- No custom in-game fullscreen buttons; no cross-promotion of other games or platforms — [Gameplay](https://docs.crazygames.com/requirements/gameplay/)
- Only ads requested through the CrazyGames SDK; midgame ads max one every 3 minutes; rewarded ads can't be chained; no ads before a reasonable amount of gameplay — [Advertisement](https://docs.crazygames.com/requirements/ads/)
- PEGI 12 compliance required — [Requirements intro](https://docs.crazygames.com/requirements/intro/)
- Multiplayer requirements page exists — [Multiplayer](https://docs.crazygames.com/requirements/multiplayer/)
- Optimization guides: [Getting to the first frame](https://docs.crazygames.com/resources/getting-to-the-first-frame/), [Optimization tips](https://docs.crazygames.com/resources/optimization-tips/)

**GameDistribution**
- GDPR events tell the game whether it may track, personalise ads, or load third-party services — [GD-HTML5 README](https://github.com/GameDistribution/GD-HTML5)
- Selection criteria (third-party): working ads/IAP, originality, plays in major browsers, no data collection without consent, no tracking cookies, no outgoing links — [portalready.world](https://portalready.world/portals/gamedistribution/)
- No published file size, file count or load-time limit — third-party: [portalready.world](https://portalready.world/portals/)

**GamePix**
- No technical requirement page could be verified.

### Inferences
- For Game9K (Vietnamese mid-range phones), Poki's < 8 MB target is the right bar for the "fast" shelf; CrazyGames' 20 MB is a reasonable hard cap for mobile listing.
- Game9K's own no-gambling rule is stricter than any portal's PEGI 12 rule and should be stated as an extra content gate.

### Gaps
- Poki official load-time and orientation/portrait rules not captured.
- Localisation: only CrazyGames (English required) verified; Poki language rules not found.
- Explicit "pause on blur/visibility change" rule not found as a separate requirement on any portal.

## 4. QA checklist and published rejection reasons

### Takeaway
CrazyGames publishes the clearest checklist (technical, gameplay, ads, quality guidelines). GameDistribution's only official rejection rules found concern thumbnails/art; other reasons come from third parties. Poki filters mainly by metrics (Player Fit / Web Fit) rather than a checklist.

### Cited Findings
- CrazyGames requirement pages: [Technical](https://docs.crazygames.com/requirements/technical/), [Gameplay](https://docs.crazygames.com/requirements/gameplay/), [Advertisement](https://docs.crazygames.com/requirements/ads/), [Account integration](https://docs.crazygames.com/requirements/account-integration/), [Quality guidelines](https://docs.crazygames.com/requirements/quality/) (non-binding: responsiveness, pacing, avoid repetitive "boring" tasks)
- GameDistribution design guidelines: immediately declines art with copyright/IP infringement, art duplicated from an existing game, or art showing only a logo or text — [GD design guidelines](https://static.gamedistribution.com/developer/design-guidelines.html)
- GameDistribution common rejection reasons (third-party): bad ad placement, broken SDK, bugs, unrepresentative thumbnails, wrongly ticked "Mobile Ready" — [portalready.world](https://portalready.world/portals/gamedistribution/)
- Poki requirements page acts as the technical checklist (size, 16:9 scaling, no own ads/links, CSP) — [Requirements](https://sdk.poki.com/new-requirements.html)
- Third-party overview of why portals reject indie games — [egmatic.com](https://egmatic.com/blog/web-game-portals-reject-indie-games)

### Inferences
- A Game9K QA checklist can merge: SDK events fire in the right order; no own ads/links/cross-promo; pause + mute on ad and on tab blur; fits iframe at phone and desktop sizes; size budget; thumbnail honest and original; content rating + no gambling.

### Gaps
- No official GamePix QA list found. No official Poki rejection list found.

## 5. Metrics used to judge a game and published thresholds

### Takeaway
Poki publishes real thresholds (avg playtime > 3 min and ≥ 25% of sessions > 3 min in a 500-player test; then conversion to play and time on page in a 10k-player test). CrazyGames publishes genre benchmarks but not launch thresholds.

### Cited Findings
- Poki Player Fit: avg playtime > 3 min; ≥ 25% of gameplays > 3 min; 500 players — [Player Fit Test](https://sdk.poki.com/player-fit)
- Poki Web Fit: ~10,000 players; average time on page; conversion to play from first `gameplayStart()` — [Web Fit Test](https://sdk.poki.com/web-fit-test.html)
- Poki soft release watches conversion to play, engagement, errors, ad monetization — [Release Process](https://sdk.poki.com/releaseprocess)
- Poki ongoing placement: total gameplays, engagement time, conversion to play — [Game promotion](https://sdk.poki.com/game-promotion)
- Poki "total playtime" = conversion to play × average playtime — [A/B Thumbnail Tests](https://sdk.poki.com/ab-thumbnail-tests.html)
- CrazyGames genre benchmarks: Puzzle avg 21 min play, 6.2% D1 retention, 68% conversion (undefined); Strategy 17 min, 7.5% D1; Clicker 15 min, 6.6% D1 — [Puzzle](https://docs.crazygames.com/resources/monetizing-puzzle/); [Clicker](https://docs.crazygames.com/resources/monetizing-clicker/); [Midcore/Idle](https://docs.crazygames.com/resources/monetizing-midcore-idle/) (strategy figure page attribution not confirmed)
- CrazyGames Basic Launch exists to measure "true player interest and retention" without ads — [Requirements intro](https://docs.crazygames.com/requirements/intro/)

### Inferences
- Game9K could adopt Poki-style gates scaled to its traffic, e.g. conversion to play (page view → first `gameplayStart`), avg playtime, % sessions > 3 min, D1 retention, error rate.

### Gaps
- CrazyGames Basic→Full numeric thresholds; GameDistribution and GamePix metrics: not found.

## 6. Revenue share, payment terms, thresholds

### Takeaway
Only GamePix (50% of net, non-exclusive) and Poki's direct-traffic rule (100% of revenue from players you bring) are on official pages. Poki's 50/50 on Poki traffic, CrazyGames' split, and GameDistribution's 33% come from third parties.

### Cited Findings
- Poki: 100% of revenue for users who come to your game directly (bookmarks, search, social, own community) — [Working With Poki](https://sdk.poki.com/index.html)
- Poki 50/50 on Poki-sourced traffic: third-party only, unconfirmed — [cinevva](https://app.cinevva.com/guides/publish-game-poki); Playgama notes Poki and CrazyGames publish deal types and payouts, not splits — [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)
- CrazyGames: revenue share starts at Full Launch — [Requirements intro](https://docs.crazygames.com/requirements/intro/); €100 minimum payout, monthly via Tipalti, balances below roll over; wire/PayPal — third-party: [playfox.org](https://playfox.org/news/indie-dev-revenue/), [portalready.world](https://portalready.world/portals/crazygames/); no official split published in main docs; a 2026 GameMaker jam gave 60% ad / 70% IAP (jam-specific) — [portalready.world](https://portalready.world/portals/crazygames/)
- GameDistribution: 33% of net revenue from in-game ads and IAP per Developer Terms updated 19 June 2025 — third-party report, not verified on GD's site: [portalready.world](https://portalready.world/portals/gamedistribution/)
- GamePix: 50% revenue share on net revenues, non-exclusive — [GamePix developers](https://partners.gamepix.com/developers); older sources (2024 or earlier) cite 45% — [Medium 2024](https://medium.com/@olli.p/how-to-make-money-from-browser-games-in-2024-284843c2f90c); monthly, €100 minimum carried forward — third-party, rechecked Nov 2026: [bountyboard.gg](https://www.bountyboard.gg/blog/how-to-monetize-an-html5-game)

### Inferences
- Poki's "100% of revenue for traffic the studio brings" is a strong, cheap incentive for Game9K to copy: it rewards studios for sharing their own links, which fits Game9K's share-driven growth.

### Gaps
- Official CrazyGames and GameDistribution splits not verified on primary pages. Poki payout schedule/minimum not found.

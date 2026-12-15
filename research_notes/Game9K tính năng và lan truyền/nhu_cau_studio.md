# Supply side of a two-sided game portal: what HTML5/web game studios need, how portals compete for quality games, and what Game9K must offer

> Research date: 2026-12-15. **Source-access note:** page fetches failed for these hosts, which are outside the session's network allowlist: poki.com, sdk.poki.com, docs.crazygames.com, files.crazygames.com (CrazyGames developer terms PDF), developers.google.com (YouTube Playables), pocketgamer.biz and investgame.net (the Poki 2026 State of Web Gaming PDF). Everything about these hosts comes from **search-engine extracts of the original pages and has not been checked against the full text**. Such items are marked "(search extract, unverified)". Third-party guides (Playgama, Cinevva) are competitors or commercial sites, so I flag their figures as secondary. Every Inference is my own synthesis, not a sourced fact.

## 1. Developer terms by portal: revenue share, exclusivity, quality bar, review and payouts

### Takeaway
The large open-web portals compete on a mix of terms. **Poki** offers a 50/50 ad split on Poki-sourced traffic and 100% on traffic the developer brings, tied to multi-year web exclusivity. **CrazyGames** runs a staged "Basic Launch then Full Launch" funnel that needs no exclusivity, but pays a launch-exclusivity bonus and reportedly keeps 40% of ads and 30% of IAP. **GameDistribution** pays roughly 33% because it syndicates to about 5,000 sites. **Y8** pays 50/50 or through AdSense. **itch.io** lets the developer set the platform cut (default 10%). Platform channels (Meta, Telegram, Discord) let studios keep about 70% or more, while **YouTube Playables** is still invite-only and its revenue-share pilot is limited. The Netflix, Apple Arcade and Game Pass models instead pay flat or upfront fees plus engagement bonuses.

### Cited Findings
**Poki**
- Poki splits revenue 50/50 when the player arrives via Poki.com or Poki marketing, and gives the developer 100% of revenue from players the developer brings — [sdk.poki.com](https://sdk.poki.com/) (search extract, unverified); repeated by [Cinevva 2026 guide](https://app.cinevva.com/guides/web-game-monetization)
- Exclusive deals default to **5 years**, at 50% of earnings when Poki brings the player — [sdk.poki.com/deals](https://sdk.poki.com/deals) (search extract, unverified). **Conflict:** Poki's bonus page describes the "Web Exclusive" model as **7-year** exclusivity on open-web browser platforms — [sdk.poki.com/bonus](https://sdk.poki.com/bonus) (search extract, unverified)
- Non-exclusive deals pay a **one-time flat license fee**, and the web-exclusive revenue share and marketing do not apply — [sdk.poki.com/deals](https://sdk.poki.com/deals) (search extract, unverified)
- Quality bar: target an **initial download under 8 MB** and remove debug and dev tools before publishing — [sdk.poki.com/requirements](https://sdk.poki.com/requirements) (search extract, unverified). SDK ad rules: request commercial breaks on the way back into play (not on pause or result screens), skip the break on first entry into gameplay, announce rewarded ads before showing them, and pause the game during breaks — [Defold Poki SDK docs](https://defold.com/extension-poki-sdk); [sdk.poki.com/phaser](https://sdk.poki.com/phaser) (search extract)
- Review funnel: playtests (watch at least 5 recordings in Level 2), then the **Player Fit Test** (Level 3), then the **Web Fit Test** (scored partly on CTR on category pages; a score of 3 or more means "same level or higher than the average game" in its categories), then the **Final Review** against the Quality Guidelines — [sdk.poki.com/web-fit-test](https://sdk.poki.com/web-fit-test); [sdk.poki.com/final-review](https://sdk.poki.com/final-review) (search extracts, unverified). Poki "cannot respond to every submission" — [sdk.poki.com](https://sdk.poki.com/) (search extract)
- No acceptance rate is published — [Cinevva](https://app.cinevva.com/guides/publish-game-poki). A Web Fit Test duration of 5–7 days is reported only by a commercial guide (unverified) — [Cinevva](https://app.cinevva.com/guides/publish-game-poki)
- Poki says it was the first company on the open web to give web developers an ad revenue share — [Mobidictum interview, 2025](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen)

**CrazyGames**
- Two stages. **Basic Launch** is a limited-audience test of 7–21 days that needs only basic implementation and Basic QA, with no CrazyGames-specific integration. **Full Launch** requires full SDK implementation and Full QA, and enables revenue share. CrazyGames alone decides on Full Launch, based on editorial, quality and performance criteria. Multiplayer games and invited games already published elsewhere can skip Basic Launch — [docs.crazygames.com/requirements/intro](https://docs.crazygames.com/requirements/intro/) (search extract, unverified)
- Basic Launch metrics are average playtime, conversion to gameplay and retention. **CTR becomes a fourth metric** for games starting or restarting Basic Launch on or after **23 Nov 2026** — [docs.crazygames.com basic-launch-metrics](https://docs.crazygames.com/resources/basic-launch-metrics/) (search extract, unverified); [Playgama FAQ](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)
- Monetization is mainly an ad revenue share, and only ads served through the CrazyGames SDK are allowed. IAP is limited to selected games, requires Full Implementation and goes through Xsolla — [docs.crazygames.com](https://docs.crazygames.com/requirements/intro/) (search extract, unverified); [Xsolla partner spotlight](https://xsolla.com/partner-spotlight/crazygames-adds-xsolla-payments)
- Revenue split: the main docs **do not publish** one. Guides cite **60% of ad revenue and 70% of IAP** to the developer, taken from the 2026 GameMaker web jam terms, not the general terms — [Cinevva](https://app.cinevva.com/guides/publish-game-crazygames); [Cinevva monetization guide](https://app.cinevva.com/guides/web-game-monetization) (secondary)
- No exclusivity is required, but extra compensation is offered for launch exclusivity — [Playgama](https://playgama.com/blog/business-faqs/should-i-go-exclusive-with-one-web/) (secondary)
- Payouts are monthly once the balance passes **€100**, via Tipalti — [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/); [playfox.org](https://playfox.org/news/indie-dev-revenue/) (secondary)
- Submission rules: SDK integration, no external ads, original content, no other portals' branding — [docs.crazygames.com/faq](https://docs.crazygames.com/faq/) (search extract)
- Each new game gets **48 guaranteed hours on the homepage** — [GamesBeat, Oct 2023](https://gamesbeat.com/crazygames-celebrates-10th-anniversary-with-launch-of-originals-browser-games)
- "Each year we pay out millions of euro to game developers in our network" (undated) — [Google Ads publisher story](https://www.google.com/ads/publisher/stories/crazy_games/)

**GameDistribution (Azerion)**
- The developer agreement reportedly sets the developer share at **33% of net revenue**, with a €100 threshold and payment within 60 days of the monthly report — [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/) (competitor source, not verified against GD's agreement). Older forum posts describe a three-way split (developer, publisher site, GD), one of them 40/40/20 — [html5gamedevs 2017](https://html5gamedevs.com/topic/32413-gamedistributioncom-offers-revenue-share); [Construct forum](https://construct.net/en/forum/game-development/distribution-and-publishing-26/gamedistribution-construct2-118413)
- Distributes games across about **5,000 Azerion-owned and third-party portals** — [Playing for the Planet member profile](https://www.playing4theplanet.org/members/gamedistribution)
- Anecdotal non-payment complaints date from 2019 — [html5gamedevs](https://html5gamedevs.com/tags/publisher) (anecdotal)

**Y8**
- Revenue share starts only after a game is approved and a studio is created, and studio approval needs at least one live game. Two models: **AFP**, where Google pays directly through the developer's AdSense, and a manual model at a **flat 50/50** invoiced to Y8. Games that require login must use Y8 Account — [Y8 revshare page](https://it.y8.com/revshare); [Y8 upload](https://www.y8.com/upload)

**itch.io**
- Open revenue sharing since March 2015: the **default platform share is 10%**, and the developer can set 0–100%. Payment-processor fees are passed through separately — [itch.io announcement](https://itch.io/updates/introducing-open-revenue-sharing); [Game Developer](https://gamedeveloper.com/business/itch-io-launches-open-revenue-sharing)

**Facebook / Meta Instant Games**
- IAP: Meta takes **30%** and there is no upfront cost to publish — [Meta Instant Games FAQ](https://developers.facebook.com/documentation/games/build/faq). Ads: roughly **70/30 in the developer's favour** on net ad revenue, and the share "may vary based on your agreement and market" (docs updated March 2026) — [Meta In-App Ads overview](https://developers.facebook.com/documentation/games/monetize/in-app-ads/overview)
- History: Meta dropped its own 30% IAP cut on Android in 2020 — [GamesBeat](https://gamesbeat.com/facebook-will-forego-30-share-of-instant-games-revenue-on-android/)

**YouTube Playables**
- Developer access is in **early access**, through an interest form. Approved developers get the SDK, test suite and certification requirements (page updated 2025-08-20). Engines used include Phaser, Unity and Godot — [developers.google.com Playables](https://developers.google.com/youtube/gaming/playables) (search extract, unverified)
- Monetization: pre-roll, interstitial and rewarded ads shown to a subset of users. YouTube is "piloting revenue sharing with a select number of Playable creators" — [Playables monetization reference](https://developers.google.com/youtube/gaming/playables/reference/monetization) (search extract, unverified). **Conflict:** localized certification pages (updated 2025-08-29) say Playables "must not include any form of monetization, advertising, or in-game purchases" — [certification requirements](https://developers.google.com/youtube/gaming/playables/certification/requirements_monetization?hl=ko) (possibly stale)

**Discord Activities**
- Opened to all developers in **Sept 2024**: build, distribute and monetize through the Embedded App SDK. Monetization launched for US, UK and EU desktop, with Durable and Consumable SKUs and analytics — [GamesBeat](https://gamesbeat.com/discord-opens-activities-in-app-games-and-features-to-all-developers/); [Gigazine](https://gigazine.net/gsc_news/en/20240927-discord-new-monetization-feature)
- Fees are unclear. A Discord newsroom item mentions **15% on the first $1M** of developer revenue, but not clearly for Activities — [Discord newsroom](https://discord.com/newsroom). A third-party guide models about 70% to developers — [StraySpark](https://www.strayspark.studio/blog/discord-activities-embedded-app-sdk-indie-game-distribution-2026) (unverified)
- Reach: the app ecosystem is used by over 25% of Discord MAU — [Discord blog](https://discord.com/blog/build-where-the-world-plays). Discord has over 200M MAU, and 90% play games weekly — [GamesBeat](https://gamesbeat.com/discord-opens-activities-in-app-games-and-features-to-all-developers/)

**Telegram Mini Apps**
- Paid subscriptions through Stars since Nov 2024. Telegram "takes practically no commission" on Stars; only taxes and payment-system fees apply — [Telegram blog](https://telegram.org/blog/mini-app-bar-paid-media-and-more). In practice, a user may pay about $2.4 per 100 Stars while the developer receives about $1.3 — [wnhub](https://wnhub.io/news/monetization/item-47137) (secondary)
- Telegram passed 1B MAU in March 2025 — [The Block](https://www.theblock.co/post/348630/telegram-surpasses-1-billion-monthly-active-users). Mini App MAU peaked at 1.44B in Sept 2024 and stabilised at 150–190M by mid-2025 — [PropellerAds report via TechIntelPro](https://techintelpro.com/news/marketing/advertising/propellerads-telegram-mini-apps-ad-report-2025-highlights). The two figures likely use different definitions
- Example: DRFT Party (TonTon) reached 1.2M MAU in a month, with 15% paying — [tech.eu, Feb 2025](https://tech.eu/2025/02/11/uk-game-studio-tonton-sees-gaming-on-telegram-as-a-billion-user-opportunity-waiting-to-be-tapped/)

**Zalo Mini Apps (Vietnam)**
- Mini Apps are currently free to build and deploy. Zalo "could" charge by traffic in future (analyst opinion, not policy) — [Brands Vietnam](https://www.brandsvietnam.com/congdong/topic/345207-zalo-va-chien-luoc-voi-mini-app-goc-nhin-tu-chuyen-gia)
- Zalo reported 220 Mini Apps by Sept 2025 — [zalo.me](https://zalo.me/en/post/digital-transformation)
- Zalo earlier tested game distribution with "Rocket Dog" and "Ai Là Triệu Phú" (older article) — [Báo Đầu tư](https://baodautu.vn/game-mobile-chia-deu-co-hoi-vang-d13577.html)

### Inferences
- Revenue-share level alone does not decide where studios go. Poki's 50/50 is lower than Meta's 70/30 or itch.io's 90/10, yet Poki attracts many top web studios because it **delivers traffic**. The share studios actually care about is effective revenue per game: traffic multiplied by eCPM multiplied by their share.
- Long exclusivity (Poki's 5–7 years) is only acceptable alongside very large traffic. Game9K cannot ask for multi-year exclusivity at launch. Better options are a short launch window (e.g. 30–90 days of first release on Game9K, VN-region exclusivity) or a CrazyGames-style bonus for exclusivity rather than a requirement.

### Gaps
- Full, verified text of Poki's deal terms (5 vs 7 years), CrazyGames' developer terms PDF (dated 18 Aug 2025) and GameDistribution's agreement: hosts blocked or documents not returned.
- No published review time for Poki or CrazyGames apart from the Basic Launch length (7–21 days).
- No current Discord Activities fee schedule and no YouTube Playables revenue-share percentage.
- No developer terms for games on Zalo Mini App: I found no Zalo developer document on game revenue share.
- No published data on Netflix Games or Apple Arcade deal sizes (see section 4).

## 2. Developer surveys and pain points: discoverability, revenue per play, clones, data, approval speed

### Takeaway
The largest recent developer survey is Poki's 2026 State of Web Gaming study: 400 developers in the US and UK, commissioned by Poki. **Insufficient revenue (36%) and insufficient audience size (36%)** are the main barriers to web gaming, while discoverability is its top perceived benefit (46%). Many developers still see web as a low-quality, cannibalising channel. Smaller sources add problems with portal placement (an unfeatured game earns roughly nothing), fragmented visibility and payout reliability.

### Cited Findings
- Methodology: commissioned by Poki and conducted by Atomik Research; 2,000 web-gaming consumers and **400 game developers** (US and UK); fieldwork May 2026 — [Game Developer press release](https://www.gamedeveloper.com/press-release/new-study-reveals-the-growth-engagement-discoverability-and-value-driving-web-gaming-to-outperform-gaming-giants-and-social-media); [Poki blog](https://poki.com/blog/state-of-web-gaming-report-2026) (search extract)
- 46% of developers see **discoverability** as a leading benefit of web gaming. **36% cite insufficient revenue** and 36% insufficient audience size as the biggest barriers. **31% fear revenue cannibalisation**. **32% think web is a "low-quality channel"**, while 92% of consumers rate HTML5 games quite or very high quality — [Poki 2026 report blog](https://poki.com/blog/state-of-web-gaming-report-2026) (search extract, unverified); [GameDevReports summary](https://gamedevreports.substack.com/p/poki-web-gaming-perceptions-in-2026)
- **53% of companies plan to port mobile games to browser** in the next 12 months, against 41% for PC and console games — [PocketGamer.biz](https://www.pocketgamer.biz/report-53-plan-to-port-mobile-games-to-browser-in-next-12-months/) (search extract)
- Consumer side, relevant to developer upside: 62% of web gamers downloaded or bought a game after first playing it on the web, and more than 25% spend over $50 a month on games — [GamesBeat](https://gamesbeat.com/new-study-shows-the-growth-engagement-discoverability-and-value-driving-web-gaming-exclusive/)
- Placement as a pain point: most games never get portal placement, portals feature games that retain players, and "unplaced games sit at zero" — [PixelGameCraft 2026](https://pixelgamecraft.com/blog/html5-game-income/) (anecdotal, developer-reported)
- Fragmented visibility across Discord, itch.io, Facebook and YouTube, and browser games still not felt as "premium" — [Medium essay](https://medium.com/@fullclustered12/if-you-had-told-me-five-years-ago-that-html5-browser-games-would-be-a-major-player-again-in-2025-2a8ab9d4482c) (opinion)
- A notable number of smaller portals do not accept HTML5 submissions at all — [Game Developer](https://www.gamedeveloper.com/business/the-online-browser-games-industry-flash-and-html5)
- Payout trust: forum reports of unpaid revenue on syndication networks (2019) — [html5gamedevs](https://html5gamedevs.com/tags/publisher) (anecdotal). Apple Arcade developers reported six-month payment delays (2024) — [9to5Mac](https://9to5mac.com/2024/08/01/apple-arcade-developers-frustrated-by-long-delays-in-getting-paid-no-incentives-to-make-vision-pro-games/)
- Opacity of metrics: Apple Arcade's bonus pool uses an unclear "qualifying session" metric — [TechRadar](https://www.techradar.com/gaming/report-claims-apple-arcade-payments-have-declined-significantly-leaving-devs-concerned); [MacRumors 2024](https://www.macrumors.com/2024/02/26/developers-describe-apple-arcade-smell-of-death)
- Contract risk in publishing: in one sample of contracts, 42% gave the publisher 100% of revenue until the advance was recouped — [PC Gamer](https://www.pcgamer.com/what-a-good-and-bad-indie-game-publishing-deal-looks-like)

### Inferences
- The pain points that matter most for Game9K are (1) **predictable traffic after acceptance** (guaranteed homepage or featured slots, like CrazyGames' 48 hours), (2) **revenue per play** (VN eCPMs are low, so a VN-first portal must make up for it with IAP, subscription or brand deals, or a minimum guarantee), (3) **transparent data** (dashboards with playtime, retention, CTR and revenue), (4) **trustworthy, fast payouts** and (5) a **clear review SLA**.
- "Clones" and "slow approval" appear mostly in forum anecdotes, not in surveys, so they could not be quantified (see Gaps).

### Gaps
- No GDC State of the Industry figures specific to HTML5/web, and no CrazyGames developer survey, were found within the tool budget.
- No quantified data on clone prevalence or average approval time on any portal.
- The full Poki 2026 PDF (investgame.net and hub.poki-cdn.com) was blocked, so the full developer-question set is unverified.

## 3. Supply abundance versus quality scarcity, and how portals curate

### Takeaway
HTML5 and casual game supply is huge: Vietnam alone shipped about 27,000 new mobile games in 2025, and itch.io lists tens of thousands of HTML5 titles. Curated portals accept only a few hundred a year. Poki had **227 new releases in 2025** out of a catalogue of roughly 1,000–1,500 games, while **1,018 games passed 1M plays** that year. Curation is data-driven: recorded playtests, then a soft launch to a slice of traffic measured on CTR, playtime, conversion to gameplay and retention, then editorial review.

### Cited Findings
- Poki 2025: **227 new game releases**, developers from 89 countries, **1,018 games reached 1M+ plays** in the year, 625M cumulative players, 100M monthly players, and a team that grew from 50 to 65 FTE — [Poki 2025 year in review](https://poki.com/blog/2025-at-poki-a-year-in-review) (search extract, unverified)
- Poki catalogue: "more than 1,000 curated games from over 600 independent studios" — [Dealroom news](https://app.dealroom.co/news/feed/poki-hits-1b-monthly-plays-as-developer-first-model-boosts-top-studio-revenues-tenfold-1); "over 1,500 curated titles" — [Mobidictum interview](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen) (the two counts conflict)
- Poki grew from 10M MAU in 2020 to more than 100M in 2026 — [GamesBeat](https://gamesbeat.com/new-study-shows-the-growth-engagement-discoverability-and-value-driving-web-gaming-exclusive/)
- CrazyGames: catalogue of about 4,000 games and over 50M monthly players by its own docs; an early-2025 figure of 35M — [Cinevva](https://app.cinevva.com/guides/publish-game-crazygames); [GamesBeat 35M](https://gamesbeat.com/crazygames-hits-35m-users-for-browser-games-and-launches-social-multiplayer-features/)
- itch.io: a listing of "Top selling HTML5, released" showed 9,780 results (undated count) — [itch.io](https://itch.io/games/top-sellers/html5/released)
- Vietnamese developers launched **27,388 new mobile games in 2025** (+13% YoY, 33rd globally) — [VietnamNet](https://vietnamnet.vn/en/gaming-industry-grows-rapidly-needs-strong-ecosystem-for-global-competitiveness-2521152.html) (citing GameGeek report)
- Curation mechanics, Poki: playtests, then Player Fit, then Web Fit (CTR-based, relative to category average), then Final Review — [sdk.poki.com/web-fit-test](https://sdk.poki.com/web-fit-test) (search extract). Poki tests games before launch with real players — [Google Developers blog](https://developers.googleblog.com/en/app-monetization-insights-how-poki-cleverly-tests-their-games-before-launching). Developer rule of thumb: "if fewer than 50% of players pass the first minute, the onboarding isn't good enough" — [Poki developer spotlight, Blumgi, Apr 2026](https://poki.com/blog/developer-spotlight-blumgi-games-part-1) (search extract)
- Curation mechanics, CrazyGames: a 7–21 day Basic Launch to a limited audience, scored on playtime, conversion to gameplay, retention and, from 23 Nov 2026, CTR — [docs.crazygames.com](https://docs.crazygames.com/resources/basic-launch-metrics/) (search extract)
- No portal publishes an acceptance rate — [Cinevva](https://app.cinevva.com/guides/publish-game-poki)

### Inferences
- A rough order of magnitude: Poki's 227 releases a year against tens of thousands of candidate HTML5 and casual games suggests acceptance well under 5% of the supply that could in principle apply. This is an inference, because Poki does not publish submission counts.
- The constraint for Game9K is curation capacity, not supply. Studios will tolerate rejection if the funnel is **fast, transparent and data-based**, as with Poki's playtest recordings and CrazyGames' metrics. Game9K should copy the soft-launch model: a small traffic slice, 7–14 days, then a published metric threshold relative to the genre median.

### Gaps
- Number of submissions per year to Poki or CrazyGames, and actual acceptance rates: not public. One search extract mentioned a third-party estimate (WebGameAnalytics) of about 300 Poki releases in 2025, which conflicts with Poki's 227, but I found no URL for it.
- No credible global count of HTML5 games released per year.
- The pass rate from Poki's March 2024 playtest article was not visible in the extract.

## 4. Business models for curated catalogues and milestone-based funding

### Takeaway
Curated catalogues pay studios in three ways. (a) **Ad revenue share on traffic** (Poki, CrazyGames). (b) **Upfront or flat licensing fees**, sometimes with an engagement bonus pool (Netflix, Apple Arcade, Game Pass). (c) **Milestone-based publisher advances** that are recouped from revenue. Upfront models take risk off studios, but bonus pools have drawn developer complaints about opacity and falling payouts. Netflix cut much of its licensed indie catalogue in 2025.

### Cited Findings
- **Poki**: top developers' revenue rose tenfold in five years, with the best earning about **$1M a year** (from about $50k), citing the Dutch Games Association 2024 report — [Benzinga press release, Dec 2025](https://www.benzinga.com/pressreleases/25/12/49216396/poki-wins-best-in-business-at-dutch-game-awards); [TFN](https://techfundingnews.com/browser-gaming-website-poki-won-big-at-the-dutch-game-awards-celebrating-hitting-1-billion-monthly-plays/). Studio examples: Emolingo has 8 games with 10M+ plays each and Rainbow Obby at 100M — [Poki Medium](https://medium.com/@pokifordevelopers/how-emolingo-games-built-a-business-on-fun-html5-web-games-with-poki-com-1e8331be5db4); Blumgi reached 100M players in about 2 years; Unico Studio passed 500M plays across 25+ games — [ManaLens](https://manalens.dev/blog/web-game-success-stories) (self-reported)
- **CrazyGames Originals**: launched in Oct 2023 for the 10th anniversary as original games exclusive to the platform. No dedicated funding programme was found — [Wikipedia](https://en.wikipedia.org/wiki/CrazyGames); [GamesBeat](https://gamesbeat.com/crazygames-celebrates-10th-anniversary-with-launch-of-originals-browser-games)
- **Netflix Games**: "As with film and TV, our game deals are based on **flat fees**" (Netflix exec to Axios, 2023) — [The Ringer, 2023](https://theringer.com/video-games/2023/7/14/23793669/netflix-video-games-oxenfree-ii-streaming-cloud-gaming). Since GDC 2025 the focus is on four categories: mainstream, narrative, kids and party, with more TV-playable games — [AOL/Variety](https://www.aol.com/hades-monument-valley-more-indie-193508573.html). **21 indie games were removed** in mid-2025 — [9to5Mac, Jun 2025](https://9to5mac.com/2025/06/24/netflix-is-pulling-the-plug-on-21-indie-games/). Studio closures (Team Blue, Boss Fight, Night School, Moonloot) — [MobileSyrup, Aug 2026](https://mobilesyrup.com/2026/08/14/netflix-changing-gaming-strategy-studio-closures/)
- **Apple Arcade**: upfront funding plus a monthly **bonus pool**. Apple says many projects need "little or no developer investment" and every game has an equal chance at bonus pool payments — [Apple Meet with Apple video](https://developer.apple.com/videos/play/meet-with-apple/244/). Developers reported that bonus-pool payments have been falling since about Oct 2020, and "App Store Greats" titles get no upfront payment — [MacRumors, Feb 2024](https://www.macrumors.com/2024/02/26/developers-describe-apple-arcade-smell-of-death); [TechRadar](https://www.techradar.com/gaming/report-claims-apple-arcade-payments-have-declined-significantly-leaving-devs-concerned)
- **Xbox Game Pass**: deals are "all over the place". Some cover full production cost, and some pay a flat fee with a floor — [PC Gamer](https://www.pcgamer.com/xbox-chief-reveals-more-about-how-developers-earn-money-through-game-pass); [MCV](https://mcvuk.com/business-news/xbox-is-exploring-various-payment-models-for-studios-on-game-pass-as-they-dont-think-we-have-it-figured-out/). Microsoft reported paying "hundreds of millions" in license fees — [GameSpot](https://www.gamespot.com/articles/xbox-game-pass-microsoft-has-paid-hundreds-of-millions-to-devs/1100-6501901/). Bloomberg reported about **$1B a year** for third-party games, with smaller studios getting a multi-million flat fee plus a share of subscription revenue — [tech4gamers summary](https://tech4gamers.com/microsoft-pays-1-billion-for-game-pass/) (secondary)
- **Milestone publishing deals**: 79.7% of agreements in Voyer Law's 2025 report (100+ contracts) were milestone-based, and 84% in 2026 — [GameDevReports: Voyer Law](https://gamedevreports.substack.com/p/voyer-law-publishing-agreements-in). Median advance **$270k**, mean $602,818, and 62% of deals had an advance — same source. Average advance of $318k across 30 contracts; post-recoup splits are often about 70/30 to the developer; 42% of contracts gave the publisher 100% of revenue until recoup — [PC Gamer](https://www.pcgamer.com/what-a-good-and-bad-indie-game-publishing-deal-looks-like). Milestones are typically vertical slice, alpha, beta and gold, each paid on acceptance — [Game Growth Advisor, Nov 2026](https://gamegrowthadvisor.com/blog/2026-11-12-game-publishing-advance-milestone-payments-explained-2026/) (secondary). A developer-friendly structure is "recoupable but not refundable" — [Game Developer](https://www.gamedeveloper.com/business/what-makes-for-a-good-game-publishing-contract-2)

### Inferences
- For Game9K's Launchpad, PC and console advance sizes ($270k median) are far too large. HTML5 casual games are cheaper. A Launchpad sized at a few thousand to tens of thousands of USD per game, paid on milestones, can still follow the good-contract norms: (1) milestones of prototype, playtest pass, soft-launch KPI and full launch; (2) recoupable but not refundable; (3) a post-recoup split of 70/30 or better to the studio; (4) IP stays with the studio, with a time-limited Game9K exclusivity window; (5) a published KPI gate so funding follows data, like Poki's Web Fit Test.
- The Netflix and Apple Arcade experience suggests flat fees attract studios, but a portal that cannot keep paying (or quietly cuts bonuses) damages trust. Game9K should publish its payout formula.

### Gaps
- Actual Netflix and Apple Arcade fee sizes per game are not public. I did not verify any "Poki publishing deal" amounts, and Poki's non-exclusive flat-fee size is not public.
- CrazyGames "Basic vs Full launch" revenue examples: none found.

## 5. Platform features that let studios help portals grow (accounts, cloud save, leaderboards, multiplayer, sharing, analytics)

### Takeaway
CrazyGames offers the richest portal SDK: user accounts with guest-first play, cloud **Data** save, leaderboards (with server-verified scores), Room Data and invites for multiplayer, and Xsolla IAP. Poki's SDK centres on ad breaks and playtest recordings. Platform players (Discord, Meta, Telegram, YouTube) supply social graph, identity and payments natively. Analytics and playtest dashboards are a key draw for developers.

### Cited Findings
- **CrazyGames SDK**: an optional User module with guest-first play ("Players should always be able to start as a guest"); a Data module saving progress for logged-in users (localStorage for guests), enabled through a "Progress Save" toggle; a reported cap of about 1 MB per game-data string (secondary) — [docs.crazygames.com/sdk/data](https://docs.crazygames.com/sdk/data/); [account integration](https://docs.crazygames.com/requirements/account-integration/) (search extracts); [Playgama](https://playgama.com/blog/business-faqs/how-to-implement-cloud-saves-and-leaderboards-with-crazygame/)
- **CrazyGames leaderboards**: must be enabled and configured; client-submitted scores can be manipulated, so server-verified submission through the Leaderboard API is recommended. The invite button is deprecated in favour of **Room Data** — [docs.crazygames.com](https://docs.crazygames.com/sdk/html5-v3/intro) (search extract)
- CrazyGames launched social multiplayer features alongside its 35M-user milestone — [GamesBeat](https://gamesbeat.com/crazygames-hits-35m-users-for-browser-games-and-launches-social-multiplayer-features/)
- **IAP on web**: Xsolla released a Defold SDK in June 2025 for in-game purchases on CrazyGames — [Business Wire](https://www.businesswire.com/news/home/20250612569206/en)
- **Poki SDK**: commercial and rewarded breaks, plus playtest recordings and Web Fit data for developers — [Defold Poki SDK API](https://defold.com/extension-poki-sdk/poki_sdk_api); [sdk.poki.com/playtesting](https://sdk.poki.com/playtesting) (search extract)
- **Y8 Account** login is required for games that need login — [Y8 upload](https://www.y8.com/upload)
- **Discord**: Embedded App SDK with Durable and Consumable SKUs plus analytics — [Gigazine](https://gigazine.net/gsc_news/en/20240927-discord-new-monetization-feature); Social SDK released March 2025, with in-game communications from Aug 2025 — [Discord press](https://discord.com/press-releases/social-sdk-ingame-communications)
- **Telegram**: affiliate programme (Dec 2024) that pays Stars for referring paying users to mini apps; Stars can be spent on Telegram Ads — [Telegram blog](https://telegram.org/blog/mini-app-bar-paid-media-and-more); [Game World Observer](https://gameworldobserver.com/2025/04/04/telegram-mini-apps-monetization-top-games-features)
- **YouTube Playables**: SDK, test suite and certification for approved developers — [developers.google.com Playables](https://developers.google.com/youtube/gaming/playables) (search extract)

### Inferences
- A Game9K SDK v1 should ship with: guest-first play plus one Game9K account (Zalo and Google login for VN); cloud save; leaderboards with server verification; rewarded and interstitial ads with pacing rules (Poki-style); a share-to-Zalo/Facebook deep link with a challenge or score card (this is what makes studios a growth channel for the portal); simple IAP through VN payment rails (MoMo, ZaloPay, VNPay); and a developer dashboard with playtime, D1/D7, CTR, conversion to gameplay and revenue by day. Multiplayer rooms can wait for v2.
- Features that make studios help the portal grow should be rewarded: for example, a higher revenue share on traffic the studio brings itself (as Poki's 100% rule does) and ranking boosts for games that integrate accounts, save and sharing.

### Gaps
- Exact Poki SDK feature list beyond ads and playtests (e.g. whether Poki offers accounts or cloud save): sdk.poki.com was blocked.
- GameDistribution SDK feature set not researched within budget.

## 6. Vietnam studio ecosystem and interest in web portals

### Takeaway
Vietnam is a major supplier of casual and hybrid-casual mobile games: about 4.9B downloads in 2025, second globally, with about 95% from abroad and 27,388 new games in 2025. Large Hanoi and HCMC studios (Amanotes, iKame, Falcon and the OneSoft spinoffs, Rocket, ABI) are app-store and ad-network focused. I found **little evidence of Vietnamese studios publishing on web portals**. The main known example is Ubisoft Da Nang's 2020 Rabbids game on Poki. That is an opportunity (untapped supply with the right skills) and a gap (no web-portal habit or web know-how).

### Cited Findings
- Vietnamese-developed games reached **4.9B downloads in 2025** (2nd after China's 5.3B), with about **95% from overseas** — [VietnamNet](https://vietnamnet.vn/en/vietnam-s-mobile-games-rank-second-globally-in-downloads-2509430.html); [VietnamNet 95%](https://vietnamnet.vn/en/95-of-vietnamese-mobile-game-downloads-originate-from-abroad-2512940.html)
- **27,388 new mobile games** launched by VN developers in 2025 (+13% YoY). Publisher growth of +27% ranks 6th globally (Sensor Tower data in the GameGeek report) — [VietnamNet](https://vietnamnet.vn/en/gaming-industry-grows-rapidly-needs-strong-ecosystem-for-global-competitiveness-2521152.html)
- VN publishers lead global downloads in puzzle, simulation and arcade — [PocketGamer.biz](https://www.pocketgamer.biz/vietnamese-puzzle-simulation-and-arcade-games-are-most-downloaded-in-the-world/); [VietnamNet](https://vietnamnet.vn/en/vietnam-tops-global-mobile-game-downloads-in-three-genres-2512367.html)
- Industry revenue: target over US$430M (2025 article) — [VnExpress International](https://e.vnexpress.net/news/tech/enterprises/gaming-industry-eyes-over-430m-revenue-this-year-4908353.html). A separate expert estimate of about US$1.66B in 2025 revenue presented at Vietnam GameVerse 2026 was reported in a search extract attributed to [Báo Đầu tư](https://baodautu.vn/nganh-cong-nghiep-game-viet-du-kien-dat-doanh-so-166-ty-usd-d433596.html) (unverified; definitions likely differ)
- Number of companies: Tracxn lists **263 casual game developer startups in Vietnam** (Oct 2026; commercial database, not a census) — [Tracxn](https://tracxn.com/d/explore/casual-game-developers-startups-in-vietnam/__wMAfDZolVQFaNopSPEDGwTfDx_JYAzauchfn2-ufHv0)
- Studios: **Amanotes** (HCMC, 2014; music games such as Magic Tiles 3; 3B+ downloads) — [vietnamdevs.com](https://vietnamdevs.com/blog/game-studios-in-vietnam). **Falcon** (Hanoi, 2017), one of four OneSoft spinoffs alongside ABI, Rocket and Monster; Goods Sort; pivoting to IAP — [Gamigion](https://www.gamigion.com/from-flappy-bird-to-falcon-how-hanoi-engineered-a-global-game-factory/). **iKame** (Hanoi, 2014; casual and screw puzzles; global top-10 publisher rankings) — [Gamigion](https://www.gamigion.com/from-flappy-bird-to-falcon-how-hanoi-engineered-a-global-game-factory/); [Avv Ascent substack](https://avvascent.substack.com/p/vietnams-gaming-shift)
- Shift from hyper-casual to hybrid-casual; "2025 was the year of Hybrid Puzzles" (GameGeek social post, not the report) — referenced in [Mobidictum Vietnam Mobile Game Report 2025](https://mobidictum.com/vietnam-mobile-game-report-2025/) (unverified)
- Web/HTML5 evidence: **Ubisoft Da Nang** developed mobile and HTML5 games, and its first title, Rabbids Wild Race, launched on Poki (2020) — [Cocos](https://www.cocos.com/en/post/fb945b3067434474ba269b604525ca02). **Skylink** builds casual HTML5 games distributed on MSN Games, CrazyGames and Poki — [h5games.skylink.vn](https://h5games.skylink.vn/) (a .vn domain; Vietnamese HQ not confirmed)
- Many VN game companies register in Singapore for tax reasons. A proposed VN framework would give "pure-Vietnamese" games 2 years of CIT exemption and 50% off for 4 years (proposal, status unclear) — [VietnamNet](https://vietnamnet.vn/en/why-do-vietnamese-game-startups-set-up-overseas-despite-global-success-2526257.html); [Vietcetera](https://vietcetera.com/vn/vng-lai-dam-nho-ai-viet-nam-manh-tay-uu-dai-thue-cho-game-va-sme)
- Naavik published an analysis of "Vietnam's Mobile Dev Opportunity 2025" (Feb 2026; not read, host blocked) — [investgame.net PDF](https://investgame.net/wp-content/uploads/2026/02/2026-02-05-Naavik_Vietnamx27s_Mobile_Dev_Opportunity_2025.pdf)

### Inferences
- VN studios have the right genres (puzzle, arcade, simulation, hybrid-casual), Unity and Cocos skills, and data-driven LiveOps habits for web portals. Their bottleneck is likely web-build know-how (size under 8 MB, fast load, WebGL performance) and weak web eCPM against mobile. A Game9K offer that turns this supply into catalogue: free porting support or templates, a Unity/Cocos-to-web optimisation clinic, guaranteed featured traffic, a minimum guarantee for the first N good games, and cross-promotion to the studios' app-store versions (62% of web players later download or buy, per section 2).
- Because about 95% of VN downloads come from abroad, VN studios measure success globally. Game9K should let them distribute the same build to global portals (non-exclusive or a short exclusivity window), or they will rationally prioritise Poki and CrazyGames.

### Gaps
- No official count of game companies from the Ministry of Culture or the business registry. A figure of "about 210 actively operating studios" from the GameGeek 2025 report appeared in one search extract, but I could not tie it to a verifiable URL, so it is excluded.
- No data on how many VN studios currently publish on Poki, CrazyGames or GameDistribution, or on their stated interest in web portals.
- Rocket Studio and OneSoft web or HTML5 activity: not found.

## 7. What Game9K must offer to attract many quality games and convert them into satisfied players

### Takeaway
To compete with Poki and CrazyGames as a new, VN-based curated portal, Game9K's developer proposition has to lead with **certainty and speed**: a fast, data-based review SLA; guaranteed launch traffic; a transparent dashboard; reliable monthly payouts; and **flexible exclusivity**. It should add VN-specific value: Zalo and VN payments, VN-localised promotion and Launchpad milestone funding. Revenue share needs to match or beat 50% (e.g. 60–70% on Game9K traffic, 100% on traffic the studio brings) to make up for smaller traffic.

### Cited Findings
- Benchmarks used for this synthesis: Poki 50/50 and 100% on self-sourced traffic, with 5–7 year exclusivity — [sdk.poki.com/deals](https://sdk.poki.com/deals) (search extract). CrazyGames reportedly 60% of ads and 70% of IAP, no exclusivity required, 48-hour homepage slot — [Cinevva](https://app.cinevva.com/guides/publish-game-crazygames); [GamesBeat](https://gamesbeat.com/crazygames-celebrates-10th-anniversary-with-launch-of-originals-browser-games). Meta about 70/30 on ads — [Meta docs](https://developers.facebook.com/documentation/games/monetize/in-app-ads/overview). itch.io 10% default — [itch.io](https://itch.io/updates/introducing-open-revenue-sharing)
- Developers' top barriers are revenue and audience size (36% each) — [Poki 2026 report](https://poki.com/blog/state-of-web-gaming-report-2026) (search extract)
- Milestone funding norms: about 80% of publishing deals are milestone-based; recoupable but not refundable is the developer-friendly structure — [GameDevReports: Voyer Law](https://gamedevreports.substack.com/p/voyer-law-publishing-agreements-in); [Game Developer](https://www.gamedeveloper.com/business/what-makes-for-a-good-game-publishing-contract-2)

### Inferences
- **Studio proposition (draft)**:
  1. *Fast onboarding*: one SDK, templates for Unity, Cocos, Phaser and Godot, and a review SLA (e.g. QA within 5 working days, soft launch within 14 days).
  2. *Fair curation*: published soft-launch metrics (CTR, conversion to gameplay, average playtime, D1) scored relative to the genre median, a short written rejection reason, and one resubmission.
  3. *Traffic*: guaranteed homepage or featured slot at launch, plus "Netflix-style" editorial rows that can be earned by metrics.
  4. *Revenue*: about 60–70% of ads and IAP on Game9K traffic and 100% on studio-sourced traffic; a minimum guarantee or flat fee for top-tier picks; monthly payouts from a low threshold to VN bank accounts and international rails.
  5. *Data*: a real-time dashboard plus playtest recordings.
  6. *Exclusivity*: optional, short (e.g. 3–6 months, or a VN-region window), and paid through a bonus.
  7. *Launchpad*: milestone tranches (prototype, playtest pass, soft-launch KPI, launch), recoupable but not refundable, IP with the studio, and a 70/30 or better post-recoup split.
  8. *Social tooling*: accounts, cloud save, leaderboards and Zalo/Facebook challenge sharing.
- **Converting games into satisfied players**: the same data that gates acceptance (first-minute retention of 50% or more, load size under 8 MB, mobile-first) is what protects player experience. A strict quality bar plus editorial curation is the link between the supply and demand sides.

### Gaps
- No VN-specific web eCPM data to size revenue-per-play promises.
- No direct evidence of VN studios' willingness to accept exclusivity or revenue-share levels, so primary interviews with 10–20 VN studios are recommended.

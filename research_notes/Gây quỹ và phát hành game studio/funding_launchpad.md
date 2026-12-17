# Indie game funding and launchpads: open-source software, portal programs, funds, launch gates, Vietnam (research notes, 2026-12-17)

Method note: the pages on sdk.poki.com, docs.crazygames.com and playgama.com could not be fetched from this session (DNS blocked by the session's network allowlist), and the GitHub API was not enabled for this session. So the facts below come from search-result extracts of those pages, with the original URL cited. Repo licences and activity could not be checked against LICENSE files or commit history. Check them by hand before adopting anything. Crypto, NFT, token, play-to-earn and gambling items were excluded on purpose, including some that came up in searches.

## 1. Open-source crowdfunding / patronage / fiscal-hosting software

### Takeaway
No maintained, game-specific, self-hostable "Kickstarter for games" exists in open source. The live options are Open Collective (fiscal hosting and transparent budgets; MIT per a third-party directory; now run by the nonprofit OFiCo) and Goteo (AGPL/GPL reward crowdfunding). Liberapay is open source but explicitly not self-hostable. Catarse and Crowdhoster/CrowdtiltOpen are archived or deprecated. For Game9K, copying the mechanics into its own Next.js + Supabase code (tiers, goals, public ledger) is more realistic than deploying any of these.

### Cited Findings
- **Open Collective**: ownership of the platform moved to a new nonprofit membership organisation, OFiCo (Open Finance Consortium), on 1 Oct 2024. Its subsidiary OFi Technologies (OFiTech) operates the platform. — [OFiCo: a new home for the Open Collective platform](https://opencollective.com/ofico/updates/a-new-home-for-the-open-collective-platform-same-mission); [OSC welcomes OFiCo](https://opencollective.com/opensource/updates/open-source-collective-welcomes-ofico-but-what-does-this-mean-for-our-collectives)
- Open Collective is still in active development in 2025: OFiCo published development cycles one to three, and the cycle-three overview is dated 21 May 2025. It presented at FOSDEM 2026. — [Cycle two reflection / cycle three overview](https://opencollective.com/ofico/updates/development-cycle-two-reflection-and-cycle-three-overview); [OFi at FOSDEM 2026](https://opencollective.com/ofico/updates/ofi-open-collective-at-fosdem-2026-in-brussels)
- Scale: Open Source Collective (a fiscal host on the platform) expected about $6M in recurring sponsorships and $6–9M in one-time donations in 2025, for about 2,600 hosted projects. — [OSC 2024/25 Board Report](https://opencollective.com/opensource/updates/2024-25-board-and-strategic)
- Licence: AlternativeTo lists Open Collective as "Open Source (MIT)". This is a third-party listing, not checked against the repo's LICENSE file. — [AlternativeTo](https://alternativeto.net/software/open-collective/)
- Features that fit a game portal: transparent public ledger of income and expenses, recurring and one-time contributions, tiers, fiscal hosting for groups with no legal entity, expense submission. — [opencollective.com/organizations](https://opencollective.com/organizations) (feature summary from the platform's own page; details not fetched)
- **Liberapay**: the current README says the webapp is not self-hostable. It is a centralised platform acting as a trusted third party, and a fork would need a new name and logo. Content is mostly CC0/MIT. — [liberapay README](https://raw.githubusercontent.com/liberapay/liberapay.com/master/README.md); [Wikipedia: Liberapay](https://en.wikipedia.org/wiki/Liberapay)
- Liberapay's model is recurring weekly, monthly or yearly donations with no reward tiers, so it is useful as a reference for "patronage without perks". — [opensource.com: how creators get funded with Liberapay (2018)](https://opensource.com/article/18/5/open-patronage-liberapay)
- **Goteo** (Spain, Goteo Foundation): reward and civic crowdfunding. Wikipedia says AGPLv3; a Goteo brochure says GPL3. The sources conflict. — [Wikipedia: Goteo](https://en.wikipedia.org/wiki/Goteo); [Goteo nutshell (Issuu)](https://issuu.com/goteo.org/docs/goteo-nutshell)
- **Catarse** (Brazil): reward-based crowdfunding, MIT licence (Softa, 2011). The original repo is deprecated, and pull requests point to `common-group/services-core`, whose licence was not confirmed. — [catarse fork README](https://github.com/miyaguiz/catarse); [catarse/catarse](https://github.com/catarse/catarse)
- **Crowdhoster / CrowdtiltOpen**: self-hosted campaigns with reward tiers, launched 2013–2014, now "no longer in active development". — [github.com/mattlebel/Crowdhoster](https://github.com/mattlebel/Crowdhoster); [TechCrunch 2014](https://techcrunch.com/2014/02/20/crowdtilt-publicly-launches-its-open-source-customizable-crowdfunding-platform-now-called-crowdtiltopen/)
- **Smaller or abandoned repos**: craigstarter (Shopify-based, uses goals and variants as tiers, MPL-2.0); Selfstarter (Lockitron-style preorder page); rwieruch/open-crowd-fund (Gatsby + Stripe, minimal); Firestarter (Django). — [craigstarter](https://github.com/cmod/craigstarter); [selfstarter](https://github.com/flj/selfstarter); [open-crowd-fund](https://www.Github.com/rwieruch/open-crowd-fund); [firestarter listing](https://awesome.ecosyste.ms/projects/github.com%2Fpeakwinter%2Ffirestarter)

### Inferences
- Catarse, Crowdhoster and Goteo are monoliths built on Rails or PHP, so none would plug into a Next.js + Supabase stack. Their value is as data-model references: project, goal, reward tier with limited quantity, pledge, backer, update/devlog, and an all-or-nothing vs keep-it-all flag.
- Open Collective's "public ledger" idea fits Game9K's "portal that champions studios" stance: show players how much a studio received and where it went.
- An AGPL licence (Goteo) would force Game9K to publish its own source if it ran a modified copy as a network service. MIT (Catarse, Open Collective per third party) has no such duty.

### Gaps
- Exact licence, star count and last-commit date for opencollective-api/frontend, Goteo and services-core: the GitHub API and the repo pages were not reachable from this session.
- No maintained open-source project was found that is specific to games (pledges plus playable demo plus stretch goals).

## 2. Portal-run funding and launch programs for web/HTML5 games

### Takeaway
Big web portals pay mainly through an ad-revenue share, not grants. Poki asks for web exclusivity (multi-year) and splits Poki-referred revenue 50/50. CrazyGames is non-exclusive by default, pays more for exclusivity, and gates monetisation behind a Basic → Full Launch test. GameDistribution is non-exclusive syndication; its rate is reported at 33% but the sources conflict. itch.io lets the creator choose the platform's cut, default 10%. Kongregate ran a 70% rev-share program in 2026. Upfront money is rare and per-title; the only historical figure found is a $25k Flash-era Armor Games sponsorship.

### Cited Findings
**Poki**
- Poki prefers "Web Exclusive" deals: the game appears only on Poki on the open web. Discord and YouTube Playables count as web. Steam and mobile app stores remain allowed. — [sdk.poki.com/deals](https://sdk.poki.com/deals)
- Exclusivity term: the SDK docs say 7 years by default. A Playgama post quoting Poki says 5 years. The sources conflict. — [sdk.poki.com/deals.html](https://sdk.poki.com/deals.html); [Playgama: should I go exclusive](https://playgama.com/blog/business-faqs/should-i-go-exclusive-with-one-web/)
- Revenue: developers keep 100% of revenue from players who arrive directly via their own links; Poki-referred players are split 50/50. A non-exclusive alternative is a one-time flat licence fee, with no revenue share or marketing. — [sdk.poki.com](https://sdk.poki.com/); [sdk.poki.com/deals](https://sdk.poki.com/deals)
- Poki also has a "bonus" page, URL found but content not retrieved. — [sdk.poki.com/bonus](https://sdk.poki.com/bonus)
- Poki for Developers (P4D) and its playtest tools are in closed beta with limited access. — [sdk.poki.com/what-is-p4d](https://sdk.poki.com/what-is-p4d)

**CrazyGames**
- The developer terms (version dated 18 Aug 2025) grant non-exclusive rights. A developer can choose to make a game exclusive "in exchange for a higher compensation". — [CrazyGames developer terms 2025-08-18 (PDF)](https://files.crazygames.com/documents/developer_terms_20250818.pdf)
- Ad revenue share is the main monetisation, and only SDK-served ads are allowed. — [docs.crazygames.com](https://docs.crazygames.com)
- The exact split is not published in the docs found. Third-party guides cite 60% of ad revenue and 70% of in-game purchases, but attribute it to terms for a 2026 GameMaker web jam, so it is unverified as a general rate. The payout minimum is €100. — [Cinevva guide (2026)](https://app.cinevva.com/guides/publish-game-crazygames); [Playgama comparison](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/)
- Monetisation (ads, SDK) is off during Basic Launch and on only after Full Launch. — [docs.crazygames.com/requirements/intro](https://docs.crazygames.com/requirements/intro/)
- Scale: CrazyGames reported 50M monthly active users in a 2025 recap. — [LinkedIn 2025 recap post](https://tr.linkedin.com/in/yagizefemertol) (self-reported)

**GameDistribution**
- Non-exclusive licence, distributed by sublicensing to many publisher sites. A Playgama post cites the agreement as 33% of net revenue to the developer, €100 threshold, payment within 60 days of the monthly report (§2.1, §3.1, §3.3). The build must stay identical to the latest version published elsewhere (§2.6.4). Another Playgama page says the rate is "not published". The two pages conflict, and both come from a competitor. — [Playgama: Poki vs CrazyGames vs GameDistribution](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/); [Playgama alt URL](https://playgama.com/blog/?p=14181)

**itch.io**
- "Open revenue sharing" since 2015: the seller sets itch.io's cut from 0% to 100%, default 10%. — [itch.io: Introducing open revenue sharing](https://itch.io/updates/introducing-open-revenue-sharing); [Game Developer](https://gamedeveloper.com/business/itch-io-launches-open-revenue-sharing)
- Co-op bundles: creators self-organise bundles across accounts with custom revenue splits. The organiser sets the split evenly or by hand (newer editor: ratio-based, two decimals). Jam entries can be bulk-imported into a bundle. Hosting game jams is open to anyone. — [itch.io changelog: bundle hosting revamp, jam theme editor, Patreon integration](https://itch.io/blog/1572473/itchio-changelog-sale-explorer-bundle-hosting-revamp-jam-theme-editor-patreon-integration-more); [Wikipedia: itch.io](https://en.wikipedia.org/wiki/Itch.io)

**Newgrounds**
- Creator revenue share is currently ad-based. Tom Fulp has said he wants to move to a share of total site revenue only once there is a reliable monthly surplus. Until then, monthly prizes are used to send limited funds to the content the community values most. Expenses and prizes are covered first, and the rest goes to partners (post undated). — [Newgrounds BBS topic 1430059](https://www.newgrounds.com/bbs/topic/1430059/1)
- Supporter subscription: $2.99/month or $25/year for ad-free browsing, badge and other perks. One post tracked about 1,650 supporters against a goal of 1,800 (date unclear). — [Newgrounds BBS topic 1403807](https://www.newgrounds.com/bbs/topic/1403807/1)
- Daily, weekly, monthly and yearly portal awards are judged by users and staff. — [Wikigrounds: Flash Portal Awards](https://newgrounds.fandom.com/wiki/Flash_Portal_Awards)
- No current source was found for "Player Pass" payouts. — (see Gaps)

**Kongregate**
- Revenue Share Programs: each program sets its own rate. The "2026 Welcome Back Revenue Share Program" pays 70%, applies from 26 Apr 2026 "until further notice", auto-enrolls games approved after 6 Apr 2026, and is targeted to end later in 2026. — [Kongregate developer help center](https://kongregatedevelopers.zendesk.com/hc/en-us/articles/44770578988429); [blog.kongregate.com article](https://blog.kongregate.com/hc/en-us/articles/44780064060429)
- "Launchpad X" is Kongregate's program for funding developers who "push boundaries, and break genres" (amounts not found). — [blog.kongregate.com/launchpad-x](https://blog.kongregate.com/launchpad-x)
- Kongregate publishes a "7-step game publishing process". — [Kongregate 7-step process](https://kongregatedevelopers.zendesk.com/hc/en-us/articles/44205164389005)

**Armor Games**
- Armor Games Studios is now a premium (PC/console) indie publisher: 46 published games, last on 21 Aug 2025 (Sensor Tower). It laid off publishing staff in Aug 2024. The publishing page only invites contact; no terms are published. — [Sensor Tower](https://app.sensortower.com/vgi/publisher/9079/armor-games-studios); [armorgamesstudios.com/publishing](https://www.armorgamesstudios.com/publishing)
- Historical Flash-era sponsorship (c. 2010): SteamBirds got $25,000 upfront from Armor Games plus extra fees for exclusive content. — [Game Developer: Behind SteamBirds' revenue deals](https://www.gamedeveloper.com/game-platforms/in-depth-behind-flash-game-i-steambirds-i-revenue-deals)

### Inferences
- The web portal industry has converged on "test first, then a revenue share". Cash advances are uncommon and negotiated per title. For Game9K, a sustainable model is a transparent ad and premium rev-share plus promotion, not grants.
- A pure 50/50 split with a 5–7 year exclusive (Poki) is the "big portal" benchmark. A small portal can compete with non-exclusivity, a higher share (itch.io lets creators choose; Kongregate 70%), and transparency.
- itch.io's creator-chosen platform cut is a strong trust signal that Game9K could copy, for example "studio chooses to give Game9K 0–30% of supporter income".

### Gaps
- Official CrazyGames revenue-share % and exclusivity premium; GameDistribution's official rate (the 33% figure is from a competitor's blog).
- Content of Poki's "bonus" program.
- Current Newgrounds "Player Pass" terms: no source found.

## 3. Publisher and fund models (crowdfunding, rev-share publishing, grants)

### Takeaway
Crowdfunding still works for a minority of games (Kickstarter: 441 successful video-game campaigns raising $26M in 2024; about 32% historical success). Fund-style money is either capped revenue share (Indie Fund: repay, then 25% until 2x or 2 years), engine grants (Epic MegaGrants: about $5k–$75k, needs a working prototype), or public prototype grants (UK Games Fund up to £100k, max 50% of the budget). Publishers typically recoup first, then share; 50% post-recoup is considered high, and average developer share is reported around 71%.

### Cited Findings
- **Kickstarter 2024**: $26M pledged to successful video-game campaigns (+28% vs 2023), 441 successful campaigns (+9%). No success rate was published. — [Kickstarter: 2024 was a big year for games](https://updates.kickstarter.com/kickstarter-biggest-platform-for-games/); [Games Market](https://www.gamesmarket.global/the-creative-by-kickstarter-441-successful-video-game-kickstarter-campaigns-raised-dollar26-million-in-2024-7408bb999bd4538ef18ca1c62bbf0778/)
- All-time analysis (about 17k video-game campaigns): $377M raised across 5,526 successful campaigns (avg $68.2k), overall success rate about 32%. The campaign counts are internally ambiguous. — [GameDev Reports: Kickstarter in 2025 and before](https://gamedevreports.substack.com/p/kickstarter-in-2025-and-before)
- Kickstarter said Q1 2026 was the strongest first quarter for video games on the platform in 13 years. — [Kickstarter: Video games are leveling up](https://updates.kickstarter.com/video-games-are-leveling-up-on-kickstarter/)
- **Indie Fund** (current model): the developer repays the investment, then shares 25% of revenue until the fund has received 2x, or until 2 years after launch, whichever comes first. If the game hasn't repaid within 2 years, the obligation ends. Typical investment is about $100k. Payments are monthly, and the developer needs the fund's approval for publishing deals. The developer keeps the IP. — [Indie Fund: Updated Investment Model](https://indie-fund.com/articles/Updated-Investment-Model); [Indie Fund: About](https://indie-fund.com/about); [Game Developer](https://gamedeveloper.com/business/indie-fund-updates-investment-terms-to-fit-more-varied-projects)
- Indie Fund's older model (2010–2012): 1% per $10k invested, with debts forgiven after 3 years. — [Engadget 2010](https://www.engadget.com/2010/03/09/2d-boys-ron-carmel-explains-indie-fund/)
- **Epic MegaGrants**: aimed at small teams and solo developers using Epic tech. Average grants are $5k–$75k, some up to $150k (third-party listing, 2025 cycle). Game projects should be past the idea stage with a working prototype, ideally with a video. More than 2,100 projects funded in 102 countries. 2026 cycle: review 5 Sep–4 Dec 2026, notices 7–11 Dec 2026. — [Epic MegaGrants](https://www.unrealengine.com/en-US/megagrants); [Epic MegaGrants 2025 recap](https://www.unrealengine.com/news/epic-megagrants-2025-recap-first-submissions-are-now-open); [fundsforNGOs listing](https://www2.fundsforngos.org/business-industry/call-for-applications-epic-megagrants-program/)
- **UK Games Fund Prototype Fund**: up to £100,000 for a working prototype, covering no more than 50% of the remaining prototype budget; applications closed 5 May 2026. The Content Fund gives £100k–£250k and requires an existing prototype. An older government release cited grants of up to £30k (outdated). — [UK Games Fund: Prototype Fund](https://ukgamesfund.com/prototype-fund/); [Prototype Fund FAQs](https://ukgamesfund.com/faqs/); [Devon funding notice](https://www.devon.gov.uk/fundingnews/?p=5589); [The Content Fund](https://contentfund.ukgamesfund.com/)
- **Publishing deals**: on Raw Fury's public contract, a 50% revenue share after recoup is considered a high royalty rate. PC Gamer reports developers get on average about 71% in indie publishing deals. — [Game Developer: What makes for a good game publishing contract](https://www.gamedeveloper.com/business/what-makes-for-a-good-game-publishing-contract-2); [PC Gamer: good and bad indie publishing deals](https://www.pcgamer.com/what-a-good-and-bad-indie-game-publishing-deal-looks-like)
- Other revenue-share funds exist, e.g. Vgames' $10M project-financing fund and Griffin Gaming Partners' $100M indie fund led by Hooded Horse's CEO (terms not retrieved). — [GamesBeat: Vgames](https://gamesbeat.com/vgames-raises-10m-fund-for-project-financing-for-indie-games-exclusive-interview/); [gamedev.net: Griffin](https://gamedev.net/news/3159-griffin-gaming-partners-launches-100m-indie-dev-fund-led-by-hooded-horse-ceo/)
- Innersloth's Outersloth fund published its contract (not fetched). — [80.lv](https://80.lv/articles/indie-game-fund-by-among-us-developers-reveals-its-contract)

### Inferences
- The common selection rule across funds is "show a playable prototype": Epic, the UK Games Fund and the publishers all ask for one. A Game9K funding track should require a playable build that has passed the portal's soft test before any money or promotion.
- Indie Fund's "capped (2x) and time-limited (2 years) revenue share, the developer keeps the IP" is a fair, simple template if Game9K ever advances money to studios.

### Gaps
- Fig (defunct) lessons and the Playdate Catalog terms were not researched (tool budget).
- Creative Europe video-game development amounts: not found.
- Full-year 2025 Kickstarter video-game totals: not found.

## 4. Launchpad mechanics: soft launch, A/B thumbnails, metric gates

### Takeaway
Both leading portals run a staged funnel on real traffic before a full release. Poki: playtest recordings → Player Fit Test (500 players, avg playtime >3 min) → Web Fit Test (~10,000 players, three equally weighted metrics incl. conversion to play) → Final Review, with an A/B thumbnail test in Soft Release. CrazyGames: Basic Launch (7–21 days, ends after ≥7 days live and ≥500 plays, scored on avg playtime, D1 retention, conversion, plus CTR from 23 Nov 2026) → Full Launch with SDK and monetisation. Exact pass thresholds are mostly not published; CrazyGames says strong games often reach 10–15% D1.

### Cited Findings
**Poki funnel**
- Playtests: developers get screen recordings of real players. A small group of Poki players sees a "Mystery Tile" that gives a one-time chance to playtest a game. — [sdk.poki.com/playtesting](https://sdk.poki.com/playtesting); [Poki blog: higher success rates with playtests (8 Mar 2024)](https://poki.com/blog/higher-success-rates-with-playtests)
- Player Fit Test: automated, about 500 players; the game needs average overall playtime over 3 minutes to move on. Requires watching at least 5 playtest recordings first (a third party says 10; the official docs are preferred). A Defold guide cites 5+ minutes; this conflicts with the official figure. — [sdk.poki.com/player-fit](https://sdk.poki.com/player-fit); [Defold Poki SDK best practices](https://defold.com/extension-poki-sdk/best-practices)
- Web Fit Test: shown to about 10,000 players on category pages without promotion. Three metrics, all "equally important", higher is better. Conversion is defined as the share of players who reach the first `gameplayStart()`. The help page names CTR and conversion to play; a third party names CTR, time on page and conversion to play. Requires a thumbnail. It can be re-requested if the game meets the Quality Guidelines. About 7 days long (third party). The game must pass to reach the Final Poki Review. — [sdk.poki.com/web-fit-test](https://sdk.poki.com/web-fit-test); [sdk.poki.com/web-fit-help](https://sdk.poki.com/web-fit-help); [Freedom251 listing](https://freedom251.com/apps/poki-playtesting/)
- A/B thumbnail tests run during the Soft Release phase. An animated thumbnail is mandatory before global release. Thumbnail changes on live games are reviewed by Poki Developer Support. — [sdk.poki.com/ab-thumbnail-tests](https://sdk.poki.com/ab-thumbnail-tests); [sdk.poki.com/game-thumbnail](https://sdk.poki.com/game-thumbnail); [developers.poki.com/guide/thumbnail](https://developers.poki.com/guide/thumbnail)
- A Poki case study shows faster loading raised conversion (Cannon Clash, Nov 2024). — [Poki blog: how we made Cannon Clash load fast and boosted conversion](https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion)

**CrazyGames funnel**
- Basic Launch: limited audience, SDK not required, no monetisation. It lasts 7–21 days and ends once the game has been live at least 7 days and has at least 500 plays. Metrics: average playtime, Day-1 retention and conversion; click-through rate is added for games starting Basic Launch on or after 23 Nov 2026. — [docs.crazygames.com/resources/basic-launch-metrics](https://docs.crazygames.com/resources/basic-launch-metrics/)
- If all metrics meet the benchmarks, the developer is invited to do the Full Implementation (SDK required, full QA) and submit for Full Launch. If only some pass, they may be invited to improve and rerun Basic Launch. Multiplayer games that need a large audience, and invited games already published elsewhere, may skip straight to Full Launch. — [docs.crazygames.com/resources/basic-launch-metrics](https://docs.crazygames.com/resources/basic-launch-metrics/); [docs.crazygames.com/requirements/intro](https://docs.crazygames.com/requirements/intro/)
- D1 benchmark: CrazyGames says strong games often reach 10–15% Day-1 retention (search extract; numeric pass thresholds are not published). — [docs.crazygames.com/resources/basic-launch-metrics](https://docs.crazygames.com/resources/basic-launch-metrics/)

**Other platforms with the same pattern (non-web-portal reference)**
- Yandex Games offers icon/cover A/B tests in its console and publishes metric definitions. — [Yandex Games: A/B testing of icons](https://yandex.com/dev/games/doc/en/concepts/ab-test); [Yandex Games metrics](https://yandex.com/dev/games/doc/en/concepts/metric.md)
- Fortnite Creative added A/B thumbnail testing on 1 May 2025. — [Fortnite news, 1 May 2025](https://www.fortnite.com/news/ab-test-thumbnails-to-optimize-player-engagement-in-your-fortnite-islands)

### Inferences
- A launchpad Game9K could copy, in order: (1) invite-only submission and QA; (2) a "playtest" slot for a small share of players, e.g. a mystery tile in a home-page row, with session recordings or event funnels; (3) a soft test to a fixed sample (e.g. 500 plays or 7 days, whichever is later), measuring CTR of the thumbnail, conversion to first play (`gameplayStart`), average playtime and D1; (4) A/B of 2–3 thumbnails during the soft test; (5) promotion to home-page rows only if the gates pass, with a "retry once improved" path.
- Gates for Game9K, inferred from published numbers: average playtime over 3 min (Poki's Player Fit gate) and D1 around 10%+ (CrazyGames' "strong" range). These are starting points to calibrate on Game9K's own traffic, not published pass marks.
- Making both "pass" and "retry" outcomes explicit and repeatable (both portals allow re-tests) is what makes a launchpad feel fair to studios.

### Gaps
- Exact Web Fit Test and CrazyGames pass thresholds (other than 500 plays / 7 days / 3 min) are not public in the extracts available.
- CrazyGames thumbnail specs and A/B tooling: not found.

## 5. Vietnam-relevant funding and launch support for game studios

### Takeaway
As of late 2026 Vietnam has no dedicated public grant fund for game studios. Policy is moving: the game industry is one of six key cultural industries (strategy of Nov 2025); amendments to Decree 147/2024 are proposed to add industry support; and a proposed tax break (2 years CIT exemption + 50% for 4 years) targets games with educational or Vietnamese cultural or historical content. Private support comes via accelerators (GameGeek Accelerator with Funtap), publisher investment (VNG into Kronia), studio jams (Voodoo Hanoi Game Jam, $10k pool) and seed rounds.

### Cited Findings
- The Government's strategy for cultural industries (Nov 2025) lists games as one of six key sectors. — [VietnamNet](https://vietnamnet.vn/cach-nao-de-nganh-game-viet-nam-dat-doanh-thu-1-ty-usd-2486561.html)
- Resolution 80-NQ/TW and National Assembly Resolution 28/2026/QH16 put games in the priority group. Amendments to Decree 147/2024/NĐ-CP are expected to add policies promoting the game industry. — [VnEconomy](https://vneconomy.vn/bo-sung-chinh-sach-de-game-tro-thanh-nganh-cong-nghiep-van-hoa-trong-diem.htm)
- Proposed (not yet confirmed as law): games with educational content or content promoting Vietnamese culture or history get 2 years of corporate income tax exemption and 50% reduction for the next 4 years. Trial releases of up to 90 days would need only 10 days' prior notice to the regulator. — [Đại biểu Nhân dân](https://daibieunhandan.vn/tiep-suc-cho-nganh-game-viet-10429971.html); [VnEconomy: tax incentives proposal](https://vneconomy.vn/de-xuat-loat-uu-dai-thue-chua-tung-co-cho-game-viet.htm); [Vietcetera](https://vietcetera.com/vn/vng-lai-dam-nho-ai-viet-nam-manh-tay-uu-dai-thue-cho-game-va-sme)
- Directive 30/CT-TTg (dated 29 Aug; year not stated in the extract) calls for added mechanisms supporting game products. — [Nhân Dân](https://nhandan.vn/ocop/phat-trien-tro-choi-dien-tu-mang-dam-ban-sac-viet-nam-post832018.html)
- No official support fund was found. Commentators propose a fund for start-ups making cultural games. Studios say licensing procedures are the biggest obstacle. — [Báo Đầu tư](https://baodautu.vn/chan-troi-moi-cho-game-viet-d291312.html); [Đại biểu Nhân dân](https://daibieunhandan.vn/tiep-suc-cho-nganh-game-viet-10429971.html)
- GameGeek Accelerator 2026: Funtap Games sponsors and mentors; it covers product, business strategy and global expansion, and ends in a Demo Day pitching to partners and investors (LinkedIn posts, self-reported). — [LinkedIn post](https://vn.linkedin.com/in/nguyen-quynh-chi)
- VNG invested in the PC/console studio Kronia; the founder keeps creative control and IP. — [search extract, en.vneconomy.vn games tag](https://en.vneconomy.vn/tag/games)
- Seed and growth rounds: Panthera (Hanoi) raised $1.5M seed in Jan 2026 (T-Accelerate Capital lead, CyberAgent Capital). — [VIR](https://vir.com.vn/game-startup-panthera-raises-15-million-in-seed-funding-145795.html)
- Versework (Roblox UGC) raised $2.7M from Altos Ventures and was selected for Roblox's official incubator. — [VIR tag: official Roblox incubator](https://vir.com.vn/tags/official-roblox-incubator-74554.tag)
- Voodoo Hanoi Game Jam, 13–15 Mar 2026: $10k prize pool ($4k / $2k / $1k for the top three). — [voodoo.io/hanoi-game-jam](https://voodoo.io/hanoi-game-jam)
- VNGGames × OpenAI "Prompt to Play" game jam: offline final at VNG Campus, Ho Chi Minh City (prizes not found). — [LinkedIn post](https://vn.linkedin.com/in/trinhhungfischer)
- Market context: about 210 active local studios (GameGeek 2025). Vietnamese-made mobile games had 4.9B global downloads in 2025. — [VietnamNet EN](https://vietnamnet.vn/en/new-impetus-positions-vietnamese-games-as-cultural-ambassadors-2549324.html)

### Inferences
- The proposed tax break and the 90-day trial-release window both favour educational and Vietnamese-culture games. A Game9K studio launchpad that highlights such games (and a soft test that fits within a 90-day trial window) would line up with where policy is heading. This depends on the proposals being enacted.
- Given no public fund, Game9K could make itself useful to local studios as the "soft-launch + metrics" layer they can show to accelerators (GameGeek), publishers (VNG, Funtap) and funds (Epic MegaGrants needs a prototype; the portal's metrics are evidence).

### Gaps
- No primary legal text was retrieved. Whether the tax incentives and the Decree 147 amendments are in force as of Dec 2026 is unconfirmed.
- No details were found on VNG or other Vietnamese publisher incubators with stated cheque sizes, or on a recurring Vietnam-wide indie game jam with prizes (other than Voodoo's).

# Formulas, metrics and frameworks for evaluating, selecting and curating games (Game9K: curated kids & family HTML5 portal)

> Research date: 2026-12-15. Source-access note: `docs.crazygames.com`, `sdk.poki.com` and `poki.com` could not be fetched from this research environment (DNS blocked by the session's network allowlist). Facts about these platforms come from search-engine extracts of their official pages, so they are not verified verbatim. Each section separates sourced facts (Cited Findings) from my own synthesis (Inferences). The composite scoring formula in the last section is **entirely synthesis**.

## 1. Engagement and retention metrics: formulas and benchmarks

### Takeaway
2025 data shows a median mobile game at about 22% D1 and about 4% D7, and the top 10% at about 40% D1 and 12% D7. The web portals (CrazyGames, Poki) gate games on a small set of engagement metrics: average playtime, retention, conversion to gameplay and, from late 2026 at CrazyGames, CTR. They score these **relative to other games on the platform**, not against published absolute thresholds.

### Cited Findings
**Retention benchmarks (mobile, all genres)**
- GameAnalytics 2026 benchmarks (2025 data): median D1 retention is about 22% and top-10% games reach about 40%. Median D7 is about 4% and the top 10% about 12%. Baseline D1/D7/D30 retention kept declining in 2025. — [GameDevReports summary of GameAnalytics 2026](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game); [PDF](https://investgame.net/wp-content/uploads/2026/01/2026-01-27-2026-mobile-pc-benchmarks_compressed.pdf)
- Median D30 is about 0.7–0.8%. The area under the median retention curve, counting install day, is roughly **2–3 active days per install**. — [Playio, citing GameAnalytics 2026](https://blog.playio.co/arpdau-benchmarks-mobile-games) (secondary source)
- Adjust puts all-gaming-app D1 retention at 27% in 2025. That is higher than the GameAnalytics median because the two sample different populations. — [PocketGamer.biz](https://www.pocketgamer.biz/mobile-accounts-for-55-of-total-games-revenue-in-2025-as-studios-shift-towards-retention)
- GameAnalytics 2025 regional data: the Middle East has the highest average D1/D7/D28 at 22.64% / 4.91% / 1.49%, and Africa and Asia have the weakest retention. — [Gamigion summary](https://www.gamigion.com/mobile-gaming-benchmarks-2025/)
- Hyper-casual genre snapshot (older GameAnalytics data, year not verified): the best genre-average D1 is 44% (timing games) and the best genre-average D7 is 17% (hyper-casual shooters). — [GameDevReports: GameAnalytics hypercasual snapshot](https://gamedevreports.substack.com/p/gameanalytics-hypercasual-games-metrics)
- Voodoo's hyper-casual test thresholds: the old hard rule was **D1 55% / D7 22% / CPI < $0.25**. Voodoo lowered this to **D1 45% / D7 13% / CPI $0.20** (year of the article not verified; probably about 2022). — [GameAnalytics blog: How Voodoo lowered KPIs](https://www.gameanalytics.com/blog/how-voodoo-diversified-and-lowered-game-product-kpis)
- Practitioner view: the **D7/D1 ratio** tells you more than either number alone. A good ratio with a low D1 points to onboarding, creative or CPI problems rather than a weak core loop. — [GameDev.net blog](https://gamedev.net/blogs/entry/2298160-the-d7d1-retention-ratio-for-mobile-games-a-complete-guide) (blog-grade source)

**Web portal gating metrics**
- CrazyGames **Basic Launch** is a limited-audience test lasting **7–21 days**. Monetisation (video, banner and IAP) is disabled during it, and only "Basic Implementation" is required. — [CrazyGames docs: requirements intro](https://docs.crazygames.com/requirements/intro/) (search extract)
- CrazyGames decides progression on **average playtime, retention, conversion to gameplay, and click-through rate (CTR)**. CTR applies to games that start or restart Basic Launch on or after **23 Nov 2026**; earlier games keep the old three-metric scoring. The metrics are benchmarked against other games on the platform, and no absolute thresholds are published. — [CrazyGames docs: basic launch metrics](https://docs.crazygames.com/resources/basic-launch-metrics/) (search extract)
- CrazyGames outcomes: if all metrics are at or above benchmark, the game is invited to Full Launch. If some are, the developer may be invited to improve the game and rerun Basic Launch. If most fall short, the game cannot go to Full Launch. Full Launch requires the full SDK integration and full QA, and switches on revenue share. Multiplayer games that need a large audience may skip Basic Launch. — [CrazyGames docs](https://docs.crazygames.com/resources/basic-launch-metrics/); [Playgama FAQ](https://playgama.com/blog/business-faqs/what-are-the-differences-between-crazygames-basic-launch-and/)
- Poki's requirements set an **initial download target of under 8 MB**. Poki's "easy access" guide gives roughly 8–10 MB. Poki also requires a clean build (no debug or dev tools). — [Poki new requirements](https://sdk.poki.com/new-requirements); [Poki developers guide: easy access](https://developers.poki.com/guide/easy-access) (search extracts)
- **Poki Playtest** gives recordings of how real players move through the early part of the game. Developers can request them at any testing stage. — [Poki SDK](https://sdk.poki.com/) (search extract)
- Poki has a "player fit" page that describes matching games to its audience. — [Poki player fit](https://sdk.poki.com/player-fit) (not read; URL only)
- Google GameSnacks and YouTube Playables publish certification requirements (stability, size and so on) for HTML5 games. These are a useful third reference for the technical quality bar. — [GameSnacks requirements](https://developers.google.com/gamesnacks/developer); [YouTube Playables certification](https://developers.google.com/youtube/gaming/playables/certification/requirements_stability) (not read in detail)

### Inferences
- **Standard formula definitions** (industry definitions, not tied to one source):
  - `D_n retention = users active on day n after first session / users with first session on day 0` (cohort-based; use "classic" day-n, not rolling).
  - `Stickiness = DAU / MAU` (20% means the average monthly user plays about 6 days a month).
  - `Avg session length = total session time / number of sessions`; `Sessions per DAU = sessions / DAU`; `Playtime per DAU = session length × sessions per DAU`.
  - `Conversion-to-play (CtP) = sessions with first gameplay input / sessions that started loading the game page` (CrazyGames' "conversion to gameplay"). `Bounce = 1 − CtP`.
  - `Time-to-first-interaction (TTFI) = t(first gameplay input) − t(page navigation)`, which includes the load time.
  - `Thumbnail CTR = clicks on game tile / impressions of the tile` (the CrazyGames metric since Nov 2026).
  - `Completion rate = players reaching the final level or goal / players starting level 1`. A level funnel is better: `p_k = players reaching level k+1 / players reaching level k`.
  - `Churn_n = 1 − D_n retention`. Monthly churn ≈ `1 − (active users at end of month who were also active at start / active users at start)`.
  - `Expected lifetime (days) L = Σ_{d=0..D} R(d)` (area under the retention curve, R(0) = 1). Fitting a power curve R(d) = a·d^(−b) to D1/D3/D7 extrapolates it to D30/D90.
- For a **web** portal with no install, the D1/D7 benchmarks should be **lower** than for mobile apps, because there is no app icon and returning depends on bookmarks or memory. Game9K should therefore benchmark **percentiles within its own catalogue**, like CrazyGames, rather than copy the mobile numbers. This is an inference; no web-specific retention benchmark was found.
- Reasonable starting thresholds for Game9K, to be recalibrated after 3 months of data: CtP ≥ 70%, median TTFI ≤ 10 s on 4G mid-range Android, D1 ≥ 20% (web), D7 ≥ 5%, average playtime per player ≥ 6 min. **These are synthesis, not sourced numbers.**

### Gaps
- I found no published numeric thresholds for CrazyGames (playtime, conversion) or for Poki (average playtime or retention required). Both platforms use relative benchmarks and do not publish them.
- I found no 2023–2026 web or HTML5 retention benchmark, and no D1/D7 benchmark specific to the "kids" category. I could not verify casual vs hyper-casual retention for 2025 (the genre section of the GameAnalytics PDF was not read).
- I did not find recent numbers on average session length or sessions per day from Unity, Liftoff or AppsFlyer in this round of research.

## 2. Monetization formulas, ad eCPM and revenue-share models

### Takeaway
LTV is best computed as ARPDAU × expected lifetime days, where lifetime is the area under the retention curve. For an ads-only casual game, ARPDAU is only about $0.01–0.05. Kids' content is limited to contextual ads, which earn lower eCPMs, so ad revenue from a kids portal will be small. Revenue share across portals varies from 50/50 (Poki) to about 33% for the developer (GameDistribution, unverified).

### Cited Findings
- **LTV = ARPDAU × expected active days**, where expected active days is the area under the retention curve. — [Playio](https://blog.playio.co/arpdau-benchmarks-mobile-games)
- The simpler "ARPU × lifetime" shortcut fails, and the integration cut-off matters. Strong live games flatten into a long plateau of habitual players. — [PocketGamer.biz: why most mobile games get LTV wrong](https://pocketgamer.biz/why-most-mobile-games-get-ltv-wrong-at-ua-scale)
- LTV methods differ by stage: early stage uses retention × ARPDAU, later stages use cohort data and predictive models. — [Game Developer: Calculating LTV for different stages](https://www.gamedeveloper.com/business/calculating-ltv-for-a-mobile-game-methods-for-different-stages) (not read in detail)
- **ARPDAU benchmarks** (secondary source): hyper-casual (ads) $0.03–0.08; casual ads-only $0.01–0.05; hybrid-casual (ads + IAP) $0.15–0.50. — [Playio](https://blog.playio.co/arpdau-benchmarks-mobile-games)
- **Kids / COPPA:** apps targeting age-restricted users can only serve contextual ads, and apps that serve personalised ads generally earn more than apps limited to contextual ads. A "mixed audience" designation allows contextual ads for children and personalised ads for older users. — [Unity docs: COPPA compliance](https://docs.unity.com/ads/COPPACompliance.html)
- Contextual eCPMs are generally lower because advertisers cannot target precisely, but no specific percentage is given. — [FlexyConsent](https://flexyconsent.com/blog/coppa-childrens-privacy-mobile-games/)
- **Poki:** revenue is split **50/50** when the player arrives through Poki.com or Poki marketing. Poki prefers **web exclusivity** on the open web. — [Poki SDK](https://sdk.poki.com/) (search extract). For players the developer brings directly, the developer keeps all the revenue — [Summer Engine](https://www.summerengine.com/make-great-games/publish-an-html5-game.md) (secondary).
- **CrazyGames:** the main mechanism is an **ad revenue share**, and only ads served through the CrazyGames SDK are allowed. The docs give no public percentage. A third-party source says the split is set per game. — [CrazyGames docs](https://docs.crazygames.com/faq/); [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/). One guide cites jam-specific terms of 60% of ad revenue and 70% of IAP revenue to the developer; these apply to that jam only. — [Cinevva](https://app.cinevva.com/guides/publish-game-crazygames)
- **GameDistribution:** the developer reportedly gets **33%** of net revenue, with a €100 payout threshold. Another source says the split is not public, so the two **conflict**. — [Gamearter on Medium](https://medium.com/gamearter/https-medium-com-gamearter-right-way-of-game-distribution-in-our-opinion-6f0088a3bd11); [Playgama](https://playgama.com/blog/?p=14181)
- Revenue per play on CrazyGames is an unverified **$1.2–3 per 1,000 plays**. — [Playgama](https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/) (third-party, low confidence)

### Inferences
- **Standard formulas** (industry definitions):
  - `ARPDAU = daily revenue / DAU`; `ARPU = revenue in period / active users`; `ARPPU = revenue / paying users`; `Payer conversion = paying users / active users`.
  - `Ad ARPDAU = Σ_format (impressions per DAU_format × eCPM_format / 1000)`, where the formats are interstitial, rewarded and banner.
  - `eCPM = ad revenue / impressions × 1000`.
  - `LTV_D = ARPDAU × Σ_{d=0..D} R(d)`, usually with D = 180 or 365.
  - `eCPI (CAC) = UA spend / installs (or new players)`; `ROAS_D = cohort revenue by day D / UA spend`; `LTV/CAC ≥ 1.3–3` is the usual target (a commonly used figure; **no source found in this round**).
- **Illustration for Game9K (synthesis):** a game that attracts 20,000 new players a month, with lifetime about 2.5 days (the GameAnalytics median) and ad ARPDAU of $0.02 (casual ads-only, kids contextual), produces about 20,000 × 2.5 × $0.02 = **$1,000 gross per month**. After a 50/50 split the developer receives about $500. This means a kids portal **cannot fund games from ad revenue alone**. Greenlight decisions should rest on a fixed budget, a subscription or school licence model, or sponsorship, with engagement data used as a quality signal rather than a payback signal.
- Because COPPA/ICO rules make Game9K contextual-only, and given its values-based positioning, I recommend **no interstitials in the middle of gameplay for children under 13**. At most allow opt-in rewarded ads, or no ads at all on the kids tier. This also lowers the risk of a dark-pattern finding (see section 4).

### Gaps
- I did not find a specific percentage for the eCPM discount of contextual vs personalised ads, nor web eCPMs for rewarded vs interstitial ads.
- I did not find 2023–2026 impressions per DAU from AppLovin, Unity or Liftoff.
- I did not find official CrazyGames or GameDistribution revenue-share rates, and could not verify the 33% figure against GameDistribution's developer agreement.

## 3. How curated platforms choose games

### Takeaway
Curated platforms are moving away from paying upfront for content and towards **paying for, and selecting on, proven engagement**. Apple Arcade has shifted its bonus pool to "qualifying sessions", CrazyGames gates launch on metrics, and Netflix has cut its in-house studios and narrowed to kids, party and narrative games. Opaque payment metrics are the main complaint from developers.

### Cited Findings
**Netflix Games**
- Netflix closed Team Blue (2024) and Boss Fight (maker of *Squid Game: Unleashed*) in October 2025, and sold Spry Fox back to its founders in December 2025. — [The Star / Reuters, Oct 2025](https://www.thestar.com.my/tech/tech-news/2025/10/25/netflix-shuts-down-game-studio-behind-039squid-game-unleashed039); [PocketGamer.biz](https://www.pocketgamer.biz/netflix-preparing-to-shut-down-two-more-game-studios/)
- In 2026 Netflix closed **Night School Studio** (Oxenfree) and **Moonloot**, and cut additional game roles: "We believe we can operate more strategically and efficiently within our Games business". — [Push Square, Aug 2026](https://www.pushsquare.com/news/2026/08/netflix-shuts-down-oxenfree-dev-night-school-studio-as-it-downscales-in-house-game-teams); [Game Developer](https://www.gamedeveloper.com/business/netflix-closing-oxenfree-developer-night-school-studio-and-moonloot-games)
- Netflix's four stated focus areas: **Kids (Netflix Playground), Party (Netflix Minigolf), Narrative (Unhinged), Mainstream (FIFA World Cup: Launch Edition)**. Netflix is "especially excited about the momentum we're seeing with cloud games and kids games". It has moved from mobile towards cloud games on TV and PC, with phones used as controllers. — [PocketGamer.biz](https://www.pocketgamer.biz/netflix-preparing-to-shut-down-two-more-game-studios/); [Engadget](https://engadget.com/2236683/netflix-shuts-down-oxenfree-studio-night-school-weeks-after-praising-its-really-solid-numbers/)
- Refactor Games, the external studio behind the FIFA game, laid off 85% of its staff a few weeks after release. — [PushSquare](https://www.pushsquare.com/news/2026/08/netflix-shuts-down-oxenfree-dev-night-school-studio-as-it-downscales-in-house-game-teams)

**Apple Arcade**
- Payments are made up of an **upfront payment plus a "bonus pool"** based on a "qualifying session" that developers say they do not understand. Upfront and bonus payments for new titles have fallen, and per-play bonuses began falling in October 2020. — [TechRadar](https://www.techradar.com/gaming/report-claims-apple-arcade-payments-have-declined-significantly-leaving-devs-concerned); [9to5Mac, Feb 2024](https://9to5mac.com/2024/02/26/apple-arcade-criticized/)
- "App Store Greats" (ports of existing games) get no upfront payment, only bonus-pool payments. Bloomberg reported that Apple moved to seek games **with stronger engagement to retain subscribers**, and that short narrative games and premium indie games earn less than games with long-term retention. — [MacRumors, Feb 2024](https://www.macrumors.com/2024/02/26/developers-describe-apple-arcade-smell-of-death); [AppleInsider](https://appleinsider.com/articles/24/02/26/apple-doesnt-care-about-games-long-time-apple-arcade-developers-say)
- Apple says every game has an equal chance of earning meaningful bonus-pool payments each month regardless of size or budget, which contradicts the developer reports. — [Apple Developer: Meet with Apple](https://developer.apple.com/videos/play/meet-with-apple/244)
- Developers report waiting up to 6 months for payment. — [9to5Mac, Aug 2024](https://9to5mac.com/2024/08/01/apple-arcade-developers-frustrated-by-long-delays-in-getting-paid-no-incentives-to-make-vision-pro-games/)

**Web portals:** see section 1. CrazyGames uses a Basic → Full Launch gate on 3–4 metrics. Poki uses Playtest recordings, an 8 MB initial-download target and 50/50 with exclusivity.

**Content ratings and review**
- Common Sense Media rates **positive messages / role models** ("what is the overall takeaway; does it promote positive values or responsible behavior; are there stereotypes"), **educational value** ("does it teach, is that the intent or incidental, what exactly do kids learn"), and a star rating for overall quality. — [Common Sense Media: How we rate](https://commonsensemedia.org/about-us/our-mission/about-our-ratings)
- Common Sense "learning ratings" use a **14-point rubric built in 2012** (the scale runs from "Not Meant for Learning" to "Best for Learning"), and privacy evaluation is separate. — [Common Sense Education: How we rate](https://commonsense.org/education/how-we-rate-and-review); [THE Journal, 2012](https://thejournal.com/Articles/2012/04/10/New-Ratings-System-Assesses-Educational-Apps-Websites-and-Video-Games.aspx)
- Critics said the criteria were not transparent (2011, may be out of date). — [EdWeek 2011](https://www.edweek.org/policy-politics/new-rating-system-targets-medias-education-potential/2011/05)

### Inferences
- Lesson for Game9K: (1) **pay or select on engagement measured by a transparent definition**, because Apple's opaque "qualifying session" caused a loss of trust; (2) keep a **portfolio of narrow, clear categories** as Netflix does with Kids/Party/Narrative; (3) run a **limited-audience test (7–21 days) before full listing**, as CrazyGames does.
- An Xbox Game Pass-style value model (the value of a game = its contribution to subscriber acquisition and retention, not direct revenue) fits Game9K if it moves to a family subscription. I did not find a source in this round, so this stays an inference.

### Gaps
- I did not find sources on Coolmath Games' curation criteria for schools, the PBS Kids / Sesame curriculum review process, IARC/ESRB/PEGI details, Xbox Game Pass payment models, or Netflix licensing terms. These need a follow-up round.
- I could not read the full Common Sense 14-point rubric.

## 4. Educational and ethical frameworks that can serve as scoring rubrics

### Takeaway
There are three directly usable rubrics. **RITEC-8** (UNICEF/LEGO, 2024) covers child wellbeing. The **Four Pillars** (Hirsh-Pasek 2015) cover learning value. **ICO Children's Code standard 13** covers nudges and dark patterns. Combined, they give a learning × wellbeing × ethics score.

### Cited Findings
- **RITEC-8** has 8 dimensions: (1) safety and security, (2) diversity, equity and inclusion, (3) autonomy, (4) competence, (5) emotions, (6) relationships, (7) creativity, (8) identities. It was validated with **787 children, mostly aged 8–12, in 18 countries**. The interim framework dates from 2022 and empirical validation from 2024. UNICEF says the framework **is not a checklist** to complete for every product. — [UNICEF RITEC](https://www.unicef.org/innocenti/projects/responsible-innovation-technology-children); [UNICEF Innovation](https://www.unicef.org/innovation/responsible-innovation-technology-children-ritec)
- The RITEC Design Toolbox (2024) for game designers includes a game-design features card deck, an executive summary and posters. The page says it does not represent an official UNICEF position. — [RITEC Design Toolbox](https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox)
- Digital play can support wellbeing (creativity, autonomy, connection, achievement), but "these benefits are not automatic" and depend on design. — [UNICEF RITEC toolbox](https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox)
- **Four Pillars** (Hirsh-Pasek, Zosh, Golinkoff, Gray, Robb, Kaufman, *Psychological Science in the Public Interest* 16(1):3–34, 2015): an app is educational when it promotes learning that is **active** ("minds-on", not just tapping), **engaged** (on task, without distracting enhancements), **meaningful** (connected to the child's life) and **socially interactive**, within a supported learning goal. — [APS](https://www.psychologicalscience.org/publications/educational-apps.html); [Penn State Pure](https://pure.psu.edu/en/publications/putting-education-in-educational-apps-lessons-from-the-science-of/)
- A 2021 study turned the four pillars into a **coding scheme** and scored 100 top-downloaded apps plus 24 apps popular with preschoolers. Scores were low on every pillar, and **free apps scored significantly lower on Pillar 2 (engagement)** because of distracting enhancements such as ads and pop-ups. — [PubMed 35282402](https://pubmed.ncbi.nlm.nih.gov/35282402/); [PMC8916741](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916741)
- **ICO Children's Code, standard 13 (nudge techniques):** do not use nudges that lead children to hand over more data or switch off privacy protections, or to lie about their age (for example by pre-selecting an older age). Positive nudges are encouraged: high privacy by default, and prompts towards wellbeing such as **taking breaks**. — [ICO standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)
- ICO guidance for game developers (Feb 2023) recommends checkpoints and break prompts during long play, avoiding FOMO-based nudges (social competitions and rewards), and assessing and documenting the risks of **time-limited or one-time-only offers** aimed at children. The page notes the guidance is under review following the Data (Use and Access) Act 2025. — [ICO 2023 news](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/02/new-guidance-to-industry-issued-for-game-developers-on-protecting-children); [ICO top tips for games designers](https://ico.org.uk/for-organisations/childrens-code-hub/top-tips-for-games-designers-how-to-comply-with-the-children-s-code)
- The Children's Code is a statutory code of practice, while the games "top tips" are best-practice guidance and not binding. — [Wiggin](https://wiggin.co.uk/?p=20707)

### Inferences
- **Usable rubric (synthesis):**
  - *Learning value (0–100)* = the average of 4 pillars × 0–5 points (0 = absent, 5 = excellent), multiplied by 5. The 2021 coding study shows the pillars can be scored reliably. Add a "clear learning goal" criterion (Common Sense: is learning the intent or incidental).
  - *Wellbeing (0–100)* = the 8 RITEC dimensions, each scored −2..+2 (harms ↔ supports), normalised. Use it as a **profile** rather than a hard pass/fail, in line with UNICEF's note that it is not a checklist.
  - *Ethics / dark patterns (checklist, any fail = reject)*: no FOMO countdowns, no loot boxes or random paid rewards, no nudges to share data or switch off privacy, no pre-selected age, no streak loss as punishment, no mid-gameplay interstitials for children under 13, a break prompt after about 20–30 minutes, no open chat with strangers. These items derive from ICO standard 13 and the ICO games guidance; the 20–30 minute figure is synthesis.
  - *Phil 4:8 values filter*: "whatever is true, noble, right, pure, lovely, admirable, excellent, praiseworthy" can be turned into 8 yes/no questions about content (violence, mockery, occult themes, crude language, consumerism and so on). This mapping is synthesis, and it matches Common Sense's "positive messages / role models" dimension well.
- **Octalysis / SDT-PENS** (competence, autonomy, relatedness) overlap with RITEC dimensions 3, 4 and 6. Game9K can use the PENS player-experience survey after launch to measure the "fun" quality, rather than relying on playtime alone. This is an inference; I did not find a PENS source in this round.

### Gaps
- I did not read the full text of the RITEC-8 phase-two report (validated indicators and scale), Hirsh-Pasek 2015, the 5Rights "Disrupted Childhood" or games checklist, or Octalysis/PENS. These need direct reading to get exact sub-items.

## 5. Greenlight and milestone funding KPIs

### Takeaway
There is no public industry-wide standard for greenlight thresholds; each publisher sets its own. The well-documented reference points are from hyper-casual (Voodoo: D1 45% / D7 13% / CPI $0.20, after lowering) and the GameAnalytics top-10% (D1 about 40%, D7 about 12%). Soft-launch reviews always pair behavioural KPIs (retention, tutorial completion) with financial KPIs (CPI vs LTV).

### Cited Findings
- Voodoo hyper-casual thresholds: old 55% D1 / 22% D7 / CPI < $0.25; lowered to 45% D1 / 13% D7 / CPI $0.20. Voodoo called the old hard rules "short-sighted". — [GameAnalytics blog](https://www.gameanalytics.com/blog/how-voodoo-diversified-and-lowered-game-product-kpis)
- A target-metrics table lists D1 tiers of 30 / 35 / 40 / 45% and D7 of about 10–17%. It has no clear source or genre and is illustrative only. — [Beamable target game metrics](https://beacon.by/beamable/target-game-metrics)
- Soft-launch KPIs come in two blocks: **behavioural** (D1/D7, tutorial completion, sessions) and **financial** (CPI vs LTV). — [Zenna Apps, SlideShare](https://www.slideshare.net/ZennaApps/kpis-for-mobile-game-soft-launch); [Game Developer: 4 soft launch metrics](https://www.gamedeveloper.com/business/4-soft-launch-metrics-that-matter-to-the-success-of-your-mobile-game)
- "Retention benchmarks differ from publisher to publisher." — [PocketGamer.biz](https://www.pocketgamer.biz/beyond-downloads-why-engagement-metrics-are-the-true-north-for-publishers)
- a16z describes the soft-launch process (iterating on retention, then monetisation, then scale). — [a16z: mobile game soft launch](https://a16z.com/mobile-game-soft-launch/) (not read in detail)
- The GameAnalytics top-10% of 2025 games: D1 about 40%, D7 about 12%. — [GameDevReports](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game)

### Inferences
- **Milestone and greenlight framework for Game9K (synthesis):** pay in tranches tied to gates.
  - **M0 Pitch / concept (10% of budget):** passes the Phil 4:8 filter and dark-pattern checklist on the design document; Four Pillars ≥ 12/20 on paper; a clear learning goal.
  - **M1 Prototype (20%):** 5–10 moderated child playtests (Poki Playtest-style recordings); ≥ 80% of children understand the core loop without adult explanation; time-to-first-fun ≤ 30 s; children ask to play again.
  - **M2 Alpha / Basic Launch on Game9K (30%):** limited traffic for 7–21 days (modelled on CrazyGames); CtP, average playtime, D1 and thumbnail CTR are all ≥ the catalogue median; initial download ≤ 8 MB.
  - **M3 Full Launch (30%):** D1 ≥ catalogue 60th percentile; D7/D1 ≥ 0.25; zero critical errors; passes full QA and an accessibility check.
  - **M4 Post-launch bonus (10%) or engagement-based pool:** paid according to "qualifying playtime" with a **public definition**, to avoid the Apple Arcade problem.
- For a web kids portal, the hyper-casual mobile thresholds (D1 45%) are **too high** and should not be copied. Use catalogue-relative percentiles.

### Gaps
- I found no public milestone-payment contract structure from real game publishers (for example the advance/recoup percentages of Devolver, Raw Fury or Kowloon Nights). I found no greenlight criteria from children's game funds (for example Sesame Workshop or a PBS Kids Ready To Learn grant).

## 6. Proposed composite scoring formula (SYNTHESIS, not from a source)

### Takeaway
I propose a two-layer model: **Gates (pass/fail)** followed by **a 0–100 Score**. Games are listed at ≥ 65, featured at ≥ 80, and delisted or put back into improvement below 50 after 30 days. The weights reflect Game9K's positioning: values and learning first, with engagement as a quality signal.

### Cited Findings
- The inputs come from sources cited in sections 1–5: CrazyGames' 4 engagement metrics benchmarked against other games ([CrazyGames docs](https://docs.crazygames.com/resources/basic-launch-metrics/)); the Poki 8 MB target ([Poki](https://sdk.poki.com/new-requirements)); the Four Pillars ([APS](https://www.psychologicalscience.org/publications/educational-apps.html)); RITEC-8 ([UNICEF](https://www.unicef.org/innocenti/projects/responsible-innovation-technology-children)); ICO standard 13 ([ICO](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)).

### Inferences
**Layer 0: Hard gates (any FAIL = not listed)**
1. **Phil 4:8 values filter:** all 8 content questions are "yes" or "not applicable" (no graphic violence, no mockery or bullying presented as fun, no crude language, no occult or horror themes, no sexualisation, no glorification of greed, no gambling mechanics).
2. **Child safety and privacy:** no personalised ads or tracking SDKs; no open chat; no external links without a parental gate; ICO standard 13 respected (no nudge to share data, no pre-selected age).
3. **Dark patterns:** no loot boxes, no FOMO countdowns, no punishing streak loss, no mid-gameplay interstitials for children under 13, a break prompt present.
4. **Technical minimum:** initial download ≤ 8 MB (Poki-style target) or ≤ 15 MB as Game9K's hard limit; runs on mid-range Android Chrome and iPad Safari; no game-breaking bugs.

**Layer 1: Quality Score Q (0–100)**

```
Q = 0.30·E + 0.25·L + 0.20·W + 0.15·T + 0.10·P

E  Engagement (data, catalogue percentiles 0–100)
   E = 0.25·pct(CtP) + 0.25·pct(avg playtime per player)
     + 0.20·pct(D1) + 0.15·pct(D7) + 0.15·pct(thumbnail CTR)
   (before data exists, use the playtest score: % of children who ask to replay, time-to-first-fun)

L  Learning value = 5 × Σ Four Pillars (each 0–5) [0–100]
   (+ up to 10 bonus points if there is a clear curriculum goal; capped at 100)

W  Wellbeing / ethics beyond the gate = RITEC-8 profile, each dimension −2..+2,
   W = 50 + 6.25 × Σ dimension scores  [0–100]

T  Technical = 100 − penalties
   (−5 per MB above 5 MB; −10 if median TTFI > 10 s; −10 for no offline/pause support;
    −10 for no accessibility support: big buttons, voice instead of text for under-7s, colour-blind safe)

P  Production polish & fun (curator panel + children, 1–5 converted to 0–100)
```

**Thresholds and actions**
| Q | Action |
|---|---|
| ≥ 80 | Featured / home rows, eligible for M4 bonus or sequel funding |
| 65–79 | Listed normally |
| 50–64 | "Probation": 30 days to improve, still listed but not promoted |
| < 50 (after ≥ 30 days of data) | Delist, or return to the developer with a report |

**Greenlight score G (for deciding which new games to fund)**
```
G = 0.35·L_design + 0.25·W_design + 0.20·Playtest_fun + 0.10·Team_track_record + 0.10·Catalogue_gap
Fund when G ≥ 70 and every gate passes on the design document.
Catalogue_gap = how far the game fills a missing age × subject × genre cell (100 = empty cell).
```
- Default weights: E 30%, L 25%, W 20%, T 15%, P 10%. If Game9K positions more as a learning platform for schools, raise L to 35% and lower E to 20%. Recalibrate after 3 months by regressing Q against the north-star metric (for example, family return rate at D30).
- **Recalibration:** do not compare against mobile benchmarks. Engagement uses percentiles within the catalogue, segmented by age group (3–5, 6–8, 9–12), because younger children have shorter sessions.
- Economic check: since kids-contextual ARPDAU is very low (section 2), G should not include revenue projections. Revenue is only a sustainability check at portfolio level.

### Gaps
- The weights and thresholds above have not been validated with real Game9K data. They are a starting point and need A/B testing or regression after launch.
- The Phil 4:8 → 8-question mapping should be confirmed by Game9K's content team or pastoral/theological advisers.

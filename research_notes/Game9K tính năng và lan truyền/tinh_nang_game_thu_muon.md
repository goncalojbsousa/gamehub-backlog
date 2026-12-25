# Features players want most from web/HTML5 instant-play portals and casual mobile platforms (context: Game9K)

> Research method note (Dec 2026): The following hosts could NOT be fetched from this research environment (DNS blocked): poki.com, hub.poki-cdn.com (Poki 2026 report PDF), gamedevreports.substack.com, pocketgamer.biz, investgame.net. Figures attributed to them below come from **search-engine snippets / secondary coverage and are unverified against the original document**. They are marked "[unverified vs original]". Many vendor surveys are commissioned by the platform that benefits (Poki, Unity, Meta). Read them as directional, not neutral.

## 1. What players value when choosing where to play browser/mobile casual games (access, load, ads, quality, social, progress)

### Takeaway
The best evidence (Poki/Atomik 2026, n=2,000 US/UK weekly web players) says players choose web games because they are **free (58%)**, **easy to access (56%)**, **quick to play (52%)** and **need no download (34%)**. Frictionless instant play matters most, then quality. Ads are tolerated when they are **opt-in/rewarded**. Interstitials that interrupt play are the most disliked format. Playing with friends or family is common (54% often/very often).

### Cited Findings
**Access / no install / free (strongest driver)**
- Poki "2026 State of Web Gaming" (Atomik Research, survey of 2,000 web-gaming consumers + 400 developers, US & UK, fieldwork reported as 11–19 May 2026, published late June 2026): 58% play web games because they are free; 56% because they are easy to access — [Poki blog announcement](https://poki.com/blog/web-gaming-report-announcement-2026) [unverified vs original; via search snippet]; [The Drum / Poki press release](https://www.thedrum.com/profile/poki/article/new-study-reveals-the-growth-engagement-discoverability-and-value-driving-web-gaming-to)
- Same study: 52% choose browser games because they are quick to play; 34% explicitly because no download is needed — [Mobidictum coverage](https://mobidictum.com/the-state-of-web-gaming-study/); [Poki report PDF](https://hub.poki-cdn.com/The_2026_State_of_Web_Gaming_Report_4ee6fdc260.pdf) [unverified vs original]
- Same study: 37% play web games multiple times a day. A different summary of the same report says "57% play every day, 27% several times a week". These two figures conflict, so cite cautiously — [GameDev Reports summary](https://gamedevreports.substack.com/p/poki-web-gaming-perceptions-in-2026) [unverified vs original]; [ITBrief](https://itbrief.co.uk/story/poki-study-says-web-gaming-is-stealing-social-media-time)
- Same study: 92% describe HTML5 games as high quality; 90% multitask while playing web games (music, chat, streams, social media) — [GameDev Reports summary](https://gamedevreports.substack.com/p/poki-web-gaming-perceptions-in-2026) [unverified vs original]
- Same study: 71% say the hours they give web gaming are stable or rising relative to social feeds. Poki's COO frames it as web games "reducing time on social media". That is the sponsor's framing — [Pulse.com.gh](https://www.pulse.com.gh/story/web-gaming-grows-in-2026-as-console-and-mobile-momentum-slows-new-report-finds-2026072913573560254); [ITBrief](https://itbrief.co.uk/story/poki-study-says-web-gaming-is-stealing-social-media-time)
- Same study: 62% have downloaded or bought a game after first playing it on the web (72% among most frequent players); 27% spend >$50/month across the gaming ecosystem (35% of most frequent players) — [GameDev Reports summary](https://gamedevreports.substack.com/p/poki-web-gaming-perceptions-in-2026) [unverified vs original]

**Social play (play with friends/family)**
- 54% of web gamers play with a friend or family member "often or very often" (Poki/Atomik 2026, n=2,000) — [Mobidictum](https://mobidictum.com/the-state-of-web-gaming-study/); [GamesBeat](https://gamesbeat.com/new-study-shows-the-growth-engagement-discoverability-and-value-driving-web-gaming-exclusive/) [unverified vs original]
- Meta (Facebook Instant Games developer docs, self-reported, no data published): "players who have friends playing the same game retain at significantly higher rates". Games using social features (challenge friends, share scores, leaderboards, tournaments) "significantly outperform" those that don't. Friends' play feeds the recommender — [Meta: Building social games](https://developers.facebook.com/documentation/games/retain/building-social-games); [Meta: Discovery](https://developers.facebook.com/documentation/games/acquire/discovery)
- Duolingo (non-game analogue of social streaks): one-third of DAUs have a "Friend Streak" (Q4 2024 shareholder letter) — [SEC 8-K Q4 FY2024](https://www.sec.gov/Archives/edgar/data/1562088/000156208825000039/q4fy24duolingo12-31x24shar.htm)

**Load time**
- Poki developer guidance (as reported by a third-party developer blog): initial download ≤5 MB and ≤8 MB total. Players "tend to move to another game if loading takes more than 10 seconds" — [Paweł Jarosz, HTML5 game optimization](https://www.paweljarosz.pl/blog/html5-game-optimization.html) [unverified vs Poki docs; snippet-to-URL attribution not confirmed by fetch]
- Google "Milliseconds Make Millions"/Think with Google (web-page data, not games, ~2017): bounce probability rises 32% as load goes 1→3 s and 90% as 1→5 s. Cited in a Defold/HTML5 optimization guide — [Paweł Jarosz](https://www.paweljarosz.pl/blog/html5-game-optimization.html) [secondary]
- Case study (HTML5 game team, Glance engineering blog): median load cut from 18 s (first load) to 9 s for returning visits via caching. Analytics showed players dropping during first launch — [Glance Engineering](https://engg.glance.com/from-laggy-to-lightning-fast-html5-game-load-time-improvements-explained-903e2133019a?gi=4cc1e0af473a) [snippet-level]
- Abandonment thresholds of "3 s" and "5 s = +30% abandonment" appear only in unsourced vendor/slots blogs. Treat them as low-confidence — [Player Math](https://www.playermath.com/how-loading-times-affect-player-retention-in-online-slots/)

**Ads (format tolerance)**
- Unity survey (~2,000 respondents; year not shown in snippet, likely late 2010s): 46% prefer incentivized (rewarded) video vs 29% full-screen popups, 20% banners, 5% standard interstitial video. 18% "always" and 44% "sometimes" engage with rewarded video — [GamesBeat on Unity](https://gamesbeat.com/unity-the-majority-of-mobile-gamers-are-open-to-engaging-with-incentivized-video-ads/)
- Facebook Gaming survey (6,000 gamers, 2016–2017): 46% of US respondents prefer rewarded video over other ad methods. 54% would rather watch a rewarded ad than pay for a premium game — [PocketGamer.biz 2018](https://www.pocketgamer.biz/facebook-mobile-gaming-ad-survey-2018/) [unverified vs original]
- Older survey (alistdaily): 79% of mobile gamers prefer rewarded ads over pre-roll — [Alist Daily](https://www.alistdaily.com/digital/study-79-percent-mobile-gamers-rewarded-ads-pre-roll/) [old; year not confirmed]
- Frameplay (1,200 gamers): interstitials rated the most distracting ad format (54%) vs 24% for intrinsic in-game ads — [Business of Apps](https://www.businessofapps.com/news/intrinsic-in-game-ads-are-least-distracting-app-adverts/)
- App-store review analysis (AppFollow): forced, random interstitials are a top reason players uninstall immediately (qualitative) — [AppFollow](https://appfollow.io/blog/what-mobile-game-players-want-monetization-insights-from-app-store-reviews). A widely repeated "37% uninstall due to excessive ad frequency" has no traceable primary source — [Levvvel roundup](https://levvvel.com/statistics/gaming-advertising/) [low-confidence]

**Engagement benchmark (context)**
- GameAnalytics 2024 mobile benchmarks: median daily playtime across all games 22 minutes. Median D7 retention 3.42%–3.94% — [GameDev Reports summary of GameAnalytics](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks) [unverified vs original]

### Inferences
- **Ranked feature list for Game9K (evidence strength × effect on satisfaction/return):**
  1. **Instant, free, no-install, no-login play.** Top-cited reasons (58% free, 56% easy access, 52% quick, 34% no download). This is the core value proposition. Any forced login or app-install wall works against it.
  2. **Fast load (target <5 s, hard ceiling ~10 s; small first payload ~5 MB).** Loading is where web players are lost first. Most numbers are secondary, but they all point the same way.
  3. **Respectful ad model.** Rewarded/opt-in ads are preferred by plurality (46%) in several surveys. Interstitials mid-play are the most disliked. Rule: no ads before first play, rewarded > interstitial, never interrupt mid-level.
  4. **Game quality + curation (no clones, working mobile controls).** 92% perceive HTML5 games as high quality on curated Poki. Poki succeeds with ~1,500 curated titles (see section 2). This supports Game9K's "Netflix-style" curation thesis.
  5. **Play with friends/family + social sharing/challenges.** 54% play socially often. Meta reports higher retention with friends (no numbers).
  6. **Progress persistence (save/continue, cross-device) and a light profile.** No direct survey data was found (see Gaps). Duolingo/NYT streak data (section 4) shows that persisted progress drives habits.
  7. **Daily content/streaks and achievements/leaderboards.** Effective for return visits per Duolingo/NYT, but the causal evidence specific to casual games is weak (section 4).
  8. **Fresh releases cadence and discovery/recommendations.** Platform-side evidence only (Poki added 227 games in 2025; Meta's recommender uses friend play).
- Because 90% multitask, short sessions, pause-safe design and mute-friendly audio likely matter. This is inferred, not directly measured.

### Gaps
- I found no published survey that directly ranks features like cloud save, cross-device, offline, achievements, profiles or tournaments by importance for web-portal players. The full Poki 2026 PDF (blocked here) may contain more feature-level questions.
- I found no primary data on login-wall drop-off for web portals.
- I could not obtain the official CrazyGames or Poki load-time/size requirements directly (docs hosts blocked or not found).

## 2. What portals publish about engagement, top categories, and why players leave

### Takeaway
The large curated portals publish reach, not retention. Poki claims 100M monthly players, about 1B plays/month (June 2025) and 625M players in 2025, on a curated catalogue of roughly 1,500 games. CrazyGames claims 50M+ MAU. They rank games by engagement signals (playtime, retention, conversion from visit to play, feedback). Independent MAU estimates are much lower (~30M each). Pain points come mostly from qualitative and developer sources: intrusive ads, slow loading, clones, broken mobile controls.

### Cited Findings
- Poki: 100 million monthly players; 625 million players across desktop and mobile in 2025; 1 billion plays/month reached June 2025; 227 new games added in 2025 on a library of roughly 1,500 curated titles — [Mobidictum interview with Poki co-founder (2025)](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/); [IT News Online](https://www.itnewsonline.com/news/Poki-Announces-Milestone-of-625-Million-Players-Without-Raising-External-Funding/35335); [TechFundingNews](https://techfundingnews.com/browser-gaming-website-poki-won-big-at-the-dutch-game-awards-celebrating-hitting-1-billion-monthly-plays/); [Forestry Games blog on catalogue size](https://shop.forestrygames.com/blog/web-games-portal-catalogue-size-not-the-lever)
- Annual Poki gameplays cited as 11.1 billion (secondary) — [Playfox](https://playfox.org/news/browser-games-new-web-2026/) [secondary]
- Counter-view: independent analysis using traditional MAU methodology places Poki and CrazyGames "closer to 30 million MAU each". The company figures are self-reported metrics — [Forestry Games blog](https://shop.forestrygames.com/blog/web-games-portal-catalogue-size-not-the-lever) [secondary; methodology not shown]
- CrazyGames: docs claim 50M+ monthly active players, concentrated in Tier-1 markets. 35M monthly users reported for 2024. 60M monthly users and 320M play sessions/month reportedly stated at an October event — [CrazyGames FAQ docs](https://docs.crazygames.com/faq/); [Mobidictum 2024](https://mobidictum.com/crazygames-reaches-35-million-monthly-users/); [Froessell Substack](https://froessell.substack.com/p/15000-from-one-browser-game-the-math) [the 60M/320M figure is secondhand]
- CrazyGames ranks games by engagement: play count, average playtime, retention, conversion (visitors who actually start playing) and player feedback. A soft-launch window watches playtime, conversion and retention — [CrazyGames docs](https://docs.crazygames.com/faq/); [Cinevva guide](https://app.cinevva.com/guides/publish-game-crazygames)
- Poki 2026 developer survey: 46% cite discovery as a core benefit of web publishing; 53% say web reaches new users; 53% of mobile teams plan browser versions within 12 months. Barriers: technical (53%), not enough gamers (36%), low revenue (36%) — [GamesBeat](https://gamesbeat.com/new-study-shows-the-growth-engagement-discoverability-and-value-driving-web-gaming-exclusive/); [WN Hub](https://wnhub.io/news/analytics/item-51237)
- Facebook Instant Games: Meta's 2025 change ("Zero Permissions" connection, Meta-controlled overlays for names/pictures). Cloud Games are discontinued, Gaming Services "Active (Limited)", and docs are slated for deprecation by end of June 2026. This is a sign of declining platform investment — [Meta developer blog, 31 Jul 2025](https://developers.facebook.com/blog/post/2025/07/31/web-and-instant-games-changes/); [Meta Instant Games docs](https://developers.facebook.com/documentation/games)
- Telegram: >1B MAU (Durov, March 2025). Mini apps used by >500M users/month (Telegram, June 2024). Third-party trackers estimate mini-app reach fell from a claimed 1.44B peak (Sept 2024, likely inflated) to 150–190M MAU by mid-2025 after play-to-earn "tap" games faded. A game-app MAU drop from 52M to 47M is also reported (source unclear) — [VoxBooster Telegram stats](https://voxbooster.com/blog/telegram-statistics-2026/); [Axis Intelligence](https://axis-intelligence.com/telegram-statistics/); [FindMini](https://www.findmini.app/read/top-10-gaming-telegram-mini-apps-you-should-know/); [Whimsy Games](https://whimsygames.co/blog/exploring-telegram-mini-apps-mobile-gaming/) [all secondary, conflicting]
- YouTube Playables: no official 2025 player statistics found. A third-party blog reports Hypermarket 3D: Store Cashier entered the 2026 catalogue and became a top-10 most-played new game of summer 2026 — [Mediacube](https://mediacube.io/en/blog/youtube-playables-game-mechanics)
- Why players leave: forced/random interstitials cause immediate uninstalls (app review analysis) — [AppFollow](https://appfollow.io/blog/what-mobile-game-players-want-monetization-insights-from-app-store-reviews). Loading >10 s causes players to switch games (Poki guidance via blog) — [Paweł Jarosz](https://www.paweljarosz.pl/blog/html5-game-optimization.html) [unverified]

### Inferences
- Portals reward "visit → actually starts playing" conversion and playtime. For Game9K this means the game page should launch play in one tap, and catalogue promotion should rank by measured retention/playtime rather than volume.
- Poki's ~1,500 curated titles, with ~227 additions/year, show that a **curated, smaller, regularly refreshed** catalogue can lead the market. It suggests a cadence of roughly 4 new games/week for a portal at scale.
- Telegram's crash after tap-to-earn suggests reward-driven (crypto/points) engagement is fragile. Intrinsic fun and progress hold better.

### Gaps
- No official data found on top categories, session length or mobile/desktop split for Poki or CrazyGames in 2025–2026.
- No quantitative "reasons for leaving a portal" survey found. Pain points about clones and broken mobile controls are mostly anecdotal.
- No official YouTube Playables, Zalo mini game or Facebook Instant Games player numbers for 2025–2026 found.

## 3. Demographics: global and Vietnam/SEA, and adult vs teen preferences

### Takeaway
Players are adults. ESA's 2025 global study (n=24,216, 21 countries) puts the average player age at 41 with a near-even gender split (51% male / 48% female). In Vietnam there are ~55–60M gamers, mostly 18–34, and the most-cited split is 63% male / 37% female. Women and older players over-index on puzzle/match-3/casual and on completion and "keep the mind sharp" motives. Competition motivation declines with age.

### Cited Findings
- ESA "Power of Play 2025" global report: 24,216 players aged 16+ in 21 countries. Average player age 41; 51% male / 48% female — [ESA PDF](https://www.theesa.com/wp-content/uploads/2025/09/PoP-2025-v10-web-spreads.pdf); [TechSpot](https://www.techspot.com/news/109812-esa-report-shows-average-gamer-41-ndash-nearly.html); [Pixelkin](https://pixelkin.org/2025/10/08/esa-global-power-of-play-report-reveals-mental-social-and-educational-benefits-to-gaming/) (the age figure is from press coverage)
- ESA Essential Facts 2025 (US): average US player age 36. 36% of people aged 80–90 play video games — [ESA](https://www.theesa.com/annual-esa-study-reveals-video-games-universal-appeal-across-generations/); [GamesBeat](https://gamesbeat.com/gamings-demographic-reach-36-of-people-ages-80-to-90-play-video-games/)
- ESA-based global data: women gravitate to puzzle games (62% vs 39% of men) — [GameDev Reports summary of ESA 2025](https://gamedevreports.substack.com/p/esa-global-video-games-report-2025) [unverified vs original]
- Quantic Foundry (2017 analysis): women are ~69–70% of match-3 and family/farm-sim audiences. Candy Crush's audience skews female and older — [Kotaku](https://kotaku.com/study-shows-which-video-game-genres-women-play-most-1791435415); [Quantic Foundry](https://quanticfoundry.com/?p=7846)
- Quantic Foundry (2015–2016, ~250k mostly core gamers): age explains about twice the variance in motivation that gender does. Competition is the motivation that drops most with age, followed by excitement, challenge and community. After ~45 the gender gap in competition largely disappears. Strategy is the most stable. Even the largest gender difference leaves ~87% overlap — [Quantic Foundry GDC 2017 slides](https://quanticfoundry.com/wp-content/uploads/2017/03/GDC-2017-Slides-Quantic-Foundry.pdf); [Project Horseshoe 2015](https://www.projecthorseshoe.com/reports/ph15/Project_Horseshoe_2015_report_section_6.pdf); [SiliconANGLE 2016](https://siliconangle.com/2016/02/11/gamers-care-less-and-less-about-owning-noobs-as-they-get-older-study-finds/); [Quantic Foundry gender overlap](https://quanticfoundry.com/?p=1236)
- Quantic Foundry (GDC 2018): "Casual means Design + Fantasy + Completion". Older gamers are more likely to self-identify as casual. Completion is a stable top-3 motivation across segments — [GDC 2018 slides](https://quanticfoundry.com/wp-content/uploads/2018/03/GDC-2018-Slides-Quantic-Foundry.pdf)
- Vietnam gamer count: ~54.6M (Newzoo, cited as 2023) to ~58.5–60M (various trackers). Fastest-growing mobile market estimate +7.4%/yr 2022–2025 — [Digital Yield Group](https://digitalyieldgroup.com/blog/on-vietnam-the-global-mobile-gaming-engine/); [WifiTalents](https://wifitalents.com/vietnam-gaming-industry-statistics/); [Digital in Asia tracker 2026](https://digitalinasia.com/what-asia-actually-plays-gaming-tracker/) [secondary; figures conflict]
- Vietnam gender: 63% male / 37% female (most cited). Other sources give ~65/35 (female share up from 28% in 2020 to 35% in 2025) or 40% female — [Vero ASEAN](https://vero-asean.com/vietnam-gaming-sea-is-like-a-virtual-mall/); [Transphere 2026](https://www.transphere.com/the-complete-2026-vietnamese-game-localization-guide/); [Pokeduko 2026](https://pokeduko.net/mobile-gaming/vietnam-gaming-industry-the-rising-powerhouse-of-southeast-asia-in-2026/) [secondary; conflicting]
- Vietnam age: ~70% aged 18–34. 13–17 ≈22%. 35–50 grown to ~15%. 47.6% play casually, 5–10 h/week — [Transphere](https://www.transphere.com/the-complete-2026-vietnamese-game-localization-guide/); [Pokeduko](https://pokeduko.net/mobile-gaming/vietnam-gaming-industry-the-rising-powerhouse-of-southeast-asia-in-2026/); [WifiTalents](https://wifitalents.com/vietnam-gaming-industry-statistics/) [secondary, not traceable to primary survey]
- Vietnamese female players concentrate in mobile puzzle, casual and story-driven RPGs — [Transphere](https://www.transphere.com/the-complete-2026-vietnamese-game-localization-guide/) [secondary]
- Poki/Atomik 2026 (US/UK) web players own consoles too: 42% PS4/5, 27% Xbox, 27% Switch. Web gamers are not only "non-gamers" — [Mobidictum](https://mobidictum.com/the-state-of-web-gaming-study/) [unverified vs original]

### Inferences
- Adults 18–45 should be Game9K's design centre. Older adults and women lean toward puzzle/match-3/word, completion and calm "keep sharp" play. Teens and young men lean toward competition/action/multiplayer (.io). Default features should therefore include non-competitive progress (completion %, personal bests, streaks). Competitive features (leaderboards, tournaments) should be opt-in so they don't alienate the older/casual majority.

### Gaps
- No primary 2025–2026 Vietnam gamer survey (Decision Lab, Q&Me, Appota, Newzoo) was retrievable. All Vietnam demographics above are secondary and conflict.
- No age/gender data specifically for web-portal (Poki/CrazyGames) players was found.

## 4. Self-development motivation: competence, mastery, brain training, daily puzzles

### Takeaway
"Keeping the mind sharp" is the **#3 reason people play games worldwide (45%)**, after fun (66%) and stress relief (58%) (ESA 2025, n=24,216). For older US players it rises to 65%. SDT research shows that felt **competence and autonomy** predict enjoyment and continued play. Daily-habit products built on visible progress (Duolingo streaks, NYT daily puzzles) achieve exceptional return rates: Duolingo DAU/MAU is 37%, and NYT puzzles were played about 11.2B times in 2025.

### Cited Findings
- ESA Power of Play 2025 (global, n=24,216): reasons to play are fun 66%, stress relief 58%, keep mind sharp 45%. US: 63% / 56% / 47%. 81% of players believe games stimulate the brain — [GamesBeat](https://gamesbeat.com/esas-global-survey-shows-fun-stress-relief-and-keeping-minds-sharp-are-top-reasons-to-play-games/); [ESA PDF](https://www.theesa.com/wp-content/uploads/2025/09/PoP-2025-v10-web-spreads.pdf); [GameDev Reports summary](https://gamedevreports.substack.com/p/esa-global-video-games-report-2025)
- ESA Essential Facts 2025 (US): Boomers/Silent Generation play to keep their minds sharp (65%) and to pass time/relax (77%) — [ESA](https://www.theesa.com/annual-esa-study-reveals-video-games-universal-appeal-across-generations/); [CEPro](https://www.cepro.com/news/esa-essential-facts-about-u-s-video-game-industry-report-finds-60-of-adults-are-gamers/618975/)
- AARP (adults 40+, cited secondhand): 39% play games/puzzles specifically for their brain. Earlier AARP research says 70% did puzzles to maintain or improve brain health — [Bandpass Design puzzle report](https://bandpassdesign.com/blogs/resources/puzzle-statistics-how-americans-spend-time-on-puzzles) [unverified vs AARP original]
- Mindset GO! survey (Jan 2026, commissioned by a puzzle-game maker, UK): 60% would rather play a puzzle game than scroll social media — [Games Press](https://www.gamespress.com/From-Brain-Rot-to-Brain-Training-Why-60-of-Brits-Are-Choosing-Logic-Ov) [sponsored]
- The causal evidence that puzzles improve cognition is mostly correlational — [National Geographic](https://www.nationalgeographic.com/health/article/crossword-puzzles-brain-health). Positive framing of cognitive effects from video games is also reported — [CU Boulder 2025](https://www.colorado.edu/asmagazine/2025/08/18/video-games-dont-rot-your-brain-they-train-it)
- Self-Determination Theory: Ryan, Rigby & Przybylski (2006), *Motivation and Emotion*, 4 studies. Perceived in-game competence and autonomy are associated with enjoyment, game preference, persistence/future play and pre→post well-being changes. Relatedness matters in multiplayer — [Springer PDF, DOI 10.1007/s11031-006-9051-8](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf); [Przybylski, Rigby & Ryan 2010 review (Essex repository)](https://repository.essex.ac.uk/7228/)
- Quantic Foundry: Completion is a stable top-3 motivation across segments. "Challenge" players are persistent and practise to improve — [GDC 2017 slides](https://quanticfoundry.com/wp-content/uploads/2017/03/GDC-2017-Slides-Quantic-Foundry.pdf); [Gamer Motivation Model reference](https://quanticfoundry.com/wp-content/uploads/2019/04/Gamer-Motivation-Model-Reference.pdf)
- Duolingo Q3 2025 shareholder letter: 50.5M DAU (+36% YoY), 135.3M MAU. DAU/MAU 37.3% (vs 32.9% a year earlier) — [Duolingo Q3 2025 letter](https://investors.duolingo.com/static-files/c9bf5861-b19d-4396-b060-c0dbeefd34f5); [Quartr](https://quartr.com/insights/edge/keeping-the-streak-alive-the-story-of-duolingo)
- Duolingo Q4 2024: >10M users with 1-year+ streaks. One-third of DAUs have a Friend Streak — [SEC 8-K](https://www.sec.gov/Archives/edgar/data/1562088/000156208825000039/q4fy24duolingo12-31x24shar.htm)
- NYT Games: puzzles played ~11.2B times in 2025 (Wordle 4.2B, Connections 1.6B solves). The prior-year disclosure (Jan 2024) was >8B plays, Wordle 4.8B. NYT launched a year-in-review recap feature and its first two-player game (Jan 2026) — [AP via WTOP, Jan 2026](https://wtop.com/consumer-news/2026/01/this-just-in-from-the-new-york-times-its-first-2-player-game-and-an-evolving-business-model/); [Engadget](https://www.engadget.com/gaming/nyt-games-has-a-year-in-review-thing-now-too-203000878.html); [Axios 2024](https://www.axios.com/2024/01/29/wordle-nyt-games-news-media-layoffs) (the exact source of the 11.2B figure was seen only in a search summary)
- Retention mechanics: App Annie lists achievements and daily login rewards among the top-10 features of leading hypercasual puzzle games (feature inventory, not causal) — [PocketGamer.biz](https://www.pocketgamer.biz/app-annie-reveals-the-top-10-retention-tactics-which-turn-first-time-users-into-repeat-players). TapNation says its own tests found a daily rewards calendar drives retention and that leaderboards give competitive players long-term goals while non-competitive players ignore them — [TapNation](https://www2.tap-nation.io/?p=706) [vendor case study]

### Inferences
- For Game9K's goal ("players are satisfied and develop themselves"), the evidence supports a **visible-progress layer** across games: daily puzzle(s) with streaks, personal bests and an improvement trend per skill (memory, logic, reaction, vocabulary/math), and weekly/yearly recaps (NYT, Duolingo). These map directly to SDT competence and to the 45% "keep mind sharp" motive.
- Avoid unproven "IQ/brain age" claims. The causal cognitive evidence is weak, and Lumosity was fined by the US FTC in 2016 for such claims (general knowledge, not re-sourced in this research; verify before citing). Frame it as "track your improvement" rather than "make you smarter".
- Friend streaks and async challenges (Duolingo Friend Streak = 1/3 of DAU; NYT two-player) add relatedness without the competitive pressure that older/casual players avoid.

### Gaps
- Elevate/Lumosity user counts and motivation surveys were not found in this pass.
- No quantified "share of casual players motivated by mastery/progress" from a representative sample. Quantic Foundry samples are core-gamer-skewed (80% male, median age 25).
- No chess.com 2025 data retrieved.

## 5. Vietnam/SEA specifics: genres, devices, network, payments, ads

### Takeaway
Vietnam has ~80M internet users and ~55–60M gamers, mobile-first and young-adult-heavy. Revenue concentrates in progression genres (MMORPG, 4X), while casual, puzzle and idle titles are ad-monetized and acquired via short-form video. Rewarded video is the most accepted ad format in SEA. Hard 2025 data on time spent, network speed and payment habits for casual gamers was not retrievable.

### Cited Findings
- DataReportal Digital 2025 Vietnam: 79.8M internet users (Jan 2025), +0.3% YoY. 79.0M social media user identities (Oct 2025) — [DataReportal 2025](https://datareportal.com/reports/digital-2025-vietnam); [DataReportal 2026](https://datareportal.com/reports/digital-2026-vietnam)
- Statista: >86% of Vietnamese Gen Z internet users identify as online gamers (2022). Average daily internet time >6 h (year unclear) — [Statista](https://www.statista.com/stats/330695/number-of-internet-users-in-vietnam/) [old/unclear year]
- Gamota 2025 year-in-review (via PocketGamer.biz): >50% of Vietnam's population plays mobile games. MMORPGs and 4X dominate spending. Deep progression outperforms casual on IAP. Sandbox titles get installs but convert poorly to revenue — [PocketGamer.biz](https://www.pocketgamer.biz/over-50-of-vietnam-population-plays-mobile-games/) [unverified vs original; host blocked]
- Appota UA guide (vendor): casual, sandbox, block-puzzle and idle-RPG titles in Vietnam rely on short-form video and in-game SDK ad networks for acquisition — [Appota Insights](https://appota.com/en/insights/mobile-game-user-acquisition-channels-vietnam)
- Decision Lab/POKKT (undated, pre-2025): 56% of mobile users in Vietnam (and Indonesia) identify as gamers. Rewarded video scores consistently high in willingness to accept ads — [Decision Lab](https://www.decisionlab.co/blog/mobile-gaming-revenue-tops-1billion-in-southeast-asia) [older]
- Investgame Vietnam Mobile Gaming 2025 report: some players keep playing even after feeling misled by ads — [Investgame PDF](https://investgame.net/wp-content/uploads/2026/02/2026-02-06-VietnamMobile_Gaming_2025.pdf) [unverified vs original; host blocked]

### Inferences
- In Vietnam, Game9K will likely be **ad-funded rather than IAP-funded** for casual audiences. Rewarded ads plus an optional ad-free/premium tier is the most accepted model. Short-form video (TikTok/YouTube Shorts/Facebook Reels) is the main discovery channel, which favours one-tap shareable links that open instantly in in-app browsers (Zalo, Facebook, TikTok webviews).
- Mobile-first with variable networks implies small first payloads and portrait-friendly touch controls (inferred; no 2025 Vietnam speed data retrieved).

### Gaps
- No 2025 Vietnam data retrieved on mobile network speeds, Android/iOS share, e-wallet/carrier-billing habits (MoMo, ZaloPay), daily casual playtime, or attitudes to ads (no primary Q&Me, Decision Lab or Appota survey reachable).
- Zalo mini games: no player statistics found.

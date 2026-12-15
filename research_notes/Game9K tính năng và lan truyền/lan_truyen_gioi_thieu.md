# Virality and referrals: why players bring friends, and which mechanics produce the most organic growth (Game9K, curated HTML5 portal, Vietnam)

> Research date: 2026-12-15. **Source-access note:** `developers.facebook.com` and `blog.playio.co` could not be fetched from this environment (DNS blocked by the session's network allowlist). Facts about them come from search-engine extracts and are **not verified against the original page**. Most findings here also come from search-engine extracts rather than full-page reads, so exact wording and dates should be re-checked before quoting them publicly. A lot of the strongest evidence is old (2012–2015 for Candy Crush and the discovery surveys, 2022 for Wordle, 2024 for Telegram tap-games), and the year is marked on each item. The ranked mechanics list in Section 2's Inferences is **synthesis**, not a published ranking.

## 1. What share of new players come from word of mouth/friends, and why do players recommend games?

### Takeaway
Across surveys from 2013 to 2024, word of mouth (friends and family, offline and online) is consistently the top or joint-top discovery channel for mobile and casual games. By 2021, social media feeds had caught up with it, and the most recent US data (2024) shows only a minority of players *actively* recommend games often. No current, comprehensive "% of installs from friends" figure exists in public sources.

### Cited Findings
- **Applifier, 2013 (about 1,800 mobile gamers):** word of mouth, offline and online, accounted for **57%** of new-game discovery. The top influences on downloads were user reviews (43%) and hearing from a friend or family member (36%). The same respondents download up to about 5 games a month. — [PocketGamer.biz](https://www.pocketgamer.biz/friends-go-viral-word-of-mouth-accounts-for-57-of-game-discovery); [Engadget, 2013](https://www.engadget.com/2013-05-23-study-mobile-gamers-download-five-titles-a-month-mostly-throug.html)
- **2015 survey reported by PocketGamer.biz** (search extract attributes it to Unity/Pocket Gamer; attribution not verified): **35%** often discover new mobile games through verbal recommendations from friends, **57%** sometimes, and **8%** never. **81%** say they never discover games from tweets and **57%** never from Facebook invites. This suggests *spoken/personal* recommendation works far better than automated platform invites. — [PocketGamer.biz: social discovery better than app stores](https://www.pocketgamer.biz/social-discovery-better-than-app-stores)
- **Everyplay, 2014 (3,000+ respondents):** the most common way respondents found new games was word of mouth from friends and family, ahead of app store charts, media and broadcasters. — [PocketGamer.biz (Everyplay)](https://www.pocketgamer.biz/r/PG.Biz/Everyplay/r/PG.Biz/Everyplay/news.asp?c=51068) (search extract)
- **MIDiA Research, Q2 2021 consumer survey:** social media feeds and personal recommendations tied for the top games discovery channel at **25%** of consumers each, with social media ads at 19% and media reviews at about 6–7%. MIDiA's headline: word of mouth is "no longer the single most powerful games discovery tool". — [MIDiA Research](https://www.midiaresearch.com/blog/quick-take-word-of-mouth-is-no-longer-the-single-most-powerful-games-discovery-tool)
- **Statista, March 2024, US adult mobile gamers:** **19%** frequently tell friends and others about mobile games they like, and only **11%** do the same on social media. — [Statista](https://statista.com/statistics/1372167/us-mobile-game-recommendation-activity-frequency) (search extract; paywalled)
- **Meta (Instant Games developer docs, undated):** "players who have friends playing the same game come back more often and play longer", and the effect grows with more friends. Players arriving from social entry points (shares, Messenger) "tend to retain better". No numbers are published. — [Meta: Building Social Games](https://developers.facebook.com/documentation/games/retain/building-social-games); [Meta: Gaming Insights](https://developers.facebook.com/documentation/games/tools/gaming-insights) (search extracts; host blocked)
- **Discord press release, Dec 2025:** players who use Discord voice channels played games an estimated **66% more days** in the three months ending 31 Dec 2025 (company estimate, comparison base not stated in the extract). — [Discord press release](https://discord.com/press-releases/discord-deepens-its-ability-to-drive-growth-for-games) (search extract)
- **Reasons players share (qualitative):** Wordle's emoji grid spread because it let players show their result and effort *without spoiling the answer*. A player in New Zealand began typing the grids by hand, and Josh Wardle then built them into the share button. — [BuzzFeed News](https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy); [NPR, 2022](https://www.npr.org/2022/01/14/1072980440/a-simple-word-game-is-the-newest-social-media-phenomenon)
- **Meta's recommended sharing moments:** prompt shares at high scores, personal bests and close calls, and keep the share path short. — [Meta: Building Social Games](https://developers.facebook.com/documentation/games/retain/building-social-games) (search extract)

### Inferences
- Treat about **1/4 to 1/2 of discovery** as social (personal recommendation plus social feeds) for casual games. The best-supported number is MIDiA's 25% personal + 25% social feeds (2021). The 57% figure is from 2013 and predates TikTok.
- The motivations behind sharing in the evidence base are: (a) **playing together**: the game is better with friends (multiplayer rooms, Words With Friends, Among Us); (b) **competition and bragging**: scores, personal bests, Wordle grids; (c) **identity and social currency**: a daily shared ritual and talking points; (d) **reciprocity and rewards**: Candy Crush lives, Telegram referral bonuses. (a) and (b) produce durable spread. (d) produces fast but fragile spread (see Section 4).
- "Facebook invites" were already disliked in 2015 (57% never discover games that way). Automated, mass-invite prompts are a weak channel compared with a personal message carrying a concrete result or room link.

### Gaps
- No public 2025–2026 survey of *why* casual/web players recommend games (fun vs. playing together vs. bragging vs. rewards) was found. Quantic Foundry, Newzoo and Deconstructor of Fun were not reached within the tool budget.
- No public figure for the share of web-portal (Poki/CrazyGames) traffic that comes from friend links.
- No reliable source was found for a "% of mobile installs that are organic word of mouth" in 2025–2026 (AppsFlyer and Adjust publish organic vs. non-organic splits, but they were not retrieved).

## 2. Which mechanics have measured viral effects? (case studies and numbers)

### Takeaway
The best-documented viral successes for instant/casual games come from (1) **spoiler-free shareable results** (Wordle), (2) **no-install link-joined multiplayer rooms**, amplified by **streamers** (Among Us, skribbl.io/Gartic Phone, Discord Activities), (3) **friend faces + gifting/lives requests** on a social graph (Candy Crush on Facebook, 2012–2013), and (4) **paid referral trees** (Notcoin, Hamster Kombat), which deliver the largest raw numbers and the worst retention. Very few sources publish K-factor or invite-to-install rates for specific mechanics. Most evidence is case-level growth numbers.

### Cited Findings
**Shareable results: Wordle (2021–2022)**
- Wordle grew from about **90 players on 1 Nov 2021** to **300,000+ on 2 Jan 2022**, and to more than **2 million** about a week later. Outlets disagree on whether 2 million means daily or total players. — [NPR](https://www.npr.org/2022/01/14/1072980440/a-simple-word-game-is-the-newest-social-media-phenomenon); [Statista chart](https://www.statista.com/chart/amp/26667/usage-of-wordle-and-other-online-games-in-the-us); [Wikipedia](https://wikipedia.com/wiki/Wordle)
- **1.2 million** Wordle results were shared on Twitter between 1 and 13 Jan 2022. — [Smithsonian (search extract)](https://www.smithsonianmag.com/smart-news/heres-why-the-word-game-wordle-went-viral-180979439/)
- The share button with the emoji grid launched in mid-December 2021, after an early adopter's hand-typed grids. The exponential phase followed it. — [BuzzFeed News](https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy)
- After the NYT acquired it, Wordle brought "tens of millions" of new users to the New York Times (2022). — [AOL/Yahoo reporting](https://www.aol.com/news/wordle-brought-tens-millions-users-150000203.html); [TechCrunch, May 2022](https://techcrunch.com/2022/05/04/wordle-new-york-times-user-growth)

**Link-joined multiplayer + streamers: Among Us (2020), browser party games**
- Among Us (released 2018) went viral in mid-2020 after Twitch streamers picked it up: Sodapoppin around mid-July 2020, then xQc, Disguised Toast, Ludwig and others in August. Twitch viewership peaked at **774K** concurrent viewers (Nov 2020), and viewers watched **221M+ hours** in Q4 2020. Commentary says the surge came from streamer interest, not paid sponsorship. — [Streams Charts](https://streamscharts.com/news/phenomena-2020-among-us); [GameRant](https://gamerant.com/among-us-200-million-hours-twitch-q4-2020/); [CNBC, Oct 2020](https://www.cnbc.com/2020/10/14/how-among-us-became-a-mega-hit-thanks-to-amazon-twitch.html); [PC Gamer](https://pcgamer.com/how-among-us-became-so-popular)
- Among Us reportedly reached **3.8M simultaneous players** (2020). The widely repeated "500M monthly players" figure could not be confirmed. — [MoEngage](https://www.moengage.com/blog/among-us-user-growth-mobile-gaming/) (vendor blog)
- **skribbl.io / Gartic Phone** pattern: open a link, join a private room, play with no install and no account. Room caps differ by source: skribbl.io 12–20, Gartic Phone 14 by default with up to 30–50 depending on the source. — [GameBrief 2026](https://www.gamebrief.net/blog/browser-games-to-play-with-friends-2026); [ECML](https://www.ecml.at/en/Resources/ICT-tools/InventoryID/279); [HelloRoam on Gartic Phone](https://www.helloroam.com/blog/gartic-phone-how-to-play-all-game-modes-and-hosting-tips)

**Discord Activities (embedded games in voice channels)**
- Discord: **200M+ MAU** spending about **1.9B hours/month** playing games. Activities are embedded games such as Chess and Gartic Phone, and are now open to all developers. — [Discord company page](https://discord.com/company); [Discord blog: build where the world plays](https://discord.com/blog/build-where-the-world-plays); [a16z on Discord Activities](https://a16z.com/discord-activities-social-gaming/)
- Playroom's *Death By AI* reportedly peaked at **700K DAU** after launching as a Discord Activity (search extract; exact source page not verified). — [Discord blog](https://discord.com/blog/build-where-the-world-plays) / [a16z](https://a16z.com/discord-activities-social-gaming/) (unverified which one)

**Gifting/lives requests + friends on the board: Candy Crush on Facebook (2012–2013)**
- Players who ran out of lives could ask Facebook friends, wait, or pay. King's Facebook case study says the game used requests to make players send gifts and ask friends to return the favour. — [Meta developer blog, June 2012](https://developers.facebook.com/blog/post/2012/06/15/game-spotlight--candy-crush-saga/); [AOL/Joystiq 2012](https://www.aol.com/news/2012-06-15-candy-crush-saga-facebook-analysis.html)
- **DAU reportedly doubled** (May 2012), attributed to showing friends' faces on the level map plus gifting. — [Meta developer blog 2012](https://developers.facebook.com/blog/post/2012/06/15/game-spotlight--candy-crush-saga/) (search extract)
- **9.7M daily players by Jan 2013**, overtaking FarmVille 2 (8.8M). King's Tommy Palm said Facebook discovery was "mostly viral" and described people asking strangers on the subway to friend them for lives. — [Fortune, Jan 2013](https://fortune.com/2013/01/17/how-king-com-crushed-zynga/); [PocketGamer.biz (Tommy Palm)](https://www.pocketgamer.biz/news/53161/candy-crushing-the-competition-the-stars-have-aligned-for-king-says-tommy-palm/)

**Facebook Instant Games / Messenger (context sharing, no install)**
- Launched in closed beta in 2016 (20 games, 30 markets), opened to all developers in March 2018, and had **6,000+ games** and **20B+ sessions** by Dec 2018 (Newzoo-cited). In March 2018 developers gained deep links that send players straight into the game from outside Facebook. — [AppDeveloperMagazine, Dec 2018](https://appdevelopermagazine.com/facebook-instant-games-turns-two-with-20-billion-game-sessions-played/); [Meta dev blog, Mar 2018](https://developers.facebook.com/blog/post/2018/03/14/instant-games-platform-open)
- Messenger rollout of Instant Games reached an audience of **1.2B** monthly Messenger users (2017). Turn-based friend games (Words With Friends) were early flagship titles, and the top grossers were social/multiplayer. — [TechCrunch, May 2017](https://techcrunch.com/2017/05/02/messenger-games/); [Meta newsroom 2017](https://about.fb.com/news/2017/05/game-on-games-on-messenger-go-global-with-new-features-and-games/)
- Meta case studies (Supergene, Fox Cub Games) say players who joined the game's Facebook group retained and spent "significantly" more. No figures are given. — [Meta case studies](https://developers.facebook.com/documentation/games/overview/case-studies) (search extract)

**YouTube Playables (2024–2026)**
- Available in **50+ markets**. Ported titles such as *Build A Queen*, *Snake Clash* and *Stealth Master* have **90M+ plays**, and Supersonic's *Tall Man Run* has **106M plays**. Yes2Games reports **25.1M plays / 2.2M hours** across its Playables portfolio. One report says the platform runs about **220M sessions/month** (cumulative plays, not unique players). — [mobilegamer.biz](https://mobilegamer.biz/youtube-has-quietly-rolled-out-playables-across-europe/); [PocketGamer.biz (Yes2Games)](https://www.pocketgamer.biz/yes2games-surpasses-25-million-plays-across-its-youtube-playables-portfolio/); [36Kr](https://eu.36kr.com/en/p/4027861725614465)
- 24% of YouTube users play casual games (YouGov). — [YouGov](https://yougov.com/en-us/articles/49745-youtubes-playables-a-strategic-move-to-engage-casual-gamers)

**UGC/creator clips: Flappy Bird (2013–2014, Vietnam)**
- Made by Nguyễn Hà Đông in 2–3 days. Reported at about **50M downloads by Jan 2014** (BBC-cited) and about **$50K/day** in ad revenue (The Guardian estimate). It took off after PewDiePie featured it (Jan 2014). Some analysts suspected bot-driven rank spikes, while the developer said it was purely viral with no ads. — [Wikipedia](https://www.wikipedia.org/wiki/Flappy_Bird); [IBTimes](https://ibtimes.com/flappy-bird-android-iphone-popular-game-earns-50k-daily-1553741); [Business of Apps](https://www.businessofapps.com/data/flappy-bird-revenue/); [SCMP](https://scmp.com/magazines/post-magazine/article/1457600/clipped-wings-truth-behind-flappy-bird)

**Telegram mini-app referral trees (2024): see Section 4 for the collapse**
- **Notcoin:** grew through referral mechanics to about 5M players by end-Feb 2024 and about 30M by March 2024. Durov cited **35M** "active users" within a few months (figures are mostly cumulative). — [Decrypt, Mar 2024](https://decrypt.co/222676/notcoin-game-30-million-telegram-players-airdrop); [Cointelegraph](https://cointelegraph.com/news/notcoin-crypto-adoption-telegram)
- **Hamster Kombat:** launched March 2024 and claimed **300M players** within about 5 months. Sources disagree on whether that was cumulative or monthly. — [Decrypt](https://decrypt.co/242370/telegram-game-hamster-kombat-300-million-players); [CoinMarketCap Academy](https://coinmarketcap.com/academy/article/hamster-kombat-surpasses-300-million-players-prepares-for-historic-crypto-airdrop)

### Inferences: ranked mechanics for Game9K (synthesis)
Ranked by evidence of organic spread × fit for an HTML5 portal × low abuse risk:
1. **Multiplayer rooms joined by link (no install, no login)**, with a "copy room link / share to Zalo/Messenger" button. This makes the game *require* friends, so every session is an invite. Evidence: Among Us, skribbl.io, Gartic Phone, Discord Activities, Words With Friends.
2. **Spoiler-free shareable result cards** (daily puzzle + emoji/visual grid + a link back). Evidence: Wordle, 90 → 2M+ in about 10 weeks after the share button.
3. **Challenge-a-friend / beat-my-score links** that open the same level or seed directly in the browser. Evidence: Meta's "share after personal best" guidance and the shared-friend retention claim. There is no published number for portals.
4. **Streamer/TikTok-friendly design**: short, funny, chaotic moments, a clip or replay export, TikTok LIVE interaction games. Evidence: Among Us, Flappy Bird, Vietnamese TikTok interactive games.
5. **Friend/group leaderboards and group events** (class, team, Zalo group). Evidence: Candy Crush friend faces (DAU doubling, 2012) and Meta's group-retention claims (qualitative).
6. **Gifting/lives requests**. This worked in 2012–2013 but is now widely seen as spammy (57% never discover games via Facebook invites, 2015), and it fits poorly with free, unlimited portal play.
7. **Paid referral rewards / referral trees**. They give the largest spikes, but the evidence shows severe churn (Section 4), and they are risky for a general audience.

### Gaps
- No public, mechanic-level K-factor, invite rate or share-to-play conversion for web portals (Poki, CrazyGames), Wordle clones or Discord Activities was found.
- Poki and CrazyGames social features (CrazyGames "invite friends" and party/lobby APIs) were not researched within the tool budget.
- No agar.io/.io-game growth data was retrieved.

## 3. Benchmarks: K-factor, referral conversion, instant links vs. app store links

### Takeaway
There is **no reliable public K-factor benchmark for games**. Vendors say K > 1 is rare and hard to sustain, and the often-quoted "0.2" is a B2B figure. Branch's referral benchmarks (about 70% conversion for high-converting share flows and 12–20% share-to-install on average) are the closest published numbers. No study was found that measures instant-play (no install) vs. app-store link conversion directly.

### Cited Findings
- Tenjin: there is no single universal K-factor benchmark, and K > 1 is rare and hard to sustain. Apps where inviting others makes the product better (multiplayer games, group tools) generate sharing naturally. — [Tenjin glossary](https://tenjin.com/glossary/k-factor/)
- Playio: there is effectively no reliable public K-factor benchmark for games, so studios should measure their own (search extract; host blocked). — [Playio](https://blog.playio.co/viral-coefficient-organic-uplift-mobile-games)
- A K of about **0.20** is described as common **in B2B**, not games. — [Saxifrage](https://www.saxifrage.xyz/post/k-factor-benchmarks)
- AppsFlyer: any K-factor above 1 means exponential growth. K = invites sent per user × conversion rate per invite. — [AppsFlyer glossary](https://www.appsflyer.com/glossary/k-factor/)
- **Branch** (mobile sharing/referral benchmarks): high-converting share flows average about **70%** conversion and low-converting ones about **30%**. Incentivised referrals convert at about 70%. — [Branch blog](https://www.branch.io/resources/blog/mobile-sharing-and-referral-feature-benchmarks-from-branch/); [Branch referrals page](https://branch.io/sharing/)
- **GrowSurf (citing Branch):** average mobile app share-to-install conversion is **12–20%**. — [GrowSurf](https://growsurf.com/statistics/mobile-app-referral-statistics/) (vendor roundup)
- **Two-sided vs. one-sided incentives:** Branch says two-sided usually outperforms. **Impact.com's 2024 State of Referral Marketing report found *no difference*** in conversion between single-sided and standard double-sided programs. — [Branch](https://www.branch.io/resources/blog/how-to-run-a-mobile-referral-program/); [Impact.com report 2024 (PDF)](https://go.impact.com/rs/280-XQP-994/images/ADVC-RRT-ADV-ED-NAM-state-of-referral-marketing-report-2024.pdf?version=0); [Impact.com article](https://impact.com/referral/better-referral-rewards-recipient-incentives/)
- "Referred users have **37% higher D30 retention** than paid users" is widely quoted and attributed to AppsFlyer, but it **could not be traced to the original**. Treat it as unverified. — [Rivo (vendor roundup)](https://rivo.io/blog/referral-program-statistics)
- Instant Games' March 2018 deep links let players go straight from an external link into the game with no install, but no conversion figures were published in the sources found. — [Meta dev blog 2018](https://developers.facebook.com/blog/post/2018/03/14/instant-games-platform-open)
- Telegram retention benchmark (Animoca Brands, Q4 2024): top Telegram game projects keep only about **60%** of peak DAU and weaker ones about **25%**. — [The Block, Feb 2025](https://www.theblock.co/news/web3/2025-02-07-telegram-games-had-trouble-earning-revenue-retaining-users-in-q4-report-339563)

### Inferences
- For planning, assume a casual single-player web game's K is well below 1. A realistic goal is **K ≈ 0.1–0.3** as an *uplift* on other acquisition (assumption, not sourced). Multiplayer rooms are the main way to push K higher, because each room needs 2–8 people.
- No-install links remove the store step (store page → download → open → onboarding). Logically this should raise conversion of a shared link substantially versus an app store link, but **no published A/B was found**. Game9K should measure it itself: track `share_click → page_load → game_start → second_session` by referrer.
- Recommended in-house metrics: share rate per session, invites per sharer, click-through per share, join/start rate per click, D1 of referred vs. organic users, and K = (shares/user) × (new players/share).

### Gaps
- No public instant-play-vs-app-store conversion study (Branch, App Clips, Google Play Instant, Facebook Instant Games) was found.
- No AppsFlyer/Adjust 2025–2026 organic share for casual games was retrieved.

## 4. Risks: spammy invites, referral fraud, rewarded-referral churn, platform policy limits

### Takeaway
Paid referral loops produce huge but hollow numbers. Hamster Kombat lost about 86% of users after its airdrop, and Telegram tap-to-earn retention collapsed across the board. Automated invites have low player acceptance, and Apple forbids rewarding a recipient for installing. Game9K should reward *the act of playing together* rather than *recruiting*.

### Cited Findings
- **Hamster Kombat collapse:** from 300M+ players to about **41M** (an **86%** drop) after the Sept 2024 HMSTR airdrop. Forklog reported **40.9M** monthly tappers by Nov 2024. About **2.3M** users were banned and **6.8B HMSTR** confiscated for cheating. The team said the drop was "expected". — [crypto.news](https://crypto.news/hamster-kombat-ended-in-a-mass-exit-260-mln-players/); [Forklog](https://forklog.com/en/hamster-kombat-loses-nearly-260-million-players-post-listing/); [Cointelegraph](https://cointelegraph.com/news/hamster-kombat-plans-comeback-user-drop-expected)
- A weaker retrospective source claims MAU of about **25M by mid-2025** and Hamster Kombat 2 having minimal effect (not well corroborated). — [DEV Community](https://dev.to/ton-adoption/hamster-kombat-what-remains-after-the-hype-in-2026-4c1n)
- **Notcoin/Catizen** lost **428K / 407K** users in a single month (TGStats via BeInCrypto), attributed to monotonous gameplay and reduced rewards. — [BeInCrypto](https://beincrypto.com/tap-to-earn-gamers-number-fall/)
- **TON daily active addresses** fell from **2.4M (Oct 2024)** to about **130K (Mar 2025)** (Artemis data). — [Coinlive](https://www.coinlive.com/news/notcoin-debuts-not-games-platform-for-unified-gaming-amidst-declining); [BeInCrypto: Not Games](https://beincrypto.com/notcoin-launches-not-games)
- Telegram games had trouble earning revenue and retaining users in Q4 2024, and DAU/MAU ratios collapsed as airdrop incentives faded. — [The Block, Feb 2025](https://www.theblock.co/news/web3/2025-02-07-telegram-games-had-trouble-earning-revenue-retaining-users-in-q4-report-339563); [Coin360](https://coin360.com/news/telegram-games-q4-drop)
- **Apple guideline 3.2.2:** apps have been rejected for rewarding users when referrals sign up, because "incentivizing downloads has a direct influence on App Store reviews or chart ranking". Secondary commentary reads the rule as allowing a reward to the *sender* but not to the *recipient* for installing. — [Apple forum thread](https://developer.apple.com/forums/thread/674832); [Apple forum 108548](https://developer.apple.com/forums/thread/108548); [ptkd.com commentary](https://ptkd.com/journal/guideline-3-2-2-unacceptable-business-model-free-apps); [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- **Flappy Bird** download bursts led some to suspect bot farms (rank-manipulation risk in viral claims). — [Business of Apps](https://www.businessofapps.com/data/flappy-bird-revenue/)
- **Player fatigue with gift spam:** critics of Candy Crush called pandering to gifts "the last thing to get me back into a game", and 57% never discover games via Facebook invites (2015). — [Scientific American](https://www.scientificamerican.com/article/candy-crush-you-play-youre-hooked-now-what/); [PocketGamer.biz](https://www.pocketgamer.biz/social-discovery-better-than-app-stores)

### Inferences
- If Game9K adds rewards, they should be **cosmetic/non-cash** (avatar frames, badges), **capped**, and **unlocked only when the referred friend actually plays** (e.g. finishes N games or returns on day 2). This blocks self-referral and multi-account farming. Do not use money, crypto, phone top-ups or vouchers, which attract farmers and fraud.
- A web portal is not bound by Apple 3.2.2, but if Game9K ever ships an iOS wrapper, recipient-side install rewards would be rejected.
- A general audience includes minors. Any reward-for-invite plus contact-list scraping raises privacy and consent concerns (Vietnam's Decree 13/2023 on personal data; not researched here).

### Gaps
- Google Play's policy on incentivised sharing was not retrieved.
- Meta Instant Games' current invite/spam limits (e.g. limits on `shareAsync`/`updateAsync` frequency) could not be read (host blocked).
- No quantified referral-fraud rate for games was found.

## 5. Vietnam/SEA: Zalo, Facebook, TikTok sharing habits, Zalo Mini App games, local viral examples

### Takeaway
Vietnam has a very high social reach: 76–79M social media identities (about 75% of the population), Zalo at about 80M MAU, Facebook at about 90%+ reach among 13+, and TikTok at about 41M adults. Facebook and Zalo are the top two platforms. Vietnamese viral casual hits travel through TikTok/Facebook clips and no-install browser links. No public data on Zalo Mini App *games* was found.

### Cited Findings
- **Social media in Vietnam:** **76.2M** active social media identities in Jan 2025 (about 75.2% of the population), and **79.0M** in Oct 2025. — [DataReportal Digital 2025 Vietnam](https://datareportal.com/reports/digital-2025-vietnam); [DataReportal Digital 2026 Vietnam](https://datareportal.com/reports/digital-2026-vietnam)
- **Facebook** ad reach is about **93.5%** of the 13+ population. **TikTok** ad reach is **40.9M** adults 18+ (about 55.6% of adults), and the true total is higher because 13–17 are excluded (We Are Social 2025, via a marketing blog; not verified against DataReportal). — [Smartads blog](https://smartads.tech/blog/detail/digital-insight-2025-vietnam-report-what-do-marketers-need-to-do-to-break-through--Fi4tFVBYd1NcWQ==.html); [We Are Social Vietnam 2025 (Brands Vietnam)](https://www.brandsvietnam.com/library/doc/68255b3eb7b90-we-are-social-vietnam-digital-2025)
- **Zalo:** **79.6M MAU** at end-2025 and **81.3M** monthly regular users in early 2026, with about **2.1–2.2B messages/day**. Vietnamnet reports that 85% of Vietnamese use Zalo. — [Znews](https://znews.vn/gan-80-trieu-nguoi-dung-zalo-moi-thang-trong-nam-2025-post1623499.html); [Znews](https://znews.vn/zalo-dat-81-3-trieu-nguoi-dung-voi-2-2-ty-tin-nhan-moi-ngay-post1673857.html); [Vietnamnet](https://vietnamnet.vn/en/zalo-used-by-85-of-vietnamese-surpassing-global-apps-2406688.html)
- **Decision Lab Q3 2025** (via Statista): Zalo is the second most-used channel after Facebook. — [Statista (generations)](https://statista.com/statistics/1229529/vietnam-leading-social-media-platforms-by-generation); [Vietnamnet](https://vietnamnet.vn/en/digital-landscape-shows-shift-toward-experience-led-competition-report-says-2493816.html)
- Vietnam's internet messaging rate is higher than the global average. — [VnExpress International](https://e.vnexpress.net/news/tech/tech-news/vietnam-s-internet-messaging-rate-higher-than-global-average-4849499.html)
- **Zalo Mini Apps:** about **1,205** government/utility Mini Apps were active at end-2025 (another figure: 1,529 including education, health and utilities). A VietGuys case shows brands running minigames inside Zalo Mini App to pull customers back. — [Znews](https://znews.vn/nhung-thanh-tich-cua-zalo-sau-mot-thap-ky-post1643108.html); [Brands Vietnam (VietGuys)](https://www.brandsvietnam.com/congdong/topic/ket-thuc-minigame-chien-luoc-nao-hut-khach-hang-quay-lai-zalo-mini-app)
- **Local viral examples:** Flappy Bird (2014, see Section 2). A **cat-grooming ("chải lông mèo cam") mini game** spread on social media via an itch.io browser link with no install. TikTok LIVE **interactive games** let viewers join via comments, likes and gifts. "Phở Anh Hai" spread through TikTok/Facebook reaction clips. My Hotpot Story (game quán lẩu) went viral and then faded. — [FPT Shop](https://fptshop.com.vn/tin-tuc/tin-moi/game-chai-long-meo-cam-205891); [CellphoneS Sforum](https://cellphones.com.vn/sforum/top-game-tuong-tac-hot-nhat-tiktok); [Hoàng Hà Mobile](https://hoanghamobile.com/tin-tuc/truoc-game-quan-lau-game-nao-da-noi-dinh-dam-roi-lan-mat-tam-tai-viet-nam/); [Herond blog](https://blog.herond.org/?p=7997)
- Vietnamese tech-retailer guides list group games for friends (Gartic.io, Town of Salem, Facebook mini games such as Ludo Club) and Tết group-play games, which suggests "rủ bạn chơi cùng" (inviting friends to play together) is a content category. — [Hoàng Hà Mobile](https://hoanghamobile.com/tin-tuc/game-truc-tuyen/); [Phong Vũ](https://phongvu.vn/cong-nghe/game-mobile-choi-tet/)

### Inferences
- For Vietnam, the **share target that matters is Zalo (private groups/1:1) and Messenger**, followed by Facebook feed/groups and TikTok. Game9K's share sheet should put **"Gửi qua Zalo"** (Send via Zalo) first, with an Open Graph preview card (title, result image), because Zalo/Messenger link previews are the main way a share becomes a click.
- Viral moments in Vietnam come from **clip-able, funny, local-flavoured** games (food, cats, Vietnamese humour) plus **seasonal group play** (Tết, school breaks). A portal can run "Tết party rooms" and class/office group events.
- Zalo Mini App could be a distribution test channel (an 80M-MAU host), but **no evidence on game performance there** was found. Treat it as an experiment.

### Gaps
- No data on Zalo Mini App game player counts, Zalo's sharing API limits, or Zalo policy on game mini apps.
- No Q&Me or Decision Lab survey specifically on why Vietnamese players recommend games.
- No SEA-specific referral benchmark was found.

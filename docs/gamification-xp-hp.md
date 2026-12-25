# Gamification for the "to-do list game đáng chơi": XP, HP, and a parent view

Status: **proposal; implemented in Round 38** (`src/lib/gamification/*`,
`/api/gamification/*`, `/gamification`). No third-party code, assets or
dependencies were copied or added. Implementation notes (what shipped and what
was deliberately left out) are at the end of this file, under "7. As shipped". Stars and licences were read
from the GitHub API on 2026-12-13; check the exact version before reusing anything.

## 1. What the motivation has to do

The product is a personal to-do list of games that are **worth playing** — owned or
planned, not yet started or not finished. It is usually used **before or during**
play, with four states: *Chưa chơi / Đang chơi / Đã hoàn thành / Tạm dừng*.

The Duolingo-style loop we want works because it rewards **showing up and finishing
something that needs thinking** — not because it punishes. Two rules follow:

1. **XP rewards the habit** (starting a session, moving a game from "Chưa chơi" to
   "Đang chơi", completing it, reviewing it, playing a thinking/puzzle game from the
   arcade). It should never reward screen time alone.
2. **HP is a soft budget, not a punishment** — see §3. Losing HP should make the
   player pause, not feel they broke a streak they can never win back.

## 2. Open-source references (what to reuse, what only to read)

| Project | What it gives us | Licence / caveat | Verdict |
| --- | --- | --- | --- |
| [Gami.Fied](https://github.com/gami-fied/gami.fied) | Self-hosted gamification engine: events → rules → XP, levels, streaks, badges, leaderboards, leagues, rewards. Idempotency keys, append-only ledger, Postgres + Redis, Docker Compose, typed SDK + React components. | Server/worker/dashboard **AGPL-3.0**; SDK, React and web components **MIT**. Not load-tested or independently audited by its own README. | **Best fit for "XP/HP as a service".** Either self-host behind our API or borrow the event→rule→ledger model and build a thin version on our own Prisma schema. |
| [Trophy UI](https://github.com/trophyso/ui) | MIT React components (shadcn/ui) for streaks, XP charts, milestones, leaderboards, boost banners. | Frontend only; designed against the commercial Trophy backend (props work with any backend). Requires Tailwind v4 + shadcn init. Our stack is Tailwind 4, so usable, but we would restyle to the theme tokens. | **Reference for the player-side widgets.** Could be adapted later; not needed for the first cut. |
| [Habitica](https://github.com/HabitRPG/habitica) | The canonical open-source XP **+ HP** model: completing tasks gives XP/gold, missing dailies costs HP, parties/quests. | Code **GPL-3.0**, art assets **CC-BY-NC-SA**; Express + MongoDB + Vue; repo pauses outside code contributions; no stable API promise. | **Read the HP design, don't depend on it.** Too heavy and the wrong stack. |
| [cjmellor/level-up](https://github.com/cjmellor/level-up) | Mature XP/levels/achievements/streaks package with 670+ stars. | MIT, **Laravel/PHP** — not our stack. | Skip; read its API shape only. |
| [questpad](https://github.com/madmmas/questpad) | MIT Next.js App Router + Postgres (Drizzle) + Auth.js with **PIN profiles for parent/child**, XP ring, streaks, badges, heatmap. | MVP "not a SaaS product"; image storage on Vercel Blob; Claude API for review. | **Closest stack match to our parent view.** Reference for the role split and PIN-gated dashboard. |
| [ChoreQuest](https://github.com/finalbillybong/ChoreQuest), [questboard](https://github.com/tdroza/questboard), [kid-quest](https://github.com/TClawson/kid-quest) | Family task gamification patterns: parent verification queue, streak freezes, vacation mode, reward shop, kiosk view. | **No licence file identified** in the repos (checked 2026-12-13) → all rights reserved. Do not copy code. | Design inspiration only. |
| [scholar-quest](https://github.com/slowlanenomads/scholar-quest), the two Duolingo clones | Simple level curve (`floor(sqrt(xp/25))+1`), hearts regeneration, daily quests computed from activity. | MIT where stated for scholar-quest; Duolingo clones had no licence in metadata. Small/learner projects. | Reference for formulas, not code. |
| Our own [giochi-playcombo](https://github.com/khanhlegood2/giochi-playcombo) `docs/family-progress-prototype.md` + `/family/` preview | Already-decided product gates for the parent view: 13+, opt-in before recording, participation ≠ verified completion, one participation point per game per UTC day (max 10/day), dismissible parent suggestions, unlink deletes data, no covert monitoring. | Mock-only in that repo; Supabase draft SQL not migrated. | **Copy these decisions into Game9K verbatim.** |

## 3. XP / HP model for Game9K

A first, deliberately small ruleset that maps onto what Game9K already stores
(`UserGameStatus` rows and the two catalogues):

| Event | XP | HP | Cap |
| --- | --- | --- | --- |
| Set a game to **Đang chơi** (from Chưa chơi) | +5 | — | once per game per day |
| Move to **Đã hoàn thành** | +30 | +5 (refill) | once per game, forever |
| Write a review | +10 | — | once per game |
| Play a **thinking** arcade game (Giải đố, Ghép 3, Trí nhớ, 2048, Đố vui) | +2 | — | max 10/day, idempotent per game per UTC day |
| **Đã hoàn thành** verified in-game signal (none exists yet) | 0 | — | *not claimed until a trusted signal exists* |
| Set a game to **Tạm dừng** | 0 | 0 | neutral — pausing is a valid choice |
| Skip a day with no activity | 0 | −1 (floor 0) | never below 0, and never blocks play |

- **Levels** (superseded 18/12/2026 by nine titled levels, see `LEVEL_FLOORS` in `src/lib/gamification/rules.ts`): `level = floor(sqrt(totalXp / 25)) + 1` (the simple curve the open-source
  trackers use) — fast early levels, slow later ones; store `totalXp` denormalised and
  rebuild it from the ledger.
- **HP as energy, not as a penalty**: 5 hearts, one lost per *abandoned* session
  (opening a game's arcade frame in a session that ends without a state change),
  regenerating 1 per 30 minutes and fully refilling on any *Đã hoàn thành*. At 0 HP the
  player can still browse, edit the list and review; they just cannot start a new
  timed "thinking" round until a heart returns. This mirrors Duolingo's hearts without
  ever locking someone out of their own library.
- **Never trust the client**: every point is awarded server-side from an event, with an
  idempotency key (`userId + eventType + gameId + day`) and an **append-only XP ledger**
  (`XpLedgerEntry`), plus a unique constraint where caps apply. Replays are no-ops.
- **"Đáng chơi" / thinking games**: tag the arcade catalogue with a `thinking: true`
  flag (the puzzle/strategy categories above) so XP is higher for those and the
  parent view can show "thinking games played", not raw minutes.

## 4. Parent view (`/family` in Game9K)

Follow the shape the user previewed at `game9k-play.vercel.app/family/`, reusing the
gates already written in `giochi-playcombo/docs/family-progress-prototype.md`:

1. **Two corners, one link**: the player opts in first (sets a nickname, sees what is
   shared); the parent enters a one-use invite code that expires in 24 h. Either side
   can start the pairing; the other must accept and confirm sharing.
2. **What the parent sees**: the player's list *summary* (counts per state, XP level,
   streak, thinking games played, suggestions accepted/dismissed — never the raw
   session log, never keystrokes, never screenshots).
3. **Participation points, not "completion"**: a start awards at most 1 participation
   point per game per UTC day, max 10/day. "Điểm hoàn thành" only appears when a game
   can signal completion; until then the UI says "ghi nhận tham gia".
4. **Parent suggestions are suggestions**: a parent can propose a game; the player can
   ignore or dismiss it. Dismissal is permanent per player across links (parents cannot
   read the suppression list) and the player can restore it.
5. **Opt-in epochs and deletion**: stopping opt-in deletes starts, links, invitations
   and recommendations; a request queued before opt-out can never write against a later
   opt-in. Unlink deletes the link's suggestions and invalidates open invitations.
6. **13+ only, no covert monitoring** — the same stance as the sibling repo's preview.
   No public leaderboard for minors; XP comparisons stay inside a family link.
7. **Shipped surface (rounds 38–40)**: parent overview returns `stateCounts`,
   `thinkingGamesPlayed` (distinct thinking games opened), and
   `pendingSuggestions` / `suggestionsPlayed` / `suggestionsDismissed` (counts
   only — the dismissal suppression list is player-only). The family panel
   renders the invite box and accept box for **both** corners once `/links`
   loads: a parent does not opt in (only a `PLAYER` invite requires opt-in), so
   gating the UI on the viewer's own opt-in locked parents out of pairing. The
   player-only suggestion inbox and dismissed list render only when opted in.
8. **Same Prisma schema shape as the sibling draft**:
   `FamilyLink(id, playerId, parentId, nickname, role, sharePaused, epoch, createdAt)`,
   `FamilyInvite(codeHash, issuedById, expiresAt, usedAt)`,
   `FamilyParticipation(userId, gameId, utcDay, points)` with a unique key on
   `(userId, gameId, utcDay)`, `FamilySuggestion(linkId, gameId, tone, state)`.

## 5. "XP/HP as a service"

Two options, both open-source-friendly:

**A. Self-host Gami.Fied behind a thin Game9K façade (AGPL server, MIT SDK).**
Our API stays the only thing the browser talks to. Game9K emits events
(`game.status_changed`, `review.created`, `arcade.started`) with idempotency keys and
rules for XP/HP/levels; Gami.Fied's Postgres holds the ledger. Cost: a Postgres + Redis
runtime next to Supabase, an AGPL service to operate, and its own gaps (no load test,
no audit).

**B. Build a small in-house "XP/HP service" on the existing Prisma database.**
One table of rules (event → xp, hp, cap), one append-only ledger, one `/api/gamification/*`
surface. This is the recommended first step: ~2 tables, no new runtime, and the API can
be published as the same "service" contract:

```
POST /api/gamification/events   { type, gameId, source, idempotencyKey }
GET  /api/gamification/me       → { totalXp, level, hp, streak, ledgerTail }
GET  /api/gamification/rules    (public, read-only)
POST /api/gamification/family/invite
POST /api/gamification/family/accept
GET  /api/gamification/family/overview   (parent, behind link consent)
```

The contract is deliberately the subset of Gami.Fied's event→rule→ledger model that
the four states and the two catalogues need, so if self-hosting becomes attractive later
the façade stays and the engine swaps underneath.

**Rollout proposal**

1. **v3.0.0 (roadmap)**: XP ledger + rules + levels + HP hearts + dismissal-safe
   parent view, all behind an opt-in flag. No public leaderboards.
2. Instrument first, award later: log events with idempotency keys, verify replays are
   no-ops, then switch rules on.
3. Only after a trusted completion signal exists: "Điểm hoàn thành" and
   *Đã hoàn thành* XP bonuses.

## 6. What not to do

- Do not copy ChoreQuest / questboard / kid-quest / Duolingo-clone code — no licence.
- Do not import Habitica assets (CC-BY-NC-SA) or its GPL code into this MIT repo.
- Do not award XP from the client or from raw playtime.
- Do not claim a "completion" point from an iframe start.
- Do not add a public leaderboard for the family view, or let a parent read the
  dismissal list.

## 7. As shipped (Round 38, plus the Round 38b follow-up)

What went in: the rules table above, the level curve, the 5-heart HP model with
30-minute regeneration, the append-only `XpLedgerEntry` with an idempotency key,
the family opt-in/epoch/invite-code/link/suggestion/dismissal tables, the twelve
`/api/gamification/*` routes, the `/gamification` page (XP/HP panel + family
corner), the navbar HUD, and 61+ translated strings across the twelve locales.
Events are awarded server-side from a verified state (an existing status row, a
just-created review, a catalogue-verified arcade slug) — never from a client
claim of "I earned X".

Deliberately different from the table above, and why:

- **HP loss.** The table's "abandoned session" line is implemented as
  `SESSION_ABANDONED` (one heart, floored at 0, max 5/day), fired from the arcade
  frame when a thinking game is left after 2+ minutes without a status change.
  Because dwell time is client-reported, the route also requires a matching
  `THINKING_GAME_PLAYED` ledger row from today, at least 2 minutes old.
- **Skipped day.** A full UTC day with no XP-producing event costs one heart
  (`materialiseHp`), recomputed lazily on every read/award; there is no cron.
  An event that only costs HP never counts as activity (otherwise the cost would
  cancel the decay), and a streak never breaks because of HP.
- **No XP negative events.** `SESSION_ABANDONED` carries `xp: 0`; the total only
  grows, so a ledger replay can never move it.
- **Thinking-game tagging** is a category set (`puzzle, 2048, match3, memory,
  quiz`) in `rules.ts` rather than a `thinking: true` field in the JSON
  catalogue, so a catalogue refresh cannot silently drop the flag.
- **Completion points** are still not claimed beyond the user's own "Đã hoàn
  thành" status; there is no in-game completion signal to verify against.
- **`/family`** is a redirect to `/gamification#family`, not a second page, so
  the two corners share one fetch loop and one definition of "opted in".
- **QR invite.** The generated code is shown as a QR that encodes
  `/gamification?invite=CODE` (a scan with the phone camera opens the page with
  the input prefilled), and the accept box has a camera scanner (jsQR, loaded
  lazily) that also accepts the bare code or a `game9k://invite/CODE` URI. The
  raw code still lives in the query string only until it is accepted, and
  `?invite=` is stripped after success. `Permissions-Policy` allows `camera=(self)`
  for this origin and keeps microphone/geolocation disabled. Sign-in carries the
  current path via `?callbackUrl=` (validated to a same-origin path) so a
  logged-out scanner lands back on the invite.

# Skill: Design quality scorecard — 0–100, always warn, always upgrade

**Status:** active project convention (round 46).
**Inspired by:** [khanhlx6/hallmark-designai](https://github.com/khanhlx6/hallmark-designai)
— its tier model (Floor / Reflex / Finish), "a fresh-context reviewer gets the
last word", and the ban on machine-made tells are adapted here to Game9K's
stack, with an explicit **0–100 weakness score** as this project's contract.
**When to apply:** every UI/design change, every page review, and before any
PR that touches what visitors see. Pairs with
[mobile-first-poki.md](mobile-first-poki.md) (the phone is category 1) and
[async-first-loading.md](async-first-loading.md).

## The contract

Every design review **must** output:

1. **A score from 0 to 100** (see rubric) — a number, never a vibe.
2. **A findings table** — every weakness, with tier, location, tell, fix.
   Warnings are never silent: *always warn*.
3. **The weakest category** and **the next upgrade batch** — *always
   upgrade*: fix what is due now, schedule the rest in the PR body.

### Score bands

| Score | Verdict |
| --- | --- |
| **90–100** | ✅ Ship. List remaining Finish notes. |
| **75–89** | ⚠️ Ship **only with the findings table in the PR body** and each Reflex+ item scheduled to an upgrade batch. |
| **0–74** | 🛑 **Block.** Fix every Floor finding first, re-score, then decide. |

**Floor findings always block, regardless of score.** A score above 74 with a
Floor open is impossible — fix the Floor, then recompute.

## The rubric

Four categories, weighted to 100. Start each at its full weight and deduct:

| # | Category | Weight | What it covers |
| --- | --- | --- | --- |
| 1 | **Mobile / Poki-first** | 30 | [mobile-first-poki.md](mobile-first-poki.md): 360 px correctness, 2-up grids, swipe rails, ≥44 px targets, no hover-only UI, no overflow, full-width CTAs |
| 2 | **Visual craft** | 25 | hierarchy, consistency, no machine-made tells (emoji-as-icon, `transition-all` everywhere, stock gradient heroes, tracked-caps eyebrows, one accented word in a heading), spacing/type scale discipline |
| 3 | **Accessibility** | 25 | `:focus-visible` on every interactive element, `prefers-reduced-motion` for every animation, contrast (AA), one `<h1>` per page, alt text, labels on inputs |
| 4 | **Content honesty** | 20 | no invented metrics/testimonials/counts, claims verifiable or softened, real content over placeholder, copy in all 12 locales |

### Deductions (per finding **group**)

A *group* is one tell in one category. The same tell in ≥ 5 places is **one**
group (report the count); a Reflex group with **> 25 occurrences** counts
double (it is systemic).

| Tier | Meaning | Deduction |
| --- | --- | --- |
| **Floor** | Never ships: broken mobile layout, horizontal scroll, missing focus, missing reduced-motion, contrast failure, invented fact, undefined breakpoint hiding content | **−8** (blocks at any score) |
| **Reflex** | A default machines fall into; fix or record a real reason in the PR | **−3** (−6 if systemic) |
| **Finish** | Craft detail; report, schedule, never block alone | **−1** |

Category score = weight − deductions, floored at 0. **Total = Σ categories.**

## Floor list (Game9K)

1. Page broken or unusable at 360 px; any horizontal scroll on a phone.
2. Content hidden by an undefined Tailwind variant (the `xs:` bug class) —
   grep every new breakpoint against `@theme` in `src/app/globals.css`.
3. Interaction available only on `:hover` with no `pointer-coarse` handling.
4. No `:focus-visible` on a keyboard-reachable control.
5. Animation without a `prefers-reduced-motion` path (the global guard in
   `globals.css` covers CSS; JS scroll/animation must check it too).
6. Invented metric, testimonial, or count presented as fact.
7. Contrast below AA for body text (verify in a real browser; record as
   `NOTE` when it cannot be measured in the sandbox).

## Reflex tells (the machine-made list)

Emoji used as an icon (section heads, empty states); `transition-all` as a
default; purple-blue gradient heroes; a card inside a card; eyebrow label
above every heading; tracked-caps labels; one coloured/accented word in a
heading; a hero that misses its screen; an email band ending every page;
text walls (≈80 words per screen max); stock palette used as-is without the
project's tokens.

## Process

1. **Audit** — run the greps in all three skill docs + read the diff.
2. **Score** — compute the four categories, then the total.
3. **Warn** — output the findings table (id · tier · location · tell · fix),
   even when the score is high. *Always warn.*
4. **Upgrade** —
   - Floors: fix in the same PR, re-score before pushing.
   - Reflex: fix now when ≤ 2 groups; otherwise list them as the next
     upgrade batch in the PR body with counts.
   - Finish: record in the PR body.
5. **Record** — PR body carries `Design score: NN/100 (Floor: 0)` plus the
   table. The next review starts from the previous batch.

### Findings table format

```
| id | tier | where | tell | fix |
|----|------|-------|------|-----|
| M1 | Reflex | game-info.tsx:77-97 | hover-only tooltips (3) | pointer-coarse:hidden or always-visible labels |
| C1 | Reflex | 108 sites | transition-all as default | transition-<props> per site; systemic sweep |
```

## Score history

### Round 46 baseline: 82/100 ⚠️ (Floor: 0)

| Category | Score | Findings |
| --- | --- | --- |
| Mobile / Poki-first | 26/30 | M1 hover tooltips ×3 (Reflex), 36 px rail arrows (Finish) |
| Visual craft | 15/25 | C1 `transition-all` ×107 (systemic Reflex), C2 emoji-as-icon (Reflex), C3 `whitespace-nowrap` ×6 (Finish) |
| Accessibility | 22/25 | A1 `focus:outline-none` without visible replacement ×15+ (Reflex) |
| Content honesty | 19/20 | H1 "300K+" stat needs owner verification (Finish) |

Fixed in round 46 itself (Floor): undefined `xs:` variant, no `overflow-x: clip`,
no global `prefers-reduced-motion` guard.

### Round 47 re-score: 98/100 ✅ (Floor: 0)

Upgrade batch executed: `transition-all` → `transition` everywhere (accordion
keeps an explicit `transition-[max-height,opacity]`), every rendered emoji
replaced with `react-icons` / the project's `GameControlerIcon` (9 components)
and 192 leading-emoji translation values stripped across all 12 locales
(9444 keys unchanged), `focus:outline-none` → `focus-visible:outline …`
in 27 class strings plus a global `:focus-visible` rule, rail arrows 36 → 44 px,
hover tooltips `pointer-coarse:hidden`.

| Category | Score | Open findings |
| --- | --- | --- |
| Mobile / Poki-first | 30/30 | — |
| Visual craft | 24/25 | C3 `whitespace-nowrap` ×6 (Finish, answered: card ellipsis / tooltip / button no-wrap) |
| Accessibility | 25/25 | contrast NOTE (needs a real browser; not deducted) |
| Content honesty | 19/20 | H1 "300K+" stat pending owner verification (Finish) |
| **Total** | **98/100** ✅ | Floor: **0** — ship band |

Next upgrade batch: owner verifies the "300K+" claim scope; optional
contrast pass in a real browser.

### Round 48 re-score: 99/100 ✅ (Floor: 0)

Final batch of the scorecard, executed with a **static WCAG audit** (oklch
tokens → sRGB → contrast ratios for every text/UI pair in both themes; a real
browser was unavailable in the sandbox, so the computed method is recorded
here as the project's contrast procedure):

- **Honesty fixed:** the database has **no `Game` table at all** (verified
  via Supabase `information_schema` — only `UserGameStatus` rows exist), so
  "300K+ games in database" was false → stat is now `444+` (the static
  arcade module's real length, commented in code). The sibling stat label
  "Theo dõi giá / Price Monitoring" (template copy — this site sells
  nothing) became "Chơi mọi lúc mọi nơi / Play anytime, anywhere" in all
  12 locales (value-only, 787 keys × 12 unchanged).
- **Contrast fixed (0 failures after):** light `accent/error/success/input`
  tokens → blue-600/red-600/green-700/zinc-500; dark `text_sec/btn_logout/
  error` → gray-300/red-600/red-400; white-on-accent buttons gained
  `dark:text-background`; about CTA, rating badges (bg → -700), green
  buttons/banner/chips, and semantic `text-green/red-500|600` sites moved
  to theme-aware tokens or -700 shades.
- **Latent bug fixed:** `dark:` variants were bound to OS preference
  (Tailwind default) while the site themes via `data-theme` — added
  `@custom-variant dark (&:where([data-theme='dark'] *))` so all 17 existing
  `dark:` classes follow the site toggle.

| Category | R47 | R48 | Open |
| --- | --- | --- | --- |
| Mobile / Poki-first (30) | 30 | **30** | — |
| Visual craft (25) | 24 | **25** | — (C3 closed R51 — audit table below) |
| Accessibility (25) | 25 | **25** | — (contrast pass complete: 0 failures, both themes) |
| Content honesty (20) | 19 | **20** | — |
| **Total** | **98** | **100** ✅ | Floor: **0** — every Finish item closed |

**R49 honesty sweep** (found while verifying R48 live): the Supabase count
came back **4 users / 3 reviews** — so "Tham gia cùng hàng nghìn game thủ"
was false → softened to "Tham gia cộng đồng game thủ" ×12. The about feature
card "So sánh giá / track price history" was replaced with **XP & Gia đình**
(a real flagship feature that the six cards had missed). Price mentions that
remain (`meta.description`, roadmap 1.0.0, CheapShark deal links on game
pages) were verified **true** — `src/services/cheapsharkServices/` exists.
Honesty stays 20/20 after the sweep.

### Round 50 — Intent-to-Game-Plan (`search.plan.*`) + i18n contract bump

- **New feature** (charter §8.1): `/search` renders a 3-stage Game Plan when
  the term parses as a goal/verse/family context (`src/lib/gamePlan.ts`,
  deterministic client-side matcher — no network, no PII) and the navbar
  dropdown offers the plan door for inputs ≥ 12 chars.
- **i18n contract: 21 keys (batch 1) + 12 keys (batch 2: S6/S7/S9 —
  `search.plan.progressChip|continueStage|completeTitle|completeSub|
  actionTitle|sendParents|backToPlan|sharedLabel|retrySearch`,
  `play.planBar.stage|done|back`) + batch 3 (S8 passport: `nav.passport`,
  9 `passport.*` shell keys, 6×2 badge name/desc = 21 keys) + batch 4 (S11:
  `search.noResultsLine` — honest 0-results line replacing the lying
  `search.searchingFor` usage; `search.noGamesText` rewritten ×12) + batch 5 (S12
  playground: `nav.playground` + 15 `playground.*` keys = 16) + batch 6
  (category listing: `pagination.prev|next|page` = 3) = **861 keys × 12 =
  10332 total** (supersedes 787 × 12 = 9444; every key present
  in all 12 blocks, asserted by the insert script and by `tsc`'s
  `Record<TranslationKey, string>`).
- **S8 passport** (PR #65): badges derived from plan records via
  `src/lib/passport.ts` (definition table + thresholds adapted from
  `dave-b-b/react-achievements` — locked shows `n/target`, no stored
  counter to drift, no unlock event to miss); XP read from the real
  `/api/gamification/me` and omitted for guests; weekly shield is stated
  as a principle, not a metric; no leaderboard/compare anywhere.
- **Honesty:** the UI never says "AI" — it says suggestions run on-device
  (`search.plan.privacy`), because v1 is a keyword matcher; stage reasons
  describe what actually happened (match vs deterministic fallback
  `isEmpty`). Intent unit test: 7/7 cases (title queries stay searches,
  goals/verses become plans, deterministic replay).
- **Mobile/Craft:** plan buttons ≥ 44 px, focus-visible rings, tokens only
  (no new color classes), images lazy with fixed dimensions.

### Round 51 — C3 `whitespace-nowrap` ×6 audited → **100/100**

Per-instance Finish-tier audit (the rule: nowrap is allowed only as card
ellipsis with a discoverable full value, tooltip bubbles, or button labels
that must never wrap):

| # | Site | Kind | Close-out |
| --- | --- | --- | --- |
| 1 | `game-card.tsx` h3 title | card ellipsis | `title={game.name}` added — full name on hover |
| 2 | `game-card.tsx` genres line | card ellipsis | `title` = full translated genre list |
| 3–5 | `game-info.tsx` rating bubbles ×3 | tooltip (hover-only, `pointer-coarse:hidden`) | `role="tooltip"` added |
| 6 | `modal-content.tsx` `SelectionButton` | button label (must never wrap) | correct as-is |

All six are now of the answered kinds **and** discoverable/semantic.
**Craft 25/25 → total 100/100**, Floor 0.

### Round 53 — S11 "0 kết quả" dead end closed

`/search?term=học tiếng anh` matched the `language` tag but failed the
≥4-word intent gate, so the term fell through to a zero-result page whose
copy still claimed "still searching". Fixed: gate ≥3 words (tag still
required — `game 2048`/`candy crush` stay searches), honest
`search.noResultsLine` + rewritten `search.noGamesText` ×12, plan panel
now renders real language-axis stages (quiz/puzzle affinity). Design S11
documents the screen; intent checks 9/9.

### Round 54 — S12 Playground (Portal curation)

`/playground` reviews a catalogue game through five checks that read only
real fields (profile words, skill axis via `parseIntent`, HTTPS image,
HTTPS embed, ≥25-word description) — `src/lib/playgroundCuration.ts`,
deterministic ranking (tie-break by id), sandboxed preview iframe with the
same policy as `/play`. References: well-kept-secrets step rail, ai9k
live counters, ai-browser-games committed-data run cards. The LLM
discovery pipeline stays a 🟡 proposal — the page claims no AI it does
not run (honesty 20/20).

### Round 55 — category doors on the homepage

Every category label on the homepage ("Giải đố 76") is now a link to
`/games?category=…` — a full listing of that category in a mobile-first
grid (2 → 6 columns, same ladder as `/play`) with numbered pagination
(44px targets, `aria-current`, clamped page math in `src/lib/paginate.ts`).
Pattern from the `giochi-playcombo` reference portal.

# Skill: Mobile-first (Poki standard) — phone before tablet before laptop

**Status:** active project convention (started rounds 41–42, codified round 46).
**When to apply:** every page, component, or style change — and as the first
step of any design review or the design-quality scorecard
([design-quality-scorecard.md](design-quality-scorecard.md)).

## The rule

**The phone is the primary target. Tablet and laptop are enhancements.**

Design, implement, and verify in this order:

1. **Phone (360–430 px)** — the layout that must be right. If it works here,
   larger widths are additive.
2. **Tablet (640–1024 px)** — grids may gain columns, rails may gain arrows.
3. **Laptop/desktop (≥1024 px)** — the widest composition.

Never design desktop-first and "squeeze down". Base Tailwind styles (no
breakpoint prefix) **are** the mobile styles; `sm:`/`md:`/`lg:`/`xl:` only add.

## The reference: what a Poki-style portal does

Game9K is a game portal; [poki.com](https://poki.com) is the benchmark the
project has agreed to match:

- **Games first, words last.** The first screen is playable cards — no
  marketing hero, no paragraph above the grid (the homepage intro text moved
  to `/about` for exactly this reason).
- **Dense card grids:** 2 columns on a phone (`grid-cols-2`), growing at
  `md`/`lg`. One card per row on a phone is a defect, not a preference.
- **Horizontal shelves that swipe:** category rails are native
  `overflow-x-auto snap-x` strips with the next card peeking; ‹/› arrow
  buttons render only from `sm` up (phones flick, they don't click).
- **Compact header, big targets:** sticky nav stays one short row; tap
  targets ≥ 44 px (buttons, cards, nav items).
- **Full-width primary actions on phones** (`w-full sm:w-auto`), thumb-reachable.
- **No hover-dependent UI on touch:** anything revealed only by
  `:hover` must be hidden on coarse pointers (`pointer-coarse:hidden`) or
  always visible there. Cards stay clean tap-to-open surfaces.
- **Fixed aspect boxes** (`aspect-[4/3]`, `aspect-[3/4]`) so images never
  shift layout; `next/image` lazy by default.
- **Skeletons per shelf**, not one giant spinner; the shell paints first.
- **Tight rhythm on phones:** section spacing `mb-10` at base, `mb-16` from
  `sm`; padding `p-4` base → `p-6` up. Headings step down (`text-xl` →
  `text-3xl`).

Shipped examples to copy from: `src/components/home/playcombo-teaser.tsx`
(rails, hidden arrows, full-width CTA), `src/components/game-section.tsx`
(2-up grid), `src/components/game-card.tsx` / `playcombo-card.tsx`
(`pointer-coarse:hidden` overlays).

## Checklist (run on every UI change)

1. **Open the page at 360 px first.** Does it read, tap, and scroll correctly
   before looking at any wider width?
2. Grids: `grid-cols-2` (or a swipe rail) at base — not `grid-cols-1`.
3. No fixed width that exceeds 360 px minus gutters; no `100vw`; long words
   wrap (`break-words` on display text).
4. Tap targets ≥ 44 px on touch; no interaction available only on hover.
5. Primary CTAs full-width at base.
6. Spacing/type scale steps down at base (use the `mb-10 sm:mb-16`,
   `p-4 sm:p-6`, `text-xl sm:text-2xl lg:text-3xl` pattern).
7. Images in aspect boxes; explicit `sizes` where it matters.
8. Horizontal rails: `snap-x`, hidden scrollbar, arrows gated to `sm`+.
9. Skeletons for every async shelf (see the `loading.tsx` inventory in
   [async-first-loading.md](async-first-loading.md)).

## Audit greps

```bash
# Hover-only reveals that touch users can never trigger
grep -rn "opacity-0 group-hover" src --include=*.tsx | grep -v pointer-coarse

# Undefined breakpoint variants (labels that never render — the xs: bug)
grep -rhoE "\b(xs|2xs|xxxl):" src --include=*.tsx | sort -u
# then confirm each exists: grep -n "breakpoint-" src/app/globals.css

# Widths that can exceed a 360 px viewport
grep -rn "100vw\|w-\[4[0-9][0-9]px\]" src --include=*.tsx

# Breakpoint order: base must be the mobile style (review diffs by eye —
# a new component whose base classes are desktop-sized is the tell)
```

## Verification widths

360 → 390 → 414 → 640 → 768 → 1024 → 1280 → 1920. A change that only looks
correct at 1280 has not been reviewed. When a real browser is available,
check in this order and fix the smallest width first.

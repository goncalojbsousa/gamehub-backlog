# Skill: Async-first loading — early data first, heavy data later

**Status:** active project convention (applied in rounds 44–45; static frame and
hidden failures since 16/12/2026).
**When to apply:** any time you add or change a page, route, or data fetch —
especially if a page feels slow, shows a spinner before its content, or a
review says it is "loading very slowly".

## The rule

Split every page's data into two buckets and load them in this order:

| Bucket | What it is | Where it must come from |
| --- | --- | --- |
| **Early data** | DB / session / static reads that resolve in milliseconds (profile row, counts, XP snapshot, family links, rule book, labels) | **SSR first paint** — pass to client components as props, or render directly. The HTML itself must already contain it. |
| **Heavy data** | External APIs (IGDB), large fan-outs, anything that can take hundreds of ms+ | **After** the shell paints — client fetch or streamed `<Suspense>`, always with a skeleton, never blocking the first paint |

If a page waits for heavy data before showing early data, it is wrong —
restructure it.

## Static first (since 16/12/2026)

Pages are prebuilt and shared by everybody; personal data loads in the browser
in parallel. Five rules keep it that way:

1. **The root layout reads nothing from the request.** No `cookies()`,
   `headers()` or `auth()` in `src/app/layout.tsx` or anything it renders on the
   server: one such read makes *every* page dynamic. Who is signed in comes from
   `SessionProvider` through `useUser()`; while `isLoading` is true show neither
   the account nor a sign-in prompt. After `npm run build`, `/`, `/pc`, `/play`
   and `/daily` must be listed with `○`.
   `/play/[id]` stays dynamic on purpose: a cached copy could show a removed
   game once more.
2. **Outside services have a time limit and a cache.** Use `cachedRead` (never
   stores a failure, keeps the last good value) and `optional(ms, work, fallback)`
   from `src/lib/within.ts` for extras such as prices.
3. **A block that fails to load is not there.** No error box and no endless
   skeleton for shelves, IGDB results, reviews or the ledger. Where nothing else
   is left, offer instant-play games (`<PlayNow>`). Two exceptions: a button the
   player pressed must say that it failed, and a page about the player's own data
   must not look as if the data were gone. Never replace "could not ask" by
   "does not exist".
4. **The server sits next to the database.** Supabase is in Singapore
   (`ap-southeast-1`), so `vercel.json` pins the functions to `sin1`. Vercel's
   default is Washington, where every query cost a trip around the world and
   `/api/daily` took 2.5-4.5 s (measured 16/12/2026). Move one, move both.
5. **One language per visitor.** Strings live in `src/constants/i18n/<locale>.ts`.
   Importing `translations` as a value in a client component puts all 12 (1 MB)
   into every page; use `useLanguage()`.

## Anti-patterns and their fixes (with repo examples)

### 1. Self-HTTP — server code fetching its own API
`fetch(\`${process.env.NEXTAUTH_URL}/api/...\`)` from a page, server action, or
lib costs a full round trip (often a *second* lambda + cold start) for data
the same process can read directly.

**Fix:** call the Prisma query / lib function in-process.
Examples fixed in this repo:
- `src/lib/getUserData.ts` — was two self-requests per profile render
  (page + `generateMetadata`); now one in-process query wrapped in React
  `cache()` so metadata and page share it.
- `src/app/game/[slug]/page.tsx` `getGameStatus()` — was a self-HTTP call for
  one status column; now a direct `prisma.userGameStatus.findFirst`.
- Profile filter clicks — were browser → server action → self-HTTP → route
  (two server hops); now browser → route directly.

### 2. `new PrismaClient()` in routes / actions / pages
A per-file (sometimes per-request) client spawns its own engine/connection
churn, and `await prisma.$disconnect()` on any client that is reused later
forces a reconnect on the next query.

**Fix:** one shared client: `import { prisma } from '@/src/lib/prisma'`.
Never call `$disconnect` on it. (Swept across ~45 files in round 45;
`src/lib/prisma.ts` is the only place that may construct a client.)

### 3. Sequential `await`s for independent reads
Each awaited read adds its latency to TTFB.

**Fix:** `Promise.all` for everything that does not depend on another result;
keep only true dependencies sequential, and put the heavy step (IGDB) last.
Example: `src/app/api/profile/getInitialData/route.ts` — viewer + counts +
rows in one wave, reviews in the second, single IGDB batch deliberately last.

### 4. Repeated `auth()` in one request
The session callback in `src/lib/auth/authConfig.ts` reads the DB, so every
`auth()` call can mean another query. A layout that calls `auth()` directly
plus helper server actions that each call it again multiplies that per page.

**Fix:** call `auth()` once, keep the session object, read fields from it;
the role travels with the session for the interface. Admin routes check the
database themselves (`src/lib/admin/requireAdmin.ts`).

### 5. Static data fetched over the network
Deploy-time constants (rule books, category lists, feature flags that only
change with a deploy) must be imported, not fetched — a fetch adds latency and
a failure mode for data that cannot change at runtime.

**Fix:** import the constant. Example: the gamification rule book
(`EVENT_RULES`) is imported by the view; `/api/gamification/rules` still
exists for external consumers.

### 6. Content gated behind a client fetch
A client component that starts with `loading = true` and only fills from a
fetch shows a spinner for data the server could have resolved during SSR.

Only for pages that are rendered per request anyway (a profile): a page that can
be prebuilt must stay so, and loads personal data in the browser (rule 1 above;
`/gamification` does).

**Fix:** SSR-prefetch the early part in `page.tsx`, pass it as
`initialX` props, seed `useState` with it, and let the existing client fetch
run as *revalidation* (or load only the heavy part). Examples:
- Profile header counts: prefetched in `src/app/user/[username]/page.tsx`,
  seeded into `profile.tsx` state; the IGDB grid still loads async after.

### 7. Missing `loading.tsx` boundary
Without a route-segment `loading.tsx`, client-side navigation shows a blank
page until the segment's server work finishes.

**Fix:** add a skeleton that mirrors the real shell. A parent segment's
`loading.tsx` also covers its children (`user/loading.tsx` covers
`user/[username]` and `user/settings`, etc.). Inventory after round 45:
root, `(legal)`, `admin`, `auth`, `game`, `play`, `roadmap`, `search`,
`user`, and `gamification`. Remaining segments without their own file are
covered by a parent or are trivial (`family` redirects, `api/docs`,
`test-security`).

## Audit checklist (greps)

```bash
# Self-HTTP from server code (should only appear in genuinely external calls)
grep -rn "NEXTAUTH_URL" src --include=*.ts --include=*.tsx | grep -i fetch

# Per-file Prisma clients (only src/lib/prisma.ts may construct one)
grep -rn "new PrismaClient()" src
grep -rn '\$disconnect' src

# Sequential reads in a route/page: look for multiple `await prisma.` at the
# same indentation level that do not depend on each other → Promise.all

# Static data being fetched
grep -rn "fetch('/api/gamification/rules" src   # must be empty in the app

# Pages whose first paint depends on a client fetch: search for
# `useState(true)` next to `setLoading(false)` in a mount useEffect

# Route segments missing a loading boundary
find src/app -name page.tsx | while read p; do
  d=$(dirname "$p"); [ -f "$d/loading.tsx" ] || echo "no loading: $p";
done
```

## Verification

1. `node_modules/.bin/tsc --noEmit 2>&1 | grep -v TS7006` → empty.
2. `npx next lint` → clean.
3. Live `fetch_page` on the page: the HTML must already contain the early
   data (counts, panels, headings) — heavy areas may show their skeleton.
   Example (round 44): `/user/khanh-xuan` HTML contains `7 Game / 2 Đánh giá`
   while the grid still says "Đang tải game...".
4. Signed-out gates and API JSON shapes must be unchanged — share payload
   builders between page and route instead of re-implementing, and serialise
   dates with `toISOString()` in the shared builder so both callers emit the
   same JSON.
5. No new `NEXTAUTH_URL` self-requests, no new `new PrismaClient()`, no new
   `loading.tsx`-less segments.

## PR notes

Mention in the PR body: which bucket each changed piece falls into (early vs
heavy), which greps from the checklist were run, and that API contracts /
i18n were untouched (unless they were).

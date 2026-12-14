'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { getPlayComboGame, playComboGames } from '@/src/data/playcombo-games';
import { GAME_STATUSES, gameStatusKey } from '@/src/constants/gameStatus';
import QrCode from '@/src/components/qr-code';
import QrScanner from '@/src/components/qr-scanner';
import {
  buildInviteUrl,
  extractInviteCode,
  inviteFromSearch,
  normalizeInviteCode,
} from '@/src/lib/gamification/inviteLink';
import { EVENT_RULES } from '@/src/lib/gamification/rules';

/**
 * /gamification — the XP/HP page and the family corner.
 *
 * Two stacked sections, both server-driven:
 *
 *  1. **Your journey** — level, XP progress, hearts, streak, the rule book and
 *     the last 20 ledger entries. Read from `/api/gamification/me` and
 *     `/api/gamification/rules`.
 *  2. **Family corner** — opt in/out, invite codes, links (both sides),
 *     suggestions addressed to the player (dismissible) and, for a parent, the
 *     summary overview with a "suggest a game" box.
 *
 * The whole page is one client component because every panel reads and writes
 * the same two endpoints; splitting it would mean duplicating the fetch
 * state. Errors are shown inline — the page never dead-ends.
 */

interface MeSnapshot {
  totalXp: number;
  level: number;
  hp: number;
  maxHp: number;
  currentStreak: number;
  longestStreak: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progress: number;
  familyOptedIn: boolean;
  ledger: Array<{
    id: number;
    eventType: string;
    xp: number;
    playComboId: string | null;
    gameId: number | null;
    createdAt: string;
  }>;
}

interface RuleRow {
  type: string;
  xp: number;
  hpDelta: number;
  description: string;
  dailyCap: number | null;
}

interface LinkPlayer {
  id: string;
  parentNickname: string;
  sharePaused: boolean;
  pendingSuggestions: number;
}

interface LinkParent {
  id: string;
  playerNickname: string;
  sharePaused: boolean;
  pendingSuggestions: number;
}

interface SuggestionRow {
  id: string;
  parentNickname: string;
  playComboId: string | null;
  gameId: number | null;
  tone: string;
  gameTitle: string | null;
  gameCategory: string | null;
}

interface DismissedRow {
  source: string;
  gameId: number | null;
  playComboId: string | null;
}

interface LinksPayload {
  optedIn: boolean;
  /** The issuer's live code, if any - re-shown for its full 24 h. */
  activeInvite: { code: string; expiresAt: string } | null;
  asPlayer: LinkPlayer[];
  asParent: LinkParent[];
  suggestions: SuggestionRow[];
  dismissed: DismissedRow[];
}

interface Overview {
  linkId: string;
  playerNickname: string;
  sharePaused: boolean;
  level?: number;
  totalXp?: number;
  currentStreak?: number;
  participationPoints?: number;
  participationStarts?: number;
  pendingSuggestions?: number;
  thinkingGamesPlayed?: number;
  suggestionsDismissed?: number;
  suggestionsPlayed?: number;
  stateCounts?: Record<string, number>;
}

const EVENT_KEYS: Record<string, string> = {
  GAME_STARTED: 'gamif.event.GAME_STARTED',
  GAME_COMPLETED: 'gamif.event.GAME_COMPLETED',
  REVIEW_CREATED: 'gamif.event.REVIEW_CREATED',
  THINKING_GAME_PLAYED: 'gamif.event.THINKING_GAME_PLAYED',
  SESSION_ABANDONED: 'gamif.event.SESSION_ABANDONED',
};

function eventLabel(t: (key: never) => string, type: string): string {
  const key = EVENT_KEYS[type];
  return key ? t(key as never) : type;
}

async function postJson(url: string, body: unknown, method = 'POST') {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON error */
  }
  return { ok: res.ok, status: res.status, data } as {
    ok: boolean;
    status: number;
    data: Record<string, unknown> | null;
  };
}

function Hearts({ hp, maxHp }: { hp: number; maxHp: number }) {
  const items = [];
  for (let i = 0; i < maxHp; i++) {
    const filled = i < hp;
    items.push(
      <svg
        key={i}
        viewBox="0 0 24 24"
        className={`h-5 w-5 ${filled ? 'text-rose-500' : 'text-zinc-300 dark:text-zinc-600'}`}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={1.75}
        aria-hidden="true"
      >
        <path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.3 3 5 6.2 5c2 0 3.1 1.1 3.8 2.1C10.7 6.1 11.8 5 13.8 5 17 5 18.9 8.3 21.5 11.8 19.5 16.4 12 21 12 21z" />
      </svg>
    );
  }
  return <span className="flex items-center gap-1">{items}</span>;
}

/**
 * Remembered family nickname, so a member who scans a QR can apply the link
 * in one tap instead of re-typing their nickname every time.
 */
const NICKNAME_STORAGE_KEY = 'game9k.familyNickname';

/**
 * `initialMe` / `initialLinks` arrive from the page's SSR run of the same
 * builders the API routes use, so a signed-in visitor's first paint already
 * carries the data - no post-hydration wait on two API lambdas. The client
 * still re-validates on the 60 s poll and after every mutation.
 */
export default function GamificationView({
  initialInvite,
  initialMe = null,
  initialLinks = null,
}: {
  initialInvite?: string;
  initialMe?: MeSnapshot | null;
  initialLinks?: LinksPayload | null;
}) {
  const { t, locale } = useLanguage();
  const { isAuthenticated } = useUser();

  const [me, setMe] = useState<MeSnapshot | null>(initialMe);
  // The rule book is a deploy-time constant - imported, never fetched. One
  // fewer request on every visit, and the book is correct on first paint.
  const [rules, setRules] = useState<RuleRow[]>(() => Object.values(EVENT_RULES));
  const [links, setLinks] = useState<LinksPayload | null>(initialLinks);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Family form state
  const [nickname, setNickname] = useState('');
  const [inviteRole, setInviteRole] = useState<'PLAYER' | 'PARENT'>('PLAYER');
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [inviteExpiresAt, setInviteExpiresAt] = useState<string | null>(null);
  const applyCardRef = useRef<HTMLDivElement | null>(null);
  const [applyFocus, setApplyFocus] = useState(false);
  const [codeToAccept, setCodeToAccept] = useState(initialInvite ?? '');
  const [origin, setOrigin] = useState('');
  const [returnPath, setReturnPath] = useState('/gamification');
  const [scanOpen, setScanOpen] = useState(false);
  const [scanNotice, setScanNotice] = useState<string | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [overviewLinkId, setOverviewLinkId] = useState<string | null>(null);
  const [suggestLinkId, setSuggestLinkId] = useState<string>('');
  const [suggestGameId, setSuggestGameId] = useState<string>('');
  const [suggestTone, setSuggestTone] = useState<'gentle' | 'direct'>('gentle');

  const loadAll = useCallback(async () => {
    try {
      const [meRes, linksRes] = await Promise.all([
        fetch('/api/gamification/me', { credentials: 'same-origin' }),
        fetch('/api/gamification/family/links', { credentials: 'same-origin' }),
      ]);
      if (meRes.ok) setMe(await meRes.json());
      if (linksRes.ok) {
        const payload: LinksPayload = await linksRes.json();
        setLinks(payload);
        // The same code + QR must survive the whole 24 h: re-show the live
        // one; only an expired/used code falls the box back to "generate".
        if (payload.activeInvite?.code) {
          setInviteCode(payload.activeInvite.code);
          setInviteExpiresAt(payload.activeInvite.expiresAt);
        } else {
          setInviteCode(null);
          setInviteExpiresAt(null);
        }
      }
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    // SSR already painted the data when it was passed in; the first network
    // round trip is only needed when it was not (and always afterwards as
    // the freshness poll).
    if (!initialMe || !initialLinks) void loadAll();
    const id = setInterval(loadAll, 60_000);
    return () => clearInterval(id);
  }, [isAuthenticated, loadAll, initialMe, initialLinks]);

  // The QR encodes an absolute URL and the sign-in link carries the current
  // query, both of which only the browser knows - read after mount so the
  // server and first client render agree.
  useEffect(() => {
    setOrigin(window.location.origin);
    setReturnPath(`${window.location.pathname}${window.location.search}`);
  }, []);

  // Prefill the nickname from this device so a scanned invite is one tap
  // away from being applied (first-timers still type it once).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NICKNAME_STORAGE_KEY);
      if (saved) setNickname((current) => current || saved);
    } catch {
      // Storage unavailable (private mode) - the field simply starts empty.
    }
  }, []);

  /** Bring the accept card into view and light it up for a few seconds. */
  const focusApplyCard = useCallback(() => {
    window.setTimeout(() => {
      applyCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setApplyFocus(true);
      window.setTimeout(() => setApplyFocus(false), 5000);
    }, 150);
  }, []);

  // A member who scans the QR lands here with the code already filled: show
  // them the accept card immediately so applying is one tap. Scanning is the
  // intent - nothing is consumed until they actually tap Accept.
  useEffect(() => {
    if (!isAuthenticated) return;
    const fromUrl = inviteFromSearch(window.location.search);
    if (!fromUrl || codeToAccept !== fromUrl) return;
    focusApplyCard();
  }, [isAuthenticated, codeToAccept, focusApplyCard]);

  // If the page was opened with `?invite=` the code arrived as a prop (see
  // page.tsx); keep it if the user navigates client-side to another invite
  // without a full reload.
  useEffect(() => {
    const fromUrl = inviteFromSearch(window.location.search);
    if (fromUrl) setCodeToAccept((current) => current || fromUrl);
  }, []);

  const onScanDetected = (text: string) => {
    const code = extractInviteCode(text);
    setScanOpen(false);
    if (!code) {
      setScanNotice(t('gamif.family.scanNotInvite'));
      return;
    }
    setScanNotice(null);
    setCodeToAccept(code);
    // A scanned code is the same arrival path as ?invite=: jump to the
    // accept card so the next step is a single tap.
    focusApplyCard();
  };

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setNotice(null);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  const optIn = () =>
    run('optin', async () => {
      const res = await postJson('/api/gamification/family/opt-in', {});
      if (res.ok) await loadAll();
    });

  const optOut = () =>
    run('optout', async () => {
      if (typeof window !== 'undefined' && !window.confirm(t('gamif.family.optOut'))) return;
      const res = await postJson('/api/gamification/family/opt-out', {});
      if (res.ok) {
        setInviteCode(null);
        setInviteExpiresAt(null);
        setOverview(null);
        await loadAll();
      }
    });

  const createInvite = (role: 'PLAYER' | 'PARENT' = inviteRole) =>
    run('invite', async () => {
      const res = await postJson('/api/gamification/family/invite', {
        role,
        nickname: nickname.trim(),
      });
      if (res.ok && typeof res.data?.code === 'string') {
        setInviteCode(res.data.code);
        setInviteExpiresAt(typeof res.data.expiresAt === 'string' ? res.data.expiresAt : null);
        await loadAll();
      }
    });

  const acceptInvite = () =>
    run('accept', async () => {
      const res = await postJson('/api/gamification/family/accept', {
        code: codeToAccept.trim(),
        nickname: nickname.trim(),
      });
      if (res.ok) {
        setCodeToAccept('');
        // Remember the nickname on this device for the next scanned invite.
        if (nickname.trim()) {
          try {
            window.localStorage.setItem(NICKNAME_STORAGE_KEY, nickname.trim());
          } catch {
            // Storage unavailable - skipping the convenience is harmless.
          }
        }
        // The invite is spent; drop `?invite=` so a reload does not re-fill it.
        if (typeof window !== 'undefined' && window.location.search.includes('invite=')) {
          const url = new URL(window.location.href);
          url.searchParams.delete('invite');
          window.history.replaceState({}, '', url.toString());
        }
        await loadAll();
      }
    });

  const patchLink = (linkId: string, action: 'pause' | 'unlink', paused?: boolean) =>
    run(`${action}-${linkId}`, async () => {
      if (action === 'unlink' && typeof window !== 'undefined' && !window.confirm(t('gamif.family.unlink'))) return;
      const res = await postJson(
        '/api/gamification/family/links',
        action === 'pause' ? { action, linkId, paused } : { action, linkId },
        'PATCH'
      );
      if (res.ok) {
        if (action === 'unlink' && overviewLinkId === linkId) setOverview(null);
        await loadAll();
      }
    });

  const dismissSuggestion = (suggestionId: string) =>
    run(`dismiss-${suggestionId}`, async () => {
      const res = await postJson('/api/gamification/family/suggestions', { action: 'dismiss', suggestionId });
      if (res.ok) await loadAll();
    });

  const restoreDismissed = (row: DismissedRow) =>
    run(`restore-${row.playComboId ?? row.gameId}`, async () => {
      const res = await postJson(
        '/api/gamification/family/dismissals',
        row.playComboId ? { playComboId: row.playComboId } : { gameId: row.gameId },
        'DELETE'
      );
      if (res.ok) await loadAll();
    });

  const loadOverview = (linkId: string) =>
    run(`overview-${linkId}`, async () => {
      setOverviewLinkId(linkId);
      const res = await fetch(`/api/gamification/family/overview?linkId=${encodeURIComponent(linkId)}`, {
        credentials: 'same-origin',
      });
      if (res.ok) setOverview(await res.json());
    });

  const sendSuggestion = (linkId: string) =>
    run(`suggest-${linkId}`, async () => {
      const res = await postJson('/api/gamification/family/suggestions', {
        action: 'suggest',
        linkId,
        playComboId: suggestGameId || undefined,
        tone: suggestTone,
      });
      if (res.ok) {
        setNotice(t('gamif.family.suggested'));
        setSuggestGameId('');
        await loadAll();
      }
    });

  // First ~60 arcade games are enough for the suggestion picker; the catalogue
  // is 444 long and a native <select> that size is unusable on a phone.
  const suggestOptions = playComboGames.slice(0, 80);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-24">
        <div className="container mx-auto max-w-5xl px-4 py-8">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-color_text sm:text-4xl">{t('gamif.title')}</h1>
            <p className="mt-2 max-w-2xl text-color_text_sec">{t('gamif.subtitle')}</p>
          </header>

          {!isAuthenticated ? (
            <div className="rounded-lg border border-border_detail bg-color_sec p-8 text-center">
              <h2 className="text-xl font-semibold text-color_text">{t('gamif.signInTitle')}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-color_text_sec">{t('gamif.signInText')}</p>
              {/* Carry the current query (an invite from a QR) through sign-in,
                  so the visitor lands back on this page with the code filled in. */}
              <a
                href={`/auth/sign-in?callbackUrl=${encodeURIComponent(returnPath)}`}
                className="mt-4 inline-block rounded-md bg-color_accent px-4 py-2 text-sm font-medium text-white dark:text-background transition-colors hover:opacity-90"
              >
                {t('nav.signIn')}
              </a>
            </div>
          ) : (
            <div className="space-y-8">
              {loadError && (
                <p className="rounded-md border border-border_detail bg-color_sec px-4 py-3 text-sm text-color_error">
                  {t('gamif.error')}
                </p>
              )}

              {/* ---------------- XP / HP ---------------- */}
              {!me ? (
                <p className="text-sm text-color_text_sec">{t('gamif.loading')}</p>
              ) : (
                <section className="rounded-lg border border-border_detail bg-color_sec p-6">
                  <div className="grid gap-6 sm:grid-cols-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.hud.level')}</p>
                      <p className="mt-1 text-3xl font-bold text-color_text">{me.level}</p>
                      <p className="mt-1 text-xs text-color_text_sec">
                        {t('gamif.hud.levelProgress', {
                          xp: me.xpIntoLevel,
                          next: Math.max(0, me.xpForNextLevel - me.xpIntoLevel),
                        })}
                      </p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                        <div
                          className="h-full rounded-full bg-color_accent"
                          style={{ width: `${Math.round((me.progress ?? 0) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.hud.hp')}</p>
                      <div className="mt-1">
                        <Hearts hp={me.hp} maxHp={me.maxHp} />
                      </div>
                      <p className="mt-2 text-xs text-color_text_sec">{t('gamif.hud.hpNote')}</p>
                      <p className="mt-1 text-xs text-color_text_sec">{t('gamif.hud.hpDecayNote')}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.hud.streak')}</p>
                      <p className="mt-1 text-3xl font-bold text-color_text">{me.currentStreak}</p>
                      <p className="text-xs text-color_text_sec">
                        {t('gamif.hud.streakDays', { count: me.currentStreak })}
                      </p>
                      <p className="mt-2 text-xs text-color_text_sec">
                        {t('gamif.hud.xp')}: <span className="font-semibold text-color_text">{me.totalXp}</span>
                      </p>
                    </div>
                  </div>

                  {/* Rules */}
                  <div className="mt-8 border-t border-border_detail pt-6">
                    <h2 className="text-lg font-semibold text-color_text">{t('gamif.rules.title')}</h2>
                    <ul className="mt-3 space-y-1.5">
                      {rules.map((rule) => (
                        <li key={rule.type} className="flex items-center justify-between gap-4 text-sm">
                          <span className="text-color_text">{eventLabel(t, rule.type)}</span>
                          <span className="shrink-0 font-semibold">
                            {rule.xp > 0 && (
                              <span className="text-color_accent">+{rule.xp} XP</span>
                            )}
                            {rule.hpDelta > 0 && (
                              <span className="text-rose-500"> +{rule.hpDelta} HP</span>
                            )}
                            {rule.hpDelta < 0 && (
                              <span className="text-rose-500">{rule.hpDelta} HP</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-color_text_sec">{t('gamif.rules.note')}</p>
                  </div>

                  {/* Ledger */}
                  <div className="mt-8 border-t border-border_detail pt-6">
                    <h2 className="text-lg font-semibold text-color_text">{t('gamif.ledger.title')}</h2>
                    {me.ledger.length === 0 ? (
                      <p className="mt-3 text-sm text-color_text_sec">{t('gamif.ledger.empty')}</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-border_detail">
                        {me.ledger.map((entry) => {
                          const game = entry.playComboId ? getPlayComboGame(entry.playComboId) : undefined;
                          return (
                            <li key={entry.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                              <span className="min-w-0 truncate text-color_text">
                                {eventLabel(t, entry.eventType)}
                                {game ? <span className="text-color_text_sec"> · {game.title}</span> : null}
                              </span>
                              <span className="shrink-0 font-semibold text-color_success">+{entry.xp} XP</span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </section>
              )}

              {/* ---------------- Family ---------------- */}
              <section id="family" className="rounded-lg border border-border_detail bg-color_sec p-6 scroll-mt-28">
                <h2 className="text-xl font-semibold text-color_text">{t('gamif.family.title')}</h2>
                <p className="mt-1 max-w-2xl text-sm text-color_text_sec">{t('gamif.family.subtitle')}</p>
                <p className="mt-2 text-xs text-color_text_sec">{t('gamif.family.hint13')}</p>

                {links && !links.optedIn ? (
                  <button
                    type="button"
                    onClick={optIn}
                    disabled={busy === 'optin'}
                    className="mt-4 rounded-md bg-color_accent px-4 py-2 text-sm font-medium text-white dark:text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {t('gamif.family.optIn')}
                  </button>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-color_success/15 px-3 py-1 text-xs font-medium text-color_success">
                      {t('gamif.family.optedIn')}
                    </span>
                    <button
                      type="button"
                      onClick={optOut}
                      disabled={busy === 'optout'}
                      className="rounded-md border border-border_detail px-3 py-1.5 text-xs text-color_text transition-colors hover:bg-color_hover disabled:opacity-50"
                    >
                      {t('gamif.family.optOut')}
                    </button>
                  </div>
                )}

                {/* Both corners render once the payload is there: a parent does
                    not opt in (they share nothing), so gating the invite and
                    accept boxes on the viewer's own opt-in locked the whole
                    parent side out. `links.optedIn` only decides which invite
                    role the viewer can start and which player-side panels show. */}
                {links && (
                  <>
                    {/* Nickname + invite */}
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-md border border-border_detail p-4">
                        <label className="block text-sm font-medium text-color_text" htmlFor="g-nick">
                          {t('gamif.family.nickname')}
                        </label>
                        <input
                          id="g-nick"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          maxLength={40}
                          placeholder={t('gamif.family.nicknamePlaceholder')}
                          className="mt-1 w-full rounded-md border border-input_detail bg-color_main px-3 py-2 text-sm text-color_text"
                        />
                        <div className="mt-3 text-sm font-medium text-color_text">{t('gamif.family.inviteTitle')}</div>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {links.optedIn ? (
                            <select
                              value={inviteRole}
                              onChange={(e) => setInviteRole(e.target.value as 'PLAYER' | 'PARENT')}
                              className="rounded-md border border-input_detail bg-color_main px-2 py-2 text-sm text-color_text"
                            >
                              <option value="PLAYER">{t('gamif.family.invitePlayer')}</option>
                              <option value="PARENT">{t('gamif.family.inviteParent')}</option>
                            </select>
                          ) : (
                            <span className="rounded-md border border-border_detail px-2 py-2 text-sm text-color_text">
                              {t('gamif.family.inviteParent')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => createInvite(links.optedIn ? inviteRole : 'PARENT')}
                            disabled={busy === 'invite' || nickname.trim().length === 0 || Boolean(inviteCode)}
                            className="rounded-md bg-color_accent px-3 py-2 text-sm font-medium text-white dark:text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            {t('gamif.family.generate')}
                          </button>
                        </div>
                        {/* While a code is alive it must NOT be replaced: the
                            same code + QR stays on screen for the full 24 h,
                            so the generate button is off until it expires or
                            is spent. */}
                        {inviteCode && inviteExpiresAt && (
                          <p className="mt-2 text-xs text-color_text_sec">
                            {t('gamif.family.codeActiveUntil', {
                              time: new Date(inviteExpiresAt).toLocaleString(locale),
                            })}
                          </p>
                        )}
                        {!links.optedIn && (
                          <p className="mt-2 text-xs text-color_text_sec">{t('gamif.family.parentInviteHint')}</p>
                        )}
                        {inviteCode && (
                          <div className="mt-3">
                            <code className="block rounded-md bg-color_hover px-3 py-2 text-center text-lg font-bold tracking-widest text-color_text">
                              {inviteCode}
                            </code>
                            {origin && (
                              <div className="mt-3 flex flex-col items-center gap-2">
                                <QrCode
                                  value={buildInviteUrl(inviteCode, origin)}
                                  label={t('gamif.family.qrLabel')}
                                  size={192}
                                />
                                <p className="text-center text-xs text-color_text_sec">
                                  {t('gamif.family.qrHint')}
                                </p>
                              </div>
                            )}
                            <p className="mt-2 text-xs text-color_text_sec">{t('gamif.family.codeNote')}</p>
                          </div>
                        )}
                      </div>

                      {/* Accept invite */}
                      <div
                        ref={applyCardRef}
                        className={`rounded-md border p-4 transition-shadow ${
                          applyFocus
                            ? 'border-color_accent ring-2 ring-color_accent/50'
                            : 'border-border_detail'
                        }`}
                      >
                        <label className="block text-sm font-medium text-color_text" htmlFor="g-code">
                          {t('gamif.family.acceptTitle')}
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            id="g-code"
                            value={codeToAccept}
                            onChange={(e) => setCodeToAccept(e.target.value)}
                            onBlur={() => {
                              const looksComplete = codeToAccept.replace(/[^A-Za-z0-9]/g, '').length === 8;
                              if (looksComplete) setCodeToAccept(normalizeInviteCode(codeToAccept));
                            }}
                            maxLength={80}
                            placeholder="XXXX-XXXX"
                            className="min-w-0 flex-1 rounded-md border border-input_detail bg-color_main px-3 py-2 text-sm uppercase tracking-widest text-color_text"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setScanNotice(null);
                              setScanOpen(true);
                            }}
                            className="shrink-0 rounded-md border border-border_detail px-3 py-2 text-sm font-medium text-color_text transition-colors hover:bg-color_hover"
                          >
                            {t('gamif.family.scanButton')}
                          </button>
                        </div>
                        {scanNotice && (
                          <p role="alert" className="mt-2 text-xs text-color_error">{scanNotice}</p>
                        )}
                        <button
                          type="button"
                          onClick={acceptInvite}
                          disabled={busy === 'accept' || codeToAccept.trim().length < 4 || nickname.trim().length === 0}
                          className="mt-3 rounded-md bg-color_accent px-3 py-2 text-sm font-medium text-white dark:text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          {t('gamif.family.accept')}
                        </button>
                        <p className="mt-2 text-xs text-color_text_sec">{t('gamif.family.nicknamePlaceholder')}</p>
                      </div>
                    </div>

                    {/* Suggestions for the player (a player-only inbox) */}
                    {links.optedIn && (
                    <div className="mt-8">
                      <h3 className="text-base font-semibold text-color_text">{t('gamif.family.suggestionsTitle')}</h3>
                      {links.suggestions.length === 0 ? (
                        <p className="mt-2 text-sm text-color_text_sec">{t('gamif.family.suggestionsEmpty')}</p>
                      ) : (
                        <ul className="mt-2 space-y-2">
                          {links.suggestions.map((s) => (
                            <li
                              key={s.id}
                              className="flex items-center justify-between gap-3 rounded-md border border-border_detail px-4 py-3"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-color_text">
                                  {s.gameTitle ?? s.playComboId ?? `#${s.gameId}`}
                                </p>
                                <p className="text-xs text-color_text_sec">
                                  {s.parentNickname} · {s.tone === 'direct' ? t('gamif.family.toneDirect') : t('gamif.family.toneGentle')}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => dismissSuggestion(s.id)}
                                disabled={busy === `dismiss-${s.id}`}
                                className="shrink-0 rounded-md border border-border_detail px-3 py-1.5 text-xs text-color_text hover:bg-color_hover disabled:opacity-50"
                              >
                                {t('gamif.family.dismiss')}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    )}

                    {/* Links */}
                    <div className="mt-8">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base font-semibold text-color_text">{t('gamif.family.linksTitle')}</h3>
                        {/* The list is fetched asynchronously: if a family member
                            accepted the link after this page rendered, or the first
                            fetch raced a slow network, this re-reads it on demand. */}
                        <button
                          type="button"
                          onClick={() => run('refresh-links', async () => { await loadAll(); })}
                          disabled={busy === 'refresh-links'}
                          aria-label={t('gamif.family.refreshLinks')}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border_detail px-3 py-1.5 text-xs font-medium text-color_text transition-colors hover:bg-color_hover disabled:opacity-50"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className={`h-3.5 w-3.5 ${busy === 'refresh-links' ? 'animate-spin' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                            <polyline points="21 3 21 9 15 9" />
                          </svg>
                          {t('gamif.family.refreshLinks')}
                        </button>
                      </div>
                      {links.asPlayer.length === 0 && links.asParent.length === 0 ? (
                        <p className="mt-2 text-sm text-color_text_sec">{t('gamif.family.linksEmpty')}</p>
                      ) : null}

                      {links.asPlayer.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.family.asPlayer')}</p>
                          <ul className="mt-2 space-y-2">
                            {links.asPlayer.map((link) => (
                              <li
                                key={link.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border_detail px-4 py-3"
                              >
                                <div>
                                  <p className="text-sm font-medium text-color_text">{link.parentNickname}</p>
                                  {link.sharePaused && (
                                    <p className="text-xs text-yellow-700 dark:text-yellow-400">{t('gamif.family.paused')}</p>
                                  )}
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => patchLink(link.id, 'pause', !link.sharePaused)}
                                    disabled={busy === `pause-${link.id}`}
                                    className="rounded-md border border-border_detail px-3 py-1.5 text-xs text-color_text hover:bg-color_hover disabled:opacity-50"
                                  >
                                    {link.sharePaused ? t('gamif.family.resume') : t('gamif.family.pause')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => patchLink(link.id, 'unlink')}
                                    disabled={busy === `unlink-${link.id}`}
                                    className="rounded-md border border-border_detail px-3 py-1.5 text-xs text-color_error hover:bg-color_hover disabled:opacity-50"
                                  >
                                    {t('gamif.family.unlink')}
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {links.asParent.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.family.asParent')}</p>
                          <ul className="mt-2 space-y-3">
                            {links.asParent.map((link) => (
                              <li key={link.id} className="rounded-md border border-border_detail px-4 py-3">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-medium text-color_text">{link.playerNickname}</p>
                                    {link.sharePaused && (
                                      <p className="text-xs text-yellow-700 dark:text-yellow-400">{t('gamif.family.paused')}</p>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() => loadOverview(link.id)}
                                      disabled={busy === `overview-${link.id}`}
                                      className="rounded-md bg-color_accent px-3 py-1.5 text-xs font-medium text-white dark:text-background hover:opacity-90 disabled:opacity-50"
                                    >
                                      {t('gamif.family.overviewButton')}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => patchLink(link.id, 'unlink')}
                                      disabled={busy === `unlink-${link.id}`}
                                      className="rounded-md border border-border_detail px-3 py-1.5 text-xs text-color_error hover:bg-color_hover disabled:opacity-50"
                                    >
                                      {t('gamif.family.unlink')}
                                    </button>
                                  </div>
                                </div>

                                {/* Overview for this link */}
                                {overview && overview.linkId === link.id && (
                                  <div className="mt-3 rounded-md bg-color_hover p-3">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                      {t('gamif.family.overviewTitle')}
                                    </p>
                                    {overview.sharePaused ? (
                                      <p className="mt-1 text-sm text-color_text">{t('gamif.family.paused')}</p>
                                    ) : overview.level === undefined ? (
                                      <p className="mt-1 text-sm text-color_text_sec">{t('gamif.family.overviewEmpty')}</p>
                                    ) : (
                                      <>
                                        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-color_text">
                                          <span>
                                            {t('gamif.hud.level')}: <strong>{overview.level}</strong>
                                          </span>
                                          <span>
                                            {t('gamif.hud.xp')}: <strong>{overview.totalXp}</strong>
                                          </span>
                                          <span>
                                            {t('gamif.hud.streak')}: <strong>{overview.currentStreak}</strong>
                                          </span>
                                          <span>
                                            {t('gamif.family.participation')}: <strong>{overview.participationPoints}</strong>
                                          </span>
                                          <span>
                                            {t('gamif.family.thinkingPlayed')}: <strong>{overview.thinkingGamesPlayed ?? 0}</strong>
                                          </span>
                                        </div>

                                        {/* List summary: counts per state, never the raw log. */}
                                        {overview.stateCounts && (
                                          <div className="mt-3">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                              {t('gamif.family.listSummary')}
                                            </p>
                                            <div className="mt-1 flex flex-wrap gap-2">
                                              {GAME_STATUSES.map((status) => {
                                                const count = overview.stateCounts?.[status] ?? 0;
                                                const key = gameStatusKey(status);
                                                return (
                                                  <span
                                                    key={status}
                                                    className="rounded-full border border-border_detail bg-color_sec px-2.5 py-0.5 text-xs text-color_text"
                                                  >
                                                    {key ? t(key) : status}: <strong>{count}</strong>
                                                  </span>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        )}

                                        {/* Suggestion outcomes: counts only; the parent
                                            never sees which games were dismissed. */}
                                        <div className="mt-3">
                                          <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                            {t('gamif.family.suggestionSummary')}
                                          </p>
                                          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-color_text_sec">
                                            <span>
                                              {t('gamif.family.suggestionPendingCount')}:{' '}
                                              <strong className="text-color_text">{overview.pendingSuggestions ?? 0}</strong>
                                            </span>
                                            <span>
                                              {t('gamif.family.suggestionPlayedCount')}:{' '}
                                              <strong className="text-color_text">{overview.suggestionsPlayed ?? 0}</strong>
                                            </span>
                                            <span>
                                              {t('gamif.family.suggestionDismissedCount')}:{' '}
                                              <strong className="text-color_text">{overview.suggestionsDismissed ?? 0}</strong>
                                            </span>
                                          </div>
                                        </div>
                                      </>
                                    )}
                                    <p className="mt-2 text-xs text-color_text_sec">{t('gamif.family.participationNote')}</p>
                                  </div>
                                )}

                                {/* Suggest a game */}
                                <div className="mt-3 border-t border-border_detail pt-3">
                                  <p className="text-xs font-medium text-color_text">{t('gamif.family.suggestTitle')}</p>
                                  <div className="mt-1 flex flex-wrap gap-2">
                                    <select
                                      value={suggestLinkId === link.id ? suggestGameId : ''}
                                      onChange={(e) => {
                                        setSuggestLinkId(link.id);
                                        setSuggestGameId(e.target.value);
                                      }}
                                      className="max-w-[220px] rounded-md border border-input_detail bg-color_main px-2 py-1.5 text-sm text-color_text"
                                    >
                                      <option value="">—</option>
                                      {suggestOptions.map((game) => (
                                        <option key={game.id} value={game.id}>
                                          {game.title}
                                        </option>
                                      ))}
                                    </select>
                                    <select
                                      value={suggestTone}
                                      onChange={(e) => setSuggestTone(e.target.value as 'gentle' | 'direct')}
                                      disabled={suggestLinkId !== link.id}
                                      className="rounded-md border border-input_detail bg-color_main px-2 py-1.5 text-sm text-color_text disabled:opacity-60"
                                    >
                                      <option value="gentle">{t('gamif.family.toneGentle')}</option>
                                      <option value="direct">{t('gamif.family.toneDirect')}</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => sendSuggestion(link.id)}
                                      disabled={busy === `suggest-${link.id}` || !suggestGameId || suggestLinkId !== link.id}
                                      className="rounded-md bg-color_accent px-3 py-1.5 text-xs font-medium text-white dark:text-background hover:opacity-90 disabled:opacity-50"
                                    >
                                      {t('gamif.family.suggestButton')}
                                    </button>
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>
                          {notice && <p className="mt-2 text-xs text-color_success">{notice}</p>}
                        </div>
                      )}
                    </div>

                    {/* Dismissed list (player-only) */}
                    {links.optedIn && links.dismissed.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-base font-semibold text-color_text">{t('gamif.family.dismissedTitle')}</h3>
                        <ul className="mt-2 space-y-1">
                          {links.dismissed.map((row) => {
                            const game = row.playComboId ? getPlayComboGame(row.playComboId) : undefined;
                            return (
                              <li
                                key={`${row.playComboId ?? row.gameId}`}
                                className="flex items-center justify-between gap-3 text-sm"
                              >
                                <span className="min-w-0 truncate text-color_text_sec">
                                  {game?.title ?? row.playComboId ?? `#${row.gameId}`}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => restoreDismissed(row)}
                                  className="shrink-0 rounded-md border border-border_detail px-2 py-1 text-xs text-color_text hover:bg-color_hover"
                                >
                                  {t('gamif.family.restore')}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
      <QrScanner
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onDetected={onScanDetected}
      />
    </>
  );
}

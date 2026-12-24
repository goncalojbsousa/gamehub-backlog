'use client';

/**
 * C3 · `/friends/[id]` and `/family/[id]`: the group is a planet (S1 · design v5 N4, N5).
 *
 * Top (H1 · Hành trình, tài liệu 23 mục 4a): the group's Earth (HD picture, "Xem 3D" on a
 * device that can carry it) and decorations beside the journey hub — the ten stages, the one
 * challenge open now with its XP and target, one big "Play to give XP" button, the collection
 * and the way to the Solar System; then the weekly goal, the group streak, who gave what this
 * week (no ranks: nobody is last). No coordinates and no theme name any more (H6). The H3
 * moment plays here once per member after a stage completes.
 * Family groups: a parent first sees the parents' room (each child's minutes and day limit, what is always on).
 * Below, as before: invites with QR, the family panel, my settings and leaving; plus the
 * planet settings (owner and deputies) and the planet log (everyone).
 * Layout (skill game9k-screen-space): a phone gets one column, planet and "play" first,
 * the rarely used parts folded; a laptop gets the whole width — the planet beside the goal,
 * streak and story, then the invite; a side column with who gave, the log and my settings.
 * "Xưởng hành tinh" (/friends/[id]/planet) opens from beside the planet. A reached weekly goal is
 * one short line (no level-up screen since H1); the settings load only when needed. No chat and, among friends, no play time.
 */

import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import QrCode from '@/src/components/qr-code';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { BoardRow } from '@/src/lib/friends/server';
import type { PlanetView } from '@/src/lib/friends/planet';
import type { GroupKind } from '@/src/lib/friends/rules';
import { PlanetStage } from '@/src/components/planet/planet-stage';
import { PlanetMenus, usePlanetMenuData } from '@/src/components/planet/planet-menus';
import { DockIcon, DockTip } from '@/src/components/planet/dock-icons';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { PLANET_THEMES, groupPlanetTheme } from '@/src/lib/planet/themes';
import { DECORATION_ICON } from '@/src/lib/friends/planet-rewards';
import { GoalBar } from '@/src/components/group/planet-bits';
import { JourneyPanel } from '@/src/components/journey/hub/journey-panel';
import { AstroGroupCard } from '@/src/components/astro/astro-group-card';
import { LoveSeasonGroupCard } from '@/src/components/love-season/group-card';
import { MomentHost } from '@/src/components/journey/hub/moment-host';
import { useJourney } from '@/src/components/journey/hub/use-journey';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { PlanetLog } from '@/src/components/group/planet-log';
import { StoryEntry } from '@/src/components/story/story-entry';
import { StoryLanterns } from '@/src/components/story/story-lanterns';
import { FamilyPanel } from '../../family/family-panel';
import { ParentRoom } from '../../family/parent-room';
import { useFamily } from '../../family/use-family';
import { MomentRow, MomentSettings, useGroupMoments } from '@/src/components/moments/group-moments';
import { BASE, SignInNeeded, TITLE, api, card, input, primary, secondary, useFriendsError } from '../friends-shared';

const PlanetSettings = dynamic(() => import('@/src/components/group/planet-settings'), { ssr: false });
// Hộ chiếu Game9K (doc 132): the passports members posted here.
const GroupPassportRow = dynamic(() => import('@/src/components/year-passport/group-row'), { ssr: false });

interface Invite {
    id: string;
    code: string;
    uses: number;
    maxUses: number;
    expiresAt: string;
    canRevoke: boolean;
}
interface Board {
    id: string;
    name: string;
    kind: GroupKind;
    weekStart: string;
    rows: BoardRow[];
    /** The group's one live code, the same for every member; null when there is none. */
    invite: Invite | null;
    planet: PlanetView;
}

const LEVEL_SEEN = (id: string) => `game9k.planetSeen.${id}`;
/** A level-up older than this is not celebrated any more. */
const CELEBRATE_MS = 14 * 86_400_000;

export function GroupView({ id, kind = 'FRIENDS' }: { id: string; kind?: GroupKind }) {
    const { t, locale } = useLanguage();
    const { status } = useSession();
    const router = useRouter();
    const errorText = useFriendsError();
    const [board, setBoard] = useState<Board | null>(null);
    const [missing, setMissing] = useState(false);
    const [nickname, setNickname] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);
    const [born, setBorn] = useState(false);
    const [celebrate, setCelebrate] = useState(false);
    const journey = useJourney({ kind: 'group', id });
    // Every menu of the planet, with its padlock (planet-menus.tsx); "Xem 3D" can open from a menu.
    const menuData = usePlanetMenuData(id);
    const [view3d, setView3d] = useState(false);
    const [can3d, setCan3d] = useState(false);
    useEffect(() => setCan3d(canRender3d()), []);
    // Family groups: one load for the parents' room (top) and the family panel (side column).
    const family = useFamily(id, status === 'authenticated' && kind === 'FAMILY');
    // Khoảnh khắc Game9K (doc 48): waiting moments, what I sent, my two settings.
    const moments = useGroupMoments(id, status === 'authenticated');

    const load = useCallback(async () => {
        const r = await api<Board>(`/api/friends/${id}`);
        if (r.ok) {
            setBoard(r.data);
            // An address kept from before the two menus were split.
            if (r.data.kind !== kind) router.replace(`${BASE[r.data.kind]}/${id}`);
            setNickname((n) => n || r.data.rows.find((x) => x.me)?.nickname || '');
        } else if (r.status === 404 || r.status === 400) setMissing(true);
    }, [id, kind, router]);

    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    // N3: just created → "your planet is born" card, once.
    useEffect(() => {
        if (new URLSearchParams(window.location.search).get('born') === '1') {
            setBorn(true);
            router.replace(`${BASE[kind]}/${id}`, { scroll: false });
        }
    }, [id, kind, router]);

    // N7: a level this device has not celebrated yet.
    const last = board?.planet.lastLevelUp ?? null;
    useEffect(() => {
        if (!last) return;
        const seen = Number(localStorage.getItem(LEVEL_SEEN(id)) ?? 0);
        if (seen >= last.level) return;
        if (Date.now() - Date.parse(last.reachedAt) > CELEBRATE_MS) localStorage.setItem(LEVEL_SEEN(id), String(last.level));
        else setCelebrate(true);
    }, [id, last]);

    if (status === 'loading') return null;
    if (status !== 'authenticated') {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-6">
                <SignInNeeded next={`${BASE[kind]}/${id}`} />
            </div>
        );
    }
    if (missing) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-6">
                <p className="text-color_text">{t('friends.err.notMember')}</p>
                <Link href={BASE[kind]} className={`${secondary} mt-4 inline-block`}>{t(TITLE[kind])}</Link>
            </div>
        );
    }
    if (!board) return null;

    const planet = board.planet;
    const me = board.rows.find((r) => r.me);
    const owner = me?.role === 'OWNER';
    const editor = owner || me?.role === 'DEPUTY';
    const live = board.invite;
    const joinUrl = live ? `${window.location.origin}${BASE[board.kind]}?code=${live.code}` : '';
    const time = (iso: string) => new Date(iso).toLocaleString(locale, { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' });
    const fmt = (n: number) => n.toLocaleString(locale);
    // H1: the group's planet is the Earth, for every group (tài liệu 23, mục 4a).
    const theme = PLANET_THEMES.find((x) => x.id === 'earth') ?? groupPlanetTheme(board.id);
    const maxGiven = Math.max(1, ...board.rows.map((r) => r.given ?? 0));
    const week = planet.week;
    const pct = Math.min(100, Math.round((week.xp / Math.max(1, week.goal)) * 100));

    const run = async (fn: () => Promise<{ ok: boolean; data: { code?: string } }>) => {
        setBusy(true);
        setMessage(null);
        const r = await fn();
        setBusy(false);
        if (!r.ok) setMessage(errorText(r.data.code));
        await load();
        return r.ok;
    };

    const invite = async () => {
        setBusy(true);
        setMessage(null);
        const r = await api<Invite>(`/api/friends/${id}/invites`, { method: 'POST' });
        setBusy(false);
        if (!r.ok) return setMessage(errorText(r.data.code));
        setCopied(false);
        await load();
    };

    const leave = async () => {
        if (!window.confirm(t(board.rows.length === 1 ? 'friends.leaveLast' : owner ? 'friends.leaveOwner' : 'friends.leaveAsk'))) return;
        const r = await api(`/api/friends/${id}/leave`, { method: 'POST' });
        if (r.ok) router.push(BASE[kind]);
        else setMessage(errorText(r.data.code));
    };

    const closeCelebration = () => {
        if (last) localStorage.setItem(LEVEL_SEEN(id), String(last.level));
        setCelebrate(false);
    };

    const goToInvite = () => document.getElementById('fr-invite')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-3 sm:py-5 lg:px-6 2xl:px-8">
            <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Link
                    href={BASE[kind]}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text_sec shadow-sm hover:bg-color_hover hover:text-color_text"
                >
                    <span aria-hidden="true">←</span>
                    <span className="max-sm:sr-only">{t(TITLE[kind])}</span>
                </Link>
                <h1 className="font-display min-w-0 flex-1 break-words text-2xl font-semibold text-color_text sm:flex-none sm:text-3xl">{board.name}</h1>
                <p className="hidden flex-wrap items-center gap-1.5 text-xs text-color_text_sec sm:flex">
                    <span className="rounded-lg border border-border_detail bg-color_sec px-2 py-1 tabular-nums">👥 {t('friends.members', { n: board.rows.length })}</span>
                    {/* H1: the stage, not the old weekly level (it no longer opens anything). */}
                    {journey.data ? (
                        <span className="rounded-lg border border-color_accent/40 bg-color_accent/10 px-2 py-1 font-semibold tabular-nums text-color_accent">
                            🚀 {t('j3.hub.stageOf', { n: Math.min(journey.data.done + 1, STAGE_COUNT), total: STAGE_COUNT })}
                        </span>
                    ) : null}
                </p>
            </header>

            {born ? (
                <section aria-live="polite" className="terra-panel mt-4 rounded-2xl border border-violet-400/40 bg-color_sec p-4">
                    <p className="font-semibold text-color_text">{t('j3.born', { name: board.name })}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" className={primary} onClick={goToInvite}>{t('s1.bornInvite')}</button>
                        <button type="button" className="px-2 text-sm text-color_text_sec hover:underline" onClick={() => setBorn(false)}>{t('planet.close')}</button>
                    </div>
                </section>
            ) : null}

            {/* A weekly goal reached: one short line, once on this device; no levels, no full screen. */}
            {celebrate ? (
                <p role="status" className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-color_accent/40 bg-color_accent/10 px-4 py-2 text-sm text-color_accent">
                    <span>
                        <span aria-hidden>🎉 </span>
                        {t('j3.week.done')}
                    </span>
                    <button type="button" className="min-h-11 flex-none px-2 text-color_text_sec hover:underline" onClick={closeCelebration}>
                        {t('planet.close')}
                    </button>
                </p>
            ) : null}

            {/* Family groups: a parent sees the children first (parents' room), then the planet. */}
            {board.kind === 'FAMILY' ? <ParentRoom family={family} onInvite={goToInvite} /> : null}

            {/*
              Phone: one column, in the order players need (planet → goal + play → streak → who gave → story → invite → the rest).
              Laptop: the main column (planet beside goal/streak/story, then family, invite and settings) and a side
              column (who gave, log, my settings). The two wrappers are `contents` below lg, so `order-*` sorts
              their blocks into one list on a phone; from lg they are real columns and the order classes do nothing.
            */}
            {/* Phone: first, before the planet; laptop: at the top of the side column (below). */}
            <MomentRow groupId={id} data={moments.data} reload={moments.reload} deepLink className="mt-4 lg:hidden" />

            <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="contents lg:block">
                    <div className="order-1 mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-start">
                        <div className="min-w-0">
                            {/* The picture is 4:3 on a phone (goal and "play" reach the first screen), 16:10 on a tablet, 4:3 again on a laptop. Not sticky: that would trap the full-screen 3D view below the page. */}
                            <div className="relative xl:[&_figure>img]:aspect-[4/3]">
                                <PlanetStage
                                    theme={theme}
                                    groupName={board.name}
                                    menus={{ groupId: board.id, data: menuData, ship: journey.data }}
                                    view3d={view3d}
                                    onView3d={setView3d}
                                />
                                <StoryLanterns groupId={board.id} />
                            </div>
                            <div className="mt-3">
                                <PlanetMenus
                                    groupId={board.id}
                                    data={menuData}
                                    ship={journey.data}
                                    variant="page"
                                    onOpen3d={can3d ? () => setView3d(true) : undefined}
                                    extra={
                                        <>
                                            <Link
                                                href={`/friends/${board.id}/planet`}
                                                prefetch={false}
                                                aria-label={t('group.workshop')}
                                                className="group relative inline-flex h-11 flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-border_detail bg-background px-3 text-xs font-semibold text-color_text transition-all hover:bg-color_hover active:scale-95 sm:w-11 sm:px-0"
                                            >
                                                <DockIcon name="workshop" className="h-4 w-4 text-color_accent" />
                                                <span className="sm:sr-only">{t('group.workshop')}</span>
                                                <DockTip side="top" label={t('group.workshop')} text={t('pmenu.tip.workshop')} />
                                            </Link>
                                            {board.kind === 'FRIENDS' ? (
                                                <Link
                                                    href="/universe"
                                                    aria-label={t('universe.title')}
                                                    className="group relative inline-flex h-11 flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-border_detail bg-background px-3 text-xs font-semibold text-color_text transition-all hover:bg-color_hover active:scale-95 sm:w-11 sm:px-0"
                                                >
                                                    <DockIcon name="map" className="h-4 w-4 text-color_accent" />
                                                    <span className="sm:sr-only">{t('universe.title')}</span>
                                                    <DockTip side="top" label={t('universe.title')} text={t('pmenu.tip.map')} />
                                                </Link>
                                            ) : null}
                                        </>
                                    }
                                />
                            </div>
                            <section aria-labelledby="fr-decor" className="mt-2.5">
                                <h2 id="fr-decor" className="sr-only">{t('s1.decorTitle')}</h2>
                                {planet.decorations.length ? (
                                    <ul className="flex flex-wrap gap-2">
                                        {planet.decorations.map((d) => (
                                            <li key={d.level} className="flex items-center gap-1.5 rounded-lg border border-border_detail bg-color_sec px-2.5 py-1 text-xs font-medium text-color_text">
                                                <span aria-hidden>{DECORATION_ICON[d.id]}</span>
                                                {d.sparkling ? t('s1.decorSparkling', { name: t(`s1.decor.${d.id}` as TranslationKey) }) : t(`s1.decor.${d.id}` as TranslationKey)}
                                            </li>
                                        ))}
                                    </ul>
                                ) : null}
                            </section>
                        </div>

                        <div className="grid min-w-0 gap-4 *:mt-0 sm:grid-cols-2 xl:grid-cols-1">
                            {journey.data ? (
                                <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                                    <JourneyPanel data={journey.data} base={`/friends/${board.id}`} passportHref={`/friends/${board.id}/journey#passport`} />
                                </div>
                            ) : null}
                            <section aria-labelledby="fr-goal" className={card}>
                                <div className="flex items-center gap-4">
                                    <svg viewBox="0 0 36 36" className="h-16 w-16 flex-none -rotate-90 sm:h-20 sm:w-20" aria-hidden>
                                        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="3.5" className="stroke-color_hover" />
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r="15.9"
                                            fill="none"
                                            strokeWidth="3.5"
                                            strokeLinecap="round"
                                            strokeDasharray={`${pct} 100`}
                                            pathLength={100}
                                            className="stroke-color_accent transition-[stroke-dasharray] duration-700 motion-reduce:transition-none"
                                        />
                                        <text x="18" y="18" transform="rotate(90 18 18)" textAnchor="middle" dominantBaseline="central" className="fill-color_text text-[9px] font-bold">
                                            {pct}%
                                        </text>
                                    </svg>
                                    <div className="min-w-0">
                                        <h2 id="fr-goal" className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('s1.goalTitle')}</h2>
                                        <p className="mt-1 text-xl font-bold tabular-nums text-color_text">{t('s1.weekXp', { xp: fmt(week.xp), goal: fmt(week.goal) })}</p>
                                        <p className="mt-1 text-sm text-color_text_sec">
                                            {week.reached ? t('j3.week.done') : t('j3.week.left', { days: week.daysLeft })}
                                        </p>
                                    </div>
                                </div>
                                {/* The journey hub carries the one big "play" button; without it (still loading or failed) it stays here. */}
                                {journey.data ? null : (
                                    <Link
                                        href="/daily"
                                        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-base font-bold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                                    >
                                        <span aria-hidden>▶</span> {t('s1.playCta')}
                                    </Link>
                                )}
                                <p className="mt-2 text-xs text-color_text_sec">{t('s1.goalRule')}</p>
                            </section>

                            <section aria-labelledby="fr-streak" className={card}>
                                <div className="flex items-baseline justify-between gap-3">
                                    <h2 id="fr-streak" className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('s1.streakTitle')}</h2>
                                    <p className="text-lg font-bold text-color_text">🔥 {t('s1.streakDays', { n: planet.streak.days })}</p>
                                </div>
                                <p className="mt-1 text-sm text-color_text">
                                    {planet.streak.keptToday ? t('s1.streakKept') : t('s1.streakToday', { played: planet.streak.playedToday, need: planet.streak.need })}
                                </p>
                                <p className="mt-1 text-xs text-color_text_sec">
                                    {t('s1.streakRule')} {planet.streak.restUsed ? t('s1.restUsed') : t('s1.restFree')}
                                </p>
                            </section>

                            <div className="min-w-0 *:mt-0 sm:col-span-2 xl:col-span-1">
                                <StoryEntry groupId={board.id} />
                            </div>
                            {/* A1–A5: where the ship really is, the next sky appointments, today's boost. After the goal and play button. */}
                            <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                                <AstroGroupCard groupId={board.id} current={journey.data?.current ?? null} known={Boolean(journey.data)} />
                            </div>
                            {/* "Mùa Giáng Sinh" (18/12 → 17/01): the group's chapters and this week's number. */}
                            <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                                <LoveSeasonGroupCard groupId={board.id} />
                            </div>
                        </div>
                    </div>

                    <section aria-labelledby="fr-invite-title" id="fr-invite" className={`${card} order-4 mt-4 scroll-mt-24 sm:flex sm:items-start sm:gap-6`}>
                        <div className="min-w-0 sm:flex-1">
                            <h2 id="fr-invite-title" className="font-display text-lg font-semibold text-color_text">{t('friends.inviteTitle')}</h2>
                            <p className="mt-1 text-sm text-color_text_sec">{t('friends.inviteRule')}</p>
                        </div>
                        {live ? (
                            <div className="mt-3 flex items-start gap-4 sm:mt-0 sm:flex-none">
                                <QrCode value={joinUrl} size={120} label={t('friends.qrLabel')} className="flex-none rounded-xl border border-border_detail bg-white p-1.5" />
                                <div className="min-w-0">
                                    <p data-clarity-mask="true" className="inline-block break-all rounded-lg border border-dashed border-border_detail bg-color_hover px-2.5 py-1 font-mono text-2xl font-bold tracking-[0.2em] text-color_text">{live.code}</p>
                                    <p className="mt-1 text-xs text-color_text_sec">{t('friends.inviteLine', { used: live.uses, max: live.maxUses, time: time(live.expiresAt) })}</p>
                                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                                        <button
                                            type="button"
                                            className={`${secondary} min-h-11`}
                                            onClick={() => void navigator.clipboard?.writeText(joinUrl).then(() => setCopied(true))}
                                        >
                                            {copied ? t('sheet.copied') : t('friends.copyLink')}
                                        </button>
                                        {live.canRevoke ? (
                                            <button
                                                type="button"
                                                className="min-h-11 text-sm text-red-600 hover:underline"
                                                disabled={busy}
                                                onClick={() => void run(() => api(`/api/friends/invites/${live.id}`, { method: 'DELETE' }))}
                                            >
                                                {t('friends.revoke')}
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button type="button" className={`${primary} mt-3 min-h-11 sm:mt-0 sm:flex-none`} disabled={busy || board.rows.length >= 50} onClick={() => void invite()}>
                                {t('friends.newCode')}
                            </button>
                        )}
                    </section>

                    {editor ? (
                        <div className="order-6 min-w-0">
                            <PlanetSettings groupId={id} kind={board.kind} owner={owner} planet={planet} onChanged={load} busy={busy} />
                        </div>
                    ) : null}
                </div>

                <aside aria-label={t(TITLE[kind])} className="contents lg:block lg:min-w-0">
                    <div className="hidden lg:block">
                        <MomentRow groupId={id} data={moments.data} reload={moments.reload} className="mt-4" />
                    </div>
                    <section aria-labelledby="fr-board" className={`${card} order-2 mt-4`}>
                        <div className="flex items-baseline justify-between gap-3">
                            <h2 id="fr-board" className="font-display text-lg font-semibold text-color_text">{t('s1.givenTitle')}</h2>
                            <span className="text-xs text-color_text_sec">{t('friends.weekNote')}</span>
                        </div>
                        <ul className="mt-1 divide-y divide-border_detail">
                            {board.rows.map((r, i) => (
                                <li key={`${r.nickname}-${i}`} className="py-2.5">
                                    <div className="flex items-center gap-3">
                                        <span aria-hidden className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-color_accent/30 bg-color_accent/10 text-sm font-semibold text-color_accent">
                                            {r.nickname.slice(0, 1).toUpperCase()}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-baseline justify-between gap-2">
                                                <span className={`truncate text-color_text ${r.me ? 'font-semibold' : ''}`}>
                                                    {r.nickname}
                                                    {r.role === 'OWNER' ? <span className="ml-2 text-xs font-normal text-color_text_sec">{t('friends.owner')}</span> : null}
                                                    {r.role === 'DEPUTY' ? <span className="ml-2 text-xs font-normal text-color_text_sec">{t('s1.deputy')}</span> : null}
                                                    {r.me ? <span className="ml-2 text-xs font-normal text-color_text_sec">({t('friends.you')})</span> : null}
                                                </span>
                                                <span className="flex-none text-sm font-semibold tabular-nums text-color_text">{r.given === null ? '' : `${fmt(r.given)} XP`}</span>
                                            </span>
                                            {r.given !== null ? <GoalBar xp={r.given} goal={maxGiven} label={r.nickname} className="mt-1 h-1.5" /> : null}
                                        </span>
                                    </div>
                                    {r.email ? <p className="ml-11 truncate text-xs text-color_text_sec">{r.email}</p> : null}
                                    <p className="ml-11 truncate text-xs text-color_text_sec">
                                        {r.paused && !r.me
                                            ? t('friends.pausedOther')
                                            : [
                                                  r.streak ? t('friends.streak', { n: r.streak }) : null,
                                                  r.pinned ? t('friends.pinned', { game: r.pinned.title, score: r.pinned.score.toLocaleString(locale) }) : null,
                                              ]
                                                  .filter(Boolean)
                                                  .join(' · ')}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Family: the children's time, games sent and the parents sit beside the planet, so both columns end together. */}
                    {board.kind === 'FAMILY' ? (
                        <div className="order-3 min-w-0">
                            <FamilyPanel family={family} />
                        </div>
                    ) : null}
                    <div className="order-3 min-w-0">
                        <GroupPassportRow groupId={id} className="mt-4" />
                    </div>
                    <div className="order-4 min-w-0">
                        <PlanetLog groupId={id} />
                    </div>

                    <details aria-labelledby="fr-me" className={`${card} group order-7 mt-4`}>
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                            <h2 id="fr-me" className="font-semibold text-color_text">{t('friends.mySettings')}</h2>
                            <span aria-hidden className="text-color_text_sec transition-transform group-open:rotate-90">▸</span>
                        </summary>
                        <label htmlFor="fr-nick2" className="mt-2 block text-sm text-color_text">{t('friends.nickname')}</label>
                        <div className="mt-1 flex gap-2">
                            <input id="fr-nick2" data-clarity-mask="true" className={`${input} min-w-0 flex-1`} maxLength={24} value={nickname} onChange={(e) => setNickname(e.target.value)} />
                            <button type="button" className={secondary} disabled={busy || !nickname.trim() || nickname === me?.nickname} onClick={() => void run(() => api(`/api/friends/${id}`, { method: 'PATCH', body: JSON.stringify({ nickname }) }))}>
                                {t('age.save')}
                            </button>
                        </div>
                        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm text-color_text">
                            <input
                                type="checkbox"
                                checked={Boolean(me?.paused)}
                                disabled={busy}
                                onChange={(e) => void run(() => api(`/api/friends/${id}`, { method: 'PATCH', body: JSON.stringify({ sharePaused: e.target.checked }) }))}
                            />
                            {t('friends.pauseLabel')}
                        </label>
                        <MomentSettings groupId={id} data={moments.data} reload={moments.reload} />
                        <button type="button" className="mt-2 min-h-11 text-sm text-red-600 hover:underline" onClick={() => void leave()}>
                            {t('friends.leave')}
                        </button>
                    </details>
                </aside>
            </div>

            {message ? <p role="alert" className="mt-4 text-sm text-red-600">{message}</p> : null}

            {/* H3: completing a stage is the one full-screen celebration. */}
            {journey.data ? <MomentHost data={journey.data} base={`/friends/${board.id}`} markSeen={journey.markSeen} /> : null}
        </div>
    );
}

'use client';

/**
 * Bảng xếp hạng of one game, beside the game on laptops and folded under it on
 * phones (play-game-frame.tsx). Loaded after the page is up, never over the
 * game, never opened by itself while playing (P2).
 *
 * "Nhóm của tôi" comes first, then "Toàn Game9K". The player's own row always
 * shows, with the gap to the row above, the Journey zone (Trái Đất … Mặt
 * Trời) and "vượt chính mình" (last week against this week). Chip cheers only
 * when the player moved up a zone; nothing is ever said when someone passes.
 */

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { TranslationKey } from '@/src/constants/i18n/vi';
import {
    PAGE_SIZE,
    gapTo,
    nextZone,
    selfLine,
    topShare,
    zoneCheer,
    zoneId,
    zoneOf,
    type BoardData,
    type BoardRow,
    type NameStatus,
    type Period,
    type Scope,
    type ScoreOrder,
} from '@/src/lib/leaderboard/rules';
import { ZONE_EMOJI } from './zone-emoji';

const PERIOD_KEY: Record<Period, TranslationKey> = { day: 'lb.period.day', week: 'lb.period.week', all: 'lb.period.all' };
const NAME_KEY: Record<Exclude<NameStatus, 'shown' | 'off'>, TranslationKey> = {
    guest: 'lb.name.guest',
    minor: 'lb.name.minor',
    private: 'lb.name.private',
    family: 'lb.name.family',
    noUsername: 'lb.name.noUsername',
    noAge: 'lb.name.noAge',
};
const MEDAL = ['🥇', '🥈', '🥉'];

const tab = (on: boolean) =>
    `inline-flex min-h-11 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-lg px-1.5 text-sm font-semibold lg:text-xs 2xl:text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text ${
        on ? 'bg-color_reverse text-color_main' : 'text-color_text hover:bg-color_hover'
    }`;
const chip = (on: boolean) =>
    `inline-flex min-h-9 items-center rounded-full px-3 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text ${
        on ? 'bg-color_accent text-white dark:text-background' : 'border border-border_detail text-color_text hover:bg-color_hover'
    }`;

export interface BoardPanelProps {
    game: string;
    order: ScoreOrder;
    /** Changes after each synced round: the board reads again, quietly. */
    refreshKey?: string | number;
    /** Bumped by "Xem bảng" on the result card: back to today. */
    openSignal?: number;
    /** "Thách bạn" from the group tab when the player has no group. */
    onChallenge?: () => void;
    signInHref?: string;
    /** Inside the phone fold: the fold's summary is the title and the frame. */
    bare?: boolean;
}

export function BoardPanel({ game, order, refreshKey, openSignal, onChallenge, signInHref = '/auth/signin', bare = false }: BoardPanelProps) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const signedIn = identity?.kind === 'account';
    const [scope, setScope] = useState<Scope>(signedIn ? 'group' : 'global');
    const [period, setPeriod] = useState<Period>('day');
    const [data, setData] = useState<BoardData | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [moreBusy, setMoreBusy] = useState(false);
    const [cheer, setCheer] = useState<number | null>(null);
    const [autoScoped, setAutoScoped] = useState(false);
    const [chosen, setChosen] = useState(false);
    // The identity is read from the device after the first render: a signed-in player starts on "Nhóm của tôi".
    useEffect(() => {
        if (!chosen && signedIn) setScope('group');
    }, [signedIn, chosen]);
    const fmt = useCallback((n: number) => n.toLocaleString(locale), [locale]);

    useEffect(() => {
        if (openSignal) setPeriod('day');
    }, [openSignal]);

    const headers = useMemo(() => (identity && !identity.ephemeral ? authHeaders(identity) : undefined), [identity]);
    const url = useCallback(
        (offset: number) => `/api/leaderboard/${encodeURIComponent(game)}?scope=${scope}&period=${period}&offset=${offset}&limit=${PAGE_SIZE}`,
        [game, scope, period]
    );

    useEffect(() => {
        let cancelled = false;
        setFailed(false);
        fetch(url(0), { headers, credentials: 'same-origin', cache: 'no-store' })
            .then((res) => (res.ok ? (res.json() as Promise<BoardData>) : Promise.reject(new Error(String(res.status)))))
            .then((next) => {
                if (cancelled) return;
                // A signed-in player without a group lands on the global board once; the group tab stays first.
                if (next.scope === 'group' && next.groups === 0 && !autoScoped) {
                    setAutoScoped(true);
                    setScope('global');
                    return;
                }
                setData(next);
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });
        return () => {
            cancelled = true;
        };
        // autoScoped only guards the first switch.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [url, headers, refreshKey, attempt]);

    // Chip: only when the zone went up since the player last saw this board.
    const me = data && data.scope === scope && data.period === period ? data.me : null;
    const total = data?.total ?? 0;
    const myZone = me ? zoneOf(me.rank, total) : null;
    useEffect(() => {
        if (!myZone || scope !== 'global') return;
        const key = `g9k-lb-zone:${game}:${period}`;
        try {
            const before = localStorage.getItem(key);
            setCheer(zoneCheer(before === null ? null : Number(before), myZone));
            localStorage.setItem(key, String(myZone));
        } catch {
            /* private mode: no cheer */
        }
    }, [myZone, game, period, scope]);

    const loadMore = () => {
        if (!data || moreBusy) return;
        setMoreBusy(true);
        fetch(url(data.rows.length), { headers, credentials: 'same-origin', cache: 'no-store' })
            .then((res) => (res.ok ? (res.json() as Promise<BoardData>) : null))
            .then((next) => {
                if (next) setData((d) => (d ? { ...d, rows: [...d.rows, ...next.rows.filter((r) => !d.rows.some((o) => o.pos === r.pos))], hasMore: next.hasMore } : d));
            })
            .catch(() => undefined)
            .finally(() => setMoreBusy(false));
    };

    const shown = data && data.scope === scope && data.period === period ? data : null;
    const nameOf = (r: BoardRow) => (r.me ? `${t('lb.you')}${r.name ? ` (${r.name})` : ''}` : r.name ?? t('lb.anon', { tag: r.tag ?? '' }));
    const zoneName = (z: number) => t(`j3.stage.${zoneId(z)}` as TranslationKey);

    const row = (r: BoardRow) => (
        <li
            key={`${r.pos}-${r.me ? 'me' : ''}`}
            data-testid={r.me ? 'lb-me' : 'lb-row'}
            className={`flex min-h-10 items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${r.me ? 'bg-color_accent/15 font-semibold ring-1 ring-color_accent' : ''}`}
        >
            <span className="w-8 shrink-0 text-center tabular-nums text-color_text_sec">{r.rank <= 3 ? <span aria-label={`#${r.rank}`}>{MEDAL[r.rank - 1]}</span> : r.rank}</span>
            <span className="min-w-0 flex-1 truncate text-color_text">
                {r.href && !r.me ? (
                    <Link href={r.href} className="hover:underline">
                        {nameOf(r)}
                    </Link>
                ) : (
                    nameOf(r)
                )}
            </span>
            <span className="shrink-0 tabular-nums font-semibold text-color_text">{order === 'ASC' ? fmt(r.score) : t('lb.page.points', { n: fmt(r.score) })}</span>
        </li>
    );

    const meInPage = shown?.me ? shown.rows.some((r) => r.me) : false;
    const edges = useMemo(() => new Map(shown?.edges ?? []), [shown]);
    const next = shown?.me ? nextZone(order, shown.me, shown.total, edges) : null;
    // The gap to the row above, unless the next zone line already says the same.
    const gapAbove = shown?.me && shown.above && shown.above.rank < shown.me.rank && next?.score !== shown.above.score ? gapTo(order, shown.me.score, shown.above.score) : 0;
    const percent = shown?.me ? topShare(shown.me.rank, shown.total) : null;
    const self = shown?.self ? selfLine(order, shown.self.lastWeek, shown.self.thisWeek) : null;

    return (
        <section aria-label={t('lb.title')} data-testid="leaderboard" className={bare ? 'px-3 pb-3' : 'rounded-xl border border-border_detail bg-color_sec p-3'}>
            {bare ? null : (
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-color_text">🏆 {t('lb.title')}</h2>
                    <Link href="/leaderboard" className="inline-flex min-h-11 items-center text-xs font-medium text-color_text_sec hover:text-color_text">
                        {t('lb.seeAll')}
                    </Link>
                </div>
            )}

            {/* Friends and family first, then everyone. */}
            <div role="tablist" aria-label={t('lb.title')} className="mt-1 flex gap-1 rounded-xl bg-color_main p-1">
                {(['group', 'global'] as const).map((s) => (
                    <button key={s} type="button" role="tab" aria-selected={scope === s} onClick={() => {
                        setChosen(true);
                        setScope(s);
                    }} className={tab(scope === s)}>
                        {s === 'group' ? `👥 ${t('lb.scope.group')}` : `🌏 ${t('lb.scope.global')}`}
                    </button>
                ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
                {(['day', 'week', 'all'] as const).map((p) => (
                    <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)} className={chip(period === p)}>
                        {t(PERIOD_KEY[p])}
                    </button>
                ))}
            </div>

            {failed ? (
                <div className="mt-3 text-sm text-color_text_sec">
                    {t('lb.error')}{' '}
                    <button type="button" onClick={() => setAttempt((n) => n + 1)} className="inline-flex min-h-11 items-center font-semibold text-color_text underline underline-offset-4">
                        {t('lb.retry')}
                    </button>
                </div>
            ) : !shown ? (
                <div role="status" className="mt-3 space-y-2" aria-label={t('lb.loading')}>
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="h-8 animate-pulse rounded-lg bg-color_main motion-reduce:animate-none" />
                    ))}
                </div>
            ) : scope === 'group' && !shown.groups ? (
                <GroupInvite signedIn={signedIn} onChallenge={onChallenge} signInHref={signInHref} />
            ) : (
                <>
                    {shown.me ? (
                        <div data-testid="lb-standing" className="mt-3 rounded-lg bg-color_main p-3">
                            <p className="text-sm font-semibold text-color_text">
                                {t('lb.standing', { rank: fmt(shown.me.rank), total: fmt(shown.total) })}
                                {percent !== null ? <span className="font-normal text-color_text_sec"> · {t('lb.top', { n: percent })}</span> : null}
                            </p>
                            <ZoneBar zone={zoneOf(shown.me.rank, shown.total)} label={t('lb.zoneLine', { zone: zoneName(zoneOf(shown.me.rank, shown.total)) })} />
                            {cheer !== null && scope === 'global' ? (
                                <p data-testid="lb-cheer" className="mt-1 text-xs font-medium text-color_success">
                                    {t('lb.chip', { zone: zoneName(cheer) })}
                                </p>
                            ) : null}
                            {next ? (
                                <p className="mt-1 text-xs text-color_text_sec">{t(order === 'ASC' ? 'lb.nextLower' : 'lb.next', { n: fmt(next.gap), zone: zoneName(next.zone) })}</p>
                            ) : null}
                            {gapAbove > 0 && shown.above ? (
                                <p className="text-xs text-color_text_sec">{t(order === 'ASC' ? 'lb.gapLower' : 'lb.gap', { n: fmt(gapAbove), rank: fmt(shown.above.rank) })}</p>
                            ) : null}
                        </div>
                    ) : null}

                    {shown.rows.length === 0 ? (
                        <p className="mt-3 text-sm text-color_text_sec">{t(period === 'day' ? 'lb.empty.day' : 'lb.empty')}</p>
                    ) : (
                        <ol className="mt-2 space-y-0.5">
                            {shown.rows.map(row)}
                            {shown.me && !meInPage ? (
                                <>
                                    <li aria-hidden className="px-2 text-center text-xs text-color_text_sec">⋯</li>
                                    {shown.above && !shown.rows.some((r) => r.pos === shown.above!.pos) ? (
                                        <li className="flex min-h-10 items-center gap-2 px-2 py-1.5 text-sm text-color_text_sec">
                                            <span className="w-8 shrink-0 text-center tabular-nums">{shown.above.rank}</span>
                                            <span className="min-w-0 flex-1 truncate">{t('lb.rank', { rank: fmt(shown.above.rank) })}</span>
                                            <span className="shrink-0 tabular-nums">{fmt(shown.above.score)}</span>
                                        </li>
                                    ) : null}
                                    {row(shown.me)}
                                </>
                            ) : null}
                        </ol>
                    )}
                    {!shown.me && shown.rows.length > 0 ? <p className="mt-2 text-xs text-color_text_sec">{t('lb.notOnBoard')}</p> : null}
                    {shown.hasMore ? (
                        <button type="button" onClick={loadMore} disabled={moreBusy} className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border_detail text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50">
                            {t('lb.more')}
                        </button>
                    ) : null}
                    {scope === 'group' && shown.total < 2 ? <p className="mt-2 text-xs text-color_text_sec">{t('lb.group.alone')}</p> : null}
                </>
            )}

            {self ? (
                <div data-testid="lb-self" className="mt-3 border-t border-border_detail pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">💪 {t('lb.self.title')}</p>
                    <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
                        <p className="text-color_text_sec">
                            {t('lb.self.last')}: <span className="font-semibold tabular-nums text-color_text">{shown?.self?.lastWeek != null ? fmt(shown.self.lastWeek) : '—'}</span>
                        </p>
                        <p className="text-color_text_sec">
                            {t('lb.self.this')}: <span className="font-semibold tabular-nums text-color_text">{shown?.self?.thisWeek != null ? fmt(shown.self.thisWeek) : '—'}</span>
                        </p>
                    </div>
                    <p className={`mt-1 text-xs ${self.kind === 'beat' ? 'font-semibold text-color_success' : 'text-color_text_sec'}`}>
                        {self.kind === 'beat'
                            ? t('lb.self.beat', { n: fmt(self.delta) })
                            : self.kind === 'toward'
                              ? t('lb.self.toward', { n: fmt(self.gap) })
                              : t(`lb.self.${self.kind}` as TranslationKey)}
                    </p>
                </div>
            ) : null}

            {scope === 'global' && shown ? <NameNote status={shown.nameStatus} signedIn={signedIn} onChange={(s) => setData((d) => (d ? { ...d, nameStatus: s } : d))} /> : null}
            <p className="mt-2 text-[11px] leading-snug text-color_text_sec">{t('lb.rules')}</p>
            {bare ? (
                <Link href="/leaderboard" className="inline-flex min-h-11 items-center text-sm font-medium text-color_text hover:underline">
                    {t('lb.seeAll')}
                </Link>
            ) : null}
        </section>
    );
}

/** Ten zones in travel order, the player's one lit. Light: no image, no animation. */
function ZoneBar({ zone, label }: { zone: number; label: string }) {
    return (
        <div className="mt-2">
            <p className="text-sm text-color_text">
                <span aria-hidden>{ZONE_EMOJI[zone - 1]} </span>
                {label}
            </p>
            <div aria-hidden className="mt-1 grid grid-cols-10 gap-0.5">
                {ZONE_EMOJI.map((e, i) => (
                    <span key={e + i} className={`h-1.5 rounded-full ${i + 1 < zone ? 'bg-color_accent/40' : i + 1 === zone ? 'bg-color_accent' : 'bg-border_detail'}`} />
                ))}
            </div>
        </div>
    );
}

function GroupInvite({ signedIn, onChallenge, signInHref }: { signedIn: boolean; onChallenge?: () => void; signInHref: string }) {
    const { t } = useLanguage();
    return (
        <div data-testid="lb-group-invite" className="mt-3 rounded-lg bg-color_main p-3">
            <p className="text-sm text-color_text">{t(signedIn ? 'lb.group.none' : 'lb.group.guest')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
                <Link href={signedIn ? '/friends' : signInHref} className="inline-flex min-h-11 items-center rounded-full bg-color_reverse px-4 text-sm font-semibold text-color_main hover:opacity-90">
                    {t(signedIn ? 'lb.group.make' : 'lb.group.signIn')}
                </Link>
                {onChallenge ? (
                    <button type="button" onClick={onChallenge} className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover">
                        ⚔️ {t('lb.group.challenge')}
                    </button>
                ) : null}
            </div>
        </div>
    );
}

/** How my name shows on the global board, and the switch to hide or show it. */
function NameNote({ status, signedIn, onChange }: { status: NameStatus | null; signedIn: boolean; onChange: (s: NameStatus) => void }) {
    const { t } = useLanguage();
    const [busy, setBusy] = useState(false);
    const current: NameStatus = status ?? (signedIn ? 'private' : 'guest');
    const toggle = (show: boolean) => {
        setBusy(true);
        fetch('/api/leaderboard/name', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ show }) })
            .then((r) => (r.ok ? (r.json() as Promise<{ nameStatus: NameStatus }>) : null))
            .then((d) => d && onChange(d.nameStatus))
            .catch(() => undefined)
            .finally(() => setBusy(false));
    };
    if (current === 'shown' || current === 'off') {
        return (
            <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-color_text_sec">
                {t(current === 'shown' ? 'lb.name.shownShort' : 'lb.name.off')}
                <button type="button" disabled={busy} onClick={() => toggle(current !== 'shown')} className="inline-flex min-h-11 items-center font-semibold text-color_text underline underline-offset-4 disabled:opacity-50">
                    {t(current === 'shown' ? 'lb.name.hide' : 'lb.name.show')}
                </button>
            </p>
        );
    }
    return <p className="mt-3 text-xs text-color_text_sec">🛡️ {t(NAME_KEY[current])}</p>;
}

'use client';

/**
 * Khoảnh khắc Game9K on a group page (doc 48 §3.2, §3.6, §6): the row of moments waiting for me
 * (no red dot, no count), what I sent with a count of viewers and "Thu hồi", and my two settings
 * (receive moments here, the members I hid). With nothing to show, the row is not drawn at all.
 * The viewer is loaded on the first tap; `?moment={id}` opens one straight away (a shared link).
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/src/context/languageContext';
import type { GroupMoments, MomentGame } from '@/src/lib/moments/shared';

const MomentViewer = dynamic(() => import('./moment-viewer'), { ssr: false });

export function useGroupMoments(groupId: string, enabled: boolean) {
    const [data, setData] = useState<GroupMoments | null>(null);
    const reload = useCallback(async () => {
        try {
            const res = await fetch(`/api/friends/${groupId}/moments`, { credentials: 'same-origin', cache: 'no-store' });
            if (res.ok) setData((await res.json()) as GroupMoments);
        } catch {
            // The row is a bonus on this page: without it the group still works.
        }
    }, [groupId]);
    useEffect(() => {
        if (enabled) void reload();
    }, [enabled, reload]);
    return { data, reload };
}

const btn = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-40';

/**
 * The page draws the row twice (phone: above the planet; laptop: in the side column), one of them
 * hidden by CSS. `deepLink` marks the one that answers `?moment=`; the viewer goes to <body>
 * through a portal, so a hidden parent never hides it.
 */
export function MomentRow({ groupId, data, reload, deepLink = false, className = '' }: { groupId: string; data: GroupMoments | null; reload: () => Promise<void>; deepLink?: boolean; className?: string }) {
    const { t, locale } = useLanguage();
    const [open, setOpen] = useState<{ id: string; game: MomentGame | null } | null>(null);

    // A link to one moment (/friends/{id}?moment={momentId}) opens it at once, then the address is cleaned.
    useEffect(() => {
        if (!deepLink) return;
        const url = new URL(window.location.href);
        const id = url.searchParams.get('moment');
        if (id && /^[0-9a-f-]{36}$/i.test(id)) {
            setOpen({ id, game: null });
            url.searchParams.delete('moment');
            window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        }
    }, [deepLink]);

    const withdraw = async (id: string) => {
        await fetch(`/api/moments/${id}`, { method: 'DELETE', credentials: 'same-origin' });
        await reload();
    };

    const viewer = open ? createPortal(
        <MomentViewer
            id={open.id}
            game={open.game}
            editor={Boolean(data?.editor)}
            onClose={(changed) => {
                setOpen(null);
                if (changed) void reload();
            }}
        />,
        document.body
    ) : null;

    if (!data || (!data.inbox.length && !data.sent.length)) return viewer;
    const time = (iso: string) => new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

    return (
        <section aria-labelledby={`moments-${groupId}`} data-testid="moment-row" className={`rounded-lg border border-border_detail bg-color_sec p-4 ${className}`}>
            <h2 id={`moments-${groupId}`} className="font-display text-lg font-semibold text-color_text">
                {t('moment.rowTitle')}
            </h2>
            {data.inbox.length ? (
                <ul className="-mx-1 mt-2 flex gap-3 overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-3 lg:overflow-visible">
                    {data.inbox.map((m) => (
                        <li key={m.id} className="flex-none lg:flex-auto">
                            <button
                                type="button"
                                onClick={() => setOpen({ id: m.id, game: m.game })}
                                aria-label={t('moment.open', { name: m.nickname, game: m.game.title })}
                                className="flex w-20 flex-col items-center gap-1 rounded-xl p-1 text-center hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent lg:w-full"
                            >
                                <span className="block rounded-full bg-gradient-to-tr from-amber-400 to-color_accent p-[3px]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={m.game.image} alt="" width={64} height={64} loading="lazy" decoding="async" className="h-16 w-16 rounded-full border-2 border-color_sec object-cover lg:h-[4.5rem] lg:w-[4.5rem]" />
                                </span>
                                <span className="w-full truncate text-xs font-semibold text-color_text">{m.nickname}</span>
                                <span className="w-full truncate text-[11px] text-color_text_sec">{m.game.title}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-1 text-sm text-color_text_sec">{t('moment.empty')}</p>
            )}
            {data.sent.length ? (
                <div className="mt-3 border-t border-border_detail pt-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('moment.sentTitle')}</h3>
                    <ul className="mt-1 divide-y divide-border_detail">
                        {data.sent.map((s) => (
                            <li key={s.id} className="flex items-center gap-3 py-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={s.game.image} alt="" width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 flex-none rounded-lg object-cover" />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-color_text">{s.game.title}</span>
                                    <span className="block truncate text-xs text-color_text_sec">
                                        {t('moment.at', { time: time(s.createdAt) })} · {s.withdrawn ? t('moment.withdrawn') : t('moment.viewers', { n: s.viewers })}
                                    </span>
                                </span>
                                {s.withdrawn ? null : (
                                    <button type="button" className={btn} onClick={() => void withdraw(s.id)}>
                                        {t('moment.withdraw')}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
            {viewer}
        </section>
    );
}

/** In "Cài đặt của tôi": receive moments in this group, and the members whose moments I hid. */
export function MomentSettings({ groupId, data, reload }: { groupId: string; data: GroupMoments | null; reload: () => Promise<void> }) {
    const { t } = useLanguage();
    const [busy, setBusy] = useState(false);
    if (!data) return null;
    const call = async (url: string, init: RequestInit) => {
        setBusy(true);
        await fetch(url, { ...init, credentials: 'same-origin' }).catch(() => undefined);
        await reload();
        setBusy(false);
    };
    return (
        <div className="mt-4">
            <label className="flex min-h-11 items-center gap-3 text-sm text-color_text">
                <input
                    type="checkbox"
                    className="h-6 w-6 flex-none"
                    checked={!data.momentsOff}
                    disabled={busy}
                    onChange={(e) =>
                        void call(`/api/friends/${groupId}/moment-settings`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ momentsOff: !e.target.checked }),
                        })
                    }
                />
                {t('moment.receive')}
            </label>
            {data.mutes.length ? (
                <div className="mt-1">
                    <p className="text-xs font-semibold text-color_text_sec">{t('moment.mutedTitle')}</p>
                    <ul>
                        {data.mutes.map((m) => (
                            <li key={m.playerId} className="flex items-center justify-between gap-3 py-1">
                                <span className="min-w-0 truncate text-sm text-color_text">{m.nickname}</span>
                                <button type="button" disabled={busy} className={btn} onClick={() => void call(`/api/friends/${groupId}/moment-mutes/${m.playerId}`, { method: 'DELETE' })}>
                                    {t('moment.unmute')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}

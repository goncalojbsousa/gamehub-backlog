'use client';

/**
 * C3 · `/friends/[id]` and `/family/[id]`: this week's board (XP since Monday, streak, pinned
 * record), invites with QR, and my own settings (nickname, pause sharing, leave).
 * No chat and, among friends, no play time. A family group adds FamilyPanel.
 * Every group has a planet from the 3D Pocket World (PlanetStage), picked from its id until
 * groups choose their own.
 */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import QrCode from '@/src/components/qr-code';
import { useLanguage } from '@/src/context/languageContext';
import type { BoardRow } from '@/src/lib/friends/server';
import type { GroupKind } from '@/src/lib/friends/rules';
import { PlanetStage } from '@/src/components/planet/planet-stage';
import { groupPlanetTheme } from '@/src/lib/planet/themes';
import { FamilyPanel } from '../../family/family-panel';
import { BASE, SignInNeeded, TITLE, api, card, input, primary, secondary, useFriendsError } from '../friends-shared';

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
}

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

    const me = board.rows.find((r) => r.me);
    const owner = me?.role === 'OWNER';
    const live = board.invite;
    const joinUrl = live ? `${window.location.origin}${BASE[board.kind]}?code=${live.code}` : '';
    const time = (iso: string) => new Date(iso).toLocaleString(locale, { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' });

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

    return (
        <div className="container mx-auto max-w-2xl px-4 py-6">
            <Link href={BASE[kind]} className="text-sm text-color_text_sec hover:text-color_text">← {t(TITLE[kind])}</Link>
            <h1 className="mt-2 text-2xl font-bold text-color_text sm:text-3xl">{board.name}</h1>
            <p className="mt-1 text-sm text-color_text_sec">{t('friends.members', { n: board.rows.length })} · {t('friends.weekNote')}</p>

            <div className="mt-4">
                <PlanetStage theme={groupPlanetTheme(board.id)} groupName={board.name} />
            </div>

            <section aria-labelledby="fr-board" className={`${card} mt-6`}>
                <h2 id="fr-board" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('friends.board')}</h2>
                <ol className="mt-3 divide-y divide-border_detail">
                    {board.rows.map((r, i) => (
                        <li key={`${r.nickname}-${i}`} className={`flex items-center gap-3 py-3 ${r.me ? 'font-semibold' : ''}`}>
                            <span className="w-6 text-right text-color_text_sec">{r.weekXp === null ? '–' : i + 1}</span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-color_text">
                                    {r.nickname}
                                    {r.role === 'OWNER' ? <span className="ml-2 text-xs font-normal text-color_text_sec">{t('friends.owner')}</span> : null}
                                    {r.me ? <span className="ml-2 text-xs font-normal text-color_text_sec">({t('friends.you')})</span> : null}
                                </span>
                                {r.email ? <span className="block truncate text-xs font-normal text-color_text_sec">{r.email}</span> : null}
                                <span className="block truncate text-xs font-normal text-color_text_sec">
                                    {r.paused && !r.me
                                        ? t('friends.pausedOther')
                                        : [
                                              r.streak ? t('friends.streak', { n: r.streak }) : null,
                                              r.pinned ? t('friends.pinned', { game: r.pinned.title, score: r.pinned.score.toLocaleString(locale) }) : null,
                                          ]
                                              .filter(Boolean)
                                              .join(' · ')}
                                </span>
                            </span>
                            <span className="shrink-0 text-color_text">{r.weekXp === null ? '' : `${r.weekXp.toLocaleString(locale)} XP`}</span>
                        </li>
                    ))}
                </ol>
            </section>

            {board.kind === 'FAMILY' ? <FamilyPanel id={id} /> : null}

            <section aria-labelledby="fr-invite" className={`${card} mt-4`}>
                <h2 id="fr-invite" className="font-semibold text-color_text">{t('friends.inviteTitle')}</h2>
                <p className="mt-1 text-sm text-color_text_sec">{t('friends.inviteRule')}</p>
                {live ? (
                    <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
                        <QrCode value={joinUrl} size={160} label={t('friends.qrLabel')} />
                        <div className="text-center sm:text-left">
                            <p className="font-mono text-3xl font-bold tracking-[0.3em] text-color_text">{live.code}</p>
                            <p className="mt-1 text-xs text-color_text_sec">{t('friends.inviteLine', { used: live.uses, max: live.maxUses, time: time(live.expiresAt) })}</p>
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                                <button
                                    type="button"
                                    className={secondary}
                                    onClick={() => void navigator.clipboard?.writeText(joinUrl).then(() => setCopied(true))}
                                >
                                    {copied ? t('sheet.copied') : t('friends.copyLink')}
                                </button>
                                {live.canRevoke ? (
                                    <button
                                        type="button"
                                        className="text-sm text-red-600 hover:underline"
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
                    <button type="button" className={`${primary} mt-4`} disabled={busy || board.rows.length >= 50} onClick={() => void invite()}>
                        {t('friends.newCode')}
                    </button>
                )}
            </section>

            <section aria-labelledby="fr-me" className={`${card} mt-4`}>
                <h2 id="fr-me" className="font-semibold text-color_text">{t('friends.mySettings')}</h2>
                <label htmlFor="fr-nick2" className="mt-3 block text-sm text-color_text">{t('friends.nickname')}</label>
                <div className="mt-1 flex gap-2">
                    <input id="fr-nick2" className={`${input} flex-1`} maxLength={24} value={nickname} onChange={(e) => setNickname(e.target.value)} />
                    <button type="button" className={secondary} disabled={busy || !nickname.trim() || nickname === me?.nickname} onClick={() => void run(() => api(`/api/friends/${id}`, { method: 'PATCH', body: JSON.stringify({ nickname }) }))}>
                        {t('age.save')}
                    </button>
                </div>
                <label className="mt-4 flex items-center gap-3 text-sm text-color_text">
                    <input
                        type="checkbox"
                        checked={Boolean(me?.paused)}
                        disabled={busy}
                        onChange={(e) => void run(() => api(`/api/friends/${id}`, { method: 'PATCH', body: JSON.stringify({ sharePaused: e.target.checked }) }))}
                    />
                    {t('friends.pauseLabel')}
                </label>
                <button type="button" className="mt-4 text-sm text-red-600 hover:underline" onClick={() => void leave()}>
                    {t('friends.leave')}
                </button>
            </section>

            {message ? <p role="alert" className="mt-4 text-sm text-red-600">{message}</p> : null}
        </div>
    );
}

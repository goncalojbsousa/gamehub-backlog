'use client';

/**
 * Opening a moment (doc 48 §3.3): a full-screen layer, loaded on the first tap. The server gives
 * the moment once; it stays on screen until the viewer closes it (no countdown: a timer is
 * pressure, and hard on small children and slow readers). Under it: "Thách lại", "Chơi game
 * này", and "⋯" for hiding the sender's moments or reporting. Seen again, gone, or not theirs:
 * one line and a way into a game, never a dead end.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { REPORT_REASONS, type MomentBody, type MomentGame, type ReportReason } from '@/src/lib/moments/shared';
import { playHref as gameHref } from '@/src/components/play/play-extras';
import { MomentCard } from './moment-card';

type State =
    | { at: 'loading' }
    | { at: 'open'; moment: MomentBody; own: boolean }
    | { at: 'gone'; code: 'moment.seen' | 'moment.expired' | 'moment.missing'; game: MomentGame | null }
    | { at: 'error' };

const GONE: Record<string, TranslationKey> = { 'moment.seen': 'moment.seen', 'moment.expired': 'moment.expired', 'moment.missing': 'moment.missing' };

export interface MomentViewerProps {
    id: string;
    /** What the row knew before opening: lets "Chơi game này" work even when the moment is gone. */
    game: MomentGame | null;
    /** The group's owner or a deputy: may take the moment down for everyone. */
    editor?: boolean;
    onClose: (changed: boolean) => void;
}

export default function MomentViewer({ id, game, editor = false, onClose }: MomentViewerProps) {
    const { t, locale } = useLanguage();
    const router = useRouter();
    useScrollLock(true);
    const [state, setState] = useState<State>({ at: 'loading' });
    const [menu, setMenu] = useState<'closed' | 'menu' | 'report'>('closed');
    const [note, setNote] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const closeRef = useRef<HTMLButtonElement>(null);
    const opened = useRef(false);

    const open = useCallback(async () => {
        setState({ at: 'loading' });
        try {
            const res = await fetch(`/api/moments/${id}/open`, { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
            const body = (await res.json().catch(() => ({}))) as { code?: string; own?: boolean; moment?: MomentBody; game?: MomentGame };
            if (res.ok && body.moment) setState({ at: 'open', moment: body.moment, own: Boolean(body.own) });
            else if (body.code && GONE[body.code]) setState({ at: 'gone', code: body.code as 'moment.seen', game: body.game ?? null });
            else setState({ at: 'error' });
        } catch {
            setState({ at: 'error' });
        }
    }, [id]);

    // Strict mode mounts twice in development: open once, or the second call would read "seen".
    useEffect(() => {
        if (opened.current) return;
        opened.current = true;
        void open();
    }, [open]);

    const close = useCallback(() => onClose(state.at !== 'loading'), [onClose, state.at]);
    useEffect(() => {
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [close]);

    const challenge = async () => {
        setBusy(true);
        try {
            const res = await fetch(`/api/moments/${id}/challenge`, { method: 'POST', credentials: 'same-origin' });
            const body = (await res.json().catch(() => ({}))) as { url?: string };
            if (res.ok && body.url) {
                router.push(body.url);
                return;
            }
            setNote(t('moment.expired'));
        } finally {
            setBusy(false);
        }
    };

    const mute = async (name: string) => {
        const res = await fetch(`/api/moments/${id}/mute`, { method: 'POST', credentials: 'same-origin' });
        setMenu('closed');
        setNote(res.ok ? t('moment.muted', { name }) : t('moment.error'));
    };

    const takeDown = async () => {
        await fetch(`/api/moments/${id}`, { method: 'DELETE', credentials: 'same-origin' });
        onClose(true);
    };

    const report = async (reason: ReportReason) => {
        const res = await fetch(`/api/moments/${id}/report`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason }),
        });
        setMenu('closed');
        setNote(res.ok ? t('moment.reported') : t('moment.error'));
    };

    const shownGame = state.at === 'open' ? state.moment.game : state.at === 'gone' ? (state.game ?? game) : game;
    const secondary = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-4 font-medium text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white';

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="moment-viewer-title"
            data-testid="moment-viewer"
            className="fixed inset-0 z-[100] flex h-[100dvh] flex-col bg-black/90 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] text-white backdrop-blur-sm"
        >
            <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-3 lg:max-w-xl">
                <p id="moment-viewer-title" className="min-w-0 truncate text-sm font-semibold">
                    {state.at === 'open'
                        ? `${t('moment.from', { name: state.moment.nickname, group: state.moment.group })} · ${t('moment.at', { time: new Date(state.moment.createdAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) })}`
                        : t('moment.name')}
                </p>
                <button ref={closeRef} type="button" onClick={close} aria-label={t('moment.close')} className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-xl hover:bg-white/15">
                    ✕
                </button>
            </div>

            <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-4 overflow-y-auto py-3 lg:max-w-xl">
                {state.at === 'loading' ? <div className="aspect-square w-full max-w-sm animate-pulse rounded-2xl bg-white/10 motion-reduce:animate-none" aria-hidden /> : null}
                {state.at === 'open' ? <MomentCard data={state.moment} className="w-full max-w-sm lg:max-w-md" /> : null}
                {state.at === 'gone' || state.at === 'error' ? (
                    <div className="flex flex-col items-center gap-3 text-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/chip-fox/chip-point.svg" alt="" width={96} height={96} className="h-24 w-24" />
                        <p role="status" className="text-lg">{state.at === 'gone' ? t(GONE[state.code]) : t('moment.loadError')}</p>
                        {state.at === 'error' ? (
                            <button type="button" className={secondary} onClick={() => void open()}>
                                {t('moment.retry')}
                            </button>
                        ) : null}
                    </div>
                ) : null}
                {note ? <p role="status" className="max-w-sm text-center text-sm text-white/85">{note}</p> : null}
            </div>

            <div className="mx-auto flex w-full max-w-lg flex-col gap-2 lg:max-w-xl">
                {state.at === 'open' && !state.own ? (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => void challenge()}
                        className="min-h-12 w-full rounded-xl bg-color_accent px-4 text-lg font-bold text-white disabled:opacity-60 dark:text-background"
                    >
                        🏆 {state.moment.kind === 'SCORE' ? t('moment.challenge') : t('moment.playTogether')}
                    </button>
                ) : null}
                {state.at === 'open' && state.own ? <p className="text-center text-sm text-white/80">{t('moment.ownNote')}</p> : null}
                <div className="flex gap-2">
                    {shownGame ? (
                        <Link href={gameHref(shownGame.id, shownGame.title)} className={`${secondary} flex-1`}>
                            {t('moment.playSame')}
                        </Link>
                    ) : state.at !== 'loading' ? (
                        // Gone with nothing known about it: still one way into a game.
                        <Link href="/play" className={`${secondary} flex-1`}>
                            {t('play.nav')}
                        </Link>
                    ) : null}
                    {state.at === 'open' && !state.own ? (
                        <button type="button" aria-expanded={menu !== 'closed'} aria-label={t('moment.more')} onClick={() => setMenu((m) => (m === 'closed' ? 'menu' : 'closed'))} className={`${secondary} w-14 flex-none`}>
                            ⋯
                        </button>
                    ) : null}
                </div>
                {state.at === 'open' && menu === 'menu' ? (
                    <div className="flex flex-col gap-1 rounded-xl bg-white/10 p-1">
                        <button type="button" className="min-h-11 rounded-lg px-3 text-left hover:bg-white/15" onClick={() => void mute(state.moment.nickname)}>
                            {t('moment.mute', { name: state.moment.nickname })}
                        </button>
                        <button type="button" className="min-h-11 rounded-lg px-3 text-left hover:bg-white/15" onClick={() => setMenu('report')}>
                            {t('moment.report')}
                        </button>
                        {editor ? (
                            <button type="button" className="min-h-11 rounded-lg px-3 text-left hover:bg-white/15" onClick={() => void takeDown()}>
                                {t('moment.takeDown')}
                            </button>
                        ) : null}
                    </div>
                ) : null}
                {state.at === 'open' && menu === 'report' ? (
                    <fieldset className="flex flex-col gap-1 rounded-xl bg-white/10 p-1">
                        <legend className="px-3 pt-2 text-sm font-semibold">{t('moment.reportTitle')}</legend>
                        {REPORT_REASONS.map((r) => (
                            <button key={r} type="button" className="min-h-11 rounded-lg px-3 text-left hover:bg-white/15" onClick={() => void report(r)}>
                                {t(`moment.reason.${r}` as TranslationKey)}
                            </button>
                        ))}
                    </fieldset>
                ) : null}
                <p className="text-center text-xs text-white/70">{t('moment.rule')}</p>
            </div>
        </div>
    );
}

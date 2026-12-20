'use client';

/**
 * "Gửi khoảnh khắc" (doc 48 §3.1, §6). Loaded only after the button is pressed (dynamic import in
 * the play page), so neither the home page nor the first load of a game carries it.
 *
 * Never sends by itself (K-2): the preview is exactly what members will see, no group is ticked
 * at first, and only the "Gửi" button sends. Closing, reloading or leaving sends nothing.
 * Phone: a bottom sheet. Laptop: a dialog in two columns, preview on the left.
 */

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { cleanScene, MOMENT_NOTES, type Composer, type MomentKind, type MomentNote } from '@/src/lib/moments/shared';
import { MomentCard } from './moment-card';

const ERRORS: Record<string, TranslationKey> = {
    'moment.birth_year': 'moment.birthYear',
    'moment.family_only': 'moment.familyOnly',
    'moment.blocked': 'moment.blocked',
    'moment.slow_down': 'moment.slowDown',
    'moment.again': 'moment.again',
    'moment.no_score': 'moment.noScore',
};

const pill = 'relative inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm text-color_text has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-color_accent';
const pillOn = 'border-color_accent bg-color_accent/10 font-semibold';
const pillOff = 'border-border_detail hover:bg-color_hover';

export interface MomentSheetProps {
    gameSlug: string;
    signedIn: boolean;
    signInHref: string;
    /** Our own games hand over the last round's scene (same origin); null elsewhere. */
    getScene?: () => unknown;
    onClose: () => void;
}

export default function MomentSheet({ gameSlug, signedIn, signInHref, getScene, onClose }: MomentSheetProps) {
    const { t } = useLanguage();
    useScrollLock(true);
    const [data, setData] = useState<Composer | null>(null);
    const [failed, setFailed] = useState(false);
    const [kind, setKind] = useState<MomentKind | null>(null);
    const [note, setNote] = useState<MomentNote>('BEAT');
    const [picked, setPicked] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sentTo, setSentTo] = useState<string[] | null>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    // The scene is read once, when the sheet opens: what the player just saw.
    const scene = useMemo(() => cleanScene(gameSlug, getScene?.() ?? null), [gameSlug, getScene]);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const res = await fetch(`/api/moments/composer?game=${encodeURIComponent(gameSlug)}`, { credentials: 'same-origin', cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            const body = (await res.json()) as Composer;
            setData(body);
            setKind(body.score ? 'SCORE' : body.scene && scene ? 'SCENE' : 'CHEER');
            if (!body.score) setNote('FUN');
        } catch {
            setFailed(true);
        }
    }, [gameSlug, scene]);

    useEffect(() => {
        if (signedIn) void load();
    }, [signedIn, load]);

    useEffect(() => {
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const kinds: MomentKind[] = data ? [...(data.score ? (['SCORE'] as const) : []), 'CHEER', ...(data.scene && scene ? (['SCENE'] as const) : [])] : [];
    const nickname = data?.groups.find((g) => g.id === picked[0])?.nickname ?? data?.groups[0]?.nickname ?? '';
    const sendable = data?.groups.filter((g) => g.canSend) ?? [];
    const full = data?.groups.filter((g) => picked.includes(g.id) && g.live >= 3) ?? [];

    const send = async () => {
        if (!data || !kind || !picked.length) return;
        setBusy(true);
        setError(null);
        try {
            const res = await fetch('/api/moments', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ groupIds: picked, kind, gameSlug, note, ...(kind === 'CHEER' ? { chipPose: 'cheer' } : {}), ...(kind === 'SCENE' ? { scene } : {}) }),
            });
            if (res.ok) {
                setSentTo(data.groups.filter((g) => picked.includes(g.id)).map((g) => g.name));
                return;
            }
            const body = (await res.json().catch(() => ({}))) as { code?: string };
            setError(t(ERRORS[body.code ?? ''] ?? 'moment.error'));
        } catch {
            setError(t('moment.error'));
        } finally {
            setBusy(false);
        }
    };

    const body = (() => {
        if (!signedIn) {
            return (
                <div className="flex flex-col gap-3">
                    <p className="text-color_text">{t('moment.signIn')}</p>
                    <div className="flex flex-wrap gap-2">
                        <Link href={signInHref} className="inline-flex min-h-11 items-center rounded-xl bg-color_accent px-4 font-semibold text-white dark:text-background">
                            {t('moment.signIn')}
                        </Link>
                        <button type="button" onClick={onClose} className="min-h-11 rounded-xl border border-border_detail bg-color_sec px-4 text-color_text hover:bg-color_hover">
                            {t('moment.later')}
                        </button>
                    </div>
                </div>
            );
        }
        if (failed) {
            return (
                <div className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-color_text">{t('moment.loadError')}</p>
                    <button type="button" onClick={() => void load()} className="min-h-11 rounded-xl border border-border_detail bg-color_sec px-4 text-color_text hover:bg-color_hover">
                        {t('moment.retry')}
                    </button>
                </div>
            );
        }
        if (!data || !kind) return <div className="h-72 animate-pulse rounded-2xl bg-color_hover motion-reduce:animate-none" aria-hidden />;
        if (sentTo) {
            return (
                <div role="status" className="flex flex-col items-start gap-3">
                    <p className="text-lg font-semibold text-color_text">✓ {t('moment.sent', { groups: sentTo.join(', ') })}</p>
                    <p className="text-sm text-color_text_sec">{t('moment.rule')}</p>
                    <button type="button" onClick={onClose} className="min-h-11 rounded-xl border border-border_detail bg-color_sec px-4 text-color_text hover:bg-color_hover">
                        {t('moment.close')}
                    </button>
                </div>
            );
        }
        if (data.needsBirthYear) return <p className="text-color_text">{t('moment.birthYear')}</p>;
        if (data.blocked) return <p className="text-color_text">{t('moment.blocked')}</p>;
        if (!data.groups.length) {
            return (
                <div className="flex flex-col items-start gap-3">
                    <p className="text-color_text">{t('moment.noGroup')}</p>
                    <Link href="/friends" className="inline-flex min-h-11 items-center rounded-xl bg-color_accent px-4 font-semibold text-white dark:text-background">
                        {t('moment.openGroups')}
                    </Link>
                </div>
            );
        }

        return (
            <div className="grid gap-5 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:items-start">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('moment.preview')}</p>
                    <MomentCard
                        data={{ kind, game: data.game, nickname, score: data.score?.value ?? null, isRecord: Boolean(data.score?.isRecord), chipPose: 'cheer', scene: kind === 'SCENE' ? scene : null, note }}
                    />
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                    {kinds.length > 1 ? (
                        <fieldset>
                            <legend className="mb-2 text-sm font-semibold text-color_text">{t('moment.style')}</legend>
                            <div className="flex flex-wrap gap-2">
                                {kinds.map((k) => (
                                    <label key={k} className={`${pill} ${kind === k ? pillOn : pillOff}`}>
                                        <input type="radio" name="moment-kind" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" checked={kind === k} onChange={() => setKind(k)} />
                                        {t(`moment.kind.${k}` as TranslationKey)}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    ) : null}
                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold text-color_text">{t('moment.line')}</legend>
                        <div className="flex flex-wrap gap-2">
                            {MOMENT_NOTES.map((n) => (
                                <label key={n} className={`${pill} ${note === n ? pillOn : pillOff}`}>
                                    <input type="radio" name="moment-note" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" checked={note === n} onChange={() => setNote(n)} />
                                    {t(`moment.note.${n}` as TranslationKey)}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold text-color_text">{t('moment.to')}</legend>
                        <ul className="flex flex-col gap-1">
                            {data.groups.map((g) => (
                                <li key={g.id}>
                                    <label className={`flex min-h-11 items-center gap-3 rounded-lg px-2 text-color_text ${g.canSend ? 'hover:bg-color_hover' : 'opacity-60'}`}>
                                        <input
                                            type="checkbox"
                                            className="h-6 w-6 flex-none accent-color_accent"
                                            disabled={!g.canSend}
                                            checked={picked.includes(g.id)}
                                            onChange={(e) => setPicked((p) => (e.target.checked ? [...p, g.id] : p.filter((x) => x !== g.id)))}
                                        />
                                        <span className="min-w-0 flex-1 truncate">{g.name}</span>
                                        <span className="flex-none text-xs text-color_text_sec">{t('moment.members', { n: g.members })}</span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                        {data.minor && sendable.length < data.groups.length ? <p className="mt-1 text-xs text-color_text_sec">{t('moment.familyOnly')}</p> : null}
                        {full.length ? <p className="mt-1 text-xs text-color_text_sec">{t('moment.oldest')}</p> : null}
                    </fieldset>
                    <p className="text-sm text-color_text_sec">{t('moment.rule')}</p>
                    {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null}
                    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                        <button type="button" onClick={onClose} className="min-h-11 rounded-xl border border-border_detail bg-color_sec px-4 text-color_text hover:bg-color_hover">
                            {t('moment.cancel')}
                        </button>
                        <button
                            type="button"
                            disabled={busy || !picked.length}
                            onClick={() => void send()}
                            className="min-h-11 rounded-xl bg-color_accent px-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-background"
                        >
                            {busy ? t('moment.sending') : t('moment.send')}
                        </button>
                    </div>
                </div>
            </div>
        );
    })();

    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="moment-sheet-title"
                data-testid="moment-sheet"
                className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-color_main p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl md:max-w-[55rem] md:p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 id="moment-sheet-title" className="text-lg font-bold text-color_text md:text-xl">
                        {t('moment.title')}
                    </h2>
                    <button ref={closeRef} type="button" onClick={onClose} aria-label={t('moment.close')} className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-color_text_sec hover:bg-color_hover">
                        ✕
                    </button>
                </div>
                {body}
            </div>
        </div>
    );
}

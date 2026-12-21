'use client';

/**
 * "Mùa Giáng Sinh" · chapter 3, "Theo ngôi sao": today's three pieces of news about the sky (and any earlier
 * day not done yet), one pick each. The answer, why, the source and how to check it on the real
 * Solar System map come back only after the pick. Right or wrong, the day counts.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { QuizDay, QuizView, Reveal } from '@/src/lib/love-season/quiz-server';
import type { Text } from '@/src/lib/love-season/quiz-bank';

function testParams(): string {
    try {
        const from = new URLSearchParams(window.location.search);
        const at = from.get('at');
        return at ? `?at=${encodeURIComponent(at)}` : '';
    } catch {
        return '';
    }
}

export function QuizPanel({ now, signedIn }: { now: number; signedIn: boolean }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [view, setView] = useState<(QuizView & { signedIn?: boolean }) | null>(null);
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState(false);
    const day = new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);

    const headers = (): Record<string, string> => {
        const h: Record<string, string> = { 'Content-Type': 'application/json' };
        if (identity && identity.kind !== 'ephemeral') Object.assign(h, authHeaders(identity));
        return h;
    };

    useEffect(() => {
        if (player && !identity) return;
        // Cancel the request a re-run replaces, so it is not left open unread.
        const stop = new AbortController();
        fetch(`/api/love-season/quiz${testParams()}`, { headers: headers(), cache: 'no-store', credentials: 'same-origin', signal: stop.signal })
            .then(async (r) => {
                if (!r.ok) return;
                const data = await r.json();
                if (!stop.signal.aborted) setView(data);
            })
            .catch(() => undefined);
        return () => stop.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [player, identity, day]);

    const pick = async (d: QuizDay, i: number) => {
        setBusy(d.day);
        setError(false);
        try {
            const r = await fetch(`/api/love-season/quiz${testParams()}`, { method: 'POST', headers: headers(), credentials: 'same-origin', body: JSON.stringify({ day: d.day, pick: i }) });
            if (!r.ok) throw new Error(String(r.status));
            const answered = (await r.json()) as Reveal;
            setView((v) => (v ? { ...v, days: v.days.map((x) => (x.day === d.day ? { ...x, answered } : x)) } : v));
        } catch {
            setError(true);
        } finally {
            setBusy(null);
        }
    };

    if (!view || !view.days.length) return null;
    const txt = (x: Text) => (locale === 'vi' ? x.vi : x.en);
    const canPick = view.open && (view.signedIn ?? signedIn);
    // Today, then earlier days still to do; days already done fold after them.
    const todo = view.days.filter((d) => !d.answered);
    const done = view.days.filter((d) => d.answered);
    const shown = view.open ? [...todo, ...done] : done;
    const dateText = (d: string) => {
        try {
            return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
        } catch {
            return d;
        }
    };

    return (
        <div className="mt-3 space-y-3">
            {!view.open ? <p className="text-sm text-color_text_sec">{t('love.quiz.closed')}</p> : null}
            {view.open && !canPick ? <p className="text-sm text-color_text">{t('love.quiz.signIn')}</p> : null}
            {locale !== 'vi' && locale !== 'en' ? <p className="text-xs text-color_text_sec">{t('love.quiz.langNote')}</p> : null}
            {shown.map((d) => {
                const a = d.answered;
                return (
                    <fieldset key={d.day} className="rounded-xl border border-border_detail p-3">
                        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                            {d.day === day ? t('love.quiz.today') : t('love.quiz.catchup', { date: dateText(d.day) })} · {t('love.quiz.prompt')}
                        </legend>
                        <ul className="space-y-2">
                            {d.statements.map((s, i) => {
                                const isWrong = a && a.wrong === i;
                                const isPick = a && a.pick === i;
                                return (
                                    <li key={i}>
                                        <button
                                            type="button"
                                            disabled={Boolean(a) || !canPick || busy === d.day}
                                            onClick={() => void pick(d, i)}
                                            aria-pressed={isPick ? true : undefined}
                                            className={`flex min-h-11 w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                                                isWrong
                                                    ? 'border-amber-400 bg-amber-400/15 text-color_text'
                                                    : isPick
                                                      ? 'border-indigo-400 bg-indigo-500/10 text-color_text'
                                                      : 'border-border_detail bg-color_sec text-color_text enabled:hover:bg-color_hover'
                                            } disabled:cursor-default`}
                                        >
                                            <span aria-hidden className="mt-0.5 flex-none font-bold text-color_text_sec">
                                                {isWrong ? '✗' : String.fromCharCode(65 + i)}
                                            </span>
                                            <span>{txt(s)}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                        {a ? (
                            <div className="mt-3 space-y-2 text-sm">
                                <p className="font-semibold text-color_text">{a.right ? `🎯 ${t('love.quiz.right')}` : `🙂 ${t('love.quiz.notQuite')}`}</p>
                                <p className="text-color_text">{txt(a.why)}</p>
                                <p className="text-xs text-color_text_sec">
                                    {t('love.quiz.source')}:{' '}
                                    <a href={a.source.url} target="_blank" rel="noopener noreferrer" className="text-color_accent underline">
                                        {a.source.name}
                                    </a>
                                </p>
                                {a.check ? (
                                    <p className="rounded-lg bg-indigo-500/10 px-3 py-2 text-xs text-color_text">
                                        <span className="font-semibold">🔭 {t('love.quiz.check')}: </span>
                                        {txt(a.check)}{' '}
                                        <Link href="/journey/system" className="font-semibold text-color_accent underline">
                                            {t('love.quiz.openMap')} ›
                                        </Link>
                                    </p>
                                ) : null}
                                <p className="text-xs text-emerald-700 dark:text-emerald-400">✓ {t('love.quiz.counted')}</p>
                            </div>
                        ) : null}
                    </fieldset>
                );
            })}
            {error ? <p className="text-sm text-red-600 dark:text-red-400">{t('love.quiz.error')}</p> : null}
        </div>
    );
}

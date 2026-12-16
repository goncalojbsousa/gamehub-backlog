'use client';

/**
 * D3 · `/me/time`: minutes played today per game and in total, and the last
 * 7 days. Signed-in: every device of the account (server). Guests and offline:
 * this device (IndexedDB); the larger number wins when both are known.
 * Accounts can also change their birth year here (once per 30 days).
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { readDay } from '@/src/lib/player/record';
import { vnDay } from '@/src/lib/player/ids';
import { DAY_LIMIT_MS, GAME_LIMIT_MS, isMinor, pickerYears } from '@/src/lib/player/age';

interface Report {
    birthYear: number | null;
    minor: boolean;
    pendingBirthYear: number | null;
    dayLimitMs?: number;
    today: { day: string; games: { gameSlug: string; title: string; ms: number }[] };
    history: { day: string; ms: number }[];
}

const minutes = (ms: number) => Math.round(ms / 60_000);

function lastDays(n: number): string[] {
    const out: string[] = [];
    for (let i = n - 1; i >= 0; i--) out.push(vnDay(new Date(Date.now() - i * 86_400_000)));
    return out;
}

export function MyTimeView() {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [server, setServer] = useState<Report | null>(null);
    const [local, setLocal] = useState<{ games: Record<string, number>; days: Record<string, number> } | null>(null);

    const load = useCallback(async () => {
        if (!identity) return;
        const days = lastDays(7);
        const rows = await Promise.all(days.map((d) => readDay(identity.playerId, d).catch(() => null)));
        const today = rows[rows.length - 1];
        setLocal({
            games: { ...(today?.gameMs ?? {}) },
            days: Object.fromEntries(days.map((d, i) => [d, rows[i]?.playMs ?? 0])),
        });
        if (identity.ephemeral || (identity.kind === 'guest' && !identity.registered)) return;
        try {
            const res = await fetch('/api/player/time?days=7', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' });
            if (res.ok) setServer(await res.json());
        } catch {
            /* offline */
        }
    }, [identity]);

    useEffect(() => {
        void load();
    }, [load]);

    const view = useMemo(() => {
        const games = new Map<string, number>();
        for (const [slug, ms] of Object.entries(local?.games ?? {})) games.set(slug, ms);
        for (const g of server?.today.games ?? []) games.set(g.gameSlug, Math.max(games.get(g.gameSlug) ?? 0, g.ms));
        const days = lastDays(7).map((d) => ({
            day: d,
            ms: Math.max(local?.days[d] ?? 0, server?.history.find((h) => h.day === d)?.ms ?? 0),
        }));
        const list = [...games.entries()]
            .filter(([, ms]) => ms >= 30_000)
            .map(([slug, ms]) => ({ slug, ms, title: server?.today.games.find((g) => g.gameSlug === slug)?.title ?? slug }))
            .sort((a, b) => b.ms - a.ms);
        return { list, days, total: days[days.length - 1]?.ms ?? 0 };
    }, [local, server]);

    const minor = server?.minor ?? player?.progress?.age?.minor ?? false;
    const dayLimit = server?.dayLimitMs ?? player?.progress?.age?.dayLimitMs ?? DAY_LIMIT_MS;
    const maxDay = Math.max(DAY_LIMIT_MS / 3, ...view.days.map((d) => d.ms));
    const weekday = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { weekday: 'short' });

    return (
        <div className="container mx-auto max-w-2xl px-4 py-6">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('time.title')}</h1>
            <p className="mt-2 text-sm text-color_text_sec">
                {identity?.kind === 'account' ? t('time.allDevices') : t('time.thisDevice')}
            </p>

            <section aria-labelledby="time-today" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                <h2 id="time-today" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('time.today')}</h2>
                <p className="mt-2 text-3xl font-bold text-color_text">
                    {t('time.minutes', { n: minutes(view.total) })}
                    {minor ? <span className="ml-2 text-base font-normal text-color_text_sec">/ {t('time.minutes', { n: minutes(dayLimit) })}</span> : null}
                </p>
                {minor ? <Bar value={view.total} max={dayLimit} /> : null}
                {view.list.length === 0 ? <p className="mt-4 text-sm text-color_text_sec">{t('time.none')}</p> : null}
                <ul className="mt-4 space-y-3">
                    {view.list.map((g) => (
                        <li key={g.slug}>
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="truncate font-medium text-color_text">{g.title}</span>
                                <span className="shrink-0 text-color_text_sec">
                                    {t('time.minutes', { n: minutes(g.ms) })}
                                    {minor ? ` / ${minutes(GAME_LIMIT_MS)}` : ''}
                                </span>
                            </div>
                            <Bar value={g.ms} max={minor ? GAME_LIMIT_MS : Math.max(view.list[0]?.ms ?? 1, 1)} />
                        </li>
                    ))}
                </ul>
                {minor ? <p className="mt-4 text-xs text-color_text_sec">{t('time.minorRule')}</p> : null}
            </section>

            <section aria-labelledby="time-week" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
                <h2 id="time-week" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('time.week')}</h2>
                <ol className="mt-4 flex h-40 items-end gap-2" aria-label={t('time.week')}>
                    {view.days.map((d) => (
                        <li key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                            <span className="text-xs text-color_text_sec">{minutes(d.ms)}</span>
                            <span
                                className="w-full rounded-t bg-color_accent"
                                style={{ height: `${Math.max(2, (d.ms / maxDay) * 100)}%`, opacity: d.ms ? 1 : 0.25 }}
                                aria-label={`${d.day}: ${t('time.minutes', { n: minutes(d.ms) })}`}
                            />
                            <span className="text-xs text-color_text_sec">{weekday(d.day)}</span>
                        </li>
                    ))}
                </ol>
            </section>

            {identity?.kind === 'account' && server ? (
                <BirthYearEditor current={server.birthYear} pending={server.pendingBirthYear} onSaved={() => void Promise.all([load(), player?.refresh()])} />
            ) : null}
        </div>
    );
}

function Bar({ value, max }: { value: number; max: number }) {
    const pct = Math.min(100, (value / max) * 100);
    return (
        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-color_main" aria-hidden>
            <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-500' : pct >= 83 ? 'bg-amber-500' : 'bg-color_accent'}`} style={{ width: `${pct}%` }} />
        </div>
    );
}

function BirthYearEditor({ current, pending, onSaved }: { current: number | null; pending: number | null; onSaved: () => void }) {
    const { t, locale } = useLanguage();
    const years = useMemo(() => pickerYears(), []);
    const [year, setYear] = useState(current ? String(current) : '');
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const save = async () => {
        setBusy(true);
        setMessage(null);
        try {
            const res = await fetch('/api/player/birth-year', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ birthYear: Number(year) }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.status === 202) setMessage(t('age.pendingAdmin'));
            else if (res.status === 409 && data.retryAt) setMessage(t('age.tooSoon', { date: new Date(data.retryAt).toLocaleDateString(locale) }));
            else if (!res.ok) setMessage(t('age.failed'));
            else setMessage(t('age.saved'));
            onSaved();
        } catch {
            setMessage(t('age.failed'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section aria-labelledby="time-age" className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
            <h2 id="time-age" className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">{t('age.yearLabel')}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
                <select
                    aria-label={t('age.yearLabel')}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="rounded-lg border border-border_detail bg-color_main px-3 py-2 text-color_text"
                >
                    <option value="" disabled>{t('age.pick')}</option>
                    {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
                <button
                    type="button"
                    disabled={busy || !year || Number(year) === current}
                    onClick={() => void save()}
                    className="rounded-lg bg-color_reverse px-4 py-2 text-sm font-semibold text-color_main disabled:opacity-50"
                >
                    {t('age.save')}
                </button>
            </div>
            {pending ? <p className="mt-3 text-sm text-color_text_sec">{t('age.pendingYear', { year: pending })}</p> : null}
            {message ? <p role="status" className="mt-3 text-sm text-color_text">{message}</p> : null}
            <p className="mt-3 text-xs text-color_text_sec">
                {t('age.changeRule')}
                {current && isMinor(current) ? ` ${t('age.adminRule')}` : ''}
            </p>
        </section>
    );
}

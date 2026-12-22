'use client';

/**
 * Doc 70 · Under each jam in the admin's "Duyệt game" tab: who sits on the panel (§7a) and the
 * "Người chơi chọn" votes to check before the results (§6a). Both load only when opened.
 */
import { useCallback, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { JUDGE_ROLES, type JudgeRole } from '@/src/lib/jams/rules';
import type { AdminJudge } from '@/src/lib/jams/judging';
import type { AdminVote } from '@/src/lib/jams/votes';
import { call } from './admin-call';

const box = 'rounded-lg border border-border_detail bg-color_main p-3';
const head = 'flex min-h-11 cursor-pointer items-center font-semibold text-color_text';
const input = 'min-h-11 w-full rounded-lg border border-border_detail bg-color_sec px-2 py-1.5 text-base text-color_text sm:text-sm';
const btn = 'min-h-11 rounded-lg border border-border_detail px-3 py-1.5 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50 sm:min-h-9';

export function JamPanel({ slug }: { slug: string }) {
    const { t } = useLanguage();
    const url = `/api/admin/jams/${slug}/judges`;
    const [judges, setJudges] = useState<AdminJudge[] | null>(null);
    const [form, setForm] = useState<{ email: string; role: JudgeRole; bio: string }>({ email: '', role: 'SCORE', bio: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const load = useCallback(async () => {
        const r = await call<{ judges: AdminJudge[] }>(url);
        if (r.ok) setJudges(r.data.judges);
        else setError(t('jam.ad.error', { code: r.data.error ?? '?' }));
    }, [url, t]);

    async function act(target: string, init: RequestInit) {
        setBusy(true);
        setError(null);
        const r = await call<object>(target, init);
        if (!r.ok) setError(r.data.error === 'no_user' ? t('jam.ad.panel.noUser') : t('jam.ad.error', { code: r.data.error ?? '?' }));
        await load();
        setBusy(false);
        return r.ok;
    }

    return (
        <details className={box} onToggle={(e) => e.currentTarget.open && !judges && void load()}>
            <summary className={head}>{t('jam.ad.panel.title')}</summary>
            <p className="text-xs text-color_text_sec">{t('jam.ad.panel.public')}</p>
            <ul className="mt-2 space-y-2">
                {judges?.map((j) => (
                    <li key={j.userId} className="flex flex-wrap items-center justify-between gap-2 text-sm text-color_text">
                        <span className="min-w-0 break-words">
                            <span className="font-semibold">{j.name}</span> · {t(`jam.ad.panel.role.${j.role}` as TranslationKey)} · {t('jam.ad.panel.scored', { n: j.scored })}
                            {j.pairs > 0 && ` · ${t('jam.ad.panel.pairs', { n: j.pairs })}`}
                            <span className="block text-xs text-color_text_sec">{[j.email, j.bio].filter(Boolean).join(' · ')}</span>
                        </span>
                        <button type="button" className={btn} disabled={busy} onClick={() => void act(`${url}?user=${j.userId}`, { method: 'DELETE' })}>
                            {t('jam.ad.panel.remove')}
                        </button>
                    </li>
                ))}
            </ul>
            <form
                className="mt-3 grid gap-2 sm:grid-cols-2"
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (await act(url, { method: 'POST', body: JSON.stringify(form) })) setForm({ email: '', role: 'SCORE', bio: '' });
                }}
            >
                <input type="email" required maxLength={255} aria-label={t('jam.ad.panel.email')} placeholder={t('jam.ad.panel.email')} className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <select aria-label={t('jam.ad.panel.title')} className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as JudgeRole })}>
                    {JUDGE_ROLES.map((r) => (
                        <option key={r} value={r}>
                            {t(`jam.ad.panel.role.${r}` as TranslationKey)}
                        </option>
                    ))}
                </select>
                <input maxLength={300} aria-label={t('jam.ad.panel.bio')} placeholder={t('jam.ad.panel.bio')} className={`${input} sm:col-span-2`} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                    <button type="submit" className={btn} disabled={busy}>
                        {t('jam.ad.panel.save')}
                    </button>
                    <a href={`/jams/${slug}/judging`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm text-sky-700 underline dark:text-sky-300">
                        {t('jam.ad.panel.open')}
                    </a>
                </div>
            </form>
            {error && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}
        </details>
    );
}

export function JamVotes({ slug, entries, locked }: { slug: string; entries: Array<{ id: string; title: string }>; locked: boolean }) {
    const { t, locale } = useLanguage();
    const url = `/api/admin/jams/${slug}/votes`;
    const [votes, setVotes] = useState<AdminVote[] | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const load = useCallback(async () => {
        const r = await call<{ votes: AdminVote[] }>(url);
        if (r.ok) setVotes(r.data.votes);
        else setError(t('jam.ad.error', { code: r.data.error ?? '?' }));
    }, [url, t]);
    async function mark(v: AdminVote) {
        setBusy(true);
        setError(null);
        const r = await call<object>(url, { method: 'PATCH', body: JSON.stringify({ id: v.id, voided: !v.voided }) });
        if (!r.ok) setError(t('jam.ad.error', { code: r.data.error ?? '?' }));
        await load();
        setBusy(false);
    }
    const games = entries
        .map((e) => ({ ...e, votes: votes?.filter((v) => v.entryId === e.id) ?? [] }))
        .map((e) => ({ ...e, valid: e.votes.filter((v) => !v.voided).length }))
        .filter((e) => e.votes.length)
        .sort((a, b) => b.valid - a.valid);
    const day = (iso: string) => new Date(iso).toLocaleDateString(locale);
    return (
        <details className={box} onToggle={(e) => e.currentTarget.open && !votes && void load()}>
            <summary className={head}>{t('jam.ad.votes.title')}</summary>
            <p className="text-xs text-color_text_sec">{t('jam.ad.votes.lead')}</p>
            {games.map((g) => (
                <details key={g.id} className="mt-2 border-t border-border_detail pt-1">
                    <summary className={`${head} justify-between gap-2 text-sm`}>
                        <span className="min-w-0 truncate">{g.title}</span>
                        <span className="tabular-nums">
                            {g.valid}
                            {g.valid !== g.votes.length ? ` / ${g.votes.length}` : ''}
                        </span>
                    </summary>
                    <ul className="max-h-96 space-y-1 overflow-y-auto">
                        {g.votes.map((v) => (
                            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 text-xs text-color_text_sec">
                                <span className={`min-w-0 break-words ${v.voided ? 'line-through' : ''}`}>
                                    <span className="font-semibold text-color_text">{v.voter.name}</span> · {new Date(v.at).toLocaleString(locale)}
                                    <span className="block">{t('jam.ad.votes.voter', { date: day(v.voter.createdAt), games: v.voter.games, votes: v.voter.votes })}</span>
                                </span>
                                <button type="button" className={btn} disabled={busy || locked} onClick={() => void mark(v)}>
                                    {t(v.voided ? 'jam.ad.votes.restore' : 'jam.ad.votes.void')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </details>
            ))}
            {error && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}
        </details>
    );
}

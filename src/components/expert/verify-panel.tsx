'use client';

/**
 * S4 · X3 Phiếu xác nhận: one form for one build. Passes with all four
 * commitments, no knock-out criterion, every item ≥ 4/5 from ≥ 5 playtesters;
 * signed with a six-digit code sent by email (two experts for a high-risk game).
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { COMMITMENTS, MIN_PLAYTESTERS, SCORE_ITEMS, itemsUnder, killKeys, type ScoreItem } from '@/src/lib/expert/rules';
import type { Overview, VerificationSummary, VerificationView } from '@/src/lib/expert/types';
import { btn, btnMain, call, card, day, errorKey, field, Notice, patch, Pill, post } from './ui';

export function formPill(f: Pick<VerificationSummary, 'status' | 'signatures' | 'needed'>, t: (k: TranslationKey, p?: Record<string, string | number>) => string) {
    if (f.status === 'VERIFIED') return <Pill tone="ok">{t('xp.form.st.VERIFIED')}</Pill>;
    if (f.status === 'SUPERSEDED') return <Pill tone="mute">{t('xp.form.st.SUPERSEDED')}</Pill>;
    if (f.status === 'CHANGES') return <Pill tone="bad">{t('xp.form.st.CHANGES')}</Pill>;
    return <Pill tone="wait">{t('xp.form.signs', { n: f.signatures, of: f.needed })}</Pill>;
}

export function VerifyPanel({ data, reload }: { data: Overview; reload: () => Promise<void> }) {
    const { t } = useLanguage();
    const [open, setOpen] = useState<string | null>(null);
    const [slug, setSlug] = useState('');
    const [version, setVersion] = useState('');
    const [hash, setHash] = useState('');
    const [briefId, setBriefId] = useState('');
    const [msg, setMsg] = useState<string | null>(null);
    const s = data.selection;

    async function create(e: React.FormEvent) {
        e.preventDefault();
        const r = await post<{ id: string }>('/api/admin/expert/verifications', { gameSlug: slug.trim(), buildVersion: version.trim(), buildHash: hash.trim(), briefId: briefId || null });
        if (!r.ok) return setMsg(t(errorKey(r.error)));
        setMsg(null);
        setSlug('');
        setVersion('');
        setHash('');
        await reload();
        setOpen(r.data.id);
    }

    return (
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
            <aside className="space-y-3">
                <div className={card}>
                    <p className="text-sm font-semibold text-color_text">{t('xp.form.progress', { n: s.verified, total: s.total })}</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-color_hover" role="progressbar" aria-valuemin={0} aria-valuemax={s.total} aria-valuenow={s.verified}>
                        <div className="h-full bg-emerald-500" style={{ width: `${s.total ? (100 * s.verified) / s.total : 0}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-color_text_sec">{t('xp.form.deadline')}</p>
                </div>
                {data.viewer.expert && (
                    <form onSubmit={create} className={`${card} space-y-2`}>
                        <h2 className="text-sm font-semibold text-color_text">{t('xp.form.new')}</h2>
                        <input required list="xp-games" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={t('xp.form.game')} aria-label={t('xp.form.game')} className={field} />
                        <datalist id="xp-games">
                            {data.studioGames.map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
                            {s.todo.map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
                        </datalist>
                        <div className="grid grid-cols-2 gap-2">
                            <input required value={version} onChange={(e) => setVersion(e.target.value)} placeholder={t('xp.form.version')} aria-label={t('xp.form.version')} className={field} />
                            <input required value={hash} onChange={(e) => setHash(e.target.value)} placeholder={t('xp.form.hash')} aria-label={t('xp.form.hash')} className={`${field} font-mono`} />
                        </div>
                        {data.briefs.some((b) => b.status === 'LOCKED') && (
                            <select value={briefId} onChange={(e) => setBriefId(e.target.value)} aria-label={t('xp.form.brief')} className={field}>
                                <option value="">{t('xp.form.noBrief')}</option>
                                {data.briefs.filter((b) => b.status === 'LOCKED').map((b) => <option key={b.id} value={b.id}>{b.code} · {b.title}</option>)}
                            </select>
                        )}
                        <Notice text={msg} />
                        <button className={btnMain}>{t('xp.form.create')}</button>
                    </form>
                )}
                <ul className="space-y-2">
                    {data.verifications.map((f) => (
                        <li key={f.id}>
                            <button onClick={() => setOpen(f.id)} className={`w-full rounded-xl border bg-color_main p-3 text-left hover:bg-color_hover ${open === f.id ? 'border-color_text' : 'border-border_detail'}`}>
                                <span className="block truncate text-sm font-semibold text-color_text">{f.gameTitle}</span>
                                <span className="mt-1 flex flex-wrap items-center gap-1 text-xs text-color_text_sec">
                                    {t('xp.version', { v: f.buildVersion })} {f.riskHigh && <Pill tone="bad">{t('xp.form.risk')}</Pill>} {formPill(f, t)}
                                </span>
                            </button>
                        </li>
                    ))}
                    {!data.verifications.length && <li className="text-sm text-color_text_sec">{t('xp.form.none')}</li>}
                </ul>
            </aside>
            {open ? <FormDetail key={open} id={open} data={data} reloadAll={reload} /> : <p className="text-sm text-color_text_sec">{t('xp.form.pick')}</p>}
        </div>
    );
}

function FormDetail({ id, data, reloadAll }: { id: string; data: Overview; reloadAll: () => Promise<void> }) {
    const { t, locale } = useLanguage();
    const [f, setF] = useState<VerificationView | null>(null);
    const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'bad' } | null>(null);
    const [play, setPlay] = useState(false);
    const [code, setCode] = useState('');
    const [codeSent, setCodeSent] = useState(false);
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        const r = await call<VerificationView>(`/api/admin/expert/verifications/${id}`);
        if (!r.ok) return setMsg({ text: t(errorKey(r.error)), tone: 'bad' });
        setF(r.data);
        setCodeSent(r.data.codePending);
        setNote(r.data.note ?? '');
    }, [id, t]);
    useEffect(() => {
        void load();
    }, [load]);

    if (!f) return <div className="h-40 animate-pulse rounded-xl bg-color_hover" />;
    const open = f.status === 'DRAFT' || f.status === 'CHANGES';
    const editable = open && Boolean(data.viewer.expert) && f.signatures === 0;
    const under = itemsUnder(f.scores);

    async function edit(body: Record<string, unknown>) {
        const r = await patch<VerificationView>(`/api/admin/expert/verifications/${id}`, body);
        if (r.ok) {
            setF(r.data);
            setMsg(null);
        } else setMsg({ text: t(errorKey(r.error)), tone: 'bad' });
    }
    async function act(body: Record<string, unknown>, done: TranslationKey) {
        setBusy(true);
        const r = await post<{ verified?: boolean; minutes?: number }>(`/api/admin/expert/verifications/${id}`, body);
        setBusy(false);
        setMsg(r.ok ? { text: t(done, { min: r.data.minutes ?? 10 }), tone: 'ok' } : { text: t(errorKey(r.error)), tone: 'bad' });
        if (r.ok) await reloadAll();
        await load();
        return r.ok;
    }

    return (
        <div className="grid gap-4 xl:grid-cols-[16rem_1fr_1.2fr]">
            <section className="space-y-2">
                <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-800 xl:aspect-[3/4]">
                    {play && f.gameUrl ? (
                        <iframe src={f.gameUrl} title={f.gameTitle} className="h-full w-full" allow="autoplay; fullscreen" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-pointer-lock" />
                    ) : (
                        <button onClick={() => setPlay(true)} disabled={!f.gameUrl} className="flex h-full w-full items-center justify-center text-sm font-semibold text-white">
                            ▶ {t('xp.form.play')}
                        </button>
                    )}
                </div>
                <h2 className="text-lg font-semibold text-color_text">{f.gameTitle}</h2>
                <div className="flex flex-wrap gap-1">
                    <Pill tone="info">{t('xp.version', { v: f.buildVersion })}</Pill>
                    <Pill tone="mute"><span className="font-mono">{f.buildHash.length > 10 ? `${f.buildHash.slice(0, 4)}…${f.buildHash.slice(-4)}` : f.buildHash}</span></Pill>
                    {formPill(f, t)}
                </div>
                {f.studioName && <p className="text-xs text-color_text_sec">{f.studioName}</p>}
                {f.briefCode && <p className="font-mono text-xs text-color_text_sec">{f.briefCode}</p>}
                <label className="block text-xs text-color_text_sec">
                    {t('xp.form.devices')}
                    <input disabled={!editable} defaultValue={f.devices} maxLength={200} onBlur={(e) => e.target.value !== f.devices && edit({ devices: e.target.value })} className={`${field} mt-1`} />
                </label>
                <label className="flex min-h-11 items-center gap-2 text-sm text-color_text">
                    <input type="checkbox" disabled={!editable} checked={f.riskHigh} onChange={(e) => edit({ riskHigh: e.target.checked })} />
                    {t('xp.form.riskHigh')}
                </label>
                <p className="text-xs text-color_text_sec">{t('xp.form.riskHint')}</p>
            </section>

            <section className="space-y-4">
                <div className={card}>
                    <h3 className="font-semibold text-color_text">{t('xp.form.commitments')}</h3>
                    <ul className="mt-2 space-y-2">
                        {COMMITMENTS.map((k) => (
                            <li key={k} className="flex items-center justify-between gap-2 text-sm text-color_text">
                                <span>{t(`studio.gate.${k}` as TranslationKey)}</span>
                                <span className="flex gap-1">
                                    {(['pass', 'fail'] as const).map((x) => (
                                        <button key={x} disabled={!editable} aria-pressed={f.commitments[k] === x} onClick={() => edit({ commitments: { [k]: x } })} className={`min-h-11 min-w-11 rounded-full border px-3 text-xs font-semibold ${f.commitments[k] === x ? (x === 'pass' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-red-600 bg-red-600 text-white') : 'border-border_detail text-color_text_sec'}`}>
                                            {t(`stq.verdict.${x}` as TranslationKey)}
                                        </button>
                                    ))}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className={`rounded-xl border p-4 ${f.killHits.length ? 'border-red-300 bg-red-50 dark:bg-red-950/30' : 'border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30'}`}>
                    <h3 className="font-semibold text-color_text">{t('xp.kills')}</h3>
                    <ul className="mt-2 space-y-1">
                        {killKeys(f.extraKills).map((k) => (
                            <li key={k}>
                                <label className="flex min-h-11 items-center gap-2 text-sm text-color_text">
                                    <input type="checkbox" disabled={!editable} checked={f.killHits.includes(k)} onChange={(e) => edit({ killHits: e.target.checked ? [...f.killHits, k] : f.killHits.filter((x) => x !== k) })} />
                                    {k.startsWith('extra:') ? f.extraKills[Number(k.slice(6))] : t(`xp.kill.${k}` as TranslationKey)}
                                </label>
                            </li>
                        ))}
                    </ul>
                    {!f.killHits.length && <p className="text-xs text-emerald-800 dark:text-emerald-200">✓ {t('xp.form.noKill')}</p>}
                </div>
                {f.signers.length > 0 && (
                    <div className={card}>
                        <h3 className="font-semibold text-color_text">{t('xp.form.signers')}</h3>
                        <ul className="mt-2 space-y-1 text-sm text-color_text">
                            {f.signers.map((s, i) => <li key={i}>✍ {s.label} · {day(s.signedAt, locale)}{s.isYou ? ` · ${t('xp.you')}` : ''}</li>)}
                        </ul>
                    </div>
                )}
            </section>

            <section className={`${card} space-y-3`}>
                <header className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-color_text">{t('xp.form.scale', { n: f.playtesters })}</h3>
                    {under.length > 0 && <Pill tone="bad">{t('xp.form.under', { n: under.length })}</Pill>}
                </header>
                <label className="flex items-center justify-between gap-2 text-sm text-color_text">
                    {t('xp.form.playtesters', { min: MIN_PLAYTESTERS })}
                    <input type="number" min={0} max={999} disabled={!editable} defaultValue={f.playtesters} onBlur={(e) => Number(e.target.value) !== f.playtesters && edit({ playtesters: Number(e.target.value) })} className={`${field} w-24`} />
                </label>
                <ul className="space-y-2">
                    {SCORE_ITEMS.map((k: ScoreItem) => (
                        <li key={k} className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm text-color_text">{t(`xp.score.${k}` as TranslationKey)}</span>
                            <span className="flex gap-1" role="radiogroup" aria-label={t(`xp.score.${k}` as TranslationKey)}>
                                {[1, 2, 3, 4, 5].map((n) => {
                                    const on = f.scores[k] === n;
                                    return (
                                        <button key={n} role="radio" aria-checked={on} disabled={!editable} onClick={() => edit({ scores: { [k]: n } })} className={`h-11 w-9 rounded-md text-sm font-semibold ${on ? (n >= 4 ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white') : 'bg-color_hover text-color_text_sec'}`}>
                                            {n}
                                        </button>
                                    );
                                })}
                            </span>
                        </li>
                    ))}
                </ul>
                <textarea disabled={!open} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => editable && note !== (f.note ?? '') && edit({ note: note || null })} rows={2} maxLength={1000} placeholder={t('xp.form.note')} aria-label={t('xp.form.note')} className={field} />
                {f.problems.length > 0 && open && (
                    <ul className="space-y-1 text-xs text-red-700 dark:text-red-300">
                        {f.problems.map((p) => <li key={p}>• {t(`xp.form.problem.${p}` as TranslationKey, { min: MIN_PLAYTESTERS })}</li>)}
                    </ul>
                )}
                <Notice text={msg?.text ?? null} tone={msg?.tone} />
                {open && data.viewer.expert && (
                    <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                            <button disabled={busy || note.trim().length < 3} onClick={() => act({ action: 'changes', note }, 'xp.form.changesSent')} className={btnMain}>{t('xp.form.changes')}</button>
                            {!f.youSigned && (
                                <button disabled={busy || f.problems.length > 0} onClick={() => act({ action: 'code' }, 'xp.form.codeSent').then((ok) => ok && setCodeSent(true))} className={btn}>
                                    🔒 {codeSent ? t('xp.form.resend') : t('xp.form.sign')}
                                </button>
                            )}
                        </div>
                        {codeSent && !f.youSigned && (
                            <form onSubmit={(e) => { e.preventDefault(); void act({ action: 'sign', code }, 'xp.form.signed'); }} className="flex gap-2">
                                <input inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" aria-label={t('xp.form.code')} className={`${field} font-mono tracking-widest`} />
                                <button disabled={busy || code.length !== 6} className={btnMain}>{t('xp.form.confirm')}</button>
                            </form>
                        )}
                        <p className="text-xs text-color_text_sec">{t('xp.form.needs', { n: f.needed })}</p>
                    </div>
                )}
                {f.status === 'VERIFIED' && (
                    <div className="space-y-2">
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">✓ {t('xp.form.verifiedOn', { date: day(f.verifiedAt, locale) })}</p>
                        {data.viewer.isAdmin && <button onClick={() => act({ action: 'newBuild' }, 'xp.form.superseded')} className={btn}>{t('xp.form.newBuild')}</button>}
                    </div>
                )}
            </section>
        </div>
    );
}

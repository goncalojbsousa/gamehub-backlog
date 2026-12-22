'use client';

/**
 * Doc 76 · Phiếu kiểm chứng kiến thức: one form for the build players get now.
 * The expert counts the sentences, lists the sources, concludes and signs with
 * a code sent to their own email. The server checks everything again.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { KnowledgeList, KnowledgeView } from '@/src/lib/expert/knowledge';
import { COUNTS, FACT_CHECKS, MAX_COUNT, readSourceLines, sourceLines, totalOf, type Counts, type FactCheck } from '@/src/lib/expert/knowledge-rules';
import type { Overview } from '@/src/lib/expert/types';
import { btn, btnMain, call, card, day, errorKey, field, Notice, patch, Pill, post } from './ui';

const API = '/api/admin/expert/knowledge-checks';
const VERDICT_TONE = { PENDING: 'wait', PASS: 'ok', FAIL: 'bad', NOT_NEEDED: 'mute' } as const;

function StatusPills({ f }: { f: KnowledgeView }) {
    const { t } = useLanguage();
    return (
        <>
            <Pill tone={f.status === 'SIGNED' ? 'info' : f.status === 'DRAFT' ? 'wait' : 'mute'}>{t(`kc.form.st.${f.status}` as TranslationKey)}</Pill>
            {f.verdict !== 'PENDING' && <Pill tone={VERDICT_TONE[f.verdict]}>{t(`kc.form.v.${f.verdict}` as TranslationKey)}</Pill>}
            {f.stale && <Pill tone="wait">{t('kc.form.stale')}</Pill>}
        </>
    );
}

export function KnowledgePanel({ data }: { data: Overview }) {
    const { t } = useLanguage();
    const [list, setList] = useState<KnowledgeList | null>(null);
    const [open, setOpen] = useState<string | null>(null);
    const [slug, setSlug] = useState('');
    const [version, setVersion] = useState('');
    const [hash, setHash] = useState('');
    const [msg, setMsg] = useState<string | null>(null);

    const load = useCallback(async () => {
        const r = await call<KnowledgeList>(API);
        if (r.ok) setList(r.data);
        else setMsg(t(errorKey(r.error)));
    }, [t]);
    useEffect(() => {
        void load();
    }, [load]);

    async function create(e: React.FormEvent) {
        e.preventDefault();
        const r = await post<KnowledgeView>(API, { gameSlug: slug.trim(), ...(version.trim() ? { buildVersion: version.trim() } : {}), ...(hash.trim() ? { buildHash: hash.trim() } : {}) });
        if (!r.ok) return setMsg(t(errorKey(r.error)));
        setMsg(null);
        setSlug('');
        setVersion('');
        setHash('');
        await load();
        setOpen(r.data.id);
    }

    if (!list) return msg ? <Notice text={msg} /> : <div className="h-40 animate-pulse rounded-xl bg-color_hover" aria-busy="true" />;
    const current = list.checks.find((f) => f.id === open);
    return (
        <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <aside className="min-w-0 space-y-3">
                {data.viewer.expert && (
                    <form onSubmit={create} className={`${card} space-y-2`}>
                        <h2 className="text-sm font-semibold text-color_text">{t('kc.form.new')}</h2>
                        <input required list="kc-games" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={t('xp.form.game')} aria-label={t('xp.form.game')} className={field} />
                        <datalist id="kc-games">
                            {[...list.games, ...data.studioGames].map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
                        </datalist>
                        <details className="group">
                            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm text-color_text_sec [&::-webkit-details-marker]:hidden">
                                <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
                                {t('kc.form.external')}
                            </summary>
                            <div className="grid grid-cols-2 gap-2">
                                <input value={version} onChange={(e) => setVersion(e.target.value)} placeholder={t('xp.form.version')} aria-label={t('xp.form.version')} className={field} />
                                <input value={hash} onChange={(e) => setHash(e.target.value)} placeholder={t('xp.form.hash')} aria-label={t('xp.form.hash')} className={`${field} font-mono`} />
                            </div>
                        </details>
                        <Notice text={msg} />
                        <button className={btnMain}>{t('kc.form.create')}</button>
                    </form>
                )}
                <ul className="space-y-2">
                    {list.checks.map((f) => (
                        <li key={f.id}>
                            <button onClick={() => setOpen(f.id)} aria-pressed={open === f.id} className={`w-full rounded-xl border bg-color_main p-3 text-left hover:bg-color_hover ${open === f.id ? 'border-color_text' : 'border-border_detail'}`}>
                                <span className="block truncate text-sm font-semibold text-color_text">{f.gameTitle}</span>
                                <span className="mt-1 flex flex-wrap items-center gap-1 text-xs text-color_text_sec">
                                    {t('xp.version', { v: f.buildVersion })} <StatusPills f={f} />
                                </span>
                            </button>
                        </li>
                    ))}
                    {!list.checks.length && <li className="text-sm text-color_text_sec">{t('kc.form.none')}</li>}
                </ul>
            </aside>
            {current ? <CheckForm key={current.id} f={current} viewer={data.viewer} reload={load} /> : <p className="text-sm text-color_text_sec">{t('kc.form.pick')}</p>}
        </div>
    );
}

function CheckForm({ f, viewer, reload }: { f: KnowledgeView; viewer: Overview['viewer']; reload: () => Promise<void> }) {
    const { t, locale } = useLanguage();
    const [counts, setCounts] = useState<Counts>({ correctCount: f.correctCount, clarifyCount: f.clarifyCount, wrongCount: f.wrongCount, unsourcedCount: f.unsourcedCount });
    const [sources, setSources] = useState(sourceLines(f.sources));
    const [note, setNote] = useState(f.note);
    const [verdict, setVerdict] = useState<FactCheck>(f.verdict);
    const [dirty, setDirty] = useState(false);
    const [attest, setAttest] = useState(false);
    const [code, setCode] = useState('');
    const [codeSent, setCodeSent] = useState(f.codePending);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'bad' } | null>(null);
    const editable = f.status === 'DRAFT' && Boolean(viewer.expert);
    const read = readSourceLines(sources);
    const change = <T,>(set: (v: T) => void) => (v: T) => {
        set(v);
        setDirty(true);
        // What gets signed must be what was attested.
        setAttest(false);
    };

    async function run<T>(request: Promise<{ ok: true; data: T } | { ok: false; error: string }>, done: (data: T) => string) {
        setBusy(true);
        const r = await request;
        if (r.ok) await reload();
        setBusy(false);
        setMsg(r.ok ? { text: done(r.data), tone: 'ok' } : { text: t(errorKey(r.error)), tone: 'bad' });
        return r.ok;
    }
    async function save() {
        if (await run(patch<KnowledgeView>(`${API}/${f.id}`, { ...counts, sources: read.sources, note, verdict }), () => t('kc.form.saved'))) setDirty(false);
    }
    const ready = !dirty && !f.stale && f.problems.length === 0;

    return (
        <section className={`${card} min-w-0 space-y-4`}>
            <header className="flex flex-wrap items-center gap-2">
                <h2 className="mr-auto min-w-0 break-words text-lg font-semibold text-color_text">{f.gameTitle}</h2>
                <Pill tone="mute">{t('xp.version', { v: f.buildVersion })}</Pill>
                <StatusPills f={f} />
                {f.gameUrl && <a href={f.gameUrl} target="_blank" rel="noopener noreferrer" className={btn}>▶ {t('xp.form.play')}</a>}
            </header>

            <div>
                <h3 className="font-semibold text-color_text">{t('kc.form.total', { n: totalOf(counts) })}</h3>
                <div className="mt-2 grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {COUNTS.map((k) => (
                        <label key={k} className="flex flex-col justify-end gap-1 text-sm text-color_text">
                            {t(`kc.form.count.${k}` as TranslationKey)}
                            <input type="number" inputMode="numeric" min={0} max={MAX_COUNT} disabled={!editable} value={counts[k]} onChange={(e) => change(setCounts)({ ...counts, [k]: Math.min(MAX_COUNT, Math.max(0, Math.floor(Number(e.target.value) || 0))) })} className={field} />
                        </label>
                    ))}
                </div>
            </div>

            <label className="block text-sm text-color_text">
                {t('kc.form.sources')}
                <textarea disabled={!editable} value={sources} onChange={(e) => change(setSources)(e.target.value)} rows={6} spellCheck={false} className={`${field} mt-1`} />
            </label>
            {read.badLines.length > 0 && <p className="text-xs text-red-700 dark:text-red-300">{t('kc.form.badLines', { lines: read.badLines.join(', ') })}</p>}

            <label className="block text-sm text-color_text">
                {t('kc.form.note')}
                <textarea disabled={!editable} value={note} onChange={(e) => change(setNote)(e.target.value)} rows={2} maxLength={1000} className={`${field} mt-1`} />
            </label>

            <fieldset disabled={!editable}>
                <legend className="text-sm text-color_text">{t('kc.form.verdict')}</legend>
                <div className="mt-1 flex flex-wrap gap-2">
                    {FACT_CHECKS.map((x) => (
                        <label key={x} className={`${btn} cursor-pointer gap-2 ${verdict === x ? 'border-color_text bg-color_hover' : ''}`}>
                            <input type="radio" name={`verdict-${f.id}`} checked={verdict === x} onChange={() => change(setVerdict)(x)} />
                            {t(`kc.form.v.${x}` as TranslationKey)}
                        </label>
                    ))}
                </div>
            </fieldset>

            {editable && !dirty && f.problems.length > 0 && (
                <ul className="space-y-1 text-xs text-red-700 dark:text-red-300">
                    {f.problems.map((p) => <li key={p}>• {t(`kc.form.problem.${p}` as TranslationKey)}</li>)}
                </ul>
            )}
            {editable && f.stale && <Notice text={t('xp.err.build_changed')} />}
            <Notice text={msg?.text ?? null} tone={msg?.tone} />

            {editable && (
                <div className="space-y-3">
                    <button disabled={busy || !dirty || read.badLines.length > 0} onClick={() => void save()} className={btnMain}>{t('kc.form.save')}</button>
                    <label className="flex min-h-11 items-start gap-2 text-sm text-color_text">
                        <input type="checkbox" disabled={!ready} checked={attest} onChange={(e) => setAttest(e.target.checked)} className="mt-1" />
                        {t('kc.form.attest')}
                    </label>
                    <button disabled={busy || !ready || !attest} onClick={() => void run(post<{ minutes: number }>(`${API}/${f.id}`, { action: 'code' }), (d) => t('xp.form.codeSent', { min: d.minutes })).then((sent) => sent && setCodeSent(true))} className={btn}>
                        🔒 {codeSent ? t('xp.form.resend') : t('kc.form.sign')}
                    </button>
                    {codeSent && ready && attest && (
                        <form onSubmit={(e) => { e.preventDefault(); void run(post<KnowledgeView>(`${API}/${f.id}`, { action: 'sign', code, attest }), () => t('kc.form.signed')); }} className="flex max-w-sm gap-2">
                            <input inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" aria-label={t('xp.form.code')} className={`${field} font-mono tracking-widest`} />
                            <button disabled={busy || code.length !== 6} className={btnMain}>{t('xp.form.confirm')}</button>
                        </form>
                    )}
                </div>
            )}
            {f.signer && <p className="text-sm text-color_text_sec">✍ {f.signer} · {day(f.signedAt, locale)}</p>}
            {f.status === 'SIGNED' && f.verdict === 'PASS' && !f.stale && <p className="text-sm text-emerald-700 dark:text-emerald-300">✓ {t('kc.form.live')}</p>}
            {f.status === 'SIGNED' && viewer.isAdmin && (
                <button disabled={busy} onClick={() => void run(post<KnowledgeView>(`${API}/${f.id}`, { action: 'newBuild' }), () => t('xp.form.superseded'))} className={btn}>{t('xp.form.newBuild')}</button>
            )}
        </section>
    );
}

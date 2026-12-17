'use client';

/**
 * S4 · X4 Thử nghiệm mềm: each number against the threshold fixed at G0
 * (green when met, red when not or missing), then Expand / Fix and retry /
 * Stop with a reason. Expand only when every number passes.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { DECISIONS, METRIC_KEYS, PLAY_TIME_KEYS, canExpand, failingMetrics, metricPasses, type Decision, type MetricKey, type Metrics } from '@/src/lib/expert/rules';
import type { BoardView, Overview } from '@/src/lib/expert/types';
import { btn, btnMain, call, card, day, errorKey, field, Notice, patch, Pill, post } from './ui';

const unit = (k: MetricKey) => (k === 'loadSec' ? ' s' : k === 'playMin' ? ' min' : '%');
const fmt = (k: MetricKey, v: number | null) => (v == null ? '—' : `${v.toLocaleString()}${unit(k)}`);
const limit = (k: MetricKey, v: number | null) => (v == null ? '—' : `${k === 'loadSec' ? '≤' : '≥'} ${v}${unit(k)}`);
const isPlayTime = (k: MetricKey) => (PLAY_TIME_KEYS as readonly string[]).includes(k);

export function SoftLaunchPanel({ data, reload }: { data: Overview; reload: () => Promise<void> }) {
    const { t, locale } = useLanguage();
    const [games, setGames] = useState<{ slug: string; title: string; trialStartedAt: string }[]>([]);
    const [slug, setSlug] = useState('');
    const [b, setB] = useState<BoardView | null>(null);
    const [manual, setManual] = useState<{ crashFreePct: string; likePct: string }>({ crashFreePct: '', likePct: '' });
    const [reason, setReason] = useState('');
    const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'bad' } | null>(null);
    const [d1, setD1] = useState(data.defaults.d1Pct);
    const [d7, setD7] = useState(data.defaults.d7Pct);

    useEffect(() => {
        void call<{ games: typeof games }>('/api/admin/expert/soft-launch').then((r) => r.ok && setGames(r.data.games));
    }, []);
    const load = useCallback(async () => {
        if (!slug) return setB(null);
        const r = await call<BoardView>(`/api/admin/expert/soft-launch?slug=${encodeURIComponent(slug)}`);
        if (!r.ok) return setMsg({ text: t(errorKey(r.error)), tone: 'bad' });
        setB(r.data);
        setManual({ crashFreePct: r.data.metrics.crashFreePct?.toString() ?? '', likePct: r.data.metrics.likePct?.toString() ?? '' });
    }, [slug, t]);
    useEffect(() => {
        void load();
    }, [load]);

    const num = (s: string) => (s.trim() === '' || !Number.isFinite(Number(s)) ? null : Number(s));
    const metrics: Metrics | null = b ? { ...b.metrics, crashFreePct: b.crashAuto ? b.metrics.crashFreePct : num(manual.crashFreePct), likePct: num(manual.likePct) } : null;
    const expandable = Boolean(b && metrics && b.enoughPlayers && canExpand(metrics, b.thresholds));
    const failing = b && metrics ? failingMetrics(metrics, b.thresholds) : [];

    async function decide(decision: Decision) {
        if (!b) return;
        const r = await post('/api/admin/expert/soft-launch', { slug: b.slug, decision, reason, manual: { crashFreePct: num(manual.crashFreePct), likePct: num(manual.likePct) } });
        setMsg(r.ok ? { text: t('xp.saved'), tone: 'ok' } : { text: t(errorKey(r.error)), tone: 'bad' });
        if (r.ok) setReason('');
        await load();
    }
    async function saveDefaults() {
        const r = await patch('/api/admin/expert/soft-launch', { d1Pct: d1, d7Pct: d7 });
        setMsg(r.ok ? { text: t('xp.saved'), tone: 'ok' } : { text: t(errorKey(r.error)), tone: 'bad' });
        await reload();
    }

    return (
        <div className="space-y-4">
            <label className="block max-w-md text-sm text-color_text_sec">
                {t('xp.soft.game')}
                <select value={slug} onChange={(e) => setSlug(e.target.value)} className={`${field} mt-1`}>
                    <option value="">—</option>
                    {games.map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
                </select>
            </label>
            {!games.length && <p className="text-sm text-color_text_sec">{t('xp.soft.none')}</p>}
            <Notice text={msg?.text ?? null} tone={msg?.tone} />
            {b && metrics && (
                <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                    <section className={card}>
                        <header className="flex flex-wrap items-baseline justify-between gap-2">
                            <h2 className="text-lg font-semibold text-color_text">{t('xp.soft.title', { game: b.title })}</h2>
                            <span className="text-xs text-color_text_sec">{day(b.from, locale)} – {day(b.to, locale)}</span>
                        </header>
                        <p className="mt-1 text-sm text-color_text_sec">{t('xp.soft.sample', { players: b.players, plays: b.plays, loads: b.loads, days: b.daysRunning })}</p>
                        {!b.enoughPlayers && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{t('xp.soft.few', { plays: b.playsLeft, days: b.daysLeft })}</p>}
                        <p className="mt-1 text-xs text-color_text_sec">
                            {t(`xp.soft.source.${b.thresholdSource}` as TranslationKey)} {t('xp.soft.playPair')}
                            {b.roundMedianSec != null && <> {t('xp.soft.round', { s: b.roundMedianSec })}</>}
                        </p>
                        <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-xs sm:text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-color_text_sec">
                                        <th className="py-2 font-medium">{t('xp.soft.metric')}</th>
                                        <th className="px-1 py-2 text-right font-medium">{t('xp.soft.result')}</th>
                                        <th className="px-1 py-2 text-right font-medium">{t('xp.soft.threshold')}</th>
                                        <th className="py-2" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border_detail">
                                    {METRIC_KEYS.map((k) => {
                                        // The play-time pair passes together when either one does.
                                        const pass = isPlayTime(k) ? !failing.includes(k) : metricPasses(k, metrics[k], b.thresholds[k]);
                                        const manualKey = k === 'likePct' || (k === 'crashFreePct' && !b.crashAuto) ? (k as 'crashFreePct' | 'likePct') : null;
                                        const autoNote = k === 'crashFreePct' && b.crashAuto ? t('xp.soft.auto') : k === 'loadSec' && b.loadFromReady ? t('xp.soft.loadReady') : null;
                                        return (
                                            <tr key={k}>
                                                <td className="py-2 text-color_text">
                                                    {t(`xp.metric.${k}` as TranslationKey)}
                                                    {manualKey && <span className="block text-xs text-color_text_sec">{t(manualKey === 'crashFreePct' ? 'xp.soft.manualCrash' : 'xp.soft.manual')}</span>}
                                                    {autoNote && <span className="block text-xs text-color_text_sec">{autoNote}</span>}
                                                </td>
                                                <td className={`px-1 py-2 text-right font-semibold ${pass ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
                                                    {manualKey && data.viewer.isAdmin ? (
                                                        <input inputMode="decimal" aria-label={t(`xp.metric.${k}` as TranslationKey)} value={manual[manualKey]} onChange={(e) => setManual({ ...manual, [manualKey]: e.target.value })} className={`${field} ml-auto w-16 px-2 text-right sm:w-24`} />
                                                    ) : (
                                                        fmt(k, metrics[k])
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-1 py-2 text-right text-color_text_sec">{limit(k, b.thresholds[k])}</td>
                                                <td className="py-2 pl-2 text-right">{pass ? <Pill tone="ok">{t('xp.soft.pass')}</Pill> : <Pill tone="bad">{t('xp.soft.fail')}</Pill>}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                    <section className={`${card} space-y-3`}>
                        <h3 className="font-semibold text-color_text">{t('xp.soft.decision')}</h3>
                        {b.decisions[0] && (
                            <p className="rounded-lg bg-color_hover p-3 text-sm text-color_text">
                                <strong>{t(`xp.decision.${b.decisions[0].decision}` as TranslationKey)}:</strong> {b.decisions[0].reason}
                                <span className="block text-xs text-color_text_sec">{b.decisions[0].decidedBy} · {day(b.decisions[0].decidedAt, locale)}</span>
                            </p>
                        )}
                        {data.viewer.isAdmin ? (
                            <>
                                <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} placeholder={t('xp.soft.reason')} aria-label={t('xp.soft.reason')} className={field} />
                                {DECISIONS.map((d) => (
                                    <button key={d} disabled={reason.trim().length < 5 || (d === 'EXPAND' && !expandable)} onClick={() => decide(d)} className={`${d === 'FIX_RETRY' && !expandable ? btnMain : btn} w-full`}>
                                        {t(`xp.decision.${d}` as TranslationKey)}
                                    </button>
                                ))}
                                {!expandable && <p className="text-xs text-color_text_sec">{t('xp.soft.noExpand')}</p>}
                            </>
                        ) : (
                            <p className="text-sm text-color_text_sec">{t('xp.soft.adminDecides')}</p>
                        )}
                        <p className="text-xs text-color_text_sec">{t('xp.soft.studioSees')}</p>
                    </section>
                </div>
            )}
            {data.viewer.isAdmin && (
                <section className={`${card} max-w-xl space-y-2`}>
                    <h3 className="font-semibold text-color_text">{t('xp.soft.defaults')}</h3>
                    <p className="text-xs text-color_text_sec">{t('xp.soft.defaultsHint')}</p>
                    <div className="flex flex-wrap items-end gap-2">
                        <label className="text-sm text-color_text_sec">
                            {t('xp.metric.d1Pct')} %
                            <input type="number" min={0} max={100} value={d1} onChange={(e) => setD1(Number(e.target.value))} className={`${field} mt-1 w-24`} />
                        </label>
                        <label className="text-sm text-color_text_sec">
                            {t('xp.metric.d7Pct')} %
                            <input type="number" min={0} max={100} value={d7} onChange={(e) => setD7(Number(e.target.value))} className={`${field} mt-1 w-24`} />
                        </label>
                        <button onClick={saveDefaults} className={btn}>{t('xp.brief.save')}</button>
                    </div>
                </section>
            )}
        </div>
    );
}

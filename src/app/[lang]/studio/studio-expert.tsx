'use client';

/**
 * S7 · The studio's view of the expert track (docs/nghiep-vu/20-noi-con-lai-v5.md §1):
 * locked briefs to read and quote on, the last soft-launch decision on each
 * game, and "changes needed" notes, each with a link to send the next build
 * (G1). Nothing here edits the expert track, and never who decided or signed.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { Icon, ui } from '@/src/components/studio-ui';
import type { TranslationKey } from '@/src/constants/translations';
import type { StudioExpertView } from '@/src/lib/studio/expert';
import type { MetricKey } from '@/src/lib/expert/rules';
import { fill, useStudioCopy } from './copy';

const DECISION_STYLE = {
    EXPAND: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    FIX_RETRY: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    STOP: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
} as const;

export function StudioExpert({ expert }: { expert: StudioExpertView | undefined }) {
    const { t, locale } = useLanguage();
    const c = useStudioCopy();
    if (!expert || (!expert.briefs.length && !expert.decisions.length && !expert.changes.length)) return null;
    const day = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', year: 'numeric' });
    const num = (key: MetricKey, v: number) => `${v.toLocaleString(locale)}${key === 'loadSec' ? ' s' : key === 'playMin' ? ' min' : '%'}`;

    return (
        <section className="mt-5 border-t border-border_detail pt-4" aria-label={c.xTitle}>
            <h3 className="text-lg font-semibold text-color_text">{c.xTitle}</h3>

            {expert.changes.length > 0 && (
                <div className="mt-3">
                    <h4 className="text-sm font-semibold text-color_text">{c.xChanges}</h4>
                    <ul className="mt-2 space-y-2">
                        {expert.changes.map((x) => (
                            <li key={x.gameSlug} className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-color_text">
                                <p className="font-semibold">
                                    {x.gameTitle} <span className="font-normal text-color_text_sec">· {day(x.updatedAt)}</span>
                                </p>
                                <p className="mt-1 text-color_text_sec">{fill(c.xChangesLead, { v: x.buildVersion })}</p>
                                <p className="mt-2 whitespace-pre-line break-words">{x.note}</p>
                                {/* G1: "changes needed" leads straight to the form for the next build. */}
                                <Link href={`/studio/games/${x.gameSlug}/builds#new-build`} className={`${ui.primary} mt-3`}>
                                    <Icon name="send" className="h-4 w-4" />
                                    {c.sendBuild}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {expert.decisions.length > 0 && (
                <div className="mt-4">
                    <h4 className="text-sm font-semibold text-color_text">{c.xDecisions}</h4>
                    <ul className="mt-2 space-y-2">
                        {expert.decisions.map((d) => (
                            <li key={d.gameSlug} className="rounded-xl border border-border_detail p-3 text-sm text-color_text">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold">{d.gameTitle}</span>
                                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${DECISION_STYLE[d.decision]}`}>
                                        {t(`xp.decision.${d.decision}` as TranslationKey)}
                                    </span>
                                    <span className="text-[13px] text-color_text_sec">{fill(c.xDecidedOn, { date: day(d.decidedAt) })}</span>
                                </div>
                                <p className="mt-2 whitespace-pre-line break-words">
                                    <span className="font-semibold">{c.xReason}: </span>
                                    {d.reason}
                                </p>
                                {d.rows.length > 0 && (
                                    <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                                        {d.rows.map((r) => (
                                            <li key={r.key} className="flex items-baseline justify-between gap-2 rounded-lg bg-color_main px-2 py-1">
                                                <span className="text-color_text_sec">{t(`xp.metric.${r.key}` as TranslationKey)}</span>
                                                <span className={`tabular-nums font-semibold ${r.pass ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
                                                    {r.pass ? '✓ ' : '✗ '}
                                                    {num(r.key, r.value)}
                                                    {r.threshold != null && <span className="font-normal text-color_text_sec"> · {fill(c.xThreshold, { t: num(r.key, r.threshold) })}</span>}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {expert.briefs.length > 0 && (
                <div className="mt-4">
                    <h4 className="text-sm font-semibold text-color_text">{c.xBriefs}</h4>
                    <p className="mt-1 text-sm text-color_text_sec">{c.xBriefsLead}</p>
                    <ul className="mt-2 space-y-2">
                        {expert.briefs.map((b) => (
                            <li key={b.id} className="rounded-xl border border-border_detail text-sm text-color_text">
                                <details>
                                    <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-2 px-3 py-2">
                                        <span className="font-mono text-[13px] text-color_text_sec">{b.code}</span>
                                        <span className="font-semibold">{b.title}</span>
                                        <span className="text-[13px] text-color_text_sec">{fill(c.xBriefVersion, { v: b.version })}</span>
                                    </summary>
                                    <div className="space-y-2 border-t border-border_detail px-3 py-3">
                                        {b.audience && <Row k={c.xAudience} v={b.audience} />}
                                        {b.minDevice && <Row k={c.xMinDevice} v={b.minDevice} />}
                                        {b.verbs.length > 0 && <Row k={c.xVerbs} v={b.verbs.map((x) => t(`xp.verb.${x}` as TranslationKey)).join(', ')} />}
                                        <Row k={fill(c.xLoop, { n: b.loopSeconds })} v={b.loopText} />
                                        <div>
                                            <p className="font-medium">{t('xp.kills')}</p>
                                            <ul className="mt-1 list-disc pl-5">
                                                {b.kills.map((k, i) => (
                                                    <li key={i} className="break-words">{k.key ? t(`xp.kill.${k.key}` as TranslationKey) : k.text}</li>
                                                ))}
                                            </ul>
                                        </div>
                                        <p>{fill(c.xRetention, { d1: b.d1Pct, d7: b.d7Pct })}</p>
                                        {b.requirements.length > 0 && (
                                            <div>
                                                <p className="font-medium">{c.xRequirements}</p>
                                                <ul className="mt-1 space-y-1">
                                                    {b.requirements.map((r) => (
                                                        <li key={r.code} className="break-words">
                                                            <span className="font-mono text-[13px] text-color_text_sec">{r.code}</span> {r.text}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </details>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}

function Row({ k, v }: { k: string; v: string }) {
    return (
        <p className="break-words">
            <span className="font-medium">{k}: </span>
            <span className="whitespace-pre-line">{v}</span>
        </p>
    );
}

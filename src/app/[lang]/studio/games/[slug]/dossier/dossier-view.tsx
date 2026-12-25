'use client';

/**
 * G4 · `/studio/games/[slug]/dossier`: the launch dossier of a studio game, as
 * one printable sheet ("In hoặc lưu PDF" opens the browser's print dialog; the
 * navbar, footer and buttons are left out of the print). Totals only; each
 * figure states its sample, its source and how it is computed; any figure
 * under the threshold reads "not enough sample".
 */

import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { DossierFigure, DossierView as Dossier } from '@/src/lib/studio/dossier-rules';
import { Q_MIN_SESSIONS } from '@/src/lib/studio/dossier-rules';
import { StudioGate, api } from '../../../studio-shared';
import { Icon, Wrap, ui } from '@/src/components/studio-ui';
import { fill, useDossierCopy, type DossierCopy } from './copy';

type State = 'loading' | 'ok' | 'age' | 'missing' | 'error';

export function DossierView({ slug }: { slug: string }) {
    const { t, locale } = useLanguage();
    const c = useDossierCopy();
    const { status } = useSession();
    const [data, setData] = useState<Dossier | null>(null);
    const [state, setState] = useState<State>('loading');

    useEffect(() => {
        if (status !== 'authenticated') return;
        void api<Dossier & { error?: string }>(`/api/studio/games/${encodeURIComponent(slug)}/dossier`).then((r) => {
            if (r.ok) {
                setData(r.data);
                setState('ok');
            } else setState(r.status === 403 && r.data.error === 'age' ? 'age' : r.status === 404 || r.status === 403 ? 'missing' : 'error');
        });
    }, [status, slug]);

    const back = (
        <Link href={`/studio/games/${slug}`} className={`${ui.link} -ml-1 px-1 print:hidden`}>
            <Icon name="back" className="h-4 w-4" />
            {t('sg.trialTitle')}
        </Link>
    );

    if (status === 'loading') return <Shell>{back}</Shell>;
    if (status !== 'authenticated' || state === 'age') {
        return (
            <Shell>
                {back}
                <div className="mt-4">
                    <StudioGate kind={state === 'age' ? 'age' : 'signin'} next={`/studio/games/${slug}/dossier`} />
                </div>
            </Shell>
        );
    }
    if (state !== 'ok' || !data) {
        return (
            <Shell>
                {back}
                {state === 'loading' ? (
                    <div aria-hidden="true" className={`${ui.card} mt-4 h-96 animate-pulse motion-reduce:animate-none`} />
                ) : (
                    <p role="alert" className={`${ui.card} mt-4 text-[17px] text-color_text`}>
                        {t(state === 'missing' ? 'studio.err.missing' : 'studio.err.generic')}
                    </p>
                )}
            </Shell>
        );
    }

    const day = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
    const vnDate = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
    const time = (iso: string) =>
        new Date(iso).toLocaleString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh', timeZoneName: 'short' });
    const fmt = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 1 });
    const days = data.from && data.to ? Math.round((Date.parse(`${data.to}T00:00:00Z`) - Date.parse(`${data.from}T00:00:00Z`)) / 86_400_000) + 1 : 0;

    return (
        <Shell>
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                {back}
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[13px] text-color_text_sec">{c.printHint}</span>
                    <button type="button" className={ui.primary} onClick={() => window.print()}>
                        <Icon name="file" className="h-4 w-4" />
                        {c.print}
                    </button>
                </div>
            </div>

            <article className={`${ui.card} mt-4 sm:p-10 print:mt-0 print:border-0 print:p-0 print:shadow-none`} aria-labelledby="dossier-title">
                <header className="border-b border-border_detail pb-5">
                    <p className="text-[13px] font-semibold uppercase tracking-wide text-color_text_sec">Game9K · {c.title}</p>
                    <h1 id="dossier-title" className="mt-1 break-words text-[1.75rem] font-bold leading-tight tracking-tight text-color_text sm:text-[2.25rem]">
                        {data.game.title}
                    </h1>
                    <p className="mt-2 text-[15px] text-color_text_sec">
                        {c.studio}: <span className="font-semibold text-color_text">{data.game.studioName}</span>
                        {' · '}
                        {t(`play.category.${data.game.category}` as TranslationKey)}
                        {' · '}
                        {fill(c.since, { date: vnDate(data.game.trialStartedAt) })}
                    </p>
                    <p className="mt-1 break-all text-[13px] text-color_text_sec">game9k.com{data.game.playPath}</p>
                    <p className="mt-3 text-[15px] text-color_text">{fill(c.lead, { game: data.game.title })}</p>
                    <p className="mt-3 text-[15px] font-medium text-color_text">
                        {data.from && data.to ? fill(c.measured, { time: time(data.measuredAt), from: day(data.from), to: day(data.to), days }) : c.noWindow}
                    </p>
                    <p className="mt-2 flex gap-2 text-[13px] leading-relaxed text-color_text_sec">
                        <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{fill(c.rules, { k: data.k })}</span>
                    </p>
                </header>

                {data.from && <Figures c={c} figures={data.figures} fmt={fmt} />}
                <Quality c={c} q={data.quality} fmt={fmt} day={day} />
                <Experts c={c} data={data} vnDate={vnDate} fmt={fmt} />
                <Rounds c={c} rounds={data.rounds} day={day} vnDate={vnDate} />
                {data.from && <ViaTotals c={c} via={data.via} fmt={fmt} />}

                <footer className="mt-8 border-t border-border_detail pt-4 text-[13px] leading-relaxed text-color_text_sec">{c.footer}</footer>
            </article>
        </Shell>
    );
}

function Shell({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-background pb-14 pt-24 sm:pt-28 print:bg-white print:p-0">
            <Wrap className="max-w-[1040px] print:max-w-none print:px-0">{children}</Wrap>
        </div>
    );
}

function NotEnough({ c }: { c: DossierCopy }) {
    return <span className="text-[15px] font-medium text-color_text_sec">{c.notEnough}</span>;
}

function value(f: DossierFigure, c: DossierCopy, fmt: (v: number) => string) {
    if (f.value == null) return <NotEnough c={c} />;
    const unit = f.key.endsWith('Pct') ? '%' : f.key === 'minutesPerPlayer' ? ` ${c.unitMin}` : '';
    return <span className="tabular-nums">{`${fmt(f.value)}${unit}`}</span>;
}

function sample(f: DossierFigure, c: DossierCopy, fmt: (v: number) => string): string {
    if (f.base == null) return '—';
    const n = fmt(f.base);
    if (f.key === 'd1Pct' || f.key === 'd7Pct') return fill(c.sampleCohort, { n });
    if (f.key === 'crashFreePct') return fill(c.sampleSdk, { n });
    if (f.key === 'over3Pct') return fill(c.samplePlays, { n });
    return fill(c.sample, { n });
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    return (
        <section className="mt-8 break-inside-avoid-page" aria-labelledby={id}>
            <h2 id={id} className={ui.h3}>
                {title}
            </h2>
            {children}
        </section>
    );
}

function Figures({ c, figures, fmt }: { c: DossierCopy; figures: DossierFigure[]; fmt: (v: number) => string }) {
    return (
        <Section id="dossier-numbers" title={c.numbersTitle}>
            {/* Phones: one block per figure; computers and print: a table. */}
            <ul className="mt-3 grid gap-3 md:hidden print:hidden">
                {figures.map((f) => (
                    <li key={f.key} className={ui.inset}>
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="font-semibold text-color_text">{c.metric[f.key]}</span>
                            <span className="shrink-0 whitespace-nowrap text-lg font-bold text-color_text">{value(f, c, fmt)}</span>
                        </div>
                        <p className="mt-1 text-[13px] text-color_text_sec">
                            {c.colSample}: {sample(f, c, fmt)}
                        </p>
                        <p className="mt-1 text-[13px] leading-relaxed text-color_text_sec">{c.how[f.key]}</p>
                    </li>
                ))}
            </ul>
            <table className="mt-3 hidden w-full text-left text-[15px] md:table print:table print:text-[12px]">
                <thead className="text-[13px] text-color_text_sec">
                    <tr className="border-b border-border_detail">
                        <th scope="col" className="py-2 pr-3 font-medium">
                            {c.colFigure}
                        </th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">
                            {c.colValue}
                        </th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">
                            {c.colSample}
                        </th>
                        <th scope="col" className="w-[45%] py-2 font-medium">
                            {c.colHow}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {figures.map((f) => (
                        <tr key={f.key} className="border-b border-border_detail align-top last:border-0">
                            <th scope="row" className="py-2.5 pr-3 font-semibold text-color_text">
                                {c.metric[f.key]}
                            </th>
                            <td className="whitespace-nowrap py-2.5 pr-3 text-right font-bold text-color_text">{value(f, c, fmt)}</td>
                            <td className="whitespace-nowrap py-2.5 pr-3 text-right text-[13px] text-color_text_sec">{sample(f, c, fmt)}</td>
                            <td className="py-2.5 text-[13px] leading-relaxed text-color_text_sec">{c.how[f.key]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Section>
    );
}

function Quality({ c, q, fmt, day }: { c: DossierCopy; q: Dossier['quality']; fmt: (v: number) => string; day: (d: string) => string }) {
    return (
        <Section id="dossier-quality" title={c.qualityTitle}>
            {!q ? (
                <p className="mt-2 text-[15px] text-color_text_sec">{c.qNone}</p>
            ) : (
                <>
                    <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className={ui.inset}>
                            <dt className="text-[13px] text-color_text_sec">{c.qLabel}</dt>
                            <dd className="mt-1 text-2xl font-bold text-color_text">{q.q == null ? <NotEnough c={c} /> : <span className="tabular-nums">{q.q}</span>}</dd>
                        </div>
                        <div className={ui.inset}>
                            <dt className="text-[13px] text-color_text_sec">{c.pLabel}</dt>
                            <dd className="mt-1 text-2xl font-bold text-color_text">{q.p == null ? <NotEnough c={c} /> : <span className="tabular-nums">{q.p}</span>}</dd>
                        </div>
                    </dl>
                    {!q.enough && <p className="mt-2 text-[13px] text-color_text_sec">{fill(c.qFew, { min: fmt(Q_MIN_SESSIONS), n: fmt(q.sessions) })}</p>}
                    <p className="mt-2 text-[13px] leading-relaxed text-color_text_sec">{fill(c.qHow, { date: day(q.computedOn), n: fmt(q.sessions) })}</p>
                </>
            )}
        </Section>
    );
}

function Experts({ c, data, vnDate, fmt }: { c: DossierCopy; data: Dossier; vnDate: (iso: string) => string; fmt: (v: number) => string }) {
    const { t } = useLanguage();
    const v = data.verification;
    const d = data.decision;
    return (
        <Section id="dossier-experts" title={c.expertTitle}>
            {v ? (
                <div className="mt-2">
                    <p className="text-[15px] font-medium text-color_text">{fill(c.verified, { build: v.buildVersion, date: vnDate(v.verifiedAt) })}</p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {v.signers.map((s, i) => (
                            <li key={i} className={`${ui.inset} flex items-start gap-2 text-[15px] text-color_text`}>
                                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                <span>{fill(c.signedBy, { label: s.label, date: vnDate(s.signedAt) })}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-2 text-[13px] text-color_text_sec">{c.signNote}</p>
                </div>
            ) : (
                <p className="mt-2 text-[15px] text-color_text_sec">{c.noVerification}</p>
            )}
            <h3 className="mt-5 text-[15px] font-semibold text-color_text">{c.decisionTitle}</h3>
            {d ? (
                <div className={`${ui.inset} mt-2`}>
                    <p className="text-[15px] text-color_text">
                        <span className="font-semibold">{t(`xp.decision.${d.decision}` as TranslationKey)}</span>
                        <span className="text-color_text_sec"> · {fill(c.decided, { date: vnDate(d.decidedAt) })}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-line break-words text-[15px] leading-relaxed text-color_text">{d.reason}</p>
                    {d.rows.length > 0 && (
                        <ul className="mt-2 grid gap-1 text-[13px] text-color_text_sec sm:grid-cols-2">
                            {d.rows.map((r) => (
                                <li key={r.key}>
                                    {t(`xp.metric.${r.key}` as TranslationKey)}: <span className="tabular-nums text-color_text">{fmt(r.value)}</span>
                                    {r.threshold != null && ` (${fill(c.threshold, { v: fmt(r.threshold) })})`} · {r.pass ? c.pass : c.fail}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : (
                <p className="mt-2 text-[15px] text-color_text_sec">{c.noDecision}</p>
            )}
        </Section>
    );
}

function Rounds({ c, rounds, day, vnDate }: { c: DossierCopy; rounds: Dossier['rounds']; day: (d: string) => string; vnDate: (iso: string) => string }) {
    return (
        <Section id="dossier-launchpad" title={c.launchTitle}>
            {!rounds.length ? (
                <p className="mt-2 text-[15px] text-color_text_sec">{c.noRounds}</p>
            ) : (
                rounds.map((r, i) => (
                    <div key={i} className="mt-3">
                        <p className="text-[15px] text-color_text">
                            <span className="font-semibold">
                                {r.version} · {r.title}
                            </span>
                            <span className="text-color_text_sec"> · {c.round[r.status as keyof DossierCopy['round']] ?? r.status}</span>
                        </p>
                        <ol className="mt-2 grid gap-2">
                            {r.milestones.map((m) => (
                                <li key={m.position} className={`${ui.inset} grid gap-1 text-[15px] sm:grid-cols-[2rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-3`}>
                                    <span className="font-semibold tabular-nums text-color_text_sec">{m.position}.</span>
                                    <span className="break-words text-color_text">{m.deliverable}</span>
                                    <span className="text-[13px] text-color_text_sec">
                                        {m.acceptedAt ? fill(c.accepted, { date: vnDate(m.acceptedAt) }) : `${c.milestone[m.status]} · ${fill(c.due, { date: day(m.dueOn) })}`}
                                        {m.evidenceUrl && (
                                            <>
                                                {' · '}
                                                <a href={m.evidenceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-color_accent underline underline-offset-2 print:min-h-0">
                                                    {c.evidence}
                                                </a>
                                            </>
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>
                ))
            )}
        </Section>
    );
}

function ViaTotals({ c, via, fmt }: { c: DossierCopy; via: Dossier['via']; fmt: (v: number) => string }) {
    const cell = (label: string, v: number | null, unit = '') => (
        <div className={ui.inset}>
            <dt className="text-[13px] text-color_text_sec">{label}</dt>
            <dd className="mt-1 text-lg font-bold text-color_text">{v == null ? <NotEnough c={c} /> : <span className="tabular-nums">{`${fmt(v)}${unit}`}</span>}</dd>
        </div>
    );
    return (
        <Section id="dossier-via" title={c.viaTitle}>
            {!via ? (
                <p className="mt-2 text-[15px] text-color_text_sec">{c.viaNone}</p>
            ) : (
                <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                    {cell(c.viaOpens, via.opens)}
                    {cell(c.viaSessions, via.sessions)}
                    {cell(c.viaMinutes, via.playMin, ` ${c.unitMin}`)}
                </dl>
            )}
            <p className="mt-2 text-[13px] leading-relaxed text-color_text_sec">{c.viaHow}</p>
        </Section>
    );
}

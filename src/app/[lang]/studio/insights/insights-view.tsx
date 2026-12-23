'use client';

/**
 * `/studio/insights`: market numbers for signed-in studios (docs/nghiep-vu/
 * 35-so-lieu-gop-cho-studio.md). Aggregates only; every cell under K players
 * reads "not enough data". Charts are plain CSS: no chart library.
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { BuildReturn, CategoryInsight, HourInsight, OwnGameInsight, StudioInsights } from '@/src/lib/studio/insights-math';
import { StudioGate, api } from '../studio-shared';
import { Hero, Icon, Wrap, ui } from '@/src/components/studio-ui';
import { fill, useInsightsCopy, type InsightsCopy } from './copy';
import { Via } from './via-section';

// Doc 95 §3.2: what players tapped and wrote about the studio's games; it loads and fails on its own.
const StudioFeedbackSection = dynamic(() => import('@/src/components/studio-feedback/studio-feedback'), { ssr: false });

type State = 'loading' | 'ok' | 'age' | 'no_studio' | 'error';

export function InsightsView() {
    const { locale } = useLanguage();
    const c = useInsightsCopy();
    const { status } = useSession();
    const [data, setData] = useState<StudioInsights | null>(null);
    const [state, setState] = useState<State>('loading');

    const load = useCallback(async () => {
        setState('loading');
        const r = await api<StudioInsights & { error?: string }>('/api/studio/insights');
        if (r.ok) {
            setData(r.data);
            setState('ok');
        } else setState(r.status === 403 && r.data.error === 'age' ? 'age' : r.status === 403 && r.data.error === 'no_studio' ? 'no_studio' : 'error');
    }, []);

    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    const back = { href: '/studio', label: c.back };
    if (status === 'loading') return <Hero back={back} title={c.title} lead={c.lead} size="md" />;
    if (status !== 'authenticated' || state === 'age') {
        return (
            <>
                <Hero back={back} title={c.title} lead={c.lead} size="md" overlap />
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    <StudioGate kind={state === 'age' ? 'age' : 'signin'} next="/studio/insights" />
                </Wrap>
            </>
        );
    }

    const date = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
    const fmt = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 1 });

    return (
        <>
            <Hero back={back} title={c.title} lead={c.lead} size="md" overlap>
                {data && <p className="text-[15px] font-medium text-sui-ink">{fill(c.window, { days: data.days, from: date(data.from), to: date(data.to) })}</p>}
            </Hero>
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                {state === 'loading' && <div aria-hidden="true" className={`${ui.card} h-72 animate-pulse motion-reduce:animate-none`} />}
                {(state === 'error' || state === 'no_studio' || (state === 'ok' && data && !data.available)) && (
                    <div role={state === 'error' ? 'alert' : undefined} className={`${ui.card} flex flex-wrap items-center justify-between gap-3 shadow-lg`}>
                        <p className="text-[17px] text-color_text">{state === 'no_studio' ? c.noStudio : c.notAvailable}</p>
                        {state === 'error' && (
                            <button type="button" className={ui.secondary} onClick={() => void load()}>
                                {c.retry}
                            </button>
                        )}
                    </div>
                )}
                {state === 'ok' && data?.available && (
                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                        {/* Phones: the privacy note comes first; computers: at the top of the side column. */}
                        <div className="lg:hidden">
                            <Privacy c={c} k={data.k} sparse={data.categories.filter((x) => x.players != null).length < 3} />
                        </div>
                        <div className="grid min-w-0 gap-6">
                            <Categories c={c} rows={data.categories} k={data.k} fmt={fmt} />
                            <Hours c={c} hours={data.hours} k={data.k} fmt={fmt} />
                            {(data.returns.length > 0 || data.own.length > 0) && <Returns c={c} rows={data.returns} k={data.k} fmt={fmt} date={date} />}
                        </div>
                        <aside className="grid min-w-0 gap-6">
                            <div className="hidden lg:block">
                                <Privacy c={c} k={data.k} sparse={data.categories.filter((x) => x.players != null).length < 3} />
                            </div>
                            <Own c={c} games={data.own} k={data.k} fmt={fmt} />
                            <section className={ui.card} aria-labelledby="ins-device">
                                <h2 id="ins-device" className={ui.h3}>
                                    {c.deviceTitle}
                                </h2>
                                <p className="mt-2 text-[15px] leading-relaxed text-color_text_sec">{c.deviceNone}</p>
                            </section>
                            <Defs c={c} />
                        </aside>
                    </div>
                )}
                {(state === 'ok' || state === 'error') && <StudioFeedbackSection />}
                {(state === 'ok' || state === 'error') && <Via />}
            </Wrap>
        </>
    );
}

function Privacy({ c, k, sparse }: { c: InsightsCopy; k: number; sparse: boolean }) {
    return (
        <section className={`${ui.card} shadow-lg`}>
            <p className="flex gap-3 text-[15px] leading-relaxed text-color_text">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sui-accent text-sui-accent-ink">
                    <Icon name="lock" className="h-5 w-5" />
                </span>
                <span>{fill(c.privacy, { k })}</span>
            </p>
            {sparse && <p className="mt-3 text-[15px] leading-relaxed text-color_text_sec">{c.littleData}</p>}
        </section>
    );
}

const NotEnough = ({ c }: { c: InsightsCopy }) => <span className="text-[13px] italic text-color_text_sec">{c.notEnough}</span>;

function Categories({ c, rows, k, fmt }: { c: InsightsCopy; rows: CategoryInsight[]; k: number; fmt: (v: number) => string }) {
    const { t } = useLanguage();
    const top = Math.max(1, ...rows.map((r) => r.players ?? 0));
    const name = (cat: string) => t(`play.category.${cat}` as TranslationKey);
    const v = (x: number | null, suffix = '') => (x == null ? <NotEnough c={c} /> : <span className="tabular-nums">{`${fmt(x)}${suffix}`}</span>);
    return (
        <section className={`${ui.card} shadow-lg`} aria-labelledby="ins-cat">
            <h2 id="ins-cat" className={ui.h2}>
                {c.catTitle}
            </h2>
            <p className="mt-1 text-[15px] text-color_text_sec">{c.catLead}</p>

            {/* Phones: one card per genre, no sideways scrolling. */}
            <ul className="mt-5 grid gap-3 md:hidden">
                {rows.map((r) => (
                    <li key={r.category} className={ui.inset}>
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="font-semibold text-color_text">{name(r.category)}</span>
                            {v(r.players)}
                        </div>
                        <PlayersBar value={r.players} top={top} />
                        <p className="mt-1 text-[13px] text-color_text_sec">{fill(c.gamesUnit, { n: r.games })}</p>
                        {r.players != null && (
                            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] text-color_text_sec">
                                <dt>{c.colSessions}</dt>
                                <dd className="text-right text-color_text">{v(r.sessions)}</dd>
                                <dt>{c.colMinutes}</dt>
                                <dd className="text-right text-color_text">{v(r.minutesPerPlayer)}</dd>
                                <dt>{c.colD1}</dt>
                                <dd className="text-right text-color_text">{v(r.d1Pct, '%')}</dd>
                                <dt>{c.colD7}</dt>
                                <dd className="text-right text-color_text">{v(r.d7Pct, '%')}</dd>
                            </dl>
                        )}
                    </li>
                ))}
            </ul>

            {/* Tablets and computers: a table. */}
            <table className="mt-5 hidden w-full text-left text-[15px] md:table">
                <thead className="text-[13px] text-color_text_sec">
                    <tr className="border-b border-border_detail">
                        <th scope="col" className="py-2 pr-3 font-medium">
                            {c.colCategory}
                        </th>
                        <th scope="col" className="w-[30%] py-2 pr-3 font-medium">
                            {c.colPlayers}
                        </th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">
                            {c.colSessions}
                        </th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">
                            {c.colMinutes}
                        </th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">
                            {c.colD1}
                        </th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">
                            {c.colD7}
                        </th>
                        <th scope="col" className="py-2 text-right font-medium">
                            {c.colGames}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.category} className="border-b border-border_detail last:border-0">
                            <th scope="row" className="py-2.5 pr-3 font-semibold text-color_text">
                                {name(r.category)}
                            </th>
                            <td className="py-2.5 pr-3">
                                <div className="flex items-center gap-2">
                                    <span className="min-w-[4ch]">{v(r.players)}</span>
                                    {r.players != null && (
                                        <div className="flex-1">
                                            <PlayersBar value={r.players} top={top} />
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td className="py-2.5 pr-3 text-right">{r.players == null ? '' : v(r.sessions)}</td>
                            <td className="py-2.5 pr-3 text-right">{r.players == null ? '' : v(r.minutesPerPlayer)}</td>
                            <td className="py-2.5 pr-3 text-right">{r.players == null ? '' : v(r.d1Pct, '%')}</td>
                            <td className="py-2.5 pr-3 text-right">{r.players == null ? '' : v(r.d7Pct, '%')}</td>
                            <td className="py-2.5 text-right tabular-nums text-color_text_sec">{r.games}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="mt-3 text-[13px] text-color_text_sec">{fill(c.hidden, { k })}</p>
        </section>
    );
}

function PlayersBar({ value, top }: { value: number | null; top: number }) {
    if (value == null) return null;
    return (
        <div aria-hidden="true" className="mt-1.5 h-2 rounded-full bg-color_hover">
            <div className="h-full rounded-full bg-sui-accent" style={{ width: `${Math.max(2, (value / top) * 100)}%` }} />
        </div>
    );
}

/** Sequential shade of the accent: five steps by share of the busiest cell. */
const shade = (v: number, top: number) => ['opacity-20', 'opacity-40', 'opacity-60', 'opacity-80', 'opacity-100'][Math.min(4, Math.floor((v / top) * 5))];

function Hours({ c, hours, k, fmt }: { c: InsightsCopy; hours: HourInsight; k: number; fmt: (v: number) => string }) {
    const topCell = Math.max(1, ...hours.cells.flat().map((x) => x ?? 0));
    const topHour = Math.max(1, ...hours.byHour.map((x) => x ?? 0));
    const topDow = Math.max(1, ...hours.byDow.map((x) => x ?? 0));
    const peakHour = hours.byHour.some((x) => x != null) ? hours.byHour.indexOf(topHour) : -1;
    const peakDay = hours.byDow.some((x) => x != null) ? hours.byDow.indexOf(topDow) : -1;
    const tip = (v: number | null) => (v == null ? c.notEnough : fill(c.opens, { n: fmt(v) }));
    return (
        <section className={ui.card} aria-labelledby="ins-hours">
            <h2 id="ins-hours" className={ui.h2}>
                {c.hoursTitle}
            </h2>
            <p className="mt-1 text-[15px] text-color_text_sec">{c.hoursLead}</p>

            <div aria-hidden="true" className="mt-5 grid grid-cols-[2.25rem_minmax(0,1fr)] gap-y-[3px]">
                {hours.cells.map((row, d) => (
                    <div key={d} className="contents">
                        <span className="pr-1 text-[11px] leading-[14px] text-color_text_sec">{c.daysShort[d]}</span>
                        <div className="grid gap-[2px]" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
                            {row.map((v, h) => (
                                <span
                                    key={h}
                                    title={`${c.days[d]} ${h}:00 · ${tip(v)}`}
                                    className={`h-[14px] rounded-[3px] ${v == null ? 'bg-color_hover' : `bg-sui-accent ${shade(v, topCell)}`}`}
                                />
                            ))}
                        </div>
                    </div>
                ))}
                <span />
                <div className="mt-1 grid text-[11px] text-color_text_sec" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                    {[0, 6, 12, 18].map((h) => (
                        <span key={h}>{h}h</span>
                    ))}
                </div>
            </div>
            <p className="mt-2 text-[13px] text-color_text_sec">{fill(c.hidden, { k })}</p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                    <h3 className="text-[15px] font-semibold text-color_text">{c.byHour}</h3>
                    <p className="text-[13px] text-color_text_sec">{peakHour >= 0 ? fill(c.peakHour, { hour: peakHour }) : c.notEnough}</p>
                    <ol className="mt-3 flex h-28 items-end gap-[2px]">
                        {hours.byHour.map((v, h) => (
                            <li key={h} className="flex h-full flex-1 flex-col justify-end" title={`${h}:00 · ${tip(v)}`}>
                                <span className="sr-only">{`${h}:00 · ${tip(v)}`}</span>
                                <span
                                    aria-hidden="true"
                                    className={`block rounded-t-[3px] ${v == null ? 'h-1 bg-color_hover' : 'bg-sui-accent'}`}
                                    style={v == null ? undefined : { height: `${Math.max(4, (v / topHour) * 100)}%` }}
                                />
                            </li>
                        ))}
                    </ol>
                    <div aria-hidden="true" className="mt-1 grid text-[11px] text-color_text_sec" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                        {[0, 6, 12, 18].map((h) => (
                            <span key={h}>{h}h</span>
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="text-[15px] font-semibold text-color_text">{c.byDow}</h3>
                    <p className="text-[13px] text-color_text_sec">{peakDay >= 0 ? fill(c.peakDay, { day: c.days[peakDay] }) : c.notEnough}</p>
                    <ul className="mt-3 grid gap-1.5">
                        {hours.byDow.map((v, d) => (
                            <li key={d} className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 text-[13px]">
                                <span className="text-color_text_sec">
                                    <span aria-hidden="true">{c.daysShort[d]}</span>
                                    <span className="sr-only">{c.days[d]}</span>
                                </span>
                                <span aria-hidden="true" className="h-2.5 rounded-full bg-color_hover">
                                    {v != null && <span className="block h-full rounded-full bg-sui-accent" style={{ width: `${Math.max(2, (v / topDow) * 100)}%` }} />}
                                </span>
                                <span className="text-right tabular-nums text-color_text">{v == null ? <NotEnough c={c} /> : fmt(v)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

function Own({ c, games, k, fmt }: { c: InsightsCopy; games: OwnGameInsight[]; k: number; fmt: (v: number) => string }) {
    const { t } = useLanguage();
    return (
        <section className={ui.card} aria-labelledby="ins-own">
            <h2 id="ins-own" className={ui.h3}>
                {c.ownTitle}
            </h2>
            <p className="mt-1 text-[15px] leading-relaxed text-color_text_sec">{games.length ? c.ownLead : c.ownNone}</p>
            {games.map((g) => (
                <div key={g.slug} className="mt-5">
                    <p className="font-semibold text-color_text">
                        {g.title} <span className="text-[13px] font-normal text-color_text_sec">· {t(`play.category.${g.category}` as TranslationKey)}</span>
                    </p>
                    <ul className="mt-2 grid gap-3">
                        {g.metrics.map((m) => {
                            const pct = m.key.endsWith('Pct') ? '%' : '';
                            return (
                                <li key={m.key} className={ui.inset}>
                                    <div className="flex items-baseline justify-between gap-3">
                                        <span className="text-[15px] text-color_text">{c.metric[m.key]}</span>
                                        <span className="text-lg font-bold tabular-nums text-color_text">{m.value == null ? <NotEnough c={c} /> : `${fmt(m.value)}${pct}`}</span>
                                    </div>
                                    {m.percentile != null && m.median != null ? (
                                        <>
                                            {/* 0–100 track: the median sits at 50, the game at its percentile. */}
                                            <div aria-hidden="true" className="relative mt-2 h-2 rounded-full bg-color_hover">
                                                <span className="absolute left-1/2 top-[-3px] h-[14px] w-[2px] -translate-x-1/2 bg-zinc-400 dark:bg-zinc-500" />
                                                <span
                                                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sui-accent ring-2 ring-color_sec"
                                                    style={{ left: `${Math.min(100, Math.max(0, m.percentile))}%` }}
                                                />
                                            </div>
                                            <p className="mt-2 flex flex-wrap justify-between gap-x-3 text-[13px] text-color_text_sec">
                                                <span>{fill(c.percentile, { p: m.percentile })}</span>
                                                <span>
                                                    {c.median}: <span className="tabular-nums text-color_text">{`${fmt(m.median)}${pct}`}</span>
                                                </span>
                                            </p>
                                        </>
                                    ) : (
                                        <p className="mt-1 text-[13px] text-color_text_sec">{fill(c.peersFew, { k })}</p>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </section>
    );
}

/** Doc 71 · did an update bring earlier players back? One card per update, newest first. */
function Returns({ c, rows, k, fmt, date }: { c: InsightsCopy; rows: BuildReturn[]; k: number; fmt: (v: number) => string; date: (day: string) => string }) {
    return (
        <section className={ui.card} aria-labelledby="ins-returns" data-testid="build-returns">
            <h2 id="ins-returns" className={ui.h2}>
                {c.returns.title}
            </h2>
            <p className="mt-1 text-[15px] text-color_text_sec">{rows.length ? c.returns.lead : c.returns.none}</p>
            {rows.length > 0 && (
                <>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                        {rows.map((r) => (
                            <li key={`${r.slug}:${r.number}`} className={`${ui.inset} min-w-0`}>
                                <p className="break-words font-semibold text-color_text">{r.title}</p>
                                <p className="text-[13px] text-color_text_sec">{fill(c.returns.build, { version: r.version, date: date(r.liveDay) })}</p>
                                <p className="mt-2 text-lg font-bold tabular-nums text-color_text">
                                    {r.before == null || r.back == null ? <NotEnough c={c} /> : fill(c.returns.count, { n: fmt(r.back), total: fmt(r.before) })}
                                </p>
                                {r.before != null && r.back != null && (
                                    <div aria-hidden="true" className="mt-1.5 h-2 rounded-full bg-color_hover">
                                        {r.back > 0 && <div className="h-full rounded-full bg-sui-accent" style={{ width: `${Math.max(2, (r.back / r.before) * 100)}%` }} />}
                                    </div>
                                )}
                                {r.counting && <p className="mt-2 text-[13px] text-color_text_sec">{fill(c.returns.counting, { date: date(r.lastDay) })}</p>}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-[13px] text-color_text_sec">{fill(c.returns.how, { k })}</p>
                </>
            )}
        </section>
    );
}

function Defs({ c }: { c: InsightsCopy }) {
    return (
        <details className={`${ui.card} group`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                {c.defsTitle}
                <Icon name="next" className="h-4 w-4 transition-transform group-open:rotate-90" />
            </summary>
            <ul className="mt-3 grid list-disc gap-2 pl-5 text-[15px] leading-relaxed text-color_text_sec">
                {c.defs.map((d) => (
                    <li key={d}>{d}</li>
                ))}
            </ul>
        </details>
    );
}

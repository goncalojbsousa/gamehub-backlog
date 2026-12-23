'use client';

/** The "Chia sẻ & SEO" area (docs/nghiep-vu/96-chia-se-va-seo.md): sharing, channels, weeks, messages, sharers, SEO, Google. */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { call } from '@/src/components/admin/admin-call';
import { bestChannel, rate, sumChannels, sumSearch, sumWeeks, totals } from '@/src/lib/admin/share-seo/figures';
import { RANGES, SEO_CHECKS, type ArticleReport, type RangeDays, type SearchQuery, type ShareSeoReport } from '@/src/lib/admin/share-seo/types';
import { useShareSeoCopy, type ShareSeoCopy } from './copy';
import { WeekChart } from './week-chart';

const CARD = 'min-w-0 rounded-xl border border-border_detail bg-color_sec p-4';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const BUTTON = `inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover ${FOCUS}`;
const NAMES: Record<string, string> = { zalo: 'Zalo', messenger: 'Messenger', facebook: 'Facebook', tiktok: 'TikTok', google: 'Google', bing: 'Bing', coccoc: 'Cốc Cốc', duckduckgo: 'DuckDuckGo' };
/** Rows of the two long tables before "show all". */
const FEW = 8;

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k: string) => String(values[k] ?? all));
const channelName = (c: ShareSeoCopy, id: string) => NAMES[id] ?? c.channels[id as keyof ShareSeoCopy['channels']] ?? id;

function Card({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
    return (
        <section aria-labelledby={id} className={`${CARD} ${className}`}>
            <h2 id={id} className="text-lg font-bold text-color_text">{title}</h2>
            {children}
        </section>
    );
}

const Note = ({ children }: { children: ReactNode }) => <p className="mt-1 text-xs leading-relaxed text-color_text_sec">{children}</p>;

/** First column names the row; the others are numbers. The first stays in view when a phone scrolls sideways. */
function Table({ heads, rows, empty, label, wide }: { heads: string[]; rows: { key: string; cells: ReactNode[] }[]; empty: string; label: string; wide?: string }) {
    return (
        <div tabIndex={wide ? 0 : undefined} role={wide ? 'region' : undefined} aria-label={wide ? label : undefined} className={`mt-3 overflow-x-auto ${wide ? FOCUS : ''}`}>
            <table className={`w-full border-separate border-spacing-0 ${wide ?? ''}`}>
                <thead>
                    <tr>
                        {heads.map((h, i) => (
                            <th key={h} scope="col" className={`border-b border-border_detail px-2 py-2 text-xs font-semibold text-color_text_sec ${i ? 'text-end' : 'sticky start-0 z-[1] bg-color_sec text-start'}`}>
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.key}>
                            {r.cells.map((cell, i) =>
                                i ? (
                                    <td key={i} className="border-b border-border_detail px-2 py-2 text-end text-sm tabular-nums text-color_text">{cell}</td>
                                ) : (
                                    <th key={i} scope="row" className="sticky start-0 z-[1] border-b border-border_detail bg-color_sec px-2 py-2 text-start text-sm font-medium text-color_text">{cell}</th>
                                )
                            )}
                        </tr>
                    ))}
                    {rows.length === 0 ? (
                        <tr>
                            <td colSpan={heads.length} className="px-2 py-4 text-sm text-color_text_sec">{empty}</td>
                        </tr>
                    ) : null}
                </tbody>
            </table>
        </div>
    );
}

function Sharer({ id, tag, copy: c }: { id: string; tag: string; copy: ShareSeoCopy }) {
    const [state, setState] = useState<'shut' | 'busy' | { text: string }>('shut');
    const open = async () => {
        if (state === 'busy') return;
        if (state !== 'shut') return setState('shut');
        setState('busy');
        const res = await call<{ nickname?: string | null }>(`/api/admin/share-seo/sharer?id=${encodeURIComponent(id)}`).catch(() => null);
        setState({ text: res?.ok ? (res.data.nickname ?? c.anonymous) : c.failed });
    };
    return (
        <button type="button" aria-expanded={typeof state === 'object'} onClick={() => void open()} className={`flex min-h-11 w-full flex-col justify-center rounded-md text-start hover:text-color_accent ${FOCUS}`}>
            <span>{fill(c.player, { tag })}</span>
            <span role="status" className="text-xs font-normal text-color_text_sec">{state === 'busy' ? '…' : typeof state === 'object' ? state.text : null}</span>
        </button>
    );
}

export function ShareSeoPanel() {
    const { locale } = useLanguage();
    const c = useShareSeoCopy();
    const [days, setDays] = useState<RangeDays>(30);
    const [slug, setSlug] = useState('');
    const [data, setData] = useState<ShareSeoReport | null>(null);
    const [state, setState] = useState<'loading' | 'failed' | 'ready'>('loading');
    const [allArticles, setAllArticles] = useState(false);
    const [allSeo, setAllSeo] = useState(false);
    const asked = useRef(0);

    const load = useCallback(async (range: RangeDays) => {
        const mine = ++asked.current;
        setState('loading');
        const res = await call<ShareSeoReport>(`/api/admin/share-seo?days=${range}`).catch(() => null);
        if (mine !== asked.current) return; // another period was chosen meanwhile
        if (res?.ok) setData(res.data);
        setState(res?.ok ? 'ready' : 'failed');
    }, []);
    useEffect(() => void load(days), [days, load]);

    const num = new Intl.NumberFormat(locale);
    const pct = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
    const dec = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    const showPct = (v: number | null) => (v === null ? '–' : pct.format(v));
    const showPlace = (v: number | null) => (v === null ? '–' : dec.format(v));
    const share = (part: number, whole: number) => (whole ? `${num.format(part)} (${showPct(rate(part, whole))})` : '–');

    const header = (
        <header>
            <Link href="/admin" className={`inline-flex min-h-11 items-center gap-1.5 text-sm text-color_text_sec hover:text-color_text ${FOCUS}`}>
                <span aria-hidden="true" className="rtl:rotate-180">←</span> {c.back}
            </Link>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
                    <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>
                </div>
                <div className="flex w-full flex-wrap gap-2 lg:w-auto">
                    <div role="group" aria-label={c.range} className="flex gap-2">
                        {RANGES.map((d) => (
                            <button key={d} type="button" aria-pressed={d === days} onClick={() => setDays(d)} className={d === days ? `${BUTTON} !bg-color_reverse !text-background` : BUTTON}>
                                {fill(c.days, { n: d })}
                            </button>
                        ))}
                    </div>
                    <select aria-label={c.article} value={slug} onChange={(e) => setSlug(e.target.value)} className={`${BUTTON} w-full min-w-0 !text-base sm:w-80`}>
                        <option value="">{c.allArticles}</option>
                        {data?.articles.map((a) => (
                            <option key={a.slug} value={a.slug}>{a.title}</option>
                        ))}
                    </select>
                </div>
            </div>
        </header>
    );

    if (!data) {
        return (
            <>
                {header}
                {state === 'failed' ? (
                    <div role="alert" className={`${CARD} mt-4`}>
                        <p className="text-color_text">{c.failed}</p>
                        <button type="button" onClick={() => void load(days)} className={`${BUTTON} mt-3`}>{c.retry}</button>
                    </div>
                ) : (
                    <div aria-busy="true" className="mt-4 h-96 animate-pulse rounded-xl bg-color_hover" />
                )}
            </>
        );
    }

    const chosen = data.articles.find((a) => a.slug === slug);
    const scope: ArticleReport[] = chosen ? [chosen] : data.articles;
    const channels = sumChannels(scope.map((a) => a.channels));
    const sum = totals(channels);
    const people = (key: 'openers' | 'played' | 'returned', list = scope) => list.reduce((s, a) => s + a[key], 0);
    // An article about Game9K itself has no game to play: its openers are left out of that rate.
    const withGame = scope.filter((a) => a.hasGame);
    const engineSum = (a: ArticleReport) => Object.values(a.engines).reduce((s, n) => s + n, 0);
    const found = sumSearch(scope.flatMap((a) => (a.google ? [a.google] : [])));
    const hasGoogle = data.google.status === 'ready';
    const queries: SearchQuery[] = chosen ? chosen.queries : data.google.queries;
    const weeks = sumWeeks(scope);
    const label = (week: string) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${week.slice(0, 10)}T00:00:00Z`));
    const ranked = [...scope].sort((a, b) => totals(b.channels).opens - totals(a.channels).opens || totals(b.channels).links - totals(a.channels).links);
    const passes = (a: ArticleReport) => a.seo.every((x) => x.ok);
    const checked = [...scope].sort((a, b) => Number(passes(a)) - Number(passes(b)));
    const more = (all: boolean, set: (v: boolean) => void) =>
        scope.length > FEW ? <button type="button" aria-expanded={all} onClick={() => set(!all)} className={`${BUTTON} mt-3 w-full sm:w-auto`}>{all ? c.showLess : fill(c.showAll, { n: scope.length })}</button> : null;
    const articleLink = (a: ArticleReport) => (
        <Link href={`/news/${a.slug}`} dir="auto" className={`line-clamp-2 w-40 hover:underline sm:w-64 ${FOCUS}`}>{a.title}</Link>
    );

    const tiles: Array<[string, string]> = [
        [c.links, num.format(sum.links)],
        [c.opens, num.format(sum.opens)],
        [c.openRate, showPct(rate(sum.opened, sum.links))],
        [c.played, share(people('played', withGame), people('openers', withGame))],
        [c.returned, share(people('returned'), people('openers'))],
        [c.clicks, hasGoogle ? num.format(found.clicks) : '–'],
    ];

    return (
        <>
            {header}
            {state === 'failed' ? (
                <p role="alert" className="mt-3 text-sm text-color_text">
                    {c.failed} <button type="button" onClick={() => void load(days)} className={`${BUTTON} ms-2`}>{c.retry}</button>
                </p>
            ) : null}
            <div aria-busy={state === 'loading'} className={`mt-4 grid gap-4 transition-opacity ${state === 'loading' ? 'opacity-60' : ''}`}>
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                    {tiles.map(([name, value]) => (
                        <div key={name} className={`${CARD} !p-3`}>
                            <dt className="text-xs text-color_text_sec">{name}</dt>
                            <dd className="mt-1 text-xl font-semibold text-color_text">{value}</dd>
                        </div>
                    ))}
                </dl>

                <Card id="by-article" title={c.byArticle}>
                    <Note>{c.periodNote}</Note>
                    <Table
                        label={c.byArticle}
                        wide="min-w-[1020px]"
                        empty={c.empty}
                        heads={[c.article, c.links, c.opens, c.openers, c.played, c.returned, c.best, c.engines, c.clicks, c.impressions, c.position]}
                        rows={(allArticles ? ranked : ranked.slice(0, FEW)).map((a) => {
                            const t = totals(a.channels);
                            const best = bestChannel(a.channels);
                            const engines = Object.entries(a.engines).map(([k, n]) => `${NAMES[k] ?? k} ${num.format(n)}`).join(', ');
                            return {
                                key: a.slug,
                                cells: [
                                    articleLink(a),
                                    num.format(t.links),
                                    num.format(t.opens),
                                    num.format(a.openers),
                                    a.hasGame ? share(a.played, a.openers) : '–',
                                    share(a.returned, a.openers),
                                    best ? channelName(c, best) : '–',
                                    engineSum(a) ? <span key="e">{num.format(engineSum(a))}<span className="block text-xs text-color_text_sec">{engines}</span></span> : '0',
                                    a.google ? num.format(a.google.clicks) : '–',
                                    a.google ? num.format(a.google.impressions) : '–',
                                    showPlace(a.google?.position ?? null),
                                ],
                            };
                        })}
                    />
                    {more(allArticles, setAllArticles)}
                    <div className="mt-3">
                        <Note>{c.enginesNote}</Note>
                        <Note>{c.previewNote}</Note>
                    </div>
                </Card>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <Card id="by-channel" title={c.byChannel}>
                        <Table
                            label={c.byChannel}
                            empty={c.empty}
                            heads={[c.channel, c.links, c.opens, c.openRate]}
                            rows={channels.map((x) => ({ key: x.channel, cells: [channelName(c, x.channel), num.format(x.links), num.format(x.opens), showPct(rate(x.opened, x.links))] }))}
                        />
                        <div className="mt-2"><Note>{c.channelNote}</Note></div>
                    </Card>
                    <Card id="by-week" title={c.byWeek}>
                        <Note>{c.weekNote}</Note>
                        <div className="mt-3"><WeekChart weeks={weeks} copy={c} locale={locale} /></div>
                        <details className="group mt-2">
                            <summary className={`flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-color_text ${FOCUS}`}><span aria-hidden="true" className="transition-transform group-open:rotate-90 rtl:rotate-180">▸</span>{c.asTable}</summary>
                            <Table
                                label={c.byWeek}
                                empty={c.empty}
                                heads={[c.week, c.shareOpens, c.clicks]}
                                rows={[...weeks].reverse().map((w) => ({ key: w.week, cells: [label(w.week), num.format(w.share), w.google === null ? '–' : num.format(w.google)] }))}
                            />
                        </details>
                    </Card>
                </div>

                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                    <Card id="google" title={c.search} className="lg:col-span-2 xl:col-span-1">
                        <p className="mt-1 text-sm text-color_text">
                            {data.google.status === 'ready' ? fill(c.searchReady, { day: label(data.google.lastDay!), at: label(data.google.fetchedAt!) }) : null}
                            {data.google.status === 'waiting' ? c.searchWaiting : null}
                            {data.google.status === 'missing' ? c.searchMissing : null}
                            {data.google.status === 'invalid' ? c.searchInvalid : null}
                            {data.google.status === 'not_migrated' ? c.searchNotMigrated : null}
                        </p>
                        {data.google.status === 'missing' || data.google.status === 'invalid' ? (
                            <ol className="mt-3 grid list-decimal gap-2 ps-5 text-sm text-color_text [overflow-wrap:anywhere]">
                                {c.steps.map((s) => <li key={s}>{s}</li>)}
                            </ol>
                        ) : null}
                        {hasGoogle ? (
                            <>
                                <h3 className="mt-3 text-sm font-semibold text-color_text">{c.topQueries}</h3>
                                <Table
                                    label={c.topQueries}
                                    empty={c.empty}
                                    heads={[c.query, c.clicks, c.impressions, c.position]}
                                    rows={queries.map((q) => ({ key: q.query, cells: [<span key="q" className="[overflow-wrap:anywhere]">{q.query}</span>, num.format(q.clicks), num.format(q.impressions), showPlace(q.position)] }))}
                                />
                            </>
                        ) : null}
                    </Card>
                    <Card id="templates" title={c.templates}>
                        <Note>{c.templatesNote}</Note>
                        <Table
                            label={c.templates}
                            empty={c.empty}
                            heads={[fill(c.template, { n: '' }).trim(), c.copies, c.opens]}
                            rows={data.templates.some((x) => x.copies > 0) ? data.templates.map((x) => ({ key: String(x.no), cells: [fill(c.template, { n: x.no }), num.format(x.copies), x.copies ? num.format(x.opens) : '–'] })) : []}
                        />
                    </Card>
                    <Card id="sharers" title={c.sharers}>
                        <Note>{c.sharersNote}</Note>
                        <Table
                            label={c.sharers}
                            empty={c.empty}
                            heads={[c.sharers, c.links, c.opens]}
                            rows={data.sharers.map((s) => ({ key: s.id, cells: [<Sharer key={s.id} id={s.id} tag={s.tag} copy={c} />, num.format(s.links), num.format(s.opens)] }))}
                        />
                    </Card>
                </div>

                <Card id="seo" title={c.seo}>
                    <Note>{fill(c.seoSummary, { ok: scope.filter(passes).length, all: scope.length })}</Note>
                    <Table
                        label={c.seo}
                        wide="min-w-[1180px]"
                        empty={c.empty}
                        heads={[c.article, ...SEO_CHECKS.map((id) => c.checks[id])]}
                        rows={(allSeo ? checked : checked.slice(0, FEW)).map((a) => ({
                            key: a.slug,
                            cells: [
                                articleLink(a),
                                ...SEO_CHECKS.map((id) => {
                                    const x = a.seo.find((s) => s.id === id);
                                    return x ? (
                                        <span key={id}>
                                            <span className={x.ok ? 'text-emerald-700 dark:text-emerald-400' : 'font-semibold text-amber-800 dark:text-amber-300'}>{x.ok ? `✓ ${c.pass}` : `⚠ ${c.fail}`}</span>
                                            {!x.ok && x.detail ? <span className="block text-xs text-color_text_sec">{x.detail}</span> : null}
                                        </span>
                                    ) : '–';
                                }),
                            ],
                        }))}
                    />
                    {more(allSeo, setAllSeo)}
                </Card>
            </div>
        </>
    );
}

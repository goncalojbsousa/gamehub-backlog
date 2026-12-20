'use client';

/**
 * `/support`: what supporting Game9K means, while no money is taken.
 * Rules: playing stays free, support unlocks nothing and wins nothing, non-supporters
 * are never worse off (docs/quy-tac/04, N4). No pay button, no card field, no amounts
 * guessed: the cost table says "to be published" until the first quarterly report.
 */

import Link from '@/src/components/locale-link';
import { useState } from 'react';
import { Band, Hero, Icon, SectionHead, ui, type StudioIconName } from '@/src/components/studio-ui';
import { COST_IDS, WAY_IDS, useSupportCopy, type CostId, type WayId } from './copy';

const SITE = 'https://game9k.com';

const PROMISE_ICONS: StudioIconName[] = ['gamepad', 'shield', 'users'];

const WAY_ICONS: Record<WayId, StudioIconName> = { share: 'send', together: 'users', feedback: 'mail', rate: 'heart', studio: 'flag' };
const WAY_HREF: Record<Exclude<WayId, 'share'>, string> = {
    together: '/friends',
    feedback: '/feedback?from=%2Fsupport',
    rate: '/play',
    studio: '/studio',
};

const COST_ICONS: Record<CostId, StudioIconName> = {
    hosting: 'chart',
    database: 'lock',
    domain: 'external',
    bandwidth: 'next',
    relay: 'users',
    review: 'check',
    studios: 'flag',
};

export function SupportPage() {
    const c = useSupportCopy();
    return (
        <>
            <Hero title={c.title} lead={c.lead} visual={<Promises />}>
                <p className="flex max-w-[56ch] gap-3 text-[15px] leading-relaxed text-sui-ink" data-testid="support-no-money">
                    <Icon name="info" className="mt-0.5 h-5 w-5 text-sui-accent" />
                    {c.noMoney}
                </p>
            </Hero>

            <Band label="sp-ways">
                <SectionHead id="sp-ways" title={c.waysTitle} lead={c.waysLead} />
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {WAY_IDS.map((id) => (
                        <li key={id} className={`${ui.card} flex gap-4 p-4 sm:flex-col sm:gap-0 sm:p-6`}>
                            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-color_hover text-color_accent">
                                <Icon name={WAY_ICONS[id]} className="h-5 w-5" />
                            </span>
                            <div className="flex min-w-0 flex-1 flex-col">
                                <h3 className={`${ui.h3} sm:mt-4`}>{c.ways[id][0]}</h3>
                                <p className="mt-1 flex-1 text-[15px] leading-relaxed text-color_text_sec sm:mt-1.5">{c.ways[id][1]}</p>
                                <div className="mt-1 sm:mt-3">{id === 'share' ? <ShareButton /> : <Link href={WAY_HREF[id]} className={ui.link}>{c.ways[id][2]}<Icon name="next" className="h-4 w-4" /></Link>}</div>
                            </div>
                        </li>
                    ))}
                </ul>
            </Band>

            <Band tone="paper" label="sp-costs">
                <SectionHead id="sp-costs" title={c.costsTitle} lead={c.costsLead} />
                <div className={`${ui.card} p-0 sm:p-0`}>
                    <table className="w-full border-collapse text-left">
                        <thead className="sr-only sm:not-sr-only sm:table-header-group">
                            <tr className="border-b border-border_detail text-[13px] font-semibold uppercase tracking-wide text-color_text_sec">
                                <th scope="col" className="px-6 py-3">{c.costHead[0]}</th>
                                <th scope="col" className="px-6 py-3">{c.costHead[1]}</th>
                                <th scope="col" className="px-6 py-3 text-right">{c.costHead[2]}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {COST_IDS.map((id) => (
                                <tr key={id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-border_detail px-5 py-4 last:border-b-0 sm:table-row sm:p-0">
                                    <th scope="row" className="flex items-center gap-3 font-semibold text-color_text sm:table-cell sm:px-6 sm:py-4">
                                        <span className="flex items-center gap-3">
                                            <Icon name={COST_ICONS[id]} className="h-5 w-5 text-color_accent" />
                                            {c.costs[id][0]}
                                        </span>
                                    </th>
                                    <td className="col-span-2 row-start-2 mt-1 pl-8 text-[15px] leading-relaxed text-color_text_sec sm:mt-0 sm:table-cell sm:px-6 sm:py-4">{c.costs[id][1]}</td>
                                    <td className="col-start-2 row-start-1 text-right sm:table-cell sm:px-6 sm:py-4">
                                        <span className="inline-flex min-h-7 items-center whitespace-nowrap rounded-full bg-color_hover px-3 text-[13px] font-semibold text-color_text_sec">{c.tbd}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Band>

            <Band label="sp-report">
                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
                    <div>
                        <h2 id="sp-report" className={ui.h2}>{c.reportTitle}</h2>
                        <p className="mt-2 text-base leading-relaxed text-color_text_sec">{c.reportLead}</p>
                        <ul className="mt-5 space-y-3">
                            {c.reportItems.map((item) => (
                                <li key={item} className="flex gap-3 text-base text-color_text">
                                    <Icon name="file" className="mt-0.5 h-5 w-5 text-color_accent" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex gap-4 self-start rounded-2xl border border-dashed border-border_detail p-5 sm:p-6">
                        <Icon name="clock" className="h-6 w-6 text-color_text_sec" />
                        <p className="text-base leading-relaxed text-color_text">{c.reportEmpty}</p>
                    </div>
                </div>
            </Band>

            <Band tone="ink" label="sp-plus">
                <h2 id="sp-plus" className="text-[1.75rem] font-bold leading-tight tracking-tight sm:text-[2.25rem]">{c.plusTitle}</h2>
                <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-sui-mute sm:text-[17px]">{c.plusLead}</p>
                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    <div className="border-t border-sui-line pt-5">
                        <h3 className="text-lg font-semibold">{c.plusSells}</h3>
                        <ul className="mt-4 space-y-3">
                            {c.plusItems.map((item) => (
                                <li key={item} className="flex gap-3 text-base text-sui-ink">
                                    <Icon name="plus" className="mt-0.5 h-5 w-5 text-sui-accent" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="border-t border-sui-line pt-5">
                        <h3 className="text-lg font-semibold">{c.plusNeverTitle}</h3>
                        <ul className="mt-4 space-y-3">
                            {c.plusNever.map((item) => (
                                <li key={item} className="flex gap-3 text-base text-sui-ink">
                                    <Icon name="lock" className="mt-0.5 h-5 w-5 text-sui-accent" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </Band>

            <Band label="sp-ask">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 id="sp-ask" className={ui.h2}>{c.askTitle}</h2>
                        <p className="mt-2 text-base leading-relaxed text-color_text_sec">{c.askText}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <a href="mailto:admin@game9k.com?subject=%E1%BB%A6ng%20h%E1%BB%99%20Game9K" className={ui.primary}>
                            <Icon name="mail" className="h-4 w-4" />
                            {c.askMail}
                        </a>
                        <Link href="/feedback?from=%2Fsupport" className={ui.secondary}>{c.askFeedback}</Link>
                    </div>
                </div>
            </Band>
        </>
    );
}

/** The hero's right column: the three promises, kept above the fold on a laptop. */
function Promises() {
    const c = useSupportCopy();
    return (
        <section aria-labelledby="sp-promise" className="rounded-3xl bg-sui-raised p-6 ring-1 ring-sui-line sm:p-8">
            <h2 id="sp-promise" className="text-lg font-semibold text-sui-ink">{c.promiseTitle}</h2>
            <ul className="mt-5 space-y-5">
                {c.promises.map(([title, text], i) => (
                    <li key={title} className="flex gap-4">
                        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-sui-accent text-sui-accent-ink">
                            <Icon name={PROMISE_ICONS[i] ?? 'check'} className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <h3 className="font-semibold text-sui-ink">{title}</h3>
                            <p className="mt-1 text-[15px] leading-relaxed text-sui-mute">{text}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** The system share sheet on phones; elsewhere copies the address. No account, nothing stored. */
function ShareButton() {
    const c = useSupportCopy();
    const [note, setNote] = useState('');
    const share = async () => {
        if (typeof navigator.share === 'function') {
            try {
                await navigator.share({ title: 'Game9K', text: c.shareText, url: SITE });
                return;
            } catch (e) {
                if ((e as Error)?.name === 'AbortError') return;
            }
        }
        try {
            await navigator.clipboard.writeText(`${c.shareText} ${SITE}`);
            setNote(c.copied);
        } catch {
            setNote(SITE);
        }
    };
    return (
        <>
            <button type="button" onClick={share} className={`${ui.link} cursor-pointer`}>
                {c.ways.share[2]}
                <Icon name="send" className="h-4 w-4" />
            </button>
            <p role="status" className="text-[13px] text-color_text_sec">{note}</p>
        </>
    );
}

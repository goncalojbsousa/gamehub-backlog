'use client';

/** `/launchpad`: the open version plans, how it works, and where the money comes from. */

import Link from '@/src/components/locale-link';
import type { RoundView } from '@/src/lib/launchpad/rules';
import { cardImageUrl } from '@/src/data/playcombo';
import { fill } from '@/src/app/[lang]/studio/copy';
import { Band, Cover, Hero, Icon, SectionHead, Steps, ui, type StudioIconName } from '@/src/components/studio-ui';
import { useLaunchpadCopy } from './copy';
import { RoundPill, RoundProgress } from './parts';

const MONEY_ICONS: StudioIconName[] = ['banknote', 'shield', 'lock'];

export function LaunchpadHome({ rounds }: { rounds: RoundView[] }) {
    const { c } = useLaunchpadCopy();
    const featured = rounds.find((r) => r.status === 'BUILDING' || r.status === 'OPEN') ?? rounds[0];
    return (
        <>
            <Hero
                title={c.title}
                lead={c.lead}
                visual={
                    featured ? (
                        <Featured round={featured} />
                    ) : (
                        <div className="flex gap-4 rounded-3xl bg-sui-raised p-6 ring-1 ring-sui-line sm:p-8">
                            <Icon name="flag" className="h-6 w-6 text-sui-accent" />
                            <p className="text-[17px] leading-relaxed text-sui-ink">{c.empty}</p>
                        </div>
                    )
                }
            >
                <p className="flex max-w-[56ch] gap-3 text-[15px] leading-relaxed text-sui-ink">
                    <Icon name="info" className="mt-0.5 h-5 w-5 text-sui-accent" />
                    {c.noMoney}
                </p>
                <Link href="/studio/launchpad" className={`${ui.accent} mt-6`}>
                    {c.forStudio}
                    <Icon name="next" className="h-4 w-4" />
                </Link>
            </Hero>

            {rounds.length > 1 && (
                <Band label="lp-all">
                    <SectionHead id="lp-all" title={c.back} />
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {rounds.map((r) => (
                            <li key={r.id}>
                                <RoundCard round={r} />
                            </li>
                        ))}
                    </ul>
                </Band>
            )}

            <Band tone="paper" label="lp-steps">
                <SectionHead id="lp-steps" title={c.stepsTitle} />
                <Steps steps={c.steps.map(([title, text]) => ({ title, text }))} />
            </Band>

            <Band tone="ink" label="lp-money">
                <h2 id="lp-money" className="text-[1.75rem] font-bold leading-tight tracking-tight sm:text-[2.25rem]">{c.moneyTitle}</h2>
                <ul className="mt-8 grid gap-6 md:grid-cols-3">
                    {c.money.map((line, i) => (
                        <li key={line} className="flex gap-4 border-t border-sui-line pt-5 md:block">
                            <Icon name={MONEY_ICONS[i] ?? 'info'} className="h-6 w-6 text-sui-accent" />
                            <p className="text-base leading-relaxed text-sui-ink md:mt-4 sm:text-[17px]">{line}</p>
                        </li>
                    ))}
                </ul>
                <a href="mailto:admin@game9k.com?subject=Launchpad" className={`${ui.onBand} mt-10`}>
                    <Icon name="mail" className="h-4 w-4" />
                    {c.sponsor}
                </a>
            </Band>
        </>
    );
}

/** The plan on the first screen: its cover, where the work stands and what it costs. */
function Featured({ round: r }: { round: RoundView }) {
    const { c, vnd } = useLaunchpadCopy();
    return (
        <Link href={`/launchpad/${r.id}`} className="group block overflow-hidden rounded-3xl bg-sui-raised ring-1 ring-sui-line transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sui-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <Cover title={r.gameTitle} src={r.gameImage ? cardImageUrl(r.gameImage, 960) : null} eager className="aspect-[16/9]" />
            <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <RoundPill status={r.status} onBand />
                    <span className="text-[15px] text-sui-mute">{fill(c.by, { studio: r.studioName, version: r.version })}</span>
                </div>
                <p className="mt-3 break-words text-xl font-bold leading-snug text-sui-ink sm:text-2xl">
                    {r.gameTitle}: {r.title}
                </p>
                <div className="mt-4">
                    <RoundProgress round={r} onBand size="lg" />
                </div>
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-sui-ink">
                    <span className="inline-flex items-center gap-1.5">
                        <Icon name="wallet" className="h-4 w-4 text-sui-mute" />
                        <span className="sr-only">{c.budget}: </span>
                        <strong className="tabular-nums">{vnd(r.budgetVnd)}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Icon name="users" className="h-4 w-4 text-sui-mute" />
                        {fill(c.followers, { n: r.followers })}
                    </span>
                </p>
            </div>
        </Link>
    );
}

function RoundCard({ round: r }: { round: RoundView }) {
    const { c, vnd } = useLaunchpadCopy();
    return (
        <Link
            href={`/launchpad/${r.id}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border_detail bg-color_sec transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent motion-reduce:transition-none"
        >
            <Cover title={r.gameTitle} src={r.gameImage ? cardImageUrl(r.gameImage, 640) : null} className="aspect-[16/9]" />
            <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                    <RoundPill status={r.status} />
                </div>
                <p className="mt-3 break-words text-lg font-semibold leading-snug text-color_text">
                    {r.gameTitle}: {r.title}
                </p>
                <p className="mt-1 text-[15px] text-color_text_sec">{fill(c.by, { studio: r.studioName, version: r.version })}</p>
                <div className="mt-auto pt-5">
                    <RoundProgress round={r} />
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-color_text">
                        <span>
                            {c.budget}: <strong className="tabular-nums">{vnd(r.budgetVnd)}</strong>
                        </span>
                        <span className="text-color_text_sec">{fill(c.followers, { n: r.followers })}</span>
                    </p>
                </div>
            </div>
        </Link>
    );
}

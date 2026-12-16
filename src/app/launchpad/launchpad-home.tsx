'use client';

/** `/launchpad`: the open version plans, how it works, and where the money comes from. */

import Link from 'next/link';
import type { RoundView } from '@/src/lib/launchpad/rules';
import { cardImageUrl } from '@/src/data/playcombo';
import { fill } from '@/src/app/studio/copy';
import { card, primary, secondary } from '@/src/app/friends/friends-shared';
import { useLaunchpadCopy } from './copy';
import { RoundPill, RoundProgress } from './parts';

export function LaunchpadHome({ rounds }: { rounds: RoundView[] }) {
    const { c, vnd } = useLaunchpadCopy();
    return (
        <div className="container mx-auto max-w-5xl px-4 py-6">
            <h1 className="text-2xl font-bold text-color_text sm:text-4xl">{c.title}</h1>
            <p className="mt-3 max-w-3xl text-lg text-color_text_sec">{c.lead}</p>
            <p className="mt-3 max-w-3xl font-medium text-color_text">{c.noMoney}</p>

            {rounds.length === 0 ? (
                <p className={`${card} mt-6 text-color_text`}>{c.empty}</p>
            ) : (
                <ul className="mt-6 grid gap-4 md:grid-cols-2">
                    {rounds.map((r) => (
                        <li key={r.id}>
                            <Link href={`/launchpad/${r.id}`} className={`${card} flex h-full flex-col gap-3 hover:bg-color_hover`}>
                                <span className="flex items-start gap-3">
                                    {r.gameImage && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={cardImageUrl(r.gameImage, 200)} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                                    )}
                                    <span className="min-w-0">
                                        <span className="block font-semibold text-color_text">{r.gameTitle}: {r.title}</span>
                                        <span className="block text-sm text-color_text_sec">{fill(c.by, { studio: r.studioName, version: r.version })}</span>
                                        <span className="mt-1 block"><RoundPill status={r.status} /></span>
                                    </span>
                                </span>
                                <span className="mt-auto block"><RoundProgress round={r} /></span>
                                <span className="text-sm text-color_text_sec">
                                    {c.budget}: {vnd(r.budgetVnd)} · {fill(c.followers, { n: r.followers })}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            <section aria-labelledby="lp-steps" className="mt-12">
                <h2 id="lp-steps" className="text-xl font-semibold text-color_text">{c.stepsTitle}</h2>
                <ol className="mt-4 grid gap-4 md:grid-cols-2">
                    {c.steps.map(([name, text], i) => (
                        <li key={name} className="flex gap-3">
                            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-color_accent font-semibold text-white dark:text-background">{i + 1}</span>
                            <div>
                                <p className="font-medium text-color_text">{name}</p>
                                <p className="text-color_text_sec">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <Link href="/studio/launchpad" className={`${primary} mt-6 inline-flex min-h-11 items-center`}>{c.forStudio}</Link>
            </section>

            <section aria-labelledby="lp-money" className="mt-12">
                <h2 id="lp-money" className="text-xl font-semibold text-color_text">{c.moneyTitle}</h2>
                <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-color_text">
                    {c.money.map((line) => <li key={line}>{line}</li>)}
                </ul>
                <a href="mailto:admin@game9k.com?subject=Launchpad" className={`${secondary} mt-4 inline-flex min-h-11 items-center`}>{c.sponsor}</a>
            </section>
        </div>
    );
}

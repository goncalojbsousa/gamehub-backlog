'use client';

import Link from 'next/link';
import { card } from './studio-shared';
import { useStudioCopy } from './copy';

/** How a game gets in, what the studio keeps and what the game needs: read before signing in. */
export function StudioGuide() {
    const c = useStudioCopy();
    return (
        <>
            <section className="mt-8" aria-labelledby="studio-steps">
                <h2 id="studio-steps" className="text-lg font-semibold text-color_text sm:text-xl">
                    {c.guideTitle}
                </h2>
                <ol className="mt-3 space-y-4">
                    {c.steps.map(([title, body], i) => (
                        <li key={title} className="flex gap-3">
                            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-color_accent text-sm font-bold text-white dark:text-background">
                                {i + 1}
                            </span>
                            <div>
                                <p className="font-semibold text-color_text">{title}</p>
                                <p className="text-sm text-color_text_sec">{body}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <List title={c.keepTitle} items={c.keep} />
                <List title={c.needTitle} items={c.need} />
            </div>
            <p className="mt-4 text-sm text-color_text_sec">{c.moneyNote}</p>
            <p className="mt-1 flex flex-wrap gap-x-4">
                <Link href="/studio/rules" className="inline-flex min-h-11 items-center font-medium text-color_accent underline underline-offset-4">
                    {c.readRules}
                </Link>
                <Link href="/studio/terms" className="inline-flex min-h-11 items-center font-medium text-color_accent underline underline-offset-4">
                    {c.readTerms}
                </Link>
            </p>
        </>
    );
}

function List({ title, items }: { title: string; items: string[] }) {
    return (
        <section className={card}>
            <h2 className="font-semibold text-color_text">{title}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-color_text">
                {items.map((i) => (
                    <li key={i}>{i}</li>
                ))}
            </ul>
        </section>
    );
}

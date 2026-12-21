'use client';

/**
 * The public half of `/studio/submit` (21/12/2026, after IGVN's submit page): what
 * Game9K welcomes, what it never takes, and the technical needs. It sits outside
 * the form's Suspense, so the server renders it into the HTML for search engines.
 */

import Link from '@/src/components/locale-link';
import { Checklist, Icon, ui } from '@/src/components/studio-ui';
import { useStudioCopy } from '../copy';
import { useSubmitCopy } from './copy';

/** What is refused: a red cross instead of the tick (kept here, so the shared studio-ui stays light). */
function NoList({ items }: { items: string[] }) {
    return (
        <ul className="space-y-3">
            {items.map((i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-color_text">
                    <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-red-600/15 text-red-700 dark:bg-red-400/15 dark:text-red-300">
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </span>
                    <span>{i}</span>
                </li>
            ))}
        </ul>
    );
}

export function SubmitCriteria() {
    const c = useStudioCopy();
    const s = useSubmitCopy();
    return (
        <aside className="grid gap-6">
            <section className={ui.card}>
                <h2 className={`${ui.h3} mb-4`}>{s.welcomeTitle}</h2>
                <Checklist items={s.welcome} />
            </section>
            <section className={ui.card}>
                <h2 className={`${ui.h3} mb-4`}>{s.notFitTitle}</h2>
                <NoList items={s.notFit} />
            </section>
            <section className={ui.card}>
                <h2 className={`${ui.h3} mb-4`}>{s.techTitle}</h2>
                <Checklist items={c.need} />
                <Link href="/studio/rules" className={`${ui.link} mt-3`}>
                    <Icon name="book" className="h-4 w-4" />
                    {c.readRules}
                </Link>
            </section>
        </aside>
    );
}

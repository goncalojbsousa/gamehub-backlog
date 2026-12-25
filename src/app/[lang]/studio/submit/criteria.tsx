'use client';

/**
 * The public half of `/studio/submit` (21/12/2026, after IGVN's submit page): what
 * Game9K welcomes and the technical needs, side by side under the form. The technical
 * list already says no gambling, cards, casino, crypto or NFT, so there is no separate
 * "not accepted" card (owner, 21/12/2026). It sits outside the form's Suspense, so the
 * server renders it into the HTML for search engines.
 */

import Link from '@/src/components/locale-link';
import { Checklist, Icon, ui } from '@/src/components/studio-ui';
import { useStudioCopy } from '../copy';
import { useSubmitCopy } from './copy';

export function SubmitCriteria() {
    const c = useStudioCopy();
    const s = useSubmitCopy();
    return (
        <aside className="grid gap-6 md:grid-cols-2">
            <section className={ui.card}>
                <h2 className={`${ui.h3} mb-4`}>{s.welcomeTitle}</h2>
                <Checklist items={s.welcome} />
            </section>
            <section className={ui.card}>
                <h2 className={`${ui.h3} mb-4`}>{s.techTitle}</h2>
                <Checklist items={c.need} />
                <p className="mt-3 flex flex-wrap gap-x-6">
                    <Link href="/studio/rules" className={ui.link}>
                        <Icon name="book" className="h-4 w-4" />
                        {c.readRules}
                    </Link>
                    <Link href="/studio/starter-kit" className={ui.link}>
                        <Icon name="download" className="h-4 w-4" />
                        {c.kitLink}
                    </Link>
                </p>
            </section>
        </aside>
    );
}

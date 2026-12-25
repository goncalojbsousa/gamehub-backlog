'use client';

import Link from '@/src/components/locale-link';
import { Band, Checklist, Icon, SectionHead, Steps, ui } from '@/src/components/studio-ui';
import { useStudioCopy } from './copy';

/** How a game gets in, what the studio keeps and what the game needs: read before signing in. */
export function StudioGuide() {
    const c = useStudioCopy();
    return (
        <Band tone="paper" label="studio-steps">
            <SectionHead id="studio-steps" title={c.guideTitle} />
            <Steps steps={c.steps.map(([title, text]) => ({ title, text }))} />
            <div className="mt-12 grid gap-6 md:grid-cols-2">
                <List title={c.keepTitle} items={c.keep} />
                <List title={c.needTitle} items={c.need} />
            </div>
            <p className="mt-6 max-w-[70ch] text-[15px] leading-relaxed text-color_text_sec">{c.moneyNote}</p>
            <p className="mt-2 flex flex-wrap gap-x-6">
                <Link href="/studio/rules" className={ui.link}>
                    <Icon name="book" className="h-4 w-4" />
                    {c.readRules}
                </Link>
                <Link href="/studio/terms" className={ui.link}>
                    <Icon name="file" className="h-4 w-4" />
                    {c.readTerms}
                </Link>
                <Link href="/studio/starter-kit" className={ui.link}>
                    <Icon name="download" className="h-4 w-4" />
                    {c.kitLink}
                </Link>
            </p>
        </Band>
    );
}

function List({ title, items }: { title: string; items: string[] }) {
    return (
        <section className={ui.card}>
            <h3 className={`${ui.h3} mb-4`}>{title}</h3>
            <Checklist items={items} />
        </section>
    );
}

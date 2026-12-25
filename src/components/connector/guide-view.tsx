'use client';

/** /connect/claude: how to connect, what Claude sees, how to stop (docs/nghiep-vu/138 mục 10). */

import Link from '@/src/components/locale-link';
import { useConnectorCopy } from './copy';
import { CARD, SECONDARY } from './ui';

export function GuideView({ state, address }: { state: 'open' | 'soon' | 'off'; address: string }) {
    const c = useConnectorCopy();
    const h2 = 'text-lg font-bold text-color_text';
    return (
        <article data-testid="connector-guide">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.guideTitle}</h1>
            <p className="mt-3 max-w-3xl leading-relaxed text-color_text_sec">{c.guideIntro}</p>
            {state !== 'open' && (
                <p className={`${CARD} mt-5 text-color_text`} data-testid="connector-state">
                    <strong>{state === 'soon' ? c.soonTitle : c.offTitle}.</strong> {state === 'soon' ? c.soonText : c.offText}
                </p>
            )}
            <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-start">
                <section className={CARD}>
                    <h2 className={h2}>{c.stepsTitle}</h2>
                    <p className="mt-2 text-sm text-color_text_sec"><strong className="text-color_text">{c.needTitle}:</strong> {c.need}</p>
                    <ol className="mt-3 list-decimal space-y-2 ps-5 text-color_text">{c.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                    <p className="mt-4 text-sm font-semibold text-color_text">{c.address}</p>
                    <code dir="ltr" className="mt-1 block select-all break-all rounded-lg border border-border_detail bg-color_main p-3 text-sm text-color_text">{address}</code>
                    <p className="mt-3 text-sm text-color_text_sec">{c.work}</p>
                </section>
                <div className="space-y-4">
                    <section className={CARD}>
                        <h2 className={h2}>{c.seesTitle}</h2>
                        <ul className="mt-2 list-disc space-y-1 ps-5 text-color_text">{[c.sees, c.notSees, c.limits].map((s) => <li key={s}>{s}</li>)}</ul>
                    </section>
                    <section className={CARD}>
                        <h2 className={h2}>{c.widgetTitle}</h2>
                        <p className="mt-2 text-color_text">{c.widget}</p>
                        <p className="mt-2 text-color_text">{c.lockNote}</p>
                    </section>
                    <section className={CARD}>
                        <h2 className={h2}>{c.stopTitle}</h2>
                        <p className="mt-2 text-color_text">{c.stop}</p>
                        <Link href="/me/connections" className={`${SECONDARY} mt-4`}>{c.listTitle}</Link>
                    </section>
                </div>
            </div>
            <p className="mt-6 text-sm text-color_text_sec">{c.owner}</p>
        </article>
    );
}

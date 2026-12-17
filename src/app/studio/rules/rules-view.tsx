'use client';

/**
 * P0 · `/studio/rules`: the numbered G9K rules every studio game is checked
 * against, public so a studio reads them before sending. QA cites these
 * numbers on every "changes" or "reject"; each has an anchor (#G9K-7).
 */
import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { ACTIVE_RULES } from '@/src/lib/studio/game-rules';
import { card } from '../studio-shared';
import { useStudioCopy } from '../copy';

export function StudioRulesView() {
    const { t, locale } = useLanguage();
    const c = useStudioCopy();
    return (
        <div className="container mx-auto max-w-3xl px-4 py-6">
            <Link href="/studio" className="text-sm text-color_text_sec hover:underline">
                ← {t('studio.title')}
            </Link>
            <h1 className="mt-3 text-2xl font-bold text-color_text sm:text-3xl">{c.rulesTitle}</h1>
            <p className="mt-2 text-color_text_sec">{c.rulesLead}</p>
            <ol className="mt-6 space-y-3">
                {ACTIVE_RULES.map((r) => {
                    const text = locale === 'vi' ? r.vi : r.en;
                    return (
                        <li key={r.code} id={r.code} className={`${card} scroll-mt-28`}>
                            <p className="flex flex-wrap items-baseline gap-x-2">
                                <span className="font-mono text-sm font-bold text-color_accent">{r.code}</span>
                                <span className="font-semibold text-color_text">{text.title}</span>
                                <span className="text-xs text-color_text_sec">
                                    {c.rulesGate}: {t(`studio.gate.${r.gate}` as TranslationKey)}
                                </span>
                            </p>
                            <p className="mt-1 text-sm text-color_text">{text.text}</p>
                        </li>
                    );
                })}
            </ol>
            <section className={`${card} mt-6`} aria-labelledby="rules-numbers">
                <h2 id="rules-numbers" className="font-semibold text-color_text">{c.rulesNumbersTitle}</h2>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-color_text">
                    {c.rulesNumbers.map((x) => (
                        <li key={x}>{x}</li>
                    ))}
                </ul>
            </section>
            <p className="mt-4 flex flex-wrap gap-x-4">
                <Link href="/studio/terms" className="inline-flex min-h-11 items-center font-medium text-color_accent underline underline-offset-4">{c.readTerms}</Link>
                <Link href="/playground/test-game#report-rounds" className="inline-flex min-h-11 items-center font-medium text-color_accent underline underline-offset-4">g9k.js</Link>
            </p>
        </div>
    );
}

'use client';

/**
 * P0 · `/studio/rules`: the numbered G9K rules every studio game is checked
 * against, public so a studio reads them before sending. QA cites these
 * numbers on every "changes" or "reject"; each has an anchor (#G9K-7).
 */
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { ACTIVE_RULES } from '@/src/lib/studio/game-rules';
import { Band, Checklist, Hero, Icon, Pill, Wrap, ui } from '@/src/components/studio-ui';
import { useStudioCopy } from '../copy';
import { useRuleText } from '@/src/components/studio/use-rule-text';

export function StudioRulesView() {
    const { t } = useLanguage();
    const c = useStudioCopy();
    const ruleText = useRuleText();
    return (
        <>
            <Hero back={{ href: '/studio', label: t('studio.title') }} title={c.rulesTitle} lead={c.rulesLead} size="md" overlap />
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                <ol className="grid gap-4 md:grid-cols-2">
                    {ACTIVE_RULES.map((r) => {
                        const text = ruleText(r);
                        return (
                            <li key={r.code} id={r.code} className={`${ui.card} flex scroll-mt-28 flex-col target:ring-2 target:ring-sui-accent`}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="rounded-lg bg-sui-band px-2.5 py-1 font-mono text-[13px] font-bold text-sui-ink">{r.code}</span>
                                    <Pill tone="neutral">
                                        {c.rulesGate}: {t(`studio.gate.${r.gate}` as TranslationKey)}
                                    </Pill>
                                </div>
                                <p className="mt-3 text-lg font-semibold leading-snug text-color_text">{text.title}</p>
                                <p className="mt-2 text-[15px] leading-relaxed text-color_text">{text.text}</p>
                            </li>
                        );
                    })}
                </ol>
            </Wrap>
            <Band tone="paper" label="rules-numbers">
                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
                    <h2 id="rules-numbers" className={ui.h2}>
                        {c.rulesNumbersTitle}
                    </h2>
                    <div>
                        <Checklist items={c.rulesNumbers} />
                        <p className="mt-6 flex flex-wrap gap-x-6">
                            <Link href="/studio/terms" className={ui.link}>
                                <Icon name="file" className="h-4 w-4" />
                                {c.readTerms}
                            </Link>
                            <Link href="/playground/test-game#report-rounds" className={ui.link}>
                                <Icon name="gamepad" className="h-4 w-4" />
                                g9k.js
                            </Link>
                        </p>
                    </div>
                </div>
            </Band>
        </>
    );
}

'use client';

/**
 * Bản tin Hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.2): the page Chip writes when a stage is
 * finished, opened from the travel logbook. "Chia sẻ" is the stage's own share card, already there
 * (JourneyShare → /api/share, kind JOURNEY): only which stage was finished goes out, never what is
 * written on the page. Whoever opens the link lands on the Journey.
 */

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { Newspaper } from '@/src/components/newspaper/newspaper';
import { StageDisc } from '@/src/components/journey/hub/stage-disc';
import { JourneyShare } from '@/src/components/journey/hub/journey-share';
import { stageKey } from '@/src/components/journey/hub/journey-panel';
import { stageId, type JourneyPayload } from '@/src/components/journey/hub/model';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { gameTitle } from '@/src/data/playcombo';
import type { FirstLine } from '@/src/lib/chip/firsts';
import type { NewsPageData } from '@/src/lib/chip/news';
import type { TranslationKey } from '@/src/constants/translations';
import { useChipAskCopy } from './copy';

/** Lines of first times on one page. */
const MOST = 6;

export function JourneyNews({ page, journey, day, lineOf, onClose }: { page: NewsPageData; journey: JourneyPayload; day: (at: string) => string; lineOf: (l: FirstLine) => string; onClose: () => void }) {
    const c = useChipAskCopy();
    const { t } = useLanguage();
    const [sharing, setSharing] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const shut = useRef<HTMLButtonElement>(null);
    const state = useRef({ sharing, onClose });
    state.current = { sharing, onClose };
    useScrollLock(true);

    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        shut.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (state.current.sharing) return; // the share sheet has its own keys
            if (e.key === 'Escape') state.current.onClose();
            if (e.key !== 'Tab') return;
            const all = [...(box.current?.querySelectorAll<HTMLElement>('button') ?? [])];
            const at = all.indexOf(document.activeElement as HTMLElement);
            e.preventDefault();
            all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus();
        };
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            before?.focus?.();
        };
    }, []);

    const id = stageId(page.stage);
    const name = t(stageKey(id));
    const stamp = journey.stamps.find((s) => s.stage === page.stage);
    const parts = [
        ...(page.firsts.length ? [{ title: c.news.firsts, items: page.firsts.slice(0, MOST).map(lineOf) }] : []),
        ...(page.bests
            ? [{ title: c.news.bests, text: c.news.bestCount.replace('{n}', String(page.bests)) + (page.bestGames.length ? ` (${page.bestGames.map((g) => gameTitle({ id: g.gameSlug, title: g.title }, t)).join(', ')})` : '') }]
            : []),
        { title: name, text: t(`j3.chip.${id}` as TranslationKey), strong: true },
    ];
    const button = 'min-h-11 flex-1 rounded-xl px-4 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

    return (
        <>
            <div ref={box} role="dialog" aria-modal="true" aria-labelledby="journey-news-title" data-testid="journey-news" className="fixed inset-0 z-[55] overflow-y-auto overscroll-contain bg-black/70">
                <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 p-4">
                    <div className="w-full max-w-xl">
                        <Newspaper
                            paper={c.news.paper}
                            date={day(page.completedAt)}
                            stamp={t('j3.moment.stage', { n: page.stage, total: STAGE_COUNT })}
                            level={2}
                            title={t('j3.moment.title', { stage: name })}
                            titleId="journey-news-title"
                            by={c.news.by}
                            author="Chip"
                            art={<StageDisc id={id} className="" />}
                            caption={name}
                            parts={parts}
                            foot={c.news.foot}
                        />
                    </div>
                    <div className="flex w-full max-w-xl gap-3">
                        {stamp ? (
                            <button type="button" onClick={() => setSharing(true)} className={`${button} bg-amber-300 text-stone-900`}>
                                {t('j3.moment.share')}
                            </button>
                        ) : null}
                        <button ref={shut} type="button" onClick={onClose} className={`${button} bg-white text-stone-900`}>
                            {t('result.close')}
                        </button>
                    </div>
                </div>
            </div>
            {sharing && stamp ? <JourneyShare ship={journey.ship} stamp={stamp} onClose={() => setSharing(false)} /> : null}
        </>
    );
}

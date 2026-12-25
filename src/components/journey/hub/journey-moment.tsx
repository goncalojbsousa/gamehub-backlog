'use client';

/**
 * H3 · Khoảnh khắc thu nạp (design v5, màn H3; tài liệu 23, mục 4a, 10). Shown once to each
 * member of the ship, on the next hub page they open after a stage completes — never on a game
 * page. The planet flies in and lights up, then who finished it ("nhóm thứ 37"), one line from
 * Chip (at most 20 words) and the signal from the next stage. "Bỏ qua" closes it at any time;
 * with reduced motion the last scene shows at once. Light: CSS only, no 3D, no picture to load.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { STAGE_COLORS, nextStageId, stageId, type JourneyPayload, type MomentOut } from './model';
import { StageDisc } from './stage-disc';
import { stageKey } from './journey-panel';

const CSS = `
@keyframes j3-arrive { 0% { transform: translateY(-40vh) scale(.15); opacity: 0 } 60% { opacity: 1 } 100% { transform: none; opacity: 1 } }
@keyframes j3-glow { 0%, 100% { opacity: .35; transform: scale(1) } 50% { opacity: .7; transform: scale(1.08) } }
@keyframes j3-fade { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes j3-blink { 0%, 100% { opacity: .25 } 50% { opacity: 1 } }
.j3-arrive { animation: j3-arrive 1.4s cubic-bezier(.2,.8,.2,1) both }
.j3-glow { animation: j3-glow 2.4s ease-in-out 1.4s infinite both }
.j3-fade { animation: j3-fade .6s ease-out both }
.j3-blink { animation: j3-blink 1.2s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .j3-arrive, .j3-glow, .j3-fade, .j3-blink { animation: none !important; opacity: 1 !important; transform: none !important }
}`;

const STARS =
    'radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 78% 12%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 40% 70%, #c7d2fe 50%, transparent 51%), radial-gradient(1px 1px at 88% 64%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 22% 86%, #e0e7ff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 62% 34%, #fff 50%, transparent 51%), radial-gradient(circle at 50% 40%, #1e3a8a 0%, #0b1026 50%, #050816 100%)';

export function JourneyMoment({
    moment,
    ship,
    base,
    onClose,
    onShare,
}: {
    moment: MomentOut;
    ship: JourneyPayload['ship'];
    base: string;
    onClose: () => void;
    onShare: () => void;
}) {
    const { t } = useLanguage();
    const skipRef = useRef<HTMLButtonElement>(null);
    const id = stageId(moment.stage);
    const next = nextStageId(moment.stage);
    const name = t(stageKey(id));
    const glow = STAGE_COLORS[id][1];

    useEffect(() => {
        skipRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const who = ship.kind === 'GROUP' ? (ship.family ? t('j3.moment.orderFamily', { n: moment.order ?? 0 }) : t('j3.moment.orderGroup', { n: moment.order ?? 0 })) : t('j3.moment.orderSolo', { n: moment.order ?? 0 });

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="j3-moment-title" className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-4 text-white" style={{ background: STARS }}>
            <style>{CSS}</style>
            <button
                ref={skipRef}
                type="button"
                onClick={onClose}
                className="absolute right-3 top-3 min-h-11 rounded-full bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
                {t('j3.moment.skip')}
            </button>
            <div className="flex w-full max-w-md flex-col items-center text-center">
                <div className="relative my-4 flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56">
                    <span aria-hidden className="j3-glow absolute inset-[-14%] rounded-full blur-2xl" style={{ background: glow }} />
                    <span className="j3-arrive relative h-full w-full">
                        <StageDisc id={id} className="h-full w-full" />
                    </span>
                </div>
                <p className="j3-fade text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200" style={{ animationDelay: '1.2s' }}>
                    {t('j3.moment.stage', { n: moment.stage, total: STAGE_COUNT })}
                </p>
                <h2 id="j3-moment-title" className="j3-fade mt-1 text-3xl font-bold sm:text-4xl" style={{ animationDelay: '1.4s' }}>
                    {t('j3.moment.title', { stage: name })}
                </h2>
                {moment.order ? (
                    <p className="j3-fade mt-2 text-sm text-indigo-100" style={{ animationDelay: '1.7s' }}>
                        {who}
                    </p>
                ) : null}
                <p className="j3-fade mt-4 rounded-2xl bg-white/10 px-4 py-3 text-base" style={{ animationDelay: '2.1s' }}>
                    <span aria-hidden>🤖 </span>
                    <span className="font-semibold">Chip:</span> {t(`j3.chip.${id}` as TranslationKey)}
                </p>
                <p className="j3-fade mt-3 flex items-center gap-2 text-sm text-amber-200" style={{ animationDelay: '2.6s' }}>
                    <span aria-hidden className="j3-blink inline-block h-2.5 w-2.5 rounded-full bg-amber-300" />
                    {next ? t('j3.moment.signal', { stage: t(stageKey(next)) }) : t('j3.moment.signalEnd')}
                </p>
                <div className="j3-fade mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center" style={{ animationDelay: '2.8s' }}>
                    <button type="button" onClick={onShare} className="min-h-12 rounded-full bg-white px-6 font-bold text-indigo-950 hover:bg-indigo-50">
                        {t('j3.moment.share')}
                    </button>
                    <Link href={`${base}/journey/${id}`} prefetch={false} onClick={onClose} className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 px-6 font-semibold hover:bg-white/10">
                        {t('j3.moment.review', { stage: name })}
                    </Link>
                    <button type="button" onClick={onClose} className="min-h-12 rounded-full px-6 font-semibold text-indigo-100 hover:bg-white/10">
                        {t('j3.moment.continue')}
                    </button>
                </div>
            </div>
        </div>
    );
}

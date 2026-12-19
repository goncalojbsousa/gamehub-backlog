'use client';

/**
 * H1 · Hộ chiếu (tài liệu 23, mục 11): ten stamp boxes for one ship. A completed stage carries its
 * stamp and the date; a stamp is never taken back. Each stamp can be shared, only when the player
 * taps it (the card goes through /s/[code]).
 */

import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { roadOf, stampDate, type JourneyPayload, type StampOut } from './model';
import { StageDisc } from './stage-disc';
import { ImageCredit } from '@/src/components/journey/solar/image-credit';
import { stageKey } from './journey-panel';
import { LightShort } from '@/src/components/three-body/signal-line';

export function Passport({ data, onShare, headingId = 'jr-passport' }: { data: JourneyPayload; onShare?: (stamp: StampOut) => void; headingId?: string }) {
    const { t, locale } = useLanguage();
    const road = roadOf(data);
    const byStage = new Map(data.stamps.map((s) => [s.stage, s]));

    return (
        <section id="passport" aria-labelledby={headingId} className="scroll-mt-24 rounded-lg border border-border_detail bg-color_sec p-4">
            <div className="flex items-baseline justify-between gap-3">
                <h2 id={headingId} className="font-semibold text-color_text">
                    <span aria-hidden>🛂 </span>
                    {t('j3.passport.title')}
                </h2>
                <span className="text-xs tabular-nums text-color_text_sec">{t('j3.passport.count', { n: data.done, total: road.length })}</span>
            </div>
            <ol className="mt-3 grid grid-cols-2 gap-2 min-[480px]:grid-cols-5">
                {road.map((s) => {
                    const stamp = byStage.get(s.n);
                    const done = s.state === 'done' && stamp;
                    return (
                        <li
                            key={s.id}
                            className={`flex min-w-0 flex-col items-center gap-1 rounded-xl p-2 text-center ${
                                done ? 'border-2 border-emerald-500/70 bg-emerald-500/5' : 'border-2 border-dashed border-border_detail'
                            }`}
                        >
                            <span className="text-[10px] font-semibold tabular-nums text-color_text_sec">{s.n}</span>
                            <StageDisc id={s.id} className="h-10 w-10" dim={!done} />
                            <span className={`w-full truncate text-xs ${done ? 'font-semibold text-color_text' : 'text-color_text_sec'}`}>{t(stageKey(s.id))}</span>
                            <LightShort id={s.id} />
                            {done ? (
                                <>
                                    <span className="rotate-[-4deg] rounded border border-emerald-600/60 px-1.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                                        {stampDate(stamp.completedAt, locale)}
                                    </span>
                                    {onShare ? (
                                        <button type="button" onClick={() => onShare(stamp)} className="min-h-11 px-2 text-xs font-medium text-color_accent hover:underline">
                                            {t('j3.passport.share')}
                                        </button>
                                    ) : null}
                                </>
                            ) : (
                                <span className="text-[10px] text-color_text_sec">{t(`j3.road.${s.state}` as TranslationKey)}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
            <ImageCredit className="mt-2" />
        </section>
    );
}

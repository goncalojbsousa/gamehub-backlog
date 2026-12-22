'use client';

/**
 * On the window's card at the station (docs/nghiep-vu/78-cua-so-tram-theo-chang.md): what is outside,
 * where it is seen from, one true line with its source, and the scenes already open to look at again.
 * No dot, no "claim", no list of what is missing.
 */

import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { STAGE_COUNT, type StageId } from '@/src/lib/journey/stages';
import { openScenes, sceneArt, sceneShown, type WindowMemo } from '@/src/lib/chip/window';
import { useWindowCopy } from './copy';
import { SCENE_SOURCES } from './sources';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

export function WindowScenes({ memo, onPick }: { memo: WindowMemo; onPick: (id: StageId) => void }) {
    const c = useWindowCopy();
    const { t } = useLanguage();
    const shown = sceneShown(memo);
    const open = openScenes(memo);
    const name = (id: StageId) => t(`j3.stage.${id}` as TranslationKey);
    return (
        <section aria-labelledby="window-scenes-title" data-testid="window-scenes" data-scene={shown} className="mt-3 border-t border-border_detail pt-3">
            <h3 id="window-scenes-title" className="font-bold text-color_text">
                {c.title}: {name(shown)}
            </h3>
            <p className="pe-14 text-sm text-color_text_sec lg:pe-0">{c.scenes[shown].from}</p>
            <p className="mt-1 pe-14 text-sm text-color_text lg:pe-0" data-testid="scene-life">
                <span className="font-semibold">{c.life}:</span> {c.scenes[shown].life}
            </p>
            <p className="flex flex-wrap items-center gap-x-3 text-xs text-color_text_sec">
                <span>{c.source}:</span>
                {SCENE_SOURCES[shown].map((s) => (
                    <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 min-w-11 items-center text-color_accent underline ${FOCUS}`}>
                        {s.name}
                    </a>
                ))}
            </p>
            {open.length > 1 ? (
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {open.map((id) => (
                        <li key={id}>
                            <button
                                type="button"
                                onClick={() => onPick(id)}
                                aria-pressed={id === shown}
                                data-scene-pick={id}
                                className={`w-full rounded-xl border-2 p-1 text-center text-sm font-semibold text-color_text ${FOCUS} ${id === shown ? 'border-color_accent bg-background' : 'border-border_detail hover:bg-color_hover'}`}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element -- small SVG */}
                                <img src={`/brand/chip-station/${sceneArt(id)}.svg`} alt="" width={340} height={190} loading="lazy" decoding="async" className="h-auto w-full" />
                                {name(id)}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
            <p className="mt-2 pe-14 text-xs text-color_text_sec lg:pe-0">
                {memo.reached < STAGE_COUNT ? `${c.more} ` : ''}
                {c.keep} {c.drawn}
            </p>
        </section>
    );
}

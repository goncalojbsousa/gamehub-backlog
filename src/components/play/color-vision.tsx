'use client';

/**
 * Colour help for players who tell some colours apart poorly: an SVG colour
 * matrix on the game frame that moves the colours they cannot see into ones
 * they can (daltonize: Machado 2009 simulation, Fidaner error shift). It works
 * on any game, ours or a publisher's, because it only changes how the frame is
 * drawn. Off by default; the choice stays on this device.
 */

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

export type ColorVision = 'off' | 'protan' | 'deutan' | 'tritan';

const KEY = 'g9k:color-vision';
const MODES: readonly ColorVision[] = ['off', 'deutan', 'protan', 'tritan'];

/** feColorMatrix values, precomputed as I + E·(I − S). */
const MATRIX: Record<Exclude<ColorVision, 'off'>, string> = {
    protan: '1 0 0 0 0 0.479 0.477 0.044 0 0 0.597 -0.689 1.091 0 0 0 0 0 1 0',
    deutan: '1 0 0 0 0 0.163 0.725 0.112 0 0 0.455 -0.645 1.191 0 0 0 0 0 1 0',
    tritan: '1 0 0 0 0 -0.1 1.123 -0.022 0 0 -0.184 -0.638 1.821 0 0 0 0 0 1 0',
};

const LABEL = {
    off: 'play.colorVision.off',
    deutan: 'play.colorVision.deutan',
    protan: 'play.colorVision.protan',
    tritan: 'play.colorVision.tritan',
} as const satisfies Record<ColorVision, string>;

function isMode(value: unknown): value is ColorVision {
    return typeof value === 'string' && (MODES as readonly string[]).includes(value);
}

/** The saved choice (read after mount) and a setter that saves it. */
export function useColorVision(): [ColorVision, (next: ColorVision) => void] {
    const [mode, setMode] = useState<ColorVision>('off');
    useEffect(() => {
        try {
            const saved = localStorage.getItem(KEY);
            if (isMode(saved)) setMode(saved);
        } catch {
            /* storage blocked: stays off */
        }
    }, []);
    const choose = useCallback((next: ColorVision) => {
        setMode(next);
        try {
            if (next === 'off') localStorage.removeItem(KEY);
            else localStorage.setItem(KEY, next);
        } catch {
            /* not saved; still applies on this page */
        }
    }, []);
    return [mode, choose];
}

/** CSS `filter` for the frame, or undefined when off (no extra compositing cost). */
export function colorVisionFilter(mode: ColorVision): string | undefined {
    return mode === 'off' ? undefined : `url(#g9k-cv-${mode})`;
}

/** The filters themselves: render once next to the frame. */
export function ColorVisionFilters() {
    return (
        <svg aria-hidden width="0" height="0" className="absolute h-0 w-0" focusable="false">
            {(Object.keys(MATRIX) as Array<keyof typeof MATRIX>).map((mode) => (
                <filter key={mode} id={`g9k-cv-${mode}`} colorInterpolationFilters="sRGB">
                    <feColorMatrix type="matrix" values={MATRIX[mode]} />
                </filter>
            ))}
        </svg>
    );
}

/** A small labelled select under the game. */
export function ColorVisionPicker({ mode, onChange }: { mode: ColorVision; onChange: (next: ColorVision) => void }) {
    const { t } = useLanguage();
    return (
        <label className="inline-flex items-center gap-2 text-xs text-color_text_sec">
            <span aria-hidden>🎨</span>
            <span>{t('play.colorVision')}</span>
            <select
                value={mode}
                onChange={(e) => {
                    if (isMode(e.target.value)) onChange(e.target.value);
                }}
                className="min-h-9 rounded-md border border-border_detail bg-color_main px-2 text-base text-color_text sm:text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
            >
                {MODES.map((m) => (
                    <option key={m} value={m}>
                        {t(LABEL[m])}
                    </option>
                ))}
            </select>
        </label>
    );
}

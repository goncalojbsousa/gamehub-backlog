'use client';

/** A2 · How an appointment is named on the pages, in the 12 languages. */

import type { TranslationKey } from '@/src/constants/translations';
import type { AstroEvent } from '@/src/lib/astro/events';

type T = (key: TranslationKey, params?: Record<string, string | number>) => string;

export const bodyLabel = (t: T, id: string) => t(`j4.stage.${id}` as TranslationKey);

export function eventTitle(t: T, e: Pick<AstroEvent, 'kind' | 'planets'>): string {
    const planets = (e.planets ?? []).map((p) => bodyLabel(t, p)).join(', ');
    if (e.kind === 'opposition') return t('astro.kind.opposition', { planet: planets });
    if (e.kind === 'parade') return t('astro.kind.parade', { planets });
    return t(`astro.kind.${e.kind}` as TranslationKey);
}

export const EVENT_ICON: Record<string, string> = {
    perihelion: '☀️',
    aphelion: '🌍',
    'march-equinox': '🌱',
    'june-solstice': '🌞',
    'september-equinox': '🍂',
    'december-solstice': '❄️',
    opposition: '🔴',
    parade: '🪐',
    'eclipse-solar-total': '🌑',
    'eclipse-solar-annular': '💍',
    'eclipse-lunar-total': '🌕',
    'eclipse-lunar-partial': '🌖',
    'eclipse-lunar-penumbral': '🌔',
};

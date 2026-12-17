'use client';

/** J4 · The name of a journey stop (1..10 the stages, 11 "Đã xong mùa 1") in the page language. */

import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { StopId } from '@/src/lib/universe/rules';

export const STOP_IDS: readonly StopId[] = ['earth', 'moon', 'mars', 'venus', 'mercury', 'jupiter', 'saturn', 'uranus', 'neptune', 'sun', 'finished'];

export function useStopName() {
    const { t } = useLanguage();
    return (n: number) => t(`j4.stage.${STOP_IDS[Math.min(STOP_IDS.length, Math.max(1, n)) - 1]}` as TranslationKey);
}

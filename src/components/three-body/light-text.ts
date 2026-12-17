'use client';

import { useCallback } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { splitLight } from '@/src/lib/astro/light-time';

/** "1,3 giây", "8 phút 11 giây", "4 giờ 11 phút": how long light takes, in the page's language. */
export function useLightText(): (seconds: number) => string {
    const { t, locale } = useLanguage();
    return useCallback(
        (seconds: number) => {
            if (seconds < 60) return t('tb.light.sec', { s: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(seconds) });
            const { h, m, s } = splitLight(seconds);
            if (h > 0) return t('tb.light.hm', { h, m });
            return t('tb.light.ms', { m, s });
        },
        [t, locale]
    );
}

'use client';

import { useMemo } from 'react';
import { usePathname as useNextPathname, useRouter as useNextRouter } from 'next/navigation';
import { useLanguage } from '@/src/context/languageContext';
import { localePath, splitLocalePath } from './locale-path';

/**
 * `useRouter` of next/navigation whose push, replace and prefetch stay in the
 * page's language (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md): `router.push('/games')`
 * on an English page opens `/en/games`. Used everywhere instead of next/navigation's.
 */
export function useRouter(): ReturnType<typeof useNextRouter> {
    const router = useNextRouter();
    const { locale } = useLanguage();
    return useMemo(
        () => ({
            ...router,
            push: (href, options) => router.push(localePath(href, locale), options),
            replace: (href, options) => router.replace(localePath(href, locale), options),
            prefetch: (href, options) => router.prefetch(localePath(href, locale), options),
        }),
        [router, locale],
    );
}

/**
 * `usePathname` of next/navigation without the language prefix: `/en/play/x`
 * reads `/play/x`, so code comparing paths (`startsWith('/play/')`) works the
 * same in every language. Links built from it go through Link or useRouter,
 * which put the prefix back.
 */
export function usePathname(): string {
    const pathname = useNextPathname();
    return splitLocalePath(pathname ?? '/').path;
}

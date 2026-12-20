'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { localePath } from '@/src/lib/i18n/locale-path';

/**
 * `next/link` that stays in the page's language (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md):
 * on /en/... a link to `/games` opens `/en/games`. API, /g/, files and other
 * sites are left as they are (`localePath`). Used everywhere instead of next/link,
 * always with a string `href`.
 */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
    const { locale } = useLanguage();
    return <NextLink href={typeof href === 'string' ? localePath(href, locale) : href} {...rest} />;
}

'use client';

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';

/**
 * An empty page section that still leads somewhere: the message, then one way
 * into a game. Used where a new player would otherwise meet a blank page.
 */
export function EmptyNext({ text, href = '/play', cta }: { text: string; href?: string; cta?: string }) {
    const { t } = useLanguage();
    return (
        <div className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4">
            <p className="text-sm text-color_text">{text}</p>
            <Link
                href={href}
                className="mt-3 inline-flex min-h-11 items-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
            >
                {cta ?? t('daily.meanwhile')}
            </Link>
        </div>
    );
}

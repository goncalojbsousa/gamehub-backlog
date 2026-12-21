'use client';

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { pageWindow } from '@/src/lib/paginate';

/**
 * ◄ 1 2 3 … 28 ► under a long list, modelled on `giochi-playcombo`. Links, so
 * each page has its own address. A phone shows fewer numbers, never a second
 * row, and every target stays 44px tall.
 */
export function Pager({ page, totalPages, href, label }: { page: number; totalPages: number; href: (n: number) => string; label: string }) {
    if (totalPages <= 1) return null;
    return (
        <nav aria-label={label} className="mt-8">
            <PagerRow page={page} totalPages={totalPages} href={href} siblings={0} className="flex sm:hidden" />
            <PagerRow page={page} totalPages={totalPages} href={href} siblings={2} className="hidden sm:flex" />
        </nav>
    );
}

const base =
    'flex h-11 items-center justify-center rounded-full text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const idle = 'border border-border_detail bg-color_sec text-color_text hover:border-color_accent hover:text-color_accent';

function PagerRow({ page, totalPages, href, siblings, className }: { page: number; totalPages: number; href: (n: number) => string; siblings: number; className: string }) {
    const { t } = useLanguage();
    return (
        <div className={`${className} items-center justify-center gap-1 sm:gap-2`}>
            <Arrow href={page > 1 ? href(page - 1) : undefined} glyph="‹" label={t('pagination.prev')} />
            {pageWindow(page, totalPages, siblings).map((n, i) =>
                n === null ? (
                    <span key={`gap-${i}`} aria-hidden="true" className="w-5 text-center text-color_text_sec">
                        …
                    </span>
                ) : (
                    <Link
                        key={n}
                        href={href(n)}
                        aria-current={n === page ? 'page' : undefined}
                        aria-label={t('pagination.page', { n })}
                        className={`${base} min-w-[44px] px-2 ${n === page ? 'bg-color_accent text-white shadow-md dark:text-background' : idle}`}
                    >
                        {n}
                    </Link>
                )
            )}
            <Arrow href={page < totalPages ? href(page + 1) : undefined} glyph="›" label={t('pagination.next')} />
        </div>
    );
}

/** A link when there is a page that way, a dimmed twin when not. */
function Arrow({ href, glyph, label }: { href?: string; glyph: string; label: string }) {
    const sign = (
        <span aria-hidden="true" className="text-lg leading-none rtl:rotate-180">
            {glyph}
        </span>
    );
    if (!href)
        return (
            <span aria-hidden="true" className={`${base} w-11 shrink-0 border border-border_detail bg-color_sec text-color_text opacity-40`}>
                {sign}
            </span>
        );
    return (
        <Link href={href} aria-label={label} className={`${base} w-11 shrink-0 ${idle}`}>
            {sign}
        </Link>
    );
}

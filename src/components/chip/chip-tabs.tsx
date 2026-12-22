'use client';

import Link from '@/src/components/locale-link';
import dynamic from 'next/dynamic';
import { optional } from '@/src/lib/perf/optional';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { CHIP_PAGES, type ChipPageHref } from '@/src/lib/chip/menu';

/** The level-up screen, on every page of Chip's (doc 75 §9); loads after the page. */
const LevelUpHost = dynamic(() => optional(import('@/src/components/chip-ask/level-up-host').then((m) => m.LevelUpHost)), { ssr: false });

/**
 * The tab bar of Chip's pages (docs/nghiep-vu/61-menu-cua-chip.md): one row of
 * links at the top of /chip, /chip/home, /chip/garage and /chip/family, the
 * page being viewed filled (`color_reverse`, the "selected" colour of
 * docs/quy-tac/06) and marked aria-current="page".
 *
 * Links, not role="tab": each one opens a page. On a phone the row scrolls
 * sideways inside itself (the page never does) and the current tab is brought
 * into view on arrival. `width` follows the page's own column, so the tabs line
 * up with what is below them.
 */
export function ChipTabs({ current, width = 'max-w-[1680px] px-4 lg:px-6 2xl:px-8' }: { current: ChipPageHref; width?: string }) {
    const { t } = useLanguage();
    const row = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const list = row.current;
        const tab = list?.querySelector<HTMLElement>('[aria-current=page]');
        if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
        // Horizontal only: scrollIntoView would also move the page.
        const l = tab.getBoundingClientRect();
        const b = list.getBoundingClientRect();
        if (l.left < b.left || l.right > b.right) list.scrollLeft += l.left - b.left - (b.width - l.width) / 2;
    }, [current]);

    return (
        <nav aria-label={t('nav.chip.pages')} data-testid="chip-tabs" className={`mx-auto w-full ${width} pb-4`}>
            <ul ref={row} className="-mx-1 flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {CHIP_PAGES.map((p) => {
                    const on = p.href === current;
                    return (
                        <li key={p.href} className="shrink-0">
                            <Link
                                href={p.href}
                                aria-current={on ? 'page' : undefined}
                                className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                                    on ? 'border-color_reverse bg-color_reverse text-color_main' : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover'
                                }`}
                            >
                                <span aria-hidden="true">{p.icon}</span>
                                {t(p.label)}
                            </Link>
                        </li>
                    );
                })}
            </ul>
            <LevelUpHost />
        </nav>
    );
}

'use client'

import { useEffect, useRef, useState } from "react";
import { LoadingIndicator } from "./loading-indicator";
import dynamic from "next/dynamic";
import { ArcadeSearchResults } from "./arcade-search-results";
import { NAVBAR_ARCADE_LIMIT } from "@/src/lib/arcadeGroups";
import type { PlayComboGame } from "@/src/data/playcombo";
import { ViewMoreButton } from "./view-more-button";
import { sanitizeInput } from "@/src/utils/sanitizeInput";
import { useRouter } from '@/src/lib/i18n/locale-router';
import { SearchIcon } from "@/src/components/svg/search-icon";
import { useLanguage } from "@/src/context/languageContext";
import { NavChipFly } from './nav-chip-fly';

// Every page carries this bar, few searches end empty: the line comes only then.
const NoResults = dynamic(() => import('./no-results').then((m) => m.NoResults), { ssr: false });

interface SearchInputProps {
    /** Focus the field as soon as it appears (used by the phone search panel). */
    autoFocus?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({ autoFocus = false }) => {
    const { t } = useLanguage();
    const [searchTerm, setSearchTerm] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMac, setIsMac] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    /**
     * Hits come from `/api/arcade` (the 2,000-game catalogue stays on the
     * server) with a short 150 ms debounce and a cached public response. Only
     * games to play here: the PC/console results were dropped (17/12/2026).
     */
    const [arcadeHits, setArcadeHits] = useState<PlayComboGame[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    useEffect(() => {
        const term = searchTerm.trim();
        if (term.length < 2) {
            setArcadeHits([]);
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        const controller = new AbortController();
        const timer = setTimeout(() => {
            fetch(`/api/arcade?q=${encodeURIComponent(term)}&limit=${NAVBAR_ARCADE_LIMIT}`, { signal: controller.signal })
                .then((r) => (r.ok ? r.json() : { games: [] }))
                .then((data: { games: PlayComboGame[] }) => setArcadeHits(data.games))
                .catch(() => undefined)
                .finally(() => {
                    if (!controller.signal.aborted) setIsLoading(false);
                });
        }, 150);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchTerm]);


    // CLOSE SEARCH RESULT WHEN CLICK OUTSIDE
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Keyboard shortcuts: Ctrl/Cmd + K to focus search, Esc to close
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const isCmdOrCtrl = e.ctrlKey || e.metaKey;
            if (isCmdOrCtrl && (e.key === 'k' || e.key === 'K')) {
                e.preventDefault();
                inputRef.current?.focus();
                setIsDropdownOpen(true);
            } else if (e.key === 'Escape') {
                // Only the search field and its results let go of focus: Escape elsewhere (a menu, a dialog) keeps the keyboard where it is.
                const here = document.activeElement;
                if (here !== inputRef.current && !dropdownRef.current?.contains(here)) return;
                setIsDropdownOpen(false);
                (here as HTMLElement | null)?.blur?.();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    // Detect macOS to display the correct shortcut label
    useEffect(() => {
        try {
            const uaRaw = typeof navigator !== 'undefined' ? navigator.userAgent : '';
            const ua = uaRaw.toLowerCase();
            setIsMac(
                ua.includes('mac os x') ||
                ua.includes('macintosh') ||
                ua.includes('iphone') ||
                ua.includes('ipad') ||
                ua.includes('ipod')
            );
        } catch {
            setIsMac(false);
        }
    }, []);

    const handleInputFocus = () => {
        if (searchTerm.length >= 1) {
            setIsDropdownOpen(true);
        }
    };

    const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const sanitizedTerm = sanitizeInput(searchTerm).trim();
        if (sanitizedTerm.length >= 1) {
            router.push(`/search?term=${encodeURIComponent(sanitizedTerm)}`);
        }
    };

    return (
        <>
            {/* S12: a container query, not a breakpoint. Next to the XP chip at 1440px
                the field was narrow enough for the shortcut hint to cover the
                placeholder ("Tìm gar"); the hint now shows only when there is room. */}
            <div className="@container relative w-full min-w-0 text-color_text" ref={dropdownRef}>
                {/* "Chip bay tìm Game9K" sits right after the field (nav-chip-fly.tsx). */}
                <div className="flex items-center gap-2">
                    <form onSubmit={handleFormSubmit} className="relative min-w-0 flex-1">
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
                            <SearchIcon className="fill-color_icons w-5 h-5" />
                        </div>
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 z-10 select-none" aria-hidden="true" title={t('search.shortcut', { key: isMac ? 'Cmd' : 'Ctrl' })}>
                            <span className="hidden sm:@min-[22rem]:inline-flex items-center gap-1 text-xs text-color_text_sec bg-color_main/60 border border-border_detail rounded-md px-2 py-1">
                                <span className="font-medium">{isMac ? 'Cmd' : 'Ctrl'}</span>
                                <span>+</span>
                                <span className="font-medium">K</span>
                            </span>
                        </div>
                        <input
                            ref={inputRef}
                            type="text"
                            data-snow-start=""
                            autoFocus={autoFocus}
                            value={searchTerm}
                            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                                setSearchTerm(sanitizeInput(event.target.value));
                                setIsDropdownOpen(true);
                            }}
                            maxLength={100}
                            onFocus={handleInputFocus}
                            placeholder={t('nav.searchPlaceholder')}
                            className="w-full min-w-0 text-ellipsis p-3 pl-12 pr-4 sm:@min-[22rem]:pr-20 rounded-xl bg-color_main border border-border_detail transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:border-input_detail focus:ring-2 focus:ring-color_accent/20 text-color_text placeholder-color_text_sec text-base font-medium"
                            style={{ outline: 'none' }}
                        />
                    </form>
                    <NavChipFly />
                </div>
                {isDropdownOpen && searchTerm.length >= 1 && (
                    <div className="absolute left-0 right-0 w-full bg-color_sec mt-2 shadow-xl border border-border_detail rounded-xl overflow-hidden">
                        {/* Intent-to-Game-Plan entry: a long descriptive input is
                            a goal, not a title — offer the plan before the raw
                            result list so the visitor does not have to read
                            "no results" to find the right door (charter §8.1). */}
                        {sanitizeInput(searchTerm).length >= 12 && (
                            <div className="border-b border-border_detail p-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsDropdownOpen(false);
                                        router.push(`/search?term=${encodeURIComponent(sanitizeInput(searchTerm))}`);
                                    }}
                                    className="flex w-full min-h-[44px] items-center gap-2 rounded-lg bg-color_reverse_sec px-3 py-1 text-left text-sm font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                >
                                    {/* Chip stands where a plan is made; the drawing loads only with this row. */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/brand/chip-fox/chip-point.svg" alt="" width={36} height={36} className="h-9 w-9 shrink-0" />
                                    <span className="min-w-0">{t('search.plan.badge')}</span>
                                </button>
                            </div>
                        )}
                        {/* One scroll area, capped to a share of the screen on
                            phones (field and keyboard stay visible); a flick inside
                            the list does not drag the page behind it. */}
                        <div className="scrollbar-thin max-h-[70vh] sm:max-h-[32rem] overflow-y-auto overscroll-contain">
                            {searchTerm.trim().length < 2 ? (
                                <p className="p-4 text-sm text-color_text_sec">{t('s12.search.minChars')}</p>
                            ) : arcadeHits.length > 0 ? (
                                <>
                                    <p className="px-5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                        {t('search.arcadeHeading', { count: arcadeHits.length })}
                                    </p>
                                    <ArcadeSearchResults games={arcadeHits} />
                                    <ViewMoreButton searchTerm={sanitizeInput(searchTerm)} />
                                </>
                            ) : isLoading ? (
                                <LoadingIndicator />
                            ) : (
                                <>
                                    <NoResults searchTerm={sanitizeInput(searchTerm).trim()} />
                                    <ViewMoreButton searchTerm={sanitizeInput(searchTerm)} />
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
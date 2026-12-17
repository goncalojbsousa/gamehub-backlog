'use client'

import { fetchGamesBySearch } from "@/src/services/igdbServices/searchGames";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoadingIndicator } from "./loading-indicator";
import { NoResults } from "./no-results";
import { SearchResults } from "./search-results";
import { ArcadeSearchResults } from "./arcade-search-results";
import { NAVBAR_ARCADE_LIMIT } from "@/src/lib/arcadeGroups";
import type { PlayComboGame } from "@/src/data/playcombo";
import { ViewMoreButton } from "./view-more-button";
import { sanitizeInput } from "@/src/utils/sanitizeInput";
import { useRouter } from 'next/navigation';
import { SearchIcon } from "@/src/components/svg/search-icon";
import { useLanguage } from "@/src/context/languageContext";

interface SearchInputProps {
    /** Focus the field as soon as it appears (used by the phone search panel). */
    autoFocus?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({ autoFocus = false }) => {
    const { t } = useLanguage();
    const [searchTerm, setSearchTerm] = useState('');
    const [searchGames, setSearchGames] = useState<Game[]>([]);
    const [noResults, setNoResults] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isMac, setIsMac] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const lastRequestTime = useRef<number>(0);
    const requestCount = useRef<number>(0);
    const router = useRouter();

    /**
     * Arcade hits come from `/api/arcade` (the 2,000-game catalogue stays on the
     * server) with a short 150 ms debounce and a cached public response, so the
     * instant-play games still show well before the throttled, 500 ms-debounced
     * IGDB request below.
     */
    const [arcadeHits, setArcadeHits] = useState<PlayComboGame[]>([]);
    useEffect(() => {
        const term = searchTerm.trim();
        if (term.length < 2) {
            setArcadeHits([]);
            return;
        }
        const controller = new AbortController();
        const timer = setTimeout(() => {
            fetch(`/api/arcade?q=${encodeURIComponent(term)}&limit=${NAVBAR_ARCADE_LIMIT}`, { signal: controller.signal })
                .then((r) => (r.ok ? r.json() : { games: [] }))
                .then((data: { games: PlayComboGame[] }) => setArcadeHits(data.games))
                .catch(() => undefined);
        }, 150);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchTerm]);

    const throttledFetchGames = useCallback(async (term: string) => {
        const now = Date.now();
        // LIMITS TO 1 REQUEST PER SECOUND
        if (now - lastRequestTime.current < 1000) {
            requestCount.current++;
            // LIMITS TO 5 REQUEST IN A SHORT PERIOD
            if (requestCount.current > 5) {
                console.log("Rate limit exceeded. Please wait.");
                return;
            }
        } else {
            requestCount.current = 0;
        }
        lastRequestTime.current = now;

        setIsLoading(true);
        // The IGDB call can fail for reasons that are not the visitor's fault -
        // rate limit, upstream outage, missing credentials in the environment.
        // It used to reject out of this callback and leave `isLoading` stuck on
        // true, i.e. a spinner that never resolves. Now a failure simply means
        // "no IGDB rows this time": the arcade block above it is unaffected and
        // still answers the query, which is the whole reason it is rendered
        // independently of this request.
        try {
            const games = await fetchGamesBySearch(term);
            if (games && games.length > 0) {
                setSearchGames(games);
                setNoResults(false);
            } else {
                setSearchGames([]);
                setNoResults(true);
            }
        } catch {
            setSearchGames([]);
            setNoResults(false);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (searchTerm.length >= 1) {
            setIsLoading(true);
            setNoResults(false);
        }

        const sanitizedTerm = sanitizeInput(searchTerm);

        const getGames = setTimeout(() => {
            if (sanitizedTerm.length >= 3) {
                throttledFetchGames(sanitizedTerm);
            } else {
                setSearchGames([]);
                setNoResults(false);
                setIsLoading(false);
            }
        }, 500);

        return () => {
            clearTimeout(getGames);
        };
    }, [searchTerm, throttledFetchGames]);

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
                setIsDropdownOpen(false);
                (document.activeElement as HTMLElement)?.blur?.();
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
        const sanitizedTerm = sanitizeInput(searchTerm);
        if (sanitizedTerm.length >= 1) {
            router.push(`/search?term=${sanitizedTerm}`);
        }
    };

    return (
        <>
            {/* S12: a container query, not a breakpoint. Next to the XP chip at 1440px
                the field was narrow enough for the shortcut hint to cover the
                placeholder ("Tìm gar"); the hint now shows only when there is room. */}
            <div className="@container relative w-full min-w-0 text-color_text" ref={dropdownRef}>
                <form onSubmit={handleFormSubmit} className="relative">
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
                        autoFocus={autoFocus}
                        value={searchTerm}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            setSearchTerm(sanitizeInput(event.target.value));
                            setIsDropdownOpen(true);
                        }}
                        maxLength={100}
                        onFocus={handleInputFocus}
                        placeholder={t('nav.searchPlaceholder')}
                        className="w-full min-w-0 text-ellipsis p-3 pl-12 pr-4 sm:@min-[22rem]:pr-20 rounded-xl bg-color_main border border-border_detail transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:border-input_detail focus:ring-2 focus:ring-color_accent/20 text-color_text placeholder-color_text_sec font-medium"
                        style={{ outline: 'none' }}
                    />
                </form>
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
                                    className="w-full min-h-[44px] rounded-lg bg-color_reverse_sec px-4 py-2 text-left text-sm font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                >
                                    {t('search.plan.badge')}
                                </button>
                            </div>
                        )}
                        {/* One scroll area for the whole result list.
                            A query such as "candy" matches an arcade block plus
                            five IGDB rows plus the "view more" row, which used
                            to run past the bottom of a phone screen with no way
                            to reach the rest of it - the dropdown is anchored to
                            the input, not to a page you can scroll. The cap is a
                            share of the viewport on phones (so the field and the
                            keyboard stay visible) and a fixed height from the
                            `sm` breakpoint up, where a tall panel is fine.
                            `overscroll-contain` keeps a flick inside the list
                            from dragging the page behind it. */}
                        <div className="scrollbar-thin max-h-[70vh] sm:max-h-[32rem] overflow-y-auto overscroll-contain">
                            {/* Arcade block: painted immediately, above the IGDB rows.
                                It survives the IGDB loading and "no results" states on
                                purpose - the arcade did find something, and that answer
                                should not disappear because a slower source is still
                                thinking or came back empty. */}
                            {arcadeHits.length > 0 && (
                                <div className="border-b border-border_detail">
                                    <p className="px-5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                        {t('search.arcadeHeading', { count: arcadeHits.length })}
                                    </p>
                                    <ArcadeSearchResults games={arcadeHits} />
                                </div>
                            )}

                            {searchTerm.length < 3 ? (
                                <div className="p-4 flex items-center text-color_text_sec">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mr-3 fill-color_icons w-5 h-5" width="1em" height="1em" viewBox="0 0 24 24">
                                        <g>
                                            <path fill="none" d="M24 0v24H0V0zM12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.019-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                                            <path d="m13.299 3.148l8.634 14.954a1.5 1.5 0 0 1-1.299 2.25H3.366a1.5 1.5 0 0 1-1.299-2.25l8.634-14.954c.577-1 2.02-1 2.598 0M12 4.898L4.232 18.352h15.536zM12 15a1 1 0 1 1 0 2a1 1 0 0 1 0-2m0-7a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1" />
                                        </g>
                                    </svg>
                                    {t('search.minChars')}
                                </div>
                            ) :
                                isLoading ? (
                                    <LoadingIndicator />
                                ) : noResults ? (
                                    <NoResults searchTerm={searchTerm} />
                                ) : searchGames.length > 0 ? (
                                    <>
                                        <SearchResults games={searchGames} />
                                        <ViewMoreButton searchTerm={sanitizeInput(searchTerm)} />
                                    </>
                                ) : null}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
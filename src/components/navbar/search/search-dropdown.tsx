'use client'

import type { PlayComboGame } from "@/src/data/playcombo";
import { useLanguage } from "@/src/context/languageContext";
import { sanitizeInput } from "@/src/utils/sanitizeInput";
import { ArcadeSearchResults } from "./arcade-search-results";
import { LoadingIndicator } from "./loading-indicator";
import { NoResults } from "./no-results";
import { ViewMoreButton } from "./view-more-button";

interface SearchDropdownProps {
    searchTerm: string;
    hits: PlayComboGame[];
    loading: boolean;
    onPlan: () => void;
}

/** What drops under the navbar's search field. Its own download, so pages where nobody searches do not carry it. */
export const SearchDropdown: React.FC<SearchDropdownProps> = ({ searchTerm, hits, loading, onPlan }) => {
    const { t } = useLanguage();
    return (
        <div className="absolute left-0 right-0 w-full bg-color_sec mt-2 shadow-xl border border-border_detail rounded-xl overflow-hidden">
            {/* Intent-to-Game-Plan entry: a long descriptive input is
                a goal, not a title — offer the plan before the raw
                result list so the visitor does not have to read
                "no results" to find the right door (charter §8.1). */}
            {sanitizeInput(searchTerm).length >= 12 && (
                <div className="border-b border-border_detail p-3">
                    <button
                        type="button"
                        onClick={onPlan}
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
                ) : hits.length > 0 ? (
                    <>
                        <p className="px-5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                            {t('search.arcadeHeading', { count: hits.length })}
                        </p>
                        <ArcadeSearchResults games={hits} />
                        <ViewMoreButton searchTerm={sanitizeInput(searchTerm)} />
                    </>
                ) : loading ? (
                    <LoadingIndicator />
                ) : (
                    <>
                        <NoResults searchTerm={sanitizeInput(searchTerm).trim()} />
                        <ViewMoreButton searchTerm={sanitizeInput(searchTerm)} />
                    </>
                )}
            </div>
        </div>
    );
};

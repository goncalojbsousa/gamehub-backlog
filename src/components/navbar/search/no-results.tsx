'use client'

import { useLanguage } from '@/src/context/languageContext';

interface SearchTermProps {
    searchTerm: string;
}

/**
 * Shown in the navbar dropdown when no game to play matches. The full /search
 * page (one tap below) also reads the question as a wish ("game đua xe cho bé")
 * and always offers games to play, so this row points there.
 */
export const NoResults: React.FC<SearchTermProps> = ({ searchTerm }) => {
    const { t } = useLanguage();

    return (
        <div className="p-4 text-color_text_sec">
            <div className="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="mr-3 mt-0.5 fill-color_icons w-5 h-5 shrink-0" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true">
                    <g>
                        <path fill="none" d="M24 0v24H0V0zM12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.019-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l-.017-.43l-.003-.012l-.01-.01z" />
                        <path d="m13.299 3.148l8.634 14.954a1.5 1.5 0 0 1-1.299 2.25H3.366a1.5 1.5 0 0 1-1.299-2.25l8.634-14.954c.577-1 2.02-1 2.598 0M12 4.898L4.232 18.352h15.536zM12 15a1 1 0 1 1 0 2a1 1 0 0 1 0-2m0-7a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1" />
                    </g>
                </svg>
                <p className="text-sm leading-relaxed">
                    {t('s12.search.none', { term: searchTerm })}
                </p>
            </div>
        </div>
    );
};

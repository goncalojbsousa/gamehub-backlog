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

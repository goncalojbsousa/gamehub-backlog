'use client'

import { useLanguage } from '@/src/context/languageContext';

export const LoadingIndicator = () => {
    const { t } = useLanguage();

    return (
        <div className="w-full items-center text-center flex p-4 text-color_text_sec">
            <svg xmlns="http://www.w3.org/2000/svg" className="mr-3 fill-color_icons w-5 h-5 animate-spin" width="1em" height="1em" viewBox="0 0 24 24">
                {/* Eight dots in turn, an eighth of a second apart. */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <circle key={i} cx="12" cy="2" r="0" transform={`rotate(${i * 45} 12 12)`}>
                        <animate attributeName="r" begin={`${i / 8}s`} calcMode="spline" dur="1s" keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8" repeatCount="indefinite" values="0;2;0;0" />
                    </circle>
                ))}
            </svg>
            <span className="text-sm font-medium">{t('search.loading')}</span>
        </div>
    );
};
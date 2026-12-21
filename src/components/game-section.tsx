'use client'

// Client component: it calls `t()` from the language context and the status
// hook, so it must own the directive now that its parent (the IGDB shelves)
// runs on the server and streams it in.
import React from 'react';
import Link from '@/src/components/locale-link';
import { GameCard } from '@/src/components/game-card';
import { GameCardSkeleton } from '@/src/components/skeleton';
import { useGameStatusOptimized } from '@/src/hooks/useGameStatusOptimized';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { targetKey } from '@/src/lib/gameTarget';

interface GameSectionProps {
  /**
   * Heading as a catalogue key, not a resolved string: the caller is a server
   * component now, and `t()` only exists in the client context. Resolving it here
   * also means the heading re-renders correctly on a language switch.
   */
  titleKey: TranslationKey;
  /** Page with the whole list; the heading links to it. */
  href?: string;
  games: Game[];
  coverImageUrl: string;
  className?: string;
  isLoading?: boolean;
}

const GameSection: React.FC<GameSectionProps> = ({ titleKey, href, games, coverImageUrl, className, isLoading = false }) => {
  const { t } = useLanguage();
  // Get game IDs for status tracking
  const gameIds = games.map(game => game.id);
  
  // Use the optimized game status hook
  const { gameStatuses } = useGameStatusOptimized(gameIds);

  return (
    <div className={className}>
      {/* Modern Section Header */}
      <div className="relative mb-8">
        <div className="bg-color_sec rounded-xl p-4 shadow-lg border border-border_detail relative overflow-hidden sm:p-6">
          {/* Background Image Overlay */}
          {games.length > 0 && !isLoading && (
            <div className="absolute top-0 right-0 w-1/3 h-full opacity-10">
              <div
                className="absolute top-0 right-0 w-full h-full bg-cover bg-center rounded-xl"
                style={{
                  backgroundImage: `url(${coverImageUrl})`,
                }}
              ></div>
            </div>
          )}
          
          {/* Content */}
          <div className="relative z-10">
            <h2 className="text-2xl font-bold text-color_text sm:text-3xl lg:text-4xl">
              {href ? (
                <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-color_accent hover:underline">
                  {t(titleKey)}
                  <span aria-hidden="true" className="ml-2 text-color_accent">›</span>
                </Link>
              ) : (
                t(titleKey)
              )}
            </h2>
          </div>
        </div>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
        {isLoading ? (
          // Show skeleton cards when loading
          Array.from({ length: 6 }).map((_, index) => (
            <GameCardSkeleton key={index} />
          ))
        ) : games.length > 0 ? (
          games.map((game) => {
            const statusKey = targetKey({ source: 'IGDB', gameId: game.id });
            const userGameStatus = gameStatuses[statusKey] ? { status: gameStatuses[statusKey] } : null;
            return (
              <GameCard 
                key={game.id} 
                game={game} 
                userGameStatus={userGameStatus}
              />
            );
          })
        ) : (
          <div className="col-span-full flex justify-center items-center py-12">
            <div className="flex flex-col items-center gap-4">
              <p className="text-color_text_sec">{t('games.none')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameSection;

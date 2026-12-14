import { useEffect, useMemo } from 'react';
import { useGameStatusContext } from '@/src/context/gameStatusContext';
import { targetKey, type GameTarget } from '@/src/lib/gameTarget';

interface UseGameStatusReturn {
  /** Keyed by target: "igdb:1234" / "play:epicduck". */
  gameStatuses: { [targetKey: string]: string };
  updateGameStatus: (target: GameTarget, status: string) => Promise<void>;
  removeGameStatus: (target: GameTarget) => Promise<void>;
  isLoading: boolean;
  isUpdating: boolean;
}

/**
 * Optimized hook for managing game statuses
 * Uses global context to avoid duplicate API calls
 *
 * @param gameIds - IGDB game IDs to track (backlog catalogue)
 * @param playComboIds - arcade slugs to track (instant-play catalogue)
 * @returns Object with game statuses and update methods
 */
export const useGameStatusOptimized = (
  gameIds: number[] = [],
  playComboIds: string[] = []
): UseGameStatusReturn => {
  const { gameStatuses, updateGameStatus, removeGameStatus, isLoading, isUpdating, fetchGameStatuses } = useGameStatusContext();

  // Stable dependency key: the caller usually builds its id list inline, so
  // depending on the array itself would refetch on every render.
  const gameIdsKey = gameIds.join(',');
  const playComboIdsKey = playComboIds.join(',');

  useEffect(() => {
    const ids = gameIdsKey ? gameIdsKey.split(',').map(Number) : [];
    const slugs = playComboIdsKey ? playComboIdsKey.split(',') : [];
    if (ids.length > 0 || slugs.length > 0) {
      fetchGameStatuses({ gameIds: ids, playComboIds: slugs });
    }
  }, [gameIdsKey, playComboIdsKey, fetchGameStatuses]);

  // Return only the statuses for the requested targets
  const filteredStatuses = useMemo(() => {
    const acc: { [targetKey: string]: string } = {};
    for (const gameId of gameIds) {
      const key = targetKey({ source: 'IGDB', gameId });
      if (gameStatuses[key]) acc[key] = gameStatuses[key];
    }
    for (const playComboId of playComboIds) {
      const key = targetKey({ source: 'PLAYCOMBO', playComboId });
      if (gameStatuses[key]) acc[key] = gameStatuses[key];
    }
    return acc;
  }, [gameStatuses, gameIdsKey, playComboIdsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    gameStatuses: filteredStatuses,
    updateGameStatus,
    removeGameStatus,
    isLoading,
    isUpdating
  };
};

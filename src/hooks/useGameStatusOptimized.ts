import { useEffect, useMemo } from 'react';
import { useGameStatusContext } from '@/src/context/gameStatusContext';
import { targetKey, type GameTarget } from '@/src/lib/gameTarget';

interface UseGameStatusReturn {
  /** Keyed by target: "play:epicduck". */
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
 * @param playComboIds - catalogue slugs to track
 * @returns Object with game statuses and update methods
 */
export const useGameStatusOptimized = (playComboIds: string[]): UseGameStatusReturn => {
  const { gameStatuses, updateGameStatus, removeGameStatus, isLoading, isUpdating, fetchGameStatuses } = useGameStatusContext();

  // Stable dependency key: the caller usually builds its id list inline, so
  // depending on the array itself would refetch on every render.
  const playComboIdsKey = playComboIds.join(',');

  useEffect(() => {
    if (playComboIdsKey) fetchGameStatuses(playComboIdsKey.split(','));
  }, [playComboIdsKey, fetchGameStatuses]);

  // Return only the statuses for the requested targets
  const filteredStatuses = useMemo(() => {
    const acc: { [targetKey: string]: string } = {};
    for (const playComboId of playComboIds) {
      const key = targetKey({ source: 'PLAYCOMBO', playComboId });
      if (gameStatuses[key]) acc[key] = gameStatuses[key];
    }
    return acc;
  }, [gameStatuses, playComboIdsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    gameStatuses: filteredStatuses,
    updateGameStatus,
    removeGameStatus,
    isLoading,
    isUpdating
  };
};

'use client'

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useUser } from '@/src/context/userContext';
import { targetKey, type GameTarget } from '@/src/lib/gameTarget';

/**
 * Statuses are keyed by target ("play:epicduck").
 */
interface GameStatusMap {
  [targetKey: string]: string;
}

interface GameStatusContextType {
  gameStatuses: GameStatusMap;
  updateGameStatus: (target: GameTarget, status: string) => Promise<void>;
  removeGameStatus: (target: GameTarget) => Promise<void>;
  isLoading: boolean;
  isUpdating: boolean;
  fetchGameStatuses: (playComboIds: string[]) => void;
  /** Forget everything cached so the next fetch asks the server again. */
  invalidateStatuses: () => void;
}

const GameStatusContext = createContext<GameStatusContextType | undefined>(undefined);

export const useGameStatusContext = () => {
  const context = useContext(GameStatusContext);
  if (!context) {
    throw new Error('useGameStatusContext must be used within a GameStatusProvider');
  }
  return context;
};

interface GameStatusProviderProps {
  children: React.ReactNode;
}

export const GameStatusProvider: React.FC<GameStatusProviderProps> = ({ children }) => {
  const { isAuthenticated } = useUser();
  const [gameStatuses, setGameStatuses] = useState<GameStatusMap>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [fetchedTargets, setFetchedTargets] = useState<Set<string>>(new Set());
  const [isInitialized, setIsInitialized] = useState(false);

  // Requests are coalesced: the arcade renders hundreds of cards, each asking
  // about its own game, and one HTTP request per card would be absurd. Calls
  // land in a pending set and are flushed together on the next tick.
  const pendingRef = useRef<Set<string>>(new Set());
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushPending = useCallback(async () => {
    flushTimerRef.current = null;
    const playComboIds = Array.from(pendingRef.current);
    pendingRef.current = new Set();
    if (playComboIds.length === 0) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/game/statuses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playComboIds }),
      });

      if (response.ok) {
        const data = await response.json();
        const newStatuses = data.statusMap || {};

        setGameStatuses(prev => ({
          ...prev,
          ...newStatuses
        }));

        setFetchedTargets(prev => {
          const newSet = new Set(prev);
          playComboIds.forEach(id => newSet.add(`play:${id}`));
          return newSet;
        });
      } else {
        console.error('Failed to fetch game statuses:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching game statuses:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch game statuses for multiple games
  const fetchGameStatuses = useCallback((playComboIds: string[]) => {
    if (!isAuthenticated) {
      return;
    }

    // Skip targets already answered
    const newPlayComboIds = playComboIds.filter(id => !fetchedTargets.has(`play:${id}`));
    if (newPlayComboIds.length === 0) return;

    newPlayComboIds.forEach(id => pendingRef.current.add(id));

    if (flushTimerRef.current === null) {
      flushTimerRef.current = setTimeout(flushPending, 30);
    }
  }, [isAuthenticated, fetchedTargets, flushPending]);

  // Update game status
  const updateGameStatus = useCallback(async (target: GameTarget, status: string) => {
    if (!isAuthenticated) return;

    setIsUpdating(true);
    try {
      const response = await fetch('/api/game/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...target, status }),
      });

      if (response.ok) {
        setGameStatuses(prev => ({
          ...prev,
          [targetKey(target)]: status
        }));
        // Tell any page listening (the arcade frame) that this target's status
        // was changed by the player - which means the session is not abandoned.
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('game9k:status-changed', { detail: { targetKey: targetKey(target) } })
          );
        }
      }
    } catch (error) {
      console.error('Error updating game status:', error);
    } finally {
      setIsUpdating(false);
    }
  }, [isAuthenticated]);

  // Remove game status
  const removeGameStatus = useCallback(async (target: GameTarget) => {
    if (!isAuthenticated) return;

    setIsUpdating(true);
    try {
      const response = await fetch('/api/game/remove-status', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(target),
      });

      if (response.ok) {
        setGameStatuses(prev => {
          const newStatuses = { ...prev };
          delete newStatuses[targetKey(target)];
          return newStatuses;
        });
      }
    } catch (error) {
      console.error('Error removing game status:', error);
    } finally {
      setIsUpdating(false);
    }
  }, [isAuthenticated]);

  /**
   * The cache assumes a status does not change behind its back, which is true
   * everywhere except the place where statuses are *edited*: editing one on a
   * profile page moves a game between the counts the page is showing. Those
   * pages drop the cache after a write and re-read with the new count.
   */
  const invalidateStatuses = useCallback(() => {
    setGameStatuses({});
    setFetchedTargets(new Set());
  }, []);

  const value: GameStatusContextType = {
    gameStatuses,
    updateGameStatus,
    removeGameStatus,
    isLoading,
    isUpdating,
    fetchGameStatuses,
    invalidateStatuses
  };

  return (
    <GameStatusContext.Provider value={value}>
      {children}
    </GameStatusContext.Provider>
  );
};

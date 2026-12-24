'use client';

import { useState } from 'react';
import { CiPlay1 } from 'react-icons/ci';
import { FaList, FaPause } from 'react-icons/fa6';
import { IoGameControllerOutline } from 'react-icons/io5';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { useGameStatusOptimized } from '@/src/hooks/useGameStatusOptimized';
import { useHydrated } from '@/src/hooks/useHydrated';
import { targetKey } from '@/src/lib/gameTarget';

/**
 * The four backlog statuses, in the same order and with the same icons as
 * `GameStatusControls` on the game page.
 */
const STATUS_OPTIONS = [
    { value: 'Played', key: 'status.played', Icon: IoGameControllerOutline },
    { value: 'Playing', key: 'status.playing', Icon: CiPlay1 },
    { value: 'Dropped', key: 'status.dropped', Icon: FaPause },
    { value: 'Plan to play', key: 'status.planToPlay', Icon: FaList },
] as const;

/**
 * A game's backlog status on a card, shared by `PlayComboCard` and `GameTile`: the status now, and the
 * four buttons over the top of the cover (hover or keyboard, signed-in players, never on touch).
 * `status` overrides what the context cache says, for pages that already know it.
 */
export function useCardStatus(gameId: string, { status, onChange, tight = false }: { status?: string; onChange?: () => void; /** Smaller buttons, for a tile about 150px wide. */ tight?: boolean } = {}) {
    const signedIn = useUser().isAuthenticated;
    const isAuthenticated = useHydrated() && signedIn;
    const { t } = useLanguage();
    const target = { source: 'PLAYCOMBO' as const, playComboId: gameId };
    const { gameStatuses, updateGameStatus, removeGameStatus } = useGameStatusOptimized([gameId]);
    const current = status ?? gameStatuses[targetKey(target)] ?? '';
    const [updating, setUpdating] = useState<string | null>(null);

    /**
     * Clicking the active status clears it: one control
     * sets and unsets, so there is no separate "remove" affordance to hunt for.
     */
    const press = async (value: string, event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        if (updating || !isAuthenticated) return;
        setUpdating(value);
        try {
            if (current === value) await removeGameStatus(target);
            else await updateGameStatus(target, value);
            onChange?.();
        } finally {
            setUpdating(null);
        }
    };

    const buttons = isAuthenticated ? (
        <div className={`absolute z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-coarse:hidden ${tight ? 'inset-x-1 top-1 group-focus-within:opacity-100' : 'left-2 right-2 top-2'}`}>
            <div className="flex justify-center gap-1">
                {STATUS_OPTIONS.map(({ value, key, Icon }) => {
                    const active = current === value;
                    const label = active ? t('status.remove') : `${t('status.set')} ${t(key)}`;
                    return (
                        <button
                            key={value}
                            onClick={(event) => press(value, event)}
                            disabled={updating !== null}
                            aria-pressed={active}
                            className={`rounded-lg border-2 ${tight ? 'p-1.5' : 'p-2'} transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text ${
                                active
                                    ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg'
                                    : 'border-border_detail bg-color_sec text-color_text hover:border-color_reverse_sec hover:bg-color_hover'
                            } ${updating !== null ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                            title={label}
                            aria-label={label}
                        >
                            {updating === value ? <span className="block h-4 w-4 animate-spin rounded-full border-b-2 border-current" /> : <Icon className="h-4 w-4" />}
                        </button>
                    );
                })}
            </div>
        </div>
    ) : null;

    return { current, buttons };
}

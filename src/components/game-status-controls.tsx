'use client'

import { useState } from 'react';
import { IoGameControllerOutline } from 'react-icons/io5';
import { CiPlay1 } from 'react-icons/ci';
import { FaList, FaPause } from 'react-icons/fa6';
import { useUser } from '@/src/context/userContext';
import { useLanguage } from '@/src/context/languageContext';
import { useGameStatusOptimized } from '@/src/hooks/useGameStatusOptimized';
import { targetKey, type GameTarget } from '@/src/lib/gameTarget';

/**
 * The four backlog controls, in one place.
 *
 * This is the shared state machine behind both game pages: it owns which status
 * is set, which one is in flight, and the remove-on-second-click behaviour. The
 * two pages differ only in layout, so the *semantics* of "Played" cannot drift
 * between an IGDB game and an arcade game.
 */
const STATUS_OPTIONS = [
    { value: 'Played', key: 'status.played', Icon: IoGameControllerOutline },
    { value: 'Playing', key: 'status.playing', Icon: CiPlay1 },
    { value: 'Dropped', key: 'status.dropped', Icon: FaPause },
    { value: 'Plan to play', key: 'status.planToPlay', Icon: FaList },
] as const;

/**
 * `compact`: icon-only 44px buttons on every screen (the name in aria-label and the
 * tooltip), so the four fit on the play page's one-row header.
 */
export function GameStatusControls({ target, compact = false }: { target: GameTarget; compact?: boolean }) {
    const { isAuthenticated } = useUser();
    const { t } = useLanguage();

    const igdbIds = target.source === 'IGDB' ? [target.gameId] : [];
    const playComboIds = target.source === 'PLAYCOMBO' ? [target.playComboId] : [];
    const { gameStatuses, updateGameStatus, removeGameStatus } = useGameStatusOptimized(igdbIds, playComboIds);

    const currentStatus = gameStatuses[targetKey(target)] ?? '';
    const [isUpdating, setIsUpdating] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

    if (!isAuthenticated) return null;

    const handleStatusUpdate = async (newStatus: string) => {
        if (isUpdating) return;

        // Clicking the active status clears it, exactly like the IGDB page.
        const statusToSet = currentStatus === newStatus ? '' : newStatus;

        setIsUpdating(true);
        setUpdatingStatus(newStatus);

        try {
            // The context owns the cache and the request, so every card and
            // control reading that target updates at once.
            if (statusToSet === '') {
                await removeGameStatus(target);
            } else {
                await updateGameStatus(target, statusToSet);
            }
        } catch (error) {
            console.error('Error updating game status:', error);
        } finally {
            setIsUpdating(false);
            setUpdatingStatus(null);
        }
    };

    return (
        <div className={`flex flex-wrap ${compact ? 'gap-2 lg:flex-nowrap' : 'gap-3'}`}>
            {STATUS_OPTIONS.map(({ value, key, Icon }) => {
                const active = currentStatus === value;
                return (
                    <button
                        key={value}
                        onClick={() => handleStatusUpdate(value)}
                        disabled={isUpdating}
                        aria-pressed={active}
                        aria-label={compact ? t(key) : undefined}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 font-medium ${compact ? 'h-11 w-11 shrink-0 justify-center' : 'px-4 py-3'} transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none ${
                            active
                                ? `${compact ? '' : 'scale-105 '}border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg`
                                : 'border-border_detail bg-color_sec text-color_text hover:border-color_reverse_sec hover:bg-color_hover'
                        } ${isUpdating ? 'cursor-not-allowed opacity-50' : ''}`}
                        title={active ? t('status.remove') : `${t('status.set')} ${t(key)}`}
                    >
                        {updatingStatus === value ? (
                            <span className="block h-5 w-5 animate-spin rounded-full border-b-2 border-current" />
                        ) : (
                            <Icon className="h-5 w-5" />
                        )}
                        {compact ? null : <span className="hidden text-sm xl:inline">{t(key)}</span>}
                    </button>
                );
            })}
        </div>
    );
}

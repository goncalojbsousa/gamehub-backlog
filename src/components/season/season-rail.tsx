'use client';

/**
 * The season on the home page, as one row of festive games among the others:
 * a collection shelf the way Netflix shows its holiday titles and CrazyGames
 * its Christmas tag. The full showcase (scene, today's challenge, countdown,
 * badge steps) lives on /events, where the visitor goes for the event.
 */

import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { PlayComboGame } from '@/src/data/playcombo';
import { eventDays, eventPhase, type SeasonalEvent } from '@/src/lib/events/seasonal';
import { GameRail } from '@/src/components/home/game-rail';
import { useNow, useSeason } from '@/src/components/season/use-season';
import { useSeasonTimer } from '@/src/components/season/season-hero';

export function SeasonRail({ picks }: { picks: Record<string, PlayComboGame[]> }) {
    const { today, event } = useSeason();
    const games = event ? picks[event.slug] : undefined;
    if (!today || !event || !games?.length) return null;
    return <Rail key={event.slug} event={event} today={today} games={games} />;
}

function Rail({ event, today, games }: { event: SeasonalEvent; today: string; games: PlayComboGame[] }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const timer = useSeasonTimer(event, today, useNow());
    const days = eventDays(event);
    const live = eventPhase(today, event) === 'live';
    const title = `${event.emoji} ${t(event.copy.title)}${live ? ` · ${t('events.dayOf', { day: days.indexOf(today) + 1, total: days.length })}` : ''}`;
    return (
        <div className={`mb-6 rounded-xl p-4 shadow-lg sm:mb-8 sm:p-6 ${event.season === 'christmas' ? 'bg-gradient-to-br from-[#0b1430] via-[#15204a] to-[#14532d]' : 'bg-gradient-to-br from-[#450a0a] via-[#991b1b] to-[#c2410c]'}`}>
            <GameRail
                tone="dark"
                id={`season-${event.season}`}
                title={title}
                subtitle={timer ?? t(event.copy.subtitle)}
                href="/events"
                games={games}
                onOpen={(g, position) => void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: `season_${event.season}`, gameSlug: g.id, position } })}
            />
        </div>
    );
}

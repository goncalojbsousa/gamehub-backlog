import type { ItemDef } from '@/src/lib/chip-items/catalog';
import { activeUnlock, type ItemFacts } from '@/src/lib/chip-items/unlock';
import { fill, type GarageCopy } from './copy';

/** The condition of an item in words, with the season's "later" way once the season is over. */
export function conditionText(c: GarageCopy, item: ItemDef, f: ItemFacts): string {
    const u = activeUnlock(item, f);
    switch (u.kind) {
        case 'start':
            return c.unlock.start;
        case 'level':
            return fill(c.unlock.level, { n: u.level });
        case 'stagePercent':
            return fill(c.unlock.stagePercent, { n: u.percent });
        case 'stageDone':
            return fill(c.unlock.stageDone, { n: u.stage, planet: c.planets[u.stage - 1] });
        case 'streak':
            return fill(c.unlock.streak, { n: u.days });
        case 'games':
            return fill(c.unlock.games, { n: u.count });
        case 'bests':
            return fill(c.unlock.bests, { n: u.count });
        case 'asks':
            return fill(c.unlock.asks, { n: u.count });
        case 'gameRounds':
            return fill(c.unlock.gameRounds, { n: u.rounds });
        case 'season':
            return fill(c.unlock[u.season], { n: u.need });
        case 'points':
            return fill(c.unlock.points, { n: u.points });
        case 'grows':
            return fill(u.measure === 'games' ? c.unlock.growGames : c.unlock.growBests, {
                n: u.count,
                base: (c.items as Record<string, { name: string } | undefined>)[u.from]?.name ?? u.from,
            });
    }
}

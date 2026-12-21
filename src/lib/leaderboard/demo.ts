/**
 * Sample "top 3 today" for screenshots and phone tests of /leaderboard without a database.
 * Read only when the server was built and started with G9K_LB_DEMO=1, which is never set on
 * Vercel, and only when the real overview came back empty. Every name and number is made up.
 */
import type { BoardRow } from './rules';

export const lbDemoOn = (): boolean => process.env.G9K_LB_DEMO === '1';

const NAMES: Array<string | null> = ['saobang', null, 'meocon_99', 'hoami', null, 'tuan.dev', 'kimchi', null, 'BéNa', 'lan.anh'];
const TAGS = ['ab12', 'c3f0', '9d41', 'e7aa', '05bc'];

export function demoTops(games: string[]): Map<string, { total: number; top: BoardRow[] }> {
    const out = new Map<string, { total: number; top: BoardRow[] }>();
    // The first eight games get scores; the rest stay "1st place is open".
    games.slice(0, 8).forEach((game, g) => {
        const count = g === 6 ? 2 : 3; // one board with an open third place
        const top: BoardRow[] = Array.from({ length: count }, (_, i) => {
            const name = NAMES[(g * 3 + i) % NAMES.length];
            return {
                pos: i + 1,
                rank: g === 2 && i === 2 ? 2 : i + 1, // a tie for second
                score: Math.round((18400 - g * 1700) * (1 - i * 0.12)),
                name,
                tag: name ? null : TAGS[(g + i) % TAGS.length],
                href: name ? `/user/${name}` : null,
                me: false,
            };
        });
        out.set(game, { total: Math.max(count, 140 - g * 16), top });
    });
    return out;
}

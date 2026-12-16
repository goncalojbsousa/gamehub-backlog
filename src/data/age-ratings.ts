/**
 * Minimum ages for catalogue games, judged from the title, the publisher's
 * description and the category (16/12/2026). They are a floor: an admin's
 * rating in GameCuration can be higher, never lower.
 *
 * 12: cartoon fighting, shooting at monsters, zombies, tanks or planes.
 * 16: shooting at people in a realistic setting, gore in the title, or romance.
 */
import type { PlayComboGame } from './playcombo';

const SIXTEEN: ReadonlySet<string> = new Set([
    'iuslvwfp8', // Zombie Massacre
    'ap0ngz3ai', // Green Slaughter
    's8qxb2js8', // Mr Bullet - Stealth Ninja Killstreak
    'j8gnasi05', // Stickman Maverick Bad Boys Killer
    '2ih1km4v9', // Urban Sniper Multiplayer
    '8kax3zp8v', // Air Force Commando Online Game
    'gshlus5bm', // Delta Force Airborne
    'vsaa1sp4i', // Gun Up Weapon Shooter
    '6xspbrzhe', // Stickman Prison Counter Assault
    'tnbrhfnm7', // Target Gun Game - FPS Shooting
    '0j889b6xo', // Vortex 9 Online Shooter
    'dzg8gnm7t', // Warfare 1942 - Online Shooter
    'cover-shooting-gun-game',
    'cold-iron-last-extraction',
    'breach-ops',
    'recoils',
    'sniper-hero-urban-strike',
    'sidefire',
    'sniper-shooter-3d',
    'tactical-response-team',
    'shooter-tactical-strike',
    'sniper-silent-ridge',
    'firezone',
    'nightmare-2d-shooters',
    'agent-hunt-shoot',
    'get-em-soviet',
    'the-ultimate-revenger',
    'sniper-rooftop-defense',
    'soldier-shooting',
    'sniper-pixel-shooting',
    'human-stickman-gun',
    'stickman-sniper-western-gun',
    'date-the-difference', // courting "charming companions"
]);

/** Outside the shooter category, which is 12 as a whole. */
const TWELVE: ReadonlySet<string> = new Set([
    'deadparadise', 'zkdiz6l5t', 'egqph48oi', 'pv2cyzmn7', 'gt8u4hiih', 'vycju02dg', 'sbq0w4mml', 'wxwrspvp2', 'cyn2kiur0', 'pgn09uhie',
    'cosmicbattle', 'ayjke1pvp', 'fnwesflu2', '01jak4e9m', '76kfy056b', '4fddmtx3z', '6c0h7mo76', 'n95t7e573', 'itbouwnnq', 'fqj1detsu',
    'xxzgijzi4', 'tniq2inqf', 'ynq7y3agb', '901h2ttd0', 'merge-weapons-shooting-2048', 'soldier-run-evolution', 'fight-with-monster',
    'rock-monster-warrior', 'gorilla-monster-fight', 'stickman-dragon-fighting', 'stickman-bullets-ragdoll', 'stickman-cannon-shooter',
    'stickman-shooter-bros', 'shadow-stickman-fight', 'stickman-merge-battle-arena', 'archer-warrior-stickman-war', 'stickman-prison-warriors',
    'fight-stickman',
    // Selected on 16/12/2026.
    'knights-vs-dragons-battle-simulator', 'i6dn1ac5j', 'merge-battle-tactics', 'car-defender', 'demolition-derby-life', 'ninja-hero-cats',
    '12-minibattles-two-players', 'boing-bang', 'magic-finger-3d',
]);

export type MinAge = 0 | 12 | 16 | 18;

const RATING_AGE: Record<string, MinAge> = { ALL: 0, '12+': 12, '16+': 16, '18+': 18 };

/** What Game9K puts forward by itself (home, suggestions) stays at or under this age: children share the page. */
export const PROMOTED_AGE = '12+';

/** The label on a card, or null for a game for everyone. */
export const ageLabel = (game: Pick<PlayComboGame, 'id' | 'category'>, rating?: string | null): string | null => {
    const age = minAge(game, rating);
    return age ? `${age}+` : null;
};

/** The age a game asks for: the higher of the floor here and the admin's rating. */
export function minAge(game: Pick<PlayComboGame, 'id' | 'category'>, rating?: string | null): MinAge {
    const floor = SIXTEEN.has(game.id) ? 16 : game.category === 'shooter' || TWELVE.has(game.id) ? 12 : 0;
    return Math.max(floor, RATING_AGE[rating ?? 'ALL'] ?? 0) as MinAge;
}

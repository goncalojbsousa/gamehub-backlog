/** Server side of "Game giáo dục": the games of src/data/education.ts that can be played now. */
import { ageRatings } from './hidden';
import { CURATION_TAG } from './tags';
import { minAge } from '@/src/data/age-ratings';
import { EDUCATION_GAMES, EDU_SUBJECTS, type EduSubject } from '@/src/data/education';
import type { PlayComboGame } from '@/src/data/playcombo';
import { cachedRead } from '@/src/lib/cachedRead';
import { isStudioSlug, playableGames } from '@/src/lib/catalog/studio';
import { prisma } from '@/src/lib/prisma';

export type EduGame = PlayComboGame & { subject: EduSubject };

/** Studio games whose main skill is math, as set on approval (GameCuration). */
const mathStudioGames = cachedRead(
    'mathStudioGames',
    async (): Promise<string[]> => (await prisma.gameCuration.findMany({ where: { primarySkill: 'MATH' }, select: { gameSlug: true } })).map((r) => r.gameSlug).filter(isStudioSlug),
    () => [],
    ['edu-math-studio-v1'],
    { revalidate: 600, tags: [CURATION_TAG] },
);

/** Every learning game on the shelf, subject by subject; hidden games and games for older players are out. Descriptions stay here. */
export async function educationGames(maxAge = 0): Promise<EduGame[]> {
    const [games, ratings, math] = await Promise.all([playableGames(), ageRatings(), mathStudioGames()]);
    const byId = new Map(games.map((g) => [g.id, g]));
    return EDU_SUBJECTS.flatMap((subject) =>
        [...EDUCATION_GAMES[subject], ...(subject === 'math' ? math : [])].flatMap((id) => {
            const game = byId.get(id);
            return game && minAge(game, ratings[id]) <= maxAge ? [{ ...game, description: '', subject }] : [];
        }),
    );
}

/**
 * "Game giáo dục" (owner, 23/12/2026): the one list of learning games by subject. The side column of a
 * game's page, the shelf on the home and /play, and /games/education all read it. No game data here, so
 * client code may import it. A game belongs to one subject, by what the player really does or meets in it
 * (own games: their documents; the others: title and publisher's description, read on 23/12/2026).
 * Studio games whose curation says MATH join "math" by themselves (src/lib/shelves/education.ts).
 */
export const EDU_SUBJECTS = ['health', 'chemistry', 'biology', 'physics', 'math', 'music', 'language', 'geography', 'computing'] as const;
export type EduSubject = (typeof EDU_SUBJECTS)[number];

export const isEduSubject = (value: string): value is EduSubject => (EDU_SUBJECTS as readonly string[]).includes(value);

/** In the order they are offered. */
export const EDUCATION_GAMES: Readonly<Record<EduSubject, readonly string[]>> = {
    health: ['g9k-chip-runner', 'g9k-heart-beat', 'g9k-meal-journey', 'g9k-immune-team', 'g9k-organ-tank', 'g9k-cell-patrol', 'g9k-nerve-path', 'g9k-chip-spine-disc'],
    chemistry: ['g9k-molecule-lab', 'g9k-carbon-chain'],
    // Plants, a pond's microbes, how a protein chain folds (HP model), and telling animals apart.
    biology: ['g9k-leaf-cell', 'g9k-pea-garden', 'g9k-rice-breeder', 'g9k-rice-field', 'g9k-pond-drop', 'g9k-gap-chuoi', 'g9k-animal-guess', 'g9k-chip-spot-the-mistake', 'g9k-chip-garden-design', 'g9k-chip-zoo'],
    // Forces in a bridge, electric power for a city, mixing light and ink, and what holds a very tall tower.
    physics: ['g9k-bridge-builder', 'g9k-light-city', 'g9k-color-lab', 'g9k-orbit-launch', 'g9k-chip-tallest-tower'],
    math: [
        'g9k-fair-slice', 'g9k-tinh-nham', 'g9k-sudoku', 'g9k-2048', 'g9k-o-an-quan',
        'math-battle', 'kobadoo-arithmetic', 'matchstick-math-puzzle', 'math-fight-club', 'kobadoo-numbers', 'daily-sudoku', 'daily-mini-sudoku',
    ],
    // Folk songs on Vietnamese instruments; mixing the parts of a band; jumping on the beat.
    music: ['g9k-music-hall', 'robot-band', 'jump-in-rhythm-to-the-hit-cat-disco'],
    // English words: hearing and finding them, then spelling them.
    language: ['g9k-english-hunt', 'my-100-first-words', 'picturewords', 'bee-english'],
    // Real places, climates and animals on a world map (doc 106); how a village shapes its shade, air and traffic (doc 131); flags of countries.
    geography: ['g9k-earth-pin', 'g9k-green-village', 'kobadoo-flags', 'flags-maniac'],
    // Writing programs, and how a computer finds the shortest way (the notebook of the river game).
    computing: ['g9k-command-car', 'g9k-river-detective'],
};

/** Astronomy has one game so far, and a subject needs two: its chip opens that game, which stands with physics on the shelf (docs/nghiep-vu/108-chip-phong-tau.md). */
export const ASTRONOMY_PATH = '/play/g9k-orbit-launch';

export const eduPath = (subject?: EduSubject | null): string => `/games/education${subject ? `/${subject}` : ''}`;

/** One of each subject in turn, so the first cards of "Tất cả" are about different things. */
export function mixSubjects<T extends { subject: EduSubject }>(games: readonly T[]): T[] {
    const rows = EDU_SUBJECTS.map((s) => games.filter((g) => g.subject === s));
    return Array.from({ length: Math.max(0, ...rows.map((r) => r.length)) }, (_, i) => rows.flatMap((r) => r[i] ?? [])).flat();
}

/** For the side column: the subject of the game on the page first, then the others in turn; never that game. */
export function eduFor<T extends { id: string; subject: EduSubject }>(games: readonly T[], current: string | null, count: number): T[] {
    const subject = games.find((g) => g.id === current)?.subject;
    const others = games.filter((g) => g.id !== current);
    return [...others.filter((g) => g.subject === subject), ...mixSubjects(others.filter((g) => g.subject !== subject))].slice(0, count);
}

/**
 * The worked SDK example on /playground/test-game: public/g/bubble-pop.html,
 * read from disk when the page is built, so the page never drifts from the game.
 * Its three SDK blocks are marked by comments: "① SDK" … "① hết", and so on.
 */
export const EXAMPLE_PATH = '/g/bubble-pop.html';
export const EXAMPLE_FILE = 'bubble-pop.html';
export const MARKS = ['①', '②', '③'] as const;

export interface SdkBlock {
    mark: (typeof MARKS)[number];
    /** First and last line of the block, counted from 1, both included. */
    from: number;
    to: number;
}

/** The three SDK blocks, in order; throws when the file lost a marker (the build stops). */
export function sdkBlocks(source: string): SdkBlock[] {
    const lines = source.split('\n');
    return MARKS.map((mark) => {
        const from = lines.findIndex((l) => l.includes(`${mark} SDK`));
        const to = lines.findIndex((l, i) => i > from && l.includes(`${mark} hết`));
        if (from < 0 || to < 0) throw new Error(`${EXAMPLE_FILE}: block ${mark} has no start or end comment`);
        return { mark, from: from + 1, to: to + 1 };
    });
}

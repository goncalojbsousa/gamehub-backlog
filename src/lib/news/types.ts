import type { LocaleCode } from '@/src/constants/locales';

export const NEWS_TOPICS = ['chip', 'body', 'puzzle', 'plants', 'chemistry', 'microbes', 'arcade'] as const;
export type NewsTopic = (typeof NEWS_TOPICS)[number];

/** Words for the ready-made share messages (intros.ts). All optional: what is missing comes from the article, or the message is not offered. */
export interface NewsShareText {
    /** Opening line; else the first paragraph of the story. */
    hook?: string;
    /** One or two sentences; else the dek. */
    summary?: string;
    /** One question, "?" optional; else a title or dare that asks one. */
    question?: string;
    /** What a child understands better: "giúp con hiểu {topic}"; else the topic's name when it is a school subject. */
    topic?: string;
    /** School subject: "giờ {subject}"; same fallback. */
    subject?: string;
    /** Else the first three tips. */
    tips?: [string, string, string];
    /** One sentence; else the first of the dek. */
    oneLiner?: string;
}

/** The words of one article. Every line is plain text. */
export interface NewsText {
    title: string;
    /** One line, at most 160 characters: the card, the search result and the share card use it. */
    dek: string;
    /** "Chip kể", Chip's own voice. */
    story: string[];
    steps: string[];
    tips: string[];
    facts: string[];
    who: string;
    time: string;
    /** The friendly dare that goes with a shared link. */
    dare: string;
    share?: NewsShareText;
    /** A plain note under the facts (not medical advice, grown-ups only…). */
    note?: string;
    /** Section names other than the usual ones, for an article that is not a guide. */
    heads?: { steps: string; tips: string; facts: string };
}

/** A picture of the game being played, cut to a 720×720 square by tools/news/build-images.mjs. */
export interface NewsShot {
    /** Screenshot kept in docs/, 1440×900 or a multiple of it. */
    from: string;
    /** [x, y, side] on a 1440×900 page. */
    crop: [number, number, number];
    /** What it shows, in Vietnamese and English. */
    vi: string;
    en: string;
}

/**
 * One file in src/data/news/ (doc 94, "Cách viết một bài"). The file name is the address:
 * src/data/news/leaf-cell-guide.ts → /news/leaf-cell-guide. A guide is named <cover name of the game>-guide.
 */
export interface NewsArticle {
    /** Written but not approved yet: checked by the tests, shown nowhere. */
    draft?: true;
    /** The own game it is about (src/data/own-games.ts); null when it is about Game9K itself. */
    game: string | null;
    topic: NewsTopic;
    /** About health though its topic is another one; `body` articles always are. Adds the "not medical advice" line to the message for parents. */
    health?: true;
    /** Vietnam time of publication; the newest comes first. */
    date: string;
    /** The game can also be played by two people on one device. */
    twoPlayers?: boolean;
    /**
     * The game's cover already shows Chip. 'shown': the share picture adds no second one.
     * 'left': he is on the left edge, cut away, and the usual Chip is added.
     */
    chipOnCover?: 'shown' | 'left';
    /** The first stands beside the steps, the others in a row under them. */
    shots: NewsShot[];
    vi: NewsText;
    en: NewsText;
    /** The card's line in the ten languages that read the English article. */
    cards: Record<Exclude<LocaleCode, 'vi' | 'en'>, string>;
}

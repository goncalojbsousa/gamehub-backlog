/** The words of one article. Every line is plain text. */
export interface NewsText {
    title: string;
    /** One line, at most 155 characters: the card, the search result and the share card use it. */
    dek: string;
    /** "Chip kể", Chip's own voice. */
    story: string[];
    steps: string[];
    tips: string[];
    facts: string[];
    who: string;
    time: string;
    /** What the picture of the game shows. */
    shot?: string;
    /** The friendly dare that goes with a shared link. */
    dare: string;
    /** A plain note under the facts (not medical advice, grown-ups only…). */
    note?: string;
    /** Section names other than the usual ones, for an article that is not a guide. */
    heads?: { steps: string; tips: string; facts: string };
}

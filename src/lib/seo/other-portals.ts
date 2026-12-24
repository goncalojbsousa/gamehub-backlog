/**
 * Names of other game sites (docs/nghiep-vu/124-seo-cho-ai.md): Game9K's own words for search engines and AI
 * search (JSON-LD, llms.txt) never carry them. Publishers' blurbs sometimes do ("only on …", "Web Dev …").
 */
const OTHER_PORTALS = /poki\b|crazy ?games|gamepix|game ?monetize|game ?distribution|html ?games\b|famobi|\by8\b|\bkizi\b|\bfriv\b|miniclip|armor ?games|kongregate|newgrounds|coolmath|addicting ?games|playcombo|itch\.io|igvn/i;

export const namesOtherPortal = (text: string): boolean => OTHER_PORTALS.test(text);

/** A publisher's blurb as plain text, without the sentences that name another game site. */
export function withoutPortals(text: string): string {
    return text
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => !namesOtherPortal(sentence))
        .join(' ')
        .replace(/<\/?[a-z][^>]*>/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

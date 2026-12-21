/**
 * Facts of /press that only the owner can give. Until a value is written here it stays
 * "[chủ dự án điền]", and the page shows a neutral "To be announced" in the reader's language:
 * the slot itself never reaches a reader (tests/player/press-kit.test.ts).
 * Never guess these: no date, place, name or address that the owner has not given.
 */

export const OWNER_SLOT = '[chủ dự án điền]';

export const OWNER_FACTS = {
    /** Launch date as the owner wants it printed, e.g. "20/12/2026". */
    launched: OWNER_SLOT,
    /** City or address of the company. */
    headquarters: OWNER_SLOT,
    /** Founder's full name and title. */
    founder: OWNER_SLOT,
    /** Press contact: name, title. */
    pressContactName: OWNER_SLOT,
    /** Press email. Until it is given the page offers the address already on /about. */
    pressEmail: OWNER_SLOT,
};

/** The address Game9K already publishes on /about, /privacy and /terms. */
export const PUBLIC_EMAIL = 'admin@game9k.com';

export const isFilled = (value: string): boolean => value !== OWNER_SLOT && !value.includes('chủ dự án điền');

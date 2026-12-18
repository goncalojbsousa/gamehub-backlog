/**
 * Owner rule 18/12/2026 (docs/quy-tac/02-noi-dung-an-toan.md A8): Game9K says
 * nothing about aliens, UFOs or unverified mysterious phenomena. A search for
 * them finds no game and builds no plan: the games were removed, and a plan made
 * from the leftover words ("hành tinh") would only pretend to answer.
 *
 * Compared without accents. Planets, space and robots are not in this list.
 */
const LORE = /\b(nguoi ngoai hanh tinh|ngoai hanh tinh|dia bay|vat the bay|nha ma|sieu nhien|tam giac bermuda|aliens?|ufos?|extra ?terrestrials?|martians?|flying saucers?|area ?51|roswell|bermuda triangle|bigfoot|yeti|loch ness|paranormal|haunted|poltergeists?)\b/;

export function isUnverifiedLoreQuery(query: string): boolean {
    const folded = query
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/đ/g, 'd')
        .replace(/[^\p{L}\p{N}]+/gu, ' ');
    return LORE.test(folded);
}

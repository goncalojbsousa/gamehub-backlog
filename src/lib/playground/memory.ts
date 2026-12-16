/**
 * "Lật thẻ của tôi": a memory deck picked from a fixed set of pictures, so the
 * link carries only their numbers and never anyone's own text.
 */
export const PALETTE = [
    '🐶', '🐱', '🐰', '🦊', '🐼', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
    '🐢', '🐙', '🦋', '🐝', '🐘', '🦒', '🍎', '🍌', '🍉', '🍇', '🍓', '🥭',
    '🍜', '🍚', '🥖', '🍦', '🍰', '🧋', '⚽', '🏀', '🏸', '🚲', '🚗', '🚀',
    '🛵', '⛵', '🌞', '🌙', '⭐', '🌈', '🌸', '🌻', '🎈', '🎁', '🎸', '📚',
] as const;

export const MIN_PAIRS = 3;
export const MAX_PAIRS = 10;

/** Two base-36 digits for each picture. */
export function encodeDeck(picks: number[]): string {
    return picks.map((n) => n.toString(36).padStart(2, '0')).join('');
}

export function decodeDeck(code: string | null | undefined): number[] | null {
    if (!code || !/^(?:[0-9a-z]{2})+$/.test(code)) return null;
    const picks = (code.match(/../g) ?? []).map((p) => parseInt(p, 36));
    const ok = picks.length >= MIN_PAIRS && picks.length <= MAX_PAIRS && new Set(picks).size === picks.length && picks.every((n) => n < PALETTE.length);
    return ok ? picks : null;
}

/** Each picture twice, shuffled. */
export function deal(picks: number[], random: () => number = Math.random): number[] {
    const cards = [...picks, ...picks];
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
}

/** The target a friend set in the link (`t=`): a small whole number or nothing. */
export function readTarget(value: string | null | undefined): number | null {
    return value && /^[1-9]\d{0,3}$/.test(value) ? Number(value) : null;
}

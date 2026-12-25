/**
 * Chơi cùng bạn qua mạng (Xe ủi tuyết): owner 20/12/2026, QA report
 * docs/kiem-thu/2026-12-ky-thuat.md G-2. Online rooms go through a public
 * PeerJS server, Google and Cloudflare STUN and Supabase Realtime, which see
 * the player's IP address. Only a signed-in adult who gave a birth year may
 * use them; children, guests and accounts without a birth year play on one
 * device. Checked by GET /api/coop/allowed (the game asks it before any
 * connection) and in the pages that link to a room.
 */

/** A signed-in account with a birth year that makes it an adult. */
export function onlineCoopAllowed(signedIn: boolean, age: { birthYear?: number | null; minor?: boolean } | null | undefined): boolean {
    return signedIn && !!age && age.birthYear != null && age.minor === false;
}

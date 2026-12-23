/**
 * Giờ máy sai (V-13, owner 23/12/2026; spec 02 D3 "đổi giờ máy không vượt được giới hạn").
 *
 * The device sends the time its own clock shows as it sends a batch. The gap to the server's clock is
 * how wrong that clock is, so every event of the batch moves by it: a phone set back a day no longer
 * files today's play under yesterday. A right clock changes nothing, so rounds played offline and sent
 * up to 30 days later keep their own day (docs/nghiep-vu/01 §4.1).
 *
 * Not covered: a clock set back while offline and put right again before the batch is sent.
 */

/** A gap this small is the network, not the clock. */
export const SKEW_IGNORED_MS = 2 * 60_000;

export function correctSkew<E extends { occurredAt: string }>(events: E[], sentAt: string | undefined, now: number = Date.now()): E[] {
    const skew = sentAt ? now - Date.parse(sentAt) : 0;
    if (!Number.isFinite(skew) || Math.abs(skew) <= SKEW_IGNORED_MS) return events;
    return events.map((e) => ({ ...e, occurredAt: new Date(Date.parse(e.occurredAt) + skew).toISOString() }));
}

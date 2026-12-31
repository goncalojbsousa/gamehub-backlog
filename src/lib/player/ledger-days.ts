/** The XP ledger of /gamification, grouped by the player's own calendar day. */
export interface LedgerRow {
    id: number;
    eventType: string;
    xp: number;
    playComboId: string | null;
    createdAt: string;
}

export interface LedgerDay {
    key: string;
    /** Midnight of that day, on the player's clock. */
    at: Date;
    /** Days before today: 0 today, 1 yesterday. */
    ago: number;
    rows: LedgerRow[];
}

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Keeps the order given (newest first). A row dated ahead of the device's clock counts as today. */
export function ledgerDays(rows: readonly LedgerRow[], now: Date): LedgerDay[] {
    const today = midnight(now), days: LedgerDay[] = [];
    for (const row of rows) {
        const made = midnight(new Date(row.createdAt)), at = made > today ? today : made;
        const last = days.at(-1);
        if (last && last.at.getTime() === at.getTime()) last.rows.push(row);
        // Rounded: a day with a clock change has 23 or 25 hours.
        else days.push({ key: `${at.getTime()}-${row.id}`, at, ago: Math.round((today.getTime() - at.getTime()) / 86_400_000), rows: [row] });
    }
    return days;
}

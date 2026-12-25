/** Columns of /news on a wide screen. */
export const NEWS_COLUMNS = 6;

/**
 * Shares the columns between the topics so that every row is full whatever the number of articles:
 * the biggest topics first, each in the first row with room for it, then the columns left over in a row
 * go to its topics in turn. `wide`: its cards got at least twice the usual width.
 */
export function topicRows<T>(topics: [T, number][]): { topic: T; span: number; wide: boolean }[] {
    const rows: { topic: T; cards: number; span: number }[][] = [];
    const room = (row: { span: number }[]) => NEWS_COLUMNS - row.reduce((sum, x) => sum + x.span, 0);
    for (const [topic, count] of [...topics].sort((a, b) => b[1] - a[1])) {
        const cards = Math.min(count, NEWS_COLUMNS);
        const item = { topic, cards, span: cards };
        const row = rows.find((r) => room(r) >= cards);
        if (row) row.push(item);
        else rows.push([item]);
    }
    for (const row of rows) for (let i = 0; room(row) > 0; i++) row[i % row.length].span++;
    return rows.flat().map(({ topic, cards, span }) => ({ topic, span, wide: span >= cards * 2 }));
}

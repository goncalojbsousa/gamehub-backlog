/** Sums and rates of the "Chia sẻ & SEO" area. Pure: used by the server, the panel and the tests. */
import { RANGES, type ArticleReport, type ChannelCount, type RangeDays, type SearchTotals, type WeekPoint } from './types';

/** part ÷ whole, or null ("–") when there is nothing to divide by: an empty week is not a measured zero. */
export function rate(part: number, whole: number): number | null {
    return whole > 0 ? part / whole : null;
}

export function parseRange(value: string | null): RangeDays {
    return RANGES.find((d) => String(d) === value) ?? 30;
}

export function sumChannels(lists: ChannelCount[][]): ChannelCount[] {
    const by = new Map<string, ChannelCount>();
    for (const c of lists.flat()) {
        const sum = by.get(c.channel) ?? { channel: c.channel, links: 0, opened: 0, opens: 0 };
        by.set(c.channel, { channel: c.channel, links: sum.links + c.links, opened: sum.opened + c.opened, opens: sum.opens + c.opens });
    }
    return [...by.values()].sort((a, b) => b.opens - a.opens || b.links - a.links || a.channel.localeCompare(b.channel));
}

export function totals(channels: ChannelCount[]): Omit<ChannelCount, 'channel'> {
    return channels.reduce((s, c) => ({ links: s.links + c.links, opened: s.opened + c.opened, opens: s.opens + c.opens }), { links: 0, opened: 0, opens: 0 });
}

/** The channel whose links were opened most; null while none was opened. */
export function bestChannel(channels: ChannelCount[]): string | null {
    const [first] = sumChannels([channels]);
    return first && first.opens > 0 ? first.channel : null;
}

/** Position is an average, so it is weighted by impressions, never added up. */
export function sumSearch(rows: SearchTotals[]): SearchTotals {
    const impressions = rows.reduce((s, r) => s + r.impressions, 0);
    const places = rows.reduce((s, r) => s + (r.position ?? 0) * r.impressions, 0);
    return { clicks: rows.reduce((s, r) => s + r.clicks, 0), impressions, position: rate(places, impressions) };
}

export function sumWeeks(articles: Pick<ArticleReport, 'weeks'>[]): WeekPoint[] {
    return (articles[0]?.weeks ?? []).map(({ week }, i) => {
        const points = articles.map((a) => a.weeks[i]);
        const known = points.filter((p) => p.google !== null);
        return { week, share: points.reduce((s, p) => s + p.share, 0), google: known.length ? known.reduce((s, p) => s + p.google!, 0) : null };
    });
}

/** `count` Mondays up to the week of `today` (YYYY-MM-DD), oldest first. */
export function mondays(today: string, count: number): string[] {
    const day = new Date(`${today}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7) - 7 * (count - 1));
    return Array.from({ length: count }, (_, i) => new Date(day.getTime() + i * 7 * 86_400_000).toISOString().slice(0, 10));
}

export function addDays(day: string, n: number): string {
    return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

/** All an admin sees of a sharer at first: the start of the player id. */
export function anonTag(playerId: string): string {
    return playerId.replace(/[^0-9a-f]/gi, '').slice(0, 6).toUpperCase();
}

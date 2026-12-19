/**
 * Nhà tài trợ sự kiện, server side (docs/nghiep-vu/36-nha-tai-tro-su-kien.md). Every read is
 * wrapped: before the migration 20270115120000_event_sponsors is applied, or when the database
 * cannot be reached (build, CI), an event simply has no sponsor and its page shows nothing.
 */
import { prisma } from '@/src/lib/prisma';
import { logoSrc, type PublicSponsor } from './rules';

const PUBLIC_SELECT = { id: true, name: true, thanks: true, url: true, logoPath: true, logoType: true, updatedAt: true } as const;

type Row = { id: string; name: string; thanks: string; url: string | null; logoPath: string | null; logoType: string | null; updatedAt: Date };

export const toPublic = (r: Row): PublicSponsor => ({
    id: r.id,
    name: r.name,
    thanks: r.thanks,
    url: r.url,
    logo: logoSrc({ id: r.id, logoPath: r.logoPath, hasLogoData: r.logoType !== null, updatedAt: r.updatedAt }),
});

/** Approved sponsors of one event, in the admin's order. [] when none or unreadable. */
export async function approvedSponsors(eventSlug: string): Promise<PublicSponsor[]> {
    try {
        const rows = await prisma.eventSponsor.findMany({
            where: { eventSlug, status: 'APPROVED' },
            orderBy: [{ sortOrder: 'asc' }, { approvedAt: 'asc' }],
            take: 3,
            select: PUBLIC_SELECT,
        });
        return rows.map(toPublic);
    } catch {
        return [];
    }
}

/** Approved sponsors of several events at once (the /events hub), keyed by event. */
export async function approvedSponsorsByEvent(slugs: readonly string[]): Promise<Record<string, PublicSponsor[]>> {
    const out: Record<string, PublicSponsor[]> = {};
    try {
        const rows = await prisma.eventSponsor.findMany({
            where: { eventSlug: { in: [...slugs] }, status: 'APPROVED' },
            orderBy: [{ sortOrder: 'asc' }, { approvedAt: 'asc' }],
            take: 3 * slugs.length,
            select: { ...PUBLIC_SELECT, eventSlug: true },
        });
        for (const r of rows) (out[r.eventSlug] ??= []).push(toPublic(r));
    } catch {
        /* no sponsor shown */
    }
    return out;
}

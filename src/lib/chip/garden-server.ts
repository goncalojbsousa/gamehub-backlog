import 'server-only';
/**
 * Server side of the family garden (src/lib/chip/garden.ts): reads the player's first family
 * group and its members' `chip_care` events of the last 7 days. No new table: TrackEvent and
 * its (name, day) index already hold them.
 */
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { CARE_EVENT } from './care';
import { EMPTY_GARDEN, diaryStart, shapeGarden, type GardenPayload } from './garden';

export async function familyGarden(playerId: string): Promise<GardenPayload> {
    const group = await prisma.friendGroup.findFirst({
        where: { kind: 'FAMILY', members: { some: { playerId } } },
        orderBy: { createdAt: 'asc' },
        select: { id: true, name: true, members: { orderBy: { joinedAt: 'asc' }, select: { playerId: true, nickname: true, sharePaused: true } } },
    });
    if (!group) return EMPTY_GARDEN;
    const ids = group.members.filter((m) => !m.sharePaused || m.playerId === playerId).map((m) => m.playerId);
    const rows = await prisma.trackEvent.findMany({
        where: { name: CARE_EVENT, playerId: { in: ids }, day: { gte: new Date(`${diaryStart(vnDay())}T00:00:00Z`) } },
        orderBy: { occurredAt: 'desc' },
        take: 200,
        select: { playerId: true, day: true, props: true },
    });
    return shapeGarden(
        { id: group.id, name: group.name },
        group.members,
        rows.map((r) => ({ playerId: r.playerId, day: r.day.toISOString().slice(0, 10), props: r.props })),
        playerId
    );
}

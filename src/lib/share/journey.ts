/**
 * H1 · J3 Thẻ chia sẻ khi xong chặng (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 1, 11).
 *
 * A JOURNEY link is made only when the player taps share. It names the completed "JourneyStage"
 * row in "score" (like RECAP names its year). The card says which ship finished which stage:
 *  - a friend group by its name ("Nhóm Lớp 10A đã khám phá xong Mặt Trăng · chặng 2/10");
 *  - a family group never by name ("Một gia đình …");
 *  - a player's own ship as "Bạn của bạn", or the self-chosen username, never the real name.
 * Vietnamese, like every link preview (crawlers send no language). The visitor lands on /journey
 * and starts from Trái Đất.
 */

import { prisma } from '@/src/lib/prisma';
import { STAGE_COUNT, stageOf, type StageId } from '@/src/lib/journey/stages';

export const JOURNEY_MOTTO = 'Một thế giới trong tim hay trong đầu';

export interface JourneyCardShip {
    kind: 'GROUP' | 'PLAYER';
    family: boolean;
    /** Friend group name, or the creator's username for a player's ship; null = say it without a name. */
    name: string | null;
}

export interface JourneyCard {
    stage: number;
    stageId: StageId;
    stageName: string;
    headline: string;
    title: string;
    description: string;
}

/** Who finished, as the card says it. */
export function shipLabel(ship: JourneyCardShip): string {
    if (ship.kind === 'GROUP') return ship.family || !ship.name ? 'Một gia đình' : `Nhóm ${ship.name}`;
    return ship.name ?? 'Bạn của bạn';
}

export function journeyCopy(ship: JourneyCardShip, stage: number): JourneyCard {
    const s = stageOf(stage);
    const who = ship.kind === 'GROUP' && !ship.family && !ship.name ? 'Một nhóm bạn' : shipLabel(ship);
    const headline = `${who} đã khám phá xong ${s.vi}`;
    return {
        stage,
        stageId: s.id,
        stageName: s.vi,
        headline,
        title: `${headline} · chặng ${stage}/${STAGE_COUNT}`,
        description: `${JOURNEY_MOTTO}. Chơi game trên Game9K để góp XP, tàu của bạn bắt đầu từ Trái Đất.`,
    };
}

/** A stage row a player may share: completed, on their own ship or a group they are in. */
export async function shareableStage(playerId: string, stageRowId: number): Promise<boolean> {
    const rows = await prisma.$queryRaw<{ ok: number }[]>`
        SELECT 1 AS ok FROM "JourneyStage" s
        WHERE s."id" = ${BigInt(stageRowId)} AND s."completedAt" IS NOT NULL
          AND (s."playerId" = ${playerId}::uuid
               OR s."groupId" IN (SELECT m."groupId" FROM "FriendGroupMember" m WHERE m."playerId" = ${playerId}::uuid))
        LIMIT 1`;
    return rows.length > 0;
}

/** The card of a JOURNEY link, or null when its stage is gone. */
export async function journeyCard(stageRowId: number | null, creatorUsername: string | null): Promise<JourneyCard | null> {
    if (!stageRowId) return null;
    const row = await prisma.journeyStage.findUnique({
        where: { id: BigInt(stageRowId) },
        select: { stage: true, completedAt: true, groupId: true, group: { select: { name: true, kind: true } } },
    });
    if (!row?.completedAt) return null;
    const ship: JourneyCardShip = row.groupId
        ? { kind: 'GROUP', family: row.group?.kind === 'FAMILY', name: row.group?.kind === 'FAMILY' ? null : (row.group?.name ?? null) }
        : { kind: 'PLAYER', family: false, name: creatorUsername };
    return journeyCopy(ship, row.stage);
}

/** Database side of the price switches and of Quan tâm (docs/nghiep-vu/161 mục 12). */
import { prisma } from '@/src/lib/prisma';
import type { Switches } from './rules';

/** The saved switches; null when they cannot be read (migration not applied, database down). Callers then hide prices. */
export async function readSwitches(): Promise<Switches | null> {
    try {
        const rows = await prisma.itemPriceDisplay.findMany({ select: { id: true, visible: true } });
        return Object.fromEntries(rows.map((r) => [r.id, r.visible]));
    } catch (error) {
        console.error('[plus-items] switches not readable:', error);
        return null;
    }
}

export async function saveSwitch(id: string, visible: boolean, adminId: string): Promise<void> {
    const data = { visible, updatedById: adminId, updatedAt: new Date() };
    await prisma.itemPriceDisplay.upsert({ where: { id }, create: { id, ...data }, update: data });
}

/** The item ids this person marked Quan tâm. A failed read shows none marked, and never a crash. */
export async function readInterests(userId: string): Promise<Set<string>> {
    try {
        const rows = await prisma.itemInterest.findMany({ where: { userId }, select: { itemId: true } });
        return new Set(rows.map((r) => r.itemId));
    } catch (error) {
        console.error('[plus-items] interests not readable:', error);
        return new Set();
    }
}

/** Mark or unmark one item. Marking twice is one row; unmarking a row that is not there does nothing. */
export async function setInterest(userId: string, itemId: string, on: boolean): Promise<void> {
    if (on) {
        await prisma.itemInterest.upsert({ where: { userId_itemId: { userId, itemId } }, create: { userId, itemId }, update: {} });
    } else {
        await prisma.itemInterest.deleteMany({ where: { userId, itemId } });
    }
}

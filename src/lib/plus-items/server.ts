/** Database side of the price switches (docs/nghiep-vu/161 mục 12). */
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

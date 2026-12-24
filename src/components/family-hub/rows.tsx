'use client';

/**
 * /family · rows of games for children and families (owner 20/12/2026), like the kids sections
 * of Poki and CrazyGames: chunky rounded cards with a thick white rim on a light sky panel, a
 * swipe rail on phones, a dense two-row grid on laptops (CaptionRail's gridOnLaptop). The games
 * are chosen on the server (src/lib/shelves/family.ts) and arrive trimmed.
 */
import { CaptionRail } from '@/src/components/home/caption-rail';
import type { FamilyRow } from '@/src/lib/shelves/family';
import { useFamilyHubCopy } from './copy';

export function FamilyRows({ rows }: { rows: FamilyRow[] }) {
    const c = useFamilyHubCopy();
    if (!rows.length) return null;
    return (
        <section id="games" aria-label={c.gamesTitle} className="scroll-mt-24">
            <div className="mx-auto w-full max-w-[1680px] px-4 pt-6 lg:px-6 2xl:px-8">
                <div className="rounded-3xl bg-sky-50 p-3 ring-1 ring-sky-100 dark:bg-sky-950/40 dark:ring-sky-900 sm:p-5 [&_[data-snow-tile]]:rounded-2xl [&_[data-snow-tile]]:ring-4 [&_[data-snow-tile]]:ring-white dark:[&_[data-snow-tile]]:ring-sky-900">
                    {rows.map((row) => (
                        <CaptionRail key={row.id} id={`family-${row.id}`} title={c.rows[row.id].title} subtitle={c.rows[row.id].sub} games={row.games} gridOnLaptop />
                    ))}
                </div>
            </div>
        </section>
    );
}

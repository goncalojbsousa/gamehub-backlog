'use client';

/**
 * Genre chips of the jam grid. The grid itself is drawn on the server; this only hides the cards
 * of other genres (data-category), so the page stays light and works without JavaScript (all shown).
 */
import { useEffect, useState } from 'react';

export function JamFilter({ label, all, genres, grid }: { label: string; all: string; genres: Array<{ id: string; name: string }>; grid: string }) {
    const [on, setOn] = useState<string | null>(null);
    useEffect(() => {
        document.querySelectorAll<HTMLElement>(`#${grid} [data-category]`).forEach((el) => {
            el.hidden = on !== null && el.dataset.category !== on;
        });
    }, [on, grid]);
    if (genres.length < 2) return null;
    const chip = (active: boolean) =>
        `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
            active ? 'border-color_reverse bg-color_reverse text-color_main' : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover'
        }`;
    return (
        <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <button type="button" aria-pressed={on === null} onClick={() => setOn(null)} className={`${chip(on === null)} shrink-0`}>
                {all}
            </button>
            {genres.map((g) => (
                <button key={g.id} type="button" aria-pressed={on === g.id} onClick={() => setOn(g.id)} className={`${chip(on === g.id)} shrink-0`}>
                    {g.name}
                </button>
            ))}
        </div>
    );
}

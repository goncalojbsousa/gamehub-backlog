'use client';

import { useEffect, useRef, useState } from 'react';
import { COLOR_IDS, hasGloss, inkOn, originalColor, PALETTE, resetItem, setLevel, setZone, shade, zonesOf, zoneWord, type ColorId, type Knob, type Level, type PaintBook } from '@/src/lib/chip-items/paint';
import { ItemArt } from './item-art';
import { usePaintCopy } from './copy';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
/** A radio that fills its label: the whole label is the target, and arrow keys, focus and names come from the browser. */
const RADIO = 'peer absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none rounded-[inherit]';
const RING = 'pointer-events-none absolute inset-0 rounded-[inherit] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-color_accent';
const BUTTON = `min-h-11 rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text disabled:opacity-50 ${FOCUS}`;

/**
 * Bảng tô màu (docs/nghiep-vu/139): pick a zone, pick a colour, see it on the stage at once. Every tap
 * is kept; "undo" steps back through this visit, "original colours" can be undone too.
 */
export function Painter({ item, name, book, paintId, onChange, onClose }: { item: string; name: string; book: PaintBook; paintId: string | null; onChange: (next: PaintBook) => void; onClose: () => void }) {
    const c = usePaintCopy();
    const zones = zonesOf(item);
    const [zone, setZoneShown] = useState(zones[0]);
    const [past, setPast] = useState<PaintBook[]>([]);
    const title = useRef<HTMLHeadingElement>(null);
    useEffect(() => title.current?.focus({ preventScroll: true }), []);

    const apply = (next: PaintBook) => {
        if (next === book) return;
        setPast((p) => [...p, book]);
        onChange(next);
    };
    const undo = () => {
        const last = past.at(-1);
        if (!last) return;
        setPast(past.slice(0, -1));
        onChange(last);
    };
    const mine = book[item];
    const hexOf = (z: string) => (mine?.zones[z] ? shade(mine.zones[z], mine.depth) : originalColor(item, z, paintId));
    const knobs: Knob[] = hasGloss(item) ? ['depth', 'gloss'] : ['depth'];
    const original = originalColor(item, zone, paintId);
    const picked: ColorId | null = mine?.zones[zone] ?? null;

    return (
        <section aria-labelledby="painter-title" data-testid="painter" className="rounded-lg border border-border_detail bg-color_sec p-3 sm:p-4">
            <div className="flex items-center gap-3">
                <span className="relative block h-14 w-16 shrink-0 rounded-md bg-slate-100 dark:bg-slate-400/80">
                    <ItemArt src={`/brand/chip-items/${item}-icon.svg`} book={book} width={64} height={56} className="absolute inset-[8%] h-[84%] w-[84%] object-contain" />
                </span>
                <div className="min-w-0 flex-1">
                    <h2 id="painter-title" ref={title} tabIndex={-1} className="font-bold text-color_text outline-none">
                        {c.title.replace('{name}', name)}
                    </h2>
                    <p className="text-xs text-color_text_sec">{c.kept}</p>
                </div>
                <button type="button" onClick={onClose} className={`min-h-11 shrink-0 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background ${FOCUS}`}>
                    {c.done}
                </button>
            </div>

            <fieldset className="mt-3 min-w-0">
                <legend className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{c.zone}</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    {zones.map((z) => (
                        <label
                            key={z}
                            className={`relative flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold text-color_text ${zone === z ? 'border-color_accent ring-2 ring-color_accent' : 'border-border_detail'}`}
                        >
                            <input type="radio" name="paint-zone" value={z} checked={zone === z} onChange={() => setZoneShown(z)} className={RADIO} />
                            <span aria-hidden className={RING} />
                            <span aria-hidden className="h-5 w-5 shrink-0 rounded-full border border-slate-500" style={{ background: hexOf(z) }} />
                            <span className="min-w-0">{c.zones[zoneWord(item, z)]}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset className="mt-3 min-w-0">
                <legend className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                    {c.color} · <span className="normal-case tracking-normal text-color_text">{picked ? c.colors[picked] : c.original}</span>
                </legend>
                <div className="mt-1.5 grid grid-cols-6 gap-2 sm:grid-cols-9">
                    <label className={`relative col-span-2 flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-1 text-center text-xs font-semibold text-color_text ${picked ? 'border-border_detail' : 'border-color_accent ring-2 ring-color_accent'}`}>
                        <input type="radio" name="paint-color" value="" checked={!picked} onChange={() => apply(setZone(book, item, zone, null))} className={RADIO} />
                        <span aria-hidden className={RING} />
                        <span aria-hidden className="h-4 w-4 shrink-0 rounded-full border border-slate-500" style={{ background: original }} />
                        <span className="min-w-0 leading-tight">{c.original}</span>
                    </label>
                    {COLOR_IDS.map((id) => (
                        <label
                            key={id}
                            title={c.colors[id]}
                            className={`relative flex h-11 items-center justify-center rounded-lg border border-slate-500 ${picked === id ? 'ring-2 ring-color_accent ring-offset-2 ring-offset-color_sec' : ''}`}
                            style={{ background: PALETTE[id] }}
                        >
                            <input type="radio" name="paint-color" value={id} aria-label={c.colors[id]} checked={picked === id} onChange={() => apply(setZone(book, item, zone, id))} className={RADIO} />
                            <span aria-hidden className={RING} />
                            {picked === id && (
                                <span aria-hidden className="pointer-events-none text-lg font-bold" style={{ color: inkOn(PALETTE[id]) }}>
                                    ✓
                                </span>
                            )}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className="mt-2 grid grid-cols-2 gap-x-4 sm:max-w-lg">
                {knobs.map((knob) => (
                    <label key={knob} className="min-w-0 text-xs font-semibold text-color_text">
                        {c[knob]}
                        <input
                            type="range"
                            min={-2}
                            max={2}
                            step={1}
                            value={mine?.[knob] ?? 0}
                            disabled={knob === 'depth' && !Object.keys(mine?.zones ?? {}).length}
                            aria-valuetext={`${(mine?.[knob] ?? 0) + 3}/5`}
                            onChange={(e) => apply(setLevel(book, item, knob, Number(e.target.value) as Level))}
                            className={`mt-1.5 block h-11 w-full cursor-pointer accent-[var(--color_accent)] disabled:cursor-default disabled:opacity-40 ${FOCUS}`}
                        />
                    </label>
                ))}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
                <button type="button" onClick={undo} disabled={!past.length} className={BUTTON}>
                    {c.undo}
                </button>
                <button type="button" onClick={() => apply(resetItem(book, item))} disabled={!book[item]} className={BUTTON}>
                    {c.reset}
                </button>
            </div>
        </section>
    );
}

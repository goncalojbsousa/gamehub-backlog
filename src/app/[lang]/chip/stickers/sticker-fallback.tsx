'use client';

/**
 * The 2D tab of the sticker preview (docs/nghiep-vu/142-xem-truoc-in-sticker.md): a cutting mat
 * with the Laptop lid, the Phone back and the box front drawn in millimetres, so a 50 mm
 * sticker takes exactly its share of the object. Pick a sticker off the sheet, tap the object,
 * move, resize and turn it, then print the same A4 sheet the 3D view prints. It is also what
 * the page shows when WebGL is unavailable. Nothing is stored: the stickers live in memory
 * until the page is closed, so switching 2D / 3D does not lose them.
 */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { useStickerCopy } from '@/src/components/chip-3d/sticker-copy';
import {
    STICKER_GROUPS,
    STICKER_ITEMS,
    TARGET_OBJECTS,
    removeSticker,
    stickersOf,
    type PlacedSticker,
    type StickerGroup,
    type StickerItem,
    type TargetObject,
} from '@/src/lib/chip/sticker-preview';
import { TARGET_PRINT_SPECS } from '@/src/lib/chip/sticker-print';
import { FLAT_SURFACES, clampToSurface, maxStickerMm, MIN_FLAT_MM } from '@/src/lib/chip/sticker-flat';

// The PDF writer is heavy: load it when the print sheet is first opened.
const StickerPrintModal = dynamic(() => import('@/src/components/chip-3d/sticker-print-modal').then((m) => m.StickerPrintModal), { ssr: false });

/** This visit's stickers (memory only). */
let visit: PlacedSticker[] = [];

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const PILL = `min-h-11 rounded-full border px-4 text-sm font-semibold ${FOCUS}`;
const QUIET = `${PILL} border-border_detail bg-color_sec text-color_text`;
/** The white edge of a cut-out sticker. */
const DIE_CUT = '[filter:drop-shadow(2px_0_0_#fff)_drop-shadow(-2px_0_0_#fff)_drop-shadow(0_2px_0_#fff)_drop-shadow(0_-2px_0_#fff)_drop-shadow(0_2px_3px_rgba(30,27,75,0.35))]';

function Surface({ target }: { target: TargetObject }) {
    const { w, h } = FLAT_SURFACES[target];
    if (target === 'laptop')
        return (
            <>
                <rect width={w} height={h} rx={12} fill="#c9ced8" />
                <rect x={2.5} y={2.5} width={w - 5} height={h - 5} rx={10} fill="#d9dde5" />
                <rect x={w * 0.16} y={h} width={w * 0.68} height={4} rx={2} fill="#8d94a3" />
            </>
        );
    if (target === 'phone')
        return (
            <>
                <rect x={-1.4} y={34} width={2} height={20} rx={1} fill="#1f2547" />
                <rect width={w} height={h} rx={12} fill="#34448c" />
                <rect x={1.5} y={1.5} width={w - 3} height={h - 3} rx={10.5} fill="#4153a6" />
                <rect x={6} y={6} width={30} height={30} rx={8} fill="#2a3568" />
                {[[14, 14], [28, 28]].map(([x, y]) => (
                    <g key={x}>
                        <circle cx={x} cy={y} r={6} fill="#0d1233" />
                        <circle cx={x - 1.5} cy={y - 1.5} r={1.6} fill="#8ea2ff" />
                    </g>
                ))}
            </>
        );
    return (
        <>
            <rect width={w} height={h} rx={2} fill="#c89b63" />
            <rect y={0} width={w} height={14} fill="#b9894f" />
            <rect x={w / 2 - 11} y={0} width={22} height={34} fill="#e6cfa4" opacity={0.85} />
            <path d={`M0 14H${w}`} stroke="#8f6633" strokeWidth={0.8} />
        </>
    );
}

export function StickerFallback() {
    const c = useStickerCopy();
    const [placed, setPlacedState] = useState<PlacedSticker[]>(visit);
    const [target, setTarget] = useState<TargetObject>('laptop');
    const [group, setGroup] = useState<StickerGroup>('family');
    const [armed, setArmed] = useState<StickerItem | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const [printOpen, setPrintOpen] = useState(false);
    const [printUsed, setPrintUsed] = useState(false);
    const svg = useRef<SVGSVGElement>(null);
    const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

    const setPlaced = (next: (list: PlacedSticker[]) => PlacedSticker[]) => setPlacedState((list) => (visit = next(list)));

    const { w, h } = FLAT_SURFACES[target];
    const here = placed.filter((s) => s.target === target);
    const chosen = here.find((s) => s.id === selected) ?? null;
    const sizeOf = (s: PlacedSticker) => s.sizeMm ?? TARGET_PRINT_SPECS[s.target].defaultStickerMm;

    useEffect(() => {
        setSelected(null);
    }, [target]);

    /** Screen point to millimetres on the object. */
    const toMm = (clientX: number, clientY: number) => {
        const matrix = svg.current?.getScreenCTM();
        if (!matrix) return null;
        return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    };

    const place = (item: StickerItem, x: number, y: number) => {
        const sizeMm = TARGET_PRINT_SPECS[target].defaultStickerMm;
        const at = clampToSurface(target, x, y);
        const id = `flat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
        setPlaced((list) => [...list, { id, target, stickerId: item.id, title: item.title, art: item.art, ...at, z: 0, nx: 0, ny: 0, nz: 1, size: 1, sizeMm, rotation: 0 }]);
        setArmed(null);
        setSelected(id);
    };
    const change = (id: string, patch: Partial<PlacedSticker>) => setPlaced((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    const remove = (id: string) => {
        setPlaced((list) => removeSticker(list, id));
        setSelected(null);
    };

    const tapMat = (e: MouseEvent) => {
        if (!armed) {
            if (!(e.target as Element).closest('[data-sticker]')) setSelected(null);
            return;
        }
        const at = toMm(e.clientX, e.clientY);
        if (at && at.x >= 0 && at.x <= w && at.y >= 0 && at.y <= h) place(armed, at.x, at.y);
    };

    const grab = (e: PointerEvent<SVGGElement>, s: PlacedSticker) => {
        if (armed) return;
        // A finger first selects, then drags: until then the page can still scroll.
        if (e.pointerType === 'touch' && selected !== s.id) return;
        const at = toMm(e.clientX, e.clientY);
        if (!at) return;
        drag.current = { id: s.id, dx: s.x - at.x, dy: s.y - at.y };
        e.currentTarget.setPointerCapture(e.pointerId);
        setSelected(s.id);
    };
    const move = (e: PointerEvent) => {
        const d = drag.current;
        const at = d && toMm(e.clientX, e.clientY);
        if (d && at) change(d.id, clampToSurface(target, at.x + d.dx, at.y + d.dy));
    };
    const drop = () => {
        drag.current = null;
    };

    const key = (e: KeyboardEvent, s: PlacedSticker) => {
        const step = e.shiftKey ? 10 : 2;
        const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (by[e.key]) change(s.id, clampToSurface(target, s.x + by[e.key][0], s.y + by[e.key][1]));
        else if (e.key === 'Delete' || e.key === 'Backspace') remove(s.id);
        else if (e.key === 'Enter' || e.key === ' ') setSelected(s.id);
        else return;
        e.preventDefault();
    };

    // Room around the object for the ruler, in the object's own millimetres.
    const pad = Math.max(w, h) * 0.085;
    const tick = pad * 0.22;
    const status = armed ? c.studio.tapObject.replace('{target}', c.target[target]) : chosen ? c.studio.adjust : c.pickSticker;

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 pb-10 lg:px-6 2xl:px-8">
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
            <p className="mt-1 max-w-2xl text-color_text">{c.lead}</p>

            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_460px]">
                <section aria-label={c.title} className="min-w-0 overflow-hidden rounded-2xl bg-[#175a4c] text-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                        <div className="flex flex-wrap gap-1.5">
                            {TARGET_OBJECTS.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    aria-pressed={target === t.id}
                                    onClick={() => setTarget(t.id)}
                                    className={`${PILL} px-3 sm:px-4 ${target === t.id ? 'border-white bg-white text-[#10463a]' : 'border-white/40 text-white'}`}
                                >
                                    {c.target[t.id]} ({placed.filter((s) => s.target === t.id).length})
                                </button>
                            ))}
                        </div>
                        <span className="text-sm tabular-nums text-white/85" dir="ltr">
                            {TARGET_PRINT_SPECS[target].dimensionsLabel}
                        </span>
                    </div>

                    <div
                        dir="ltr"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            const item = STICKER_ITEMS.find((i) => i.id === e.dataTransfer.getData('text/plain'));
                            const at = toMm(e.clientX, e.clientY);
                            if (item && at) place(item, at.x, at.y);
                        }}
                        className="h-[240px] px-2 sm:h-[420px] lg:h-[clamp(300px,calc(100vh-430px),620px)]"
                    >
                        <svg
                            ref={svg}
                            data-testid="flat-mat"
                            viewBox={`${-pad} ${-pad * 0.5} ${w + pad * 1.5} ${h + pad * 1.6}`}
                            className={`h-full w-full select-none ${armed ? 'cursor-copy' : ''}`}
                            style={{ touchAction: chosen ? 'none' : 'auto' }}
                            onClick={tapMat}
                            onPointerMove={move}
                            onPointerUp={drop}
                            onPointerCancel={drop}
                        >
                            {/* A centimetre ruler under and beside the object. */}
                            <g stroke="#ffffff" strokeOpacity={0.55} strokeWidth={Math.max(w, h) / 600}>
                                {Array.from({ length: Math.floor(w / 10) + 1 }, (_, i) => (
                                    <path key={`x${i}`} d={`M${i * 10} ${h + pad * 0.3}v${i % 5 ? tick : tick * 1.8}`} />
                                ))}
                                {Array.from({ length: Math.floor(h / 10) + 1 }, (_, i) => (
                                    <path key={`y${i}`} d={`M${-pad * 0.3} ${i * 10}h${i % 5 ? -tick : -tick * 1.8}`} />
                                ))}
                            </g>
                            <text x={w / 2} y={h + pad * 0.98} textAnchor="middle" fill="#fff" fontSize={pad * 0.38}>
                                {w / 10} cm
                            </text>
                            <g style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.35))' }}>
                                <Surface target={target} />
                            </g>
                            {here.map((s) => {
                                const size = sizeOf(s);
                                return (
                                    <g
                                        key={s.id}
                                        data-sticker=""
                                        role="button"
                                        tabIndex={0}
                                        aria-label={s.stickerId}
                                        aria-pressed={selected === s.id}
                                        transform={`translate(${s.x} ${s.y}) rotate(${s.rotation})`}
                                        className="cursor-grab outline-none [&:focus-visible>rect]:opacity-100"
                                        onPointerDown={(e) => grab(e, s)}
                                        onClick={(e) => {
                                            if (armed) return;
                                            e.stopPropagation();
                                            setSelected(s.id);
                                        }}
                                        onKeyDown={(e) => key(e, s)}
                                        onFocus={() => setSelected(s.id)}
                                    >
                                        <image href={s.art} x={-size / 2} y={-size / 2} width={size} height={size} className={DIE_CUT} />
                                        <rect
                                            x={-size / 2 - 2}
                                            y={-size / 2 - 2}
                                            width={size + 4}
                                            height={size + 4}
                                            rx={3}
                                            fill="transparent"
                                            stroke="#f97316"
                                            strokeDasharray="5 3"
                                            vectorEffect="non-scaling-stroke"
                                            strokeWidth={2}
                                            strokeOpacity={selected === s.id ? 1 : 0}
                                        />
                                    </g>
                                );
                            })}
                        </svg>
                    </div>

                    <div className="flex min-h-[104px] flex-col justify-center gap-2 p-3">
                        <p role="status" className="text-sm text-white/90">
                            {status}
                        </p>
                        {armed && (
                            <button type="button" onClick={() => place(armed, w / 2, h / 2)} className={`${PILL} self-start border-white bg-white text-[#10463a]`}>
                                {c.studio.center}
                            </button>
                        )}
                        {!armed && chosen && (
                            <div className="flex flex-wrap items-center gap-2">
                                <label className="flex min-h-11 min-w-[200px] flex-1 items-center gap-3 text-sm font-semibold">
                                    <span className="tabular-nums">{c.studio.size.replace('{n}', String(sizeOf(chosen)))}</span>
                                    <input
                                        type="range"
                                        min={MIN_FLAT_MM}
                                        max={maxStickerMm(target)}
                                        step={1}
                                        value={sizeOf(chosen)}
                                        onChange={(e) => change(chosen.id, { sizeMm: Number(e.target.value) })}
                                        className="h-11 min-w-0 flex-1 accent-orange-400"
                                    />
                                </label>
                                {([-15, 15] as const).map((turn) => (
                                    <button
                                        key={turn}
                                        type="button"
                                        aria-label={turn < 0 ? c.studio.turnLeft : c.studio.turnRight}
                                        title={turn < 0 ? c.studio.turnLeft : c.studio.turnRight}
                                        onClick={() => change(chosen.id, { rotation: (chosen.rotation + turn + 360) % 360 })}
                                        className={`${PILL} w-11 border-white/40 px-0 text-lg`}
                                    >
                                        {turn < 0 ? '↺' : '↻'}
                                    </button>
                                ))}
                                <button type="button" onClick={() => remove(chosen.id)} className={`${PILL} border-white/40`}>
                                    {c.remove}
                                </button>
                            </div>
                        )}
                    </div>
                </section>

                <section aria-label={c.inventory} className="flex min-w-0 flex-col gap-3">
                    <div className="flex flex-wrap gap-2">
                        {STICKER_GROUPS.map((g) => (
                            <button
                                key={g.id}
                                type="button"
                                aria-pressed={group === g.id}
                                onClick={() => setGroup(g.id)}
                                className={group === g.id ? `${PILL} border-color_reverse bg-color_reverse text-color_main` : QUIET}
                            >
                                {c.group[g.id]}
                            </button>
                        ))}
                    </div>

                    {/* The sticker sheet: a swipeable strip on a phone, a sheet beside the mat on a laptop. */}
                    <ul className="grid auto-cols-[72px] grid-flow-col grid-rows-1 gap-3 overflow-x-auto rounded-2xl border border-border_detail bg-[#eef0f7] p-4 lg:max-h-[clamp(300px,calc(100vh-430px),620px)] lg:grid-flow-row lg:grid-cols-4 lg:grid-rows-none lg:overflow-y-auto lg:overflow-x-hidden xl:grid-cols-5">
                        {stickersOf(group).map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    aria-pressed={armed?.id === item.id}
                                    aria-label={item.id}
                                    title={item.id}
                                    draggable
                                    onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                                    onClick={() => {
                                        setSelected(null);
                                        setArmed((cur) => (cur?.id === item.id ? null : item));
                                    }}
                                    className={`flex aspect-square w-full items-center justify-center rounded-2xl p-2 motion-safe:transition-transform hover:motion-safe:-rotate-3 ${
                                        armed?.id === item.id ? 'bg-orange-200 outline outline-2 outline-orange-500' : ''
                                    } ${FOCUS}`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element -- small SVG tile, nothing to optimise */}
                                    <img src={item.art} alt="" loading="lazy" draggable={false} className={`h-full w-full object-contain ${DIE_CUT}`} />
                                </button>
                            </li>
                        ))}
                    </ul>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            disabled={here.length === 0}
                            onClick={() => {
                                setPrintUsed(true);
                                setPrintOpen(true);
                            }}
                            className={`${PILL} border-color_accent bg-color_accent text-white disabled:opacity-45`}
                        >
                            {c.print.open} ({here.length})
                        </button>
                        {placed.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setPlaced(() => []);
                                    setSelected(null);
                                }}
                                className={QUIET}
                            >
                                {c.clear}
                            </button>
                        )}
                        <span className="text-sm text-color_text">{c.placed.replace('{n}', String(placed.length))}</span>
                    </div>
                </section>
            </div>
            {printUsed && <StickerPrintModal open={printOpen} onClose={() => setPrintOpen(false)} activeTarget={target} placedStickers={placed} />}
        </div>
    );
}

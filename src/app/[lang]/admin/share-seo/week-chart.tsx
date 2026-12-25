'use client';

import { useEffect, useRef, useState } from 'react';
import type { WeekPoint } from '@/src/lib/admin/share-seo/types';
import type { ShareSeoCopy } from './copy';

/** Slots 1 and 2 of the validated chart palette (dataviz), light and dark. */
const SERIES = [
    { key: 'share', line: 'stroke-[#257de0] dark:stroke-[#338ced]', dot: 'fill-[#257de0] dark:fill-[#338ced]', swatch: 'bg-[#257de0] dark:bg-[#338ced]' },
    { key: 'google', line: 'stroke-[#f47230] dark:stroke-[#e76624]', dot: 'fill-[#f47230] dark:fill-[#e76624]', swatch: 'bg-[#f47230] dark:bg-[#e76624]' },
] as const;
const HEIGHT = 240;
const PAD = { top: 12, right: 12, bottom: 26, left: 44 };

/** A round top for the axis, with four even whole steps. */
export function axisTop(max: number): number {
    if (max <= 4) return 4;
    const unit = 10 ** Math.floor(Math.log10(max / 4));
    return 4 * unit * [1, 2, 2.5, 5, 10].find((m) => Number.isInteger(m * unit) && 4 * m * unit >= max)!;
}

/** Runs of weeks with a number: a week Google has no data for is a gap, not a zero. */
export function runs(values: (number | null)[]): number[][] {
    const out: number[][] = [];
    values.forEach((v, i) => {
        if (v === null) return;
        if (i > 0 && values[i - 1] !== null) out.at(-1)!.push(i);
        else out.push([i]);
    });
    return out;
}

/** Two counts on one axis: opens of shared links and clicks from Google, week by week. */
export function WeekChart({ weeks, copy: c, locale }: { weeks: WeekPoint[]; copy: ShareSeoCopy; locale: string }) {
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    const [at, setAt] = useState<number | null>(null);
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const watch = new ResizeObserver(() => setWidth(el.clientWidth));
        watch.observe(el);
        return () => watch.disconnect();
    }, []);

    const num = new Intl.NumberFormat(locale);
    const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
    // Arabic dates carry direction marks that would scatter the digits of a label in this left-to-right chart.
    const label = (week: string) => day.format(new Date(`${week}T00:00:00Z`)).replace(/[\u200e\u200f]/g, '');
    const names = { share: c.shareOpens, google: c.clicks };
    const top = axisTop(Math.max(0, ...weeks.flatMap((w) => [w.share, w.google ?? 0])));
    const x = (i: number) => PAD.left + (i * (width - PAD.left - PAD.right)) / Math.max(1, weeks.length - 1);
    const y = (v: number) => HEIGHT - PAD.bottom - (v / top) * (HEIGHT - PAD.top - PAD.bottom);
    const every = width < 520 ? 3 : 1;
    const shown = at === null ? null : weeks[at];
    const move = (step: number) => setAt((i) => Math.min(weeks.length - 1, Math.max(0, (i ?? weeks.length - 1) + step)));

    return (
        <div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-color_text">
                {SERIES.map((s) => (
                    <li key={s.key} className="flex items-center gap-2">
                        <span aria-hidden="true" className={`h-0.5 w-4 rounded ${s.swatch}`} />
                        {names[s.key]}
                    </li>
                ))}
            </ul>
            {/* The chart keeps time left to right in every language. */}
            <div
                ref={box}
                dir="ltr"
                tabIndex={0}
                role="group"
                aria-label={c.byWeek}
                className="relative mt-2 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                style={{ height: HEIGHT }}
                onPointerMove={(e) => {
                    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
                    const step = (width - PAD.left - PAD.right) / Math.max(1, weeks.length - 1);
                    setAt(Math.min(weeks.length - 1, Math.max(0, Math.round((px - PAD.left) / step))));
                }}
                onPointerLeave={() => setAt(null)}
                onBlur={() => setAt(null)}
                onKeyDown={(e) => {
                    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                    e.preventDefault();
                    move(e.key === 'ArrowLeft' ? -1 : 1);
                }}
            >
                {width > 0 ? (
                    <svg width={width} height={HEIGHT} aria-hidden="true" className="block">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <g key={i}>
                                <line x1={PAD.left} x2={width - PAD.right} y1={y((top * i) / 4)} y2={y((top * i) / 4)} className="stroke-border_detail" strokeWidth={1} />
                                <text x={PAD.left - 8} y={y((top * i) / 4) + 4} textAnchor="end" className="fill-color_text_sec text-[11px] tabular-nums">
                                    {num.format((top * i) / 4)}
                                </text>
                            </g>
                        ))}
                        {weeks.map((w, i) =>
                            (weeks.length - 1 - i) % every === 0 ? (
                                <text key={w.week} x={x(i)} y={HEIGHT - 8} textAnchor={i === weeks.length - 1 ? 'end' : 'middle'} className="fill-color_text_sec text-[11px]">
                                    {label(w.week)}
                                </text>
                            ) : null
                        )}
                        {at !== null ? <line x1={x(at)} x2={x(at)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-color_text_sec" strokeWidth={1} /> : null}
                        {SERIES.map((s) => {
                            const values = weeks.map((w) => w[s.key]);
                            return (
                                <g key={s.key}>
                                    {runs(values).map((run) => (
                                        <g key={run[0]}>
                                            <polyline points={run.map((i) => `${x(i)},${y(values[i]!)}`).join(' ')} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className={s.line} />
                                            {run.map((i) =>
                                                i === at || i === run.at(-1) ? <circle key={i} cx={x(i)} cy={y(values[i]!)} r={4} strokeWidth={2} className={`${s.dot} stroke-color_sec`} /> : null
                                            )}
                                        </g>
                                    ))}
                                </g>
                            );
                        })}
                    </svg>
                ) : null}
                {shown && at !== null ? (
                    <div
                        role="status"
                        className="pointer-events-none absolute top-1 z-10 w-max max-w-[14rem] rounded-lg border border-border_detail bg-color_main px-3 py-2 text-xs text-color_text shadow-lg"
                        style={x(at) > width / 2 ? { right: width - x(at) + 10 } : { left: x(at) + 10 }}
                    >
                        <p className="text-color_text_sec">
                            {c.week} {label(shown.week)}
                        </p>
                        {SERIES.map((s) => (
                            <p key={s.key} className="mt-1 flex items-center gap-2">
                                <span aria-hidden="true" className={`h-0.5 w-3 shrink-0 rounded ${s.swatch}`} />
                                <strong className="tabular-nums">{shown[s.key] === null ? '–' : num.format(shown[s.key]!)}</strong>
                                <span className="text-color_text_sec">{names[s.key]}</span>
                            </p>
                        ))}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

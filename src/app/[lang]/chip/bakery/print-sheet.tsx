'use client';

/* eslint-disable @next/next/no-img-element -- small SVG drawings, nothing for next/image to resize */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import type { Cake, Flavor, Size } from './cakes';
import type { BakeryCopy } from './copy';
import { WishCake } from './wish-cake';
import css from './print.module.css';

/** Width of the cut-out topper on paper, in millimetres, by cake size. A cupcake box gets six small ones. */
const TOPPER_MM: Record<Size, number> = { small: 60, medium: 80, large: 100 };
const CUP_TOPPER_MM = 45;

const mm = (n: number) => `calc(var(--mm) * ${n})`;

/**
 * One A4 page to print before baking (like the sticker sheet of /chip/stickers): the chosen
 * cake, its line of the card, and the topper at true size with a cut line. Printed by the
 * browser, which can also save it as a PDF. Sizes are in millimetres of the page.
 */
export function PrintSheet({ t, cake, flavor, size, message, details, close }: {
    t: BakeryCopy; cake: Cake; flavor: Flavor; size: Size; message: string; details: string; close: () => void;
}) {
    const [guides, setGuides] = useState(true);
    const closeButton = useRef<HTMLButtonElement>(null);
    useScrollLock(true);
    useEffect(() => {
        closeButton.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [close]);

    const topper = cake.cup ? CUP_TOPPER_MM : TOPPER_MM[size];
    const button = 'min-h-11 rounded-full px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return createPortal(
        <div className={css.root} role="dialog" aria-modal="true" aria-label={t.print}>
            {/* Only while the sheet is open, so other pages keep their own print margins. */}
            <style>{'@page { size: A4; margin: 0; }'}</style>
            <div className={css.panel}>
                <div className={`${css.bar} flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 p-3`}>
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                        <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} />
                        {t.guides}
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button ref={closeButton} type="button" className={`${button} border border-zinc-300`} onClick={close}>
                            {t.close}
                        </button>
                        <button type="button" data-testid="bakery-print-now" className={`${button} bg-color_accent text-white`} onClick={() => window.print()}>
                            {t.printNow}
                        </button>
                    </div>
                </div>
                <p className={`${css.bar} px-3 py-2 text-xs text-zinc-600`}>{t.printHint}</p>

                <div className={css.scroll}>
                    <div className={css.page}>
                        <div className={css.sheet} data-testid="bakery-sheet">
                            <div className="flex items-start justify-between" style={{ gap: mm(4) }}>
                                <strong style={{ fontSize: mm(6) }}>{t.title}</strong>
                                <div dir="ltr" className="shrink-0 text-center" style={{ width: mm(50), fontSize: mm(2.8) }}>
                                    <div style={{ height: mm(2.5), border: `${mm(0.3)} solid #000`, borderTop: 0 }} />
                                    50 mm
                                </div>
                            </div>

                            <div style={{ width: mm(104), margin: '0 auto' }} className={css.picture}>
                                <WishCake cake={cake} flavor={flavor} message={message} alt={details} />
                            </div>
                            <p className="break-words text-center font-semibold" style={{ fontSize: mm(4.2) }}>{details}</p>

                            <div className="flex flex-col items-center" style={{ gap: mm(2), marginTop: 'auto' }}>
                                <p style={{ fontSize: mm(3.2) }}>{t.topper}</p>
                                <div className="flex flex-wrap justify-center" style={{ gap: mm(5) }}>
                                    {Array.from({ length: cake.cup ? 6 : 1 }, (_, i) => (
                                        <div
                                            key={i}
                                            className="relative"
                                            style={{ width: mm(topper), height: mm(topper), border: guides ? `${mm(0.3)} dashed #71717a` : undefined }}
                                        >
                                            {cake.art.map((src) => (
                                                <img key={src} src={src} alt="" className="absolute inset-0 h-full w-full object-contain" style={{ padding: mm(2) }} />
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}

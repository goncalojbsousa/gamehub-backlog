'use client';

/** What the play page says about saved progress (docs/nghiep-vu/100 §5): one question when two devices differ, and one line when a new round is played while an unfinished one is kept. */

import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { FreshReason, SaveQuestion } from '@/src/components/play/use-play-session';
import type { SaveSide } from '@/src/lib/saves/link';
import { progressLine } from './brief';
import { useSavesCopy } from './copy';

/** Asked before the game starts, never during a round. It has no close button: the game waits for the answer. */
export function SaveChoice({ here, there, onChoose }: SaveQuestion) {
    const c = useSavesCopy();
    const { locale } = useLanguage();
    const first = useRef<HTMLButtonElement>(null);
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => first.current?.focus({ preventScroll: true }), []);
    const when = (at: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(at));
    const side = (which: 'here' | 'there', name: string, b: SaveSide) => (
        <button
            ref={which === 'here' ? first : undefined}
            type="button"
            data-testid={`save-${which}`}
            onClick={() => onChoose(which)}
            className="flex min-h-24 flex-1 flex-col items-start gap-1 rounded-xl border-2 border-border_detail bg-background p-4 text-start transition-colors hover:border-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
        >
            <span className="text-base font-bold text-color_text">{name}</span>
            <span className="text-sm font-semibold text-color_accent">{progressLine(b, c, locale)}</span>
            <time dateTime={b.at} className="text-sm text-color_text_sec">{when(b.at)}</time>
        </button>
    );
    return (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/60 p-3 sm:items-center">
            <div
                ref={box}
                role="dialog"
                aria-modal="true"
                aria-labelledby="save-ask"
                data-testid="save-choice"
                className="w-full max-w-md rounded-2xl border border-border_detail bg-color_main p-5 shadow-2xl"
                style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
                onKeyDown={(e) => {
                    if (e.key !== 'Tab') return;
                    // Two buttons and nothing behind them: Tab goes between the two.
                    const all = [...(box.current?.querySelectorAll('button') ?? [])];
                    e.preventDefault();
                    all[(all.indexOf(document.activeElement as HTMLButtonElement) + (e.shiftKey ? all.length - 1 : 1)) % all.length]?.focus();
                }}
            >
                <h2 id="save-ask" className="text-lg font-bold text-color_text">{c.ask}</h2>
                <p className="mt-1 text-sm text-color_text_sec">{c.askText}</p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    {side('here', c.here, here)}
                    {side('there', c.there, there)}
                </div>
            </div>
        </div>
    );
}

export function FreshRoundNote({ why }: { why: FreshReason }) {
    const c = useSavesCopy();
    return (
        <p role="status" data-testid="fresh-round" className="mt-2 text-sm text-color_text_sec">
            {why === 'challenge' ? c.freshChallenge : c.freshDaily}
        </p>
    );
}

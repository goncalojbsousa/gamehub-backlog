'use client';

import type { ReactNode } from 'react';

/**
 * A7 · One panel of a phone-only accordion. Below `lg` the title is a button
 * and the body shows only while open; from `lg` up the button is hidden and
 * the body always renders, so the desktop layout is unchanged.
 */
export function MobileFold({
    id,
    title,
    open,
    onToggle,
    children,
}: {
    id: string;
    title: string;
    open: boolean;
    onToggle: () => void;
    children: ReactNode;
}) {
    const bodyId = `fold-${id}`;
    return (
        <section>
            <h2 className="lg:hidden">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={bodyId}
                    onClick={onToggle}
                    className="flex w-full items-center justify-between rounded-xl border border-border_detail bg-color_sec px-4 py-4 text-left text-lg font-bold text-color_text"
                >
                    {title}
                    <span aria-hidden className={`ml-3 text-color_text_sec transition-transform ${open ? 'rotate-180' : ''}`}>
                        ▾
                    </span>
                </button>
            </h2>
            <div id={bodyId} className={open ? 'mt-3 lg:mt-0' : 'hidden lg:block'}>
                {children}
            </div>
        </section>
    );
}

/** The fold keys of `/game/[slug]`, in page order. */
export type GameFold = 'info' | 'about' | 'deals' | 'related';

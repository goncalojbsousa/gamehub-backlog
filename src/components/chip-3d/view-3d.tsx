'use client';

/** The 2D / 3D switch of the Chip pages. 2D is the page as it was; three.js loads on the first press of "3D". */
import dynamic from 'next/dynamic';
import { useEffect, useState, type ReactNode } from 'react';
import type { Layout } from './scene';

const Stage = dynamic(() => import('./stages').then((m) => m.Stage), { ssr: false });

export function View3D({ layout, width, children }: { layout: Layout; width: string; children: ReactNode }) {
    const [on, setOn] = useState(false);
    const [failed, setFailed] = useState(false);
    // The sticker page opens in 3D; its 2D tab is the flat sticker table and the server-rendered view.
    useEffect(() => {
        if (layout === 'sticker') setOn(true);
    }, [layout]);
    return (
        <>
            <div role="group" aria-label="2D / 3D" className={`mx-auto flex w-full justify-end gap-2 py-2 ${width}`}>
                {[false, true].map((value) => (
                    <button
                        key={String(value)}
                        type="button"
                        aria-pressed={on === value}
                        disabled={value && failed}
                        onClick={() => setOn(value)}
                        data-testid={value ? 'view-3d' : 'view-2d'}
                        className={`min-h-11 min-w-14 rounded-full border border-border_detail px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent disabled:opacity-40 ${
                            on === value ? 'bg-color_reverse text-background' : 'bg-color_sec text-color_text'
                        }`}
                    >
                        {value ? '3D' : '2D'}
                    </button>
                ))}
            </div>
            {on ? (
                <div className={`mx-auto w-full pb-10 ${width}`}>
                    <Stage
                        layout={layout}
                        onFail={() => {
                            setFailed(true);
                            setOn(false);
                        }}
                    />
                </div>
            ) : (
                children
            )}
        </>
    );
}

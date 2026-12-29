'use client';

import { useState, type PointerEvent, type ReactNode } from 'react';
import styles from './depth.module.css';

/** A 2D/3D switch around the map; in 3D the tilt follows the mouse or a finger. */
export function Depth({ children }: { children: ReactNode }) {
    const [on, setOn] = useState(false);

    const tilt = (event: PointerEvent<HTMLDivElement>) => {
        if (!on) return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        event.currentTarget.style.setProperty('--ry', `${(x * 10).toFixed(1)}deg`);
        event.currentTarget.style.setProperty('--rx', `${(y * -6).toFixed(1)}deg`);
    };

    return (
        <div className={on ? styles.on : undefined} onPointerMove={tilt}>
            <div className="mt-2 flex justify-end gap-1">
                {([false, true] as const).map((value) => (
                    <button key={String(value)} type="button" onClick={() => setOn(value)} aria-pressed={on === value} className={`min-h-11 min-w-11 rounded-full border px-3 text-sm font-bold ${on === value ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text'}`}>
                        {value ? '3D' : '2D'}
                    </button>
                ))}
            </div>
            {children}
        </div>
    );
}

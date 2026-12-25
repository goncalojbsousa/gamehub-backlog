'use client';

import { useEffect, useState } from 'react';

const APP = '/chip-card/index.html';

/** The card app is a static page (tools/chip-card); a card travels in the address after #, so it is handed to the frame. */
export function CardFrame() {
    const [src, setSrc] = useState<string | null>(null);
    useEffect(() => {
        const load = () => setSrc(APP + window.location.hash);
        load();
        window.addEventListener('hashchange', load);
        return () => window.removeEventListener('hashchange', load);
    }, []);
    if (!src) return <div className="h-[80vh]" />;
    return <iframe key={src} src={src} title="Thiệp 3D của Chip" allow="clipboard-write" className="block h-[80vh] min-h-[560px] w-full border-0" />;
}

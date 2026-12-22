'use client';

import dynamic from 'next/dynamic';
import { optional } from '@/src/lib/perf/optional';

const AskCards = dynamic(() => optional(import('./ask-cards').then((m) => m.AskCards)), { ssr: false });

/** "Chip nhờ" on /chip, under the phone and in its column; its own chunk, so the phone loads as before. */
export function AskEntry() {
    return <AskCards where="chip" className="container mx-auto -mt-4 max-w-5xl px-3 pb-10 sm:px-4 lg:px-8" />;
}

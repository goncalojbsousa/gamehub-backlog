'use client';

import dynamic from 'next/dynamic';

/**
 * Microsoft Clarity entry point (doc 37). NEXT_PUBLIC_CLARITY_ID is written in
 * at build time: without it this renders nothing and the gate's code (prompt,
 * loader) is never downloaded. With it, the gate still loads only after the
 * page is interactive and Clarity itself only after the player agrees.
 */
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || '';

// next.config.mjs always writes the id in ('' when unset), so with no id the
// bundler sees `'' ? … : null` and does not even emit the gate as a chunk.
const Gate = process.env.NEXT_PUBLIC_CLARITY_ID ? dynamic(() => import('./clarity-gate'), { ssr: false }) : null;

export function ClarityRoot() {
    return Gate ? <Gate id={CLARITY_ID} /> : null;
}

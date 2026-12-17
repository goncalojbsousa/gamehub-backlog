import { NextResponse } from 'next/server';
import { ThreeBodyError } from '@/src/lib/astro/three-body-server';

export const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** Runs a handler: ThreeBodyError → its status and code, anything else → 500. */
export async function tbRun(run: () => Promise<unknown>, status = 200): Promise<NextResponse> {
    try {
        return NextResponse.json((await run()) ?? { ok: true }, { status, headers: NO_STORE });
    } catch (error) {
        if (error instanceof ThreeBodyError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status, headers: NO_STORE });
        console.error('three-body route failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'tb.error' }, { status: 500, headers: NO_STORE });
    }
}

export const invalid = () => NextResponse.json({ error: 'Invalid request', code: 'tb.invalid' }, { status: 400, headers: NO_STORE });

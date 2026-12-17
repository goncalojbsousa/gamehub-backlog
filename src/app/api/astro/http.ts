import { NextResponse } from 'next/server';
import { AstroError } from '@/src/lib/astro/server';

export const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** Runs an astro handler: AstroError → its status and code, anything else → 500. */
export async function astroRun(run: () => Promise<unknown>, status = 200): Promise<NextResponse> {
    try {
        return NextResponse.json((await run()) ?? { ok: true }, { status, headers: NO_STORE });
    } catch (error) {
        if (error instanceof AstroError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status, headers: NO_STORE });
        console.error('astro route failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'astro.error' }, { status: 500, headers: NO_STORE });
    }
}

export const invalid = () => NextResponse.json({ error: 'Invalid request', code: 'astro.invalid' }, { status: 400, headers: NO_STORE });

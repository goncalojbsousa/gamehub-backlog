/** S4 · Small helpers for the expert routes. */
import { NextResponse } from 'next/server';
import type { ZodType } from 'zod';
import type { Result } from './server';

export function respond<T>(r: Result<T>): NextResponse {
    return r.ok ? NextResponse.json(r.data ?? { ok: true }) : NextResponse.json({ error: r.error }, { status: r.status });
}

/** The parsed body, or a 400 response. */
export async function body<T>(request: Request, schema: ZodType<T>): Promise<T | NextResponse> {
    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return NextResponse.json({ error: 'invalid' }, { status: 400 });
    }
    const parsed = schema.safeParse(raw);
    return parsed.success ? parsed.data : NextResponse.json({ error: 'invalid' }, { status: 400 });
}

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export const notFound = () => NextResponse.json({ error: 'not_found' }, { status: 404 });

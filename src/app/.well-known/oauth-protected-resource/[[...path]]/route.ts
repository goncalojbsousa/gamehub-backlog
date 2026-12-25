import { NextResponse } from 'next/server';
import { protectedResourceMetadata } from '@/src/lib/connector/config';

/** GET /.well-known/oauth-protected-resource[/api/mcp] (RFC 9728): Claude tries the long address first, then the short one. */
export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
    const path = (await params).path?.join('/') ?? '';
    if (path && path !== 'api/mcp') return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json(protectedResourceMetadata(), { headers: { 'Cache-Control': 'public, max-age=300' } });
}

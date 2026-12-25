import { NextResponse } from 'next/server';
import { authorizationServerMetadata } from '@/src/lib/connector/config';

export const dynamic = 'force-dynamic';

/** GET /.well-known/oauth-authorization-server (RFC 8414) of the Claude connector (docs/nghiep-vu/138). */
export function GET() {
    return NextResponse.json(authorizationServerMetadata(), { headers: { 'Cache-Control': 'public, max-age=300' } });
}

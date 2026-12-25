import { NextResponse } from 'next/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { corsHeaders, handleHoldings } from '@/src/lib/holdings-contact/handle';

/** The browser asks first, because the form of 9kholdings.com sends JSON to another site. */
export function OPTIONS(request: Request) {
    return new NextResponse(null, { status: 204, headers: corsHeaders(request.headers.get('origin')) });
}

/** POST /api/contact/holdings: a message from the forms of 9kholdings.com, sent by email. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    return handleHoldings(request);
}

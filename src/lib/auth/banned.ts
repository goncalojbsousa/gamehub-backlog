import { NextResponse } from 'next/server';

/** Error code of the 403 a banned account gets on any write (see active-user.ts). */
export const BANNED_ERROR = 'account.banned';

/** The 403 a banned account gets on any write. */
export function bannedResponse(): NextResponse {
    return NextResponse.json(
        { error: BANNED_ERROR, message: 'This account is suspended and cannot make changes.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
}

import { NextResponse } from 'next/server';
import { parseCspReports } from '@/src/lib/security/csp';

/**
 * POST /api/csp-report: browsers send what the report-only policy would have
 * blocked (src/lib/security/csp.ts). Each violation becomes one log line
 * ("[csp] …"); nothing is stored. No account, cookie or query string is logged.
 */
const MAX_BYTES = 16 * 1024;
/** Per server instance: a page with many violations cannot flood the log. */
const MAX_LINES_PER_MINUTE = 120;
let windowStart = 0;
let linesInWindow = 0;
/**
 * Zod 4 probes `Function("")` once per page to decide whether it may use eval
 * (QA 20/12/2026: 62 of 80 pages). Harmless, and it falls back without eval
 * once the policy is enforced; summed into one line per 10 minutes instead of
 * one per page view.
 */
const EVAL_EVERY_MS = 10 * 60_000;
let evalSince = 0;
let evalCount = 0;

export async function POST(request: Request) {
    const text = await request.text().catch(() => '');
    if (!text || text.length > MAX_BYTES) return new NextResponse(null, { status: 204 });
    let payload: unknown;
    try {
        payload = JSON.parse(text);
    } catch {
        return new NextResponse(null, { status: 204 });
    }
    const now = Date.now();
    if (now - windowStart > 60_000) {
        windowStart = now;
        linesInWindow = 0;
    }
    for (const v of parseCspReports(payload)) {
        if (v.blocked === 'eval') {
            evalCount++;
            if (now - evalSince >= EVAL_EVERY_MS) {
                console.warn(`[csp] ${v.directive} blocked=eval count=${evalCount} (Zod's eval probe; see src/lib/security/csp.ts)`);
                evalSince = now;
                evalCount = 0;
            }
            continue;
        }
        if (linesInWindow >= MAX_LINES_PER_MINUTE) break;
        linesInWindow++;
        console.warn(`[csp] ${v.directive} blocked=${v.blocked || '-'} page=${v.page || '-'}${v.source ? ` src=${v.source}:${v.line ?? ''}` : ''}`);
    }
    return new NextResponse(null, { status: 204 });
}

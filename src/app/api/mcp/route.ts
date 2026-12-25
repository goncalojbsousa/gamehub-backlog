import { handleMcp } from '@/src/lib/connector/mcp';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/** /api/mcp: the read-only connector for Claude (docs/nghiep-vu/138). Bearer token only; the session cookie is never read. */
export { handleMcp as GET, handleMcp as POST, handleMcp as DELETE };

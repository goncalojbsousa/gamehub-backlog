/**
 * Import this first (`import '@/src/lib/zod-jitless';`) in any module that
 * makes a Zod schema and can reach the browser.
 *
 * Zod 4 builds a fast parser with `new Function(...)` and, to know whether it
 * may, it first tries `new Function("")` when a schema is made. Our CSP has no
 * 'unsafe-eval', so every page that made a schema logged a violation (owner,
 * 21/12/2026). In the browser we turn the fast parser off before any schema
 * exists: Zod never probes and parses the plain way, which is all a form needs.
 * The server keeps it.
 *
 * A side-effect import of Zod's config only: re-exporting `z` from
 * here instead made webpack keep all of Zod (+38 kB on /studio).
 */
import { config } from 'zod';

if (typeof window !== 'undefined') config({ jitless: true });

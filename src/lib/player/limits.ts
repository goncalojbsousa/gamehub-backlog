/**
 * Limits shared by the device and the server. Kept apart from schema.ts so a
 * client module can read them without pulling zod (about 15 kB gzip) into the
 * play page (S12, perf:budget).
 */
export const MAX_PLAY_TIME_CHUNK_MS = 5 * 60_000;

/** Database side of the connector (docs/nghiep-vu/138). Every rule that must hold is in the SQL functions. */
import { createHash, randomBytes } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';
import { ensurePrimaryPlayer, primaryPlayerOf } from '@/src/lib/player/store';
import { vnDay } from '@/src/lib/player/ids';
import { CLIENT_ID, REDIRECT_URI } from './config';
import { CONSENT_VERSION, GRANT_DAYS, RENEW_WITHIN_DAYS, linkRefusal, type AdminAction, type Audience, type ConnectionList, type ConnectorReport, type Scope } from './rules';

const DAY_MS = 86_400_000;

export const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
const secret = (prefix: string) => `${prefix}${randomBytes(32).toString('base64url')}`;

let tableSeen = false;
/** Has the migration run? Remembered once true, so the connector appears by itself after it. */
export async function connectorReady(): Promise<boolean> {
    if (!tableSeen) {
        const rows = await prisma.$queryRaw<{ ready: boolean }[]>`SELECT to_regclass('public."ConnectorClient"') IS NOT NULL AS ready`;
        tableSeen = rows[0]?.ready === true;
    }
    return tableSeen;
}

/** The switches; null before the migration. */
export async function connectorClient(): Promise<{ active: boolean; audience: Audience } | null> {
    if (!(await connectorReady())) return null;
    return (await prisma.connectorClient.findUnique({ where: { id: CLIENT_ID }, select: { active: true, audience: true } })) as { active: boolean; audience: Audience } | null;
}

/** The account as the consent screen needs it, and why it may not connect. */
export async function linkAccount(userId: string) {
    const [client, user] = await Promise.all([
        connectorClient(),
        prisma.user.findUnique({ where: { id: userId }, select: { username: true, role: true, isBanned: true, birthYear: true } }),
    ]);
    return user && { username: user.username, refusal: linkRefusal(client, user) };
}

/** The player agreed: a code for Claude, valid 60 seconds. The caller has checked linkRefusal(). */
export async function createCode(userId: string, challenge: string, scopes: Scope[], now = new Date()): Promise<string> {
    const playerId = await ensurePrimaryPlayer(userId);
    const code = secret('g9k_ac_');
    await prisma.connectorCode.create({
        data: {
            codeHash: sha256(code), clientId: CLIENT_ID, playerId, redirectUri: REDIRECT_URI, codeChallenge: challenge, scopes,
            consentVersion: CONSENT_VERSION, createdAt: now, expiresAt: new Date(now.getTime() + 60_000),
        },
    });
    return code;
}

export interface Tokens { access: string; refresh: string; scopes: string[] }
const newTokens = () => ({ access: secret('g9k_at_'), refresh: secret('g9k_rt_') });

/** null is invalid_grant, whatever the reason. */
export async function redeemCode(q: { clientId: string; code: string; redirectUri: string; verifier: string }, now = new Date()): Promise<Tokens | null> {
    const t = newTokens();
    const challenge = createHash('sha256').update(q.verifier, 'ascii').digest('base64url');
    const rows = await prisma.$queryRaw<{ scopes: string[] | null }[]>`
        SELECT app_private.redeem_connector_code(${q.clientId}, ${sha256(q.code)}, ${q.redirectUri}, ${challenge}, ${sha256(t.access)}, ${sha256(t.refresh)}, ${now}::timestamptz) AS scopes`;
    return rows[0]?.scopes ? { ...t, scopes: rows[0].scopes } : null;
}

export async function refreshTokens(clientId: string, old: string, now = new Date()): Promise<Tokens | 'invalid' | 'off'> {
    const t = newTokens();
    const [row] = await prisma.$queryRaw<{ result: 'ok' | 'invalid' | 'off'; scopes: string[] }[]>`
        SELECT * FROM app_private.refresh_connector_token(${clientId}, ${sha256(old)}, ${sha256(t.access)}, ${sha256(t.refresh)}, ${now}::timestamptz)`;
    return row.result === 'ok' ? { ...t, scopes: row.scopes } : row.result;
}

/** RFC 7009: Claude gives up a token, and with it the whole connection. */
export async function revokeByToken(token: string, now = new Date()): Promise<void> {
    const row = await prisma.connectorToken.findUnique({ where: { tokenHash: sha256(token) }, select: { grantId: true } });
    if (row) await prisma.$executeRaw`SELECT app_private.revoke_connector_grant(${row.grantId}::uuid, 'CLIENT', ${now}::timestamptz)`;
}

export interface Gate { result: 'ok' | 'inactive' | 'off' | 'scope' | 'too_fast'; playerId: string | null; scopes: Scope[] | null; retryAfter: number | null }
/** The door of /api/mcp. Without a scope it only checks the token; with one it counts a read. */
export async function gate(tokenHash: string, scope: Scope | null, now = new Date()): Promise<Gate> {
    const [row] = await prisma.$queryRaw<Gate[]>`SELECT * FROM app_private.connector_read(${tokenHash}, ${scope}::text, ${now}::timestamptz)`;
    return row;
}

// ── The player's own page ──────────────────────────────────────────────────────────────

/** Vietnam days, oldest first, today last. */
const lastDays = (n: number, now: Date) => Array.from({ length: n }, (_, i) => vnDay(new Date(now.getTime() - (n - 1 - i) * DAY_MS)));

export async function listConnections(userId: string, now = new Date()): Promise<ConnectionList | null> {
    const account = await linkAccount(userId);
    if (!account) return null;
    const days = lastDays(7, now);
    const playerId = (await connectorReady()) ? await primaryPlayerOf(userId) : null;
    if (!playerId) return { refusal: account.refusal, items: [], reads: [] };
    const [grants, reads] = await Promise.all([
        prisma.connectorGrant.findMany({ where: { playerId, revokedAt: null, expiresAt: { gt: now } }, orderBy: { consentedAt: 'desc' } }),
        prisma.connectorReadDay.findMany({ where: { playerId, day: { gte: new Date(`${days[0]}T00:00:00Z`) } }, select: { day: true, reads: true } }),
    ]);
    const byDay = new Map(reads.map((r) => [r.day.toISOString().slice(0, 10), r.reads]));
    return {
        refusal: account.refusal,
        items: grants.map((g) => ({
            id: g.id,
            scopes: g.scopes as Scope[],
            connectedAt: g.consentedAt.toISOString(),
            expiresAt: g.expiresAt.toISOString(),
            lastReadAt: g.lastReadAt?.toISOString() ?? null,
            canRenew: g.expiresAt.getTime() - now.getTime() <= RENEW_WITHIN_DAYS * DAY_MS,
        })),
        reads: days.map((day) => ({ day, reads: byDay.get(day) ?? 0 })),
    };
}

/** Only the account's own live connection. False: there is none with this id. */
export async function disconnect(userId: string, grantId: string, now = new Date()): Promise<boolean> {
    const mine = await prisma.connectorGrant.findFirst({ where: { id: grantId, revokedAt: null, player: { userId, status: 'LINKED' } }, select: { id: true } });
    if (!mine) return false;
    await prisma.$executeRaw`SELECT app_private.revoke_connector_grant(${mine.id}::uuid, 'PLAYER', ${now}::timestamptz)`;
    return true;
}

export async function renew(userId: string, grantId: string, now = new Date()): Promise<boolean> {
    const { count } = await prisma.connectorGrant.updateMany({
        where: {
            id: grantId, revokedAt: null, player: { userId, status: 'LINKED' },
            expiresAt: { gt: now, lte: new Date(now.getTime() + RENEW_WITHIN_DAYS * DAY_MS) },
        },
        data: { renewedAt: now, expiresAt: new Date(now.getTime() + GRANT_DAYS * DAY_MS) },
    });
    return count > 0;
}

// ── Admin ──────────────────────────────────────────────────────────────────────────────

export async function connectorReport(now = new Date()): Promise<ConnectorReport | null> {
    const client = await connectorClient();
    if (!client) return null;
    const days = lastDays(7, now);
    const [live, reused, connected, reads] = await Promise.all([
        prisma.connectorGrant.count({ where: { revokedAt: null, expiresAt: { gt: now } } }),
        prisma.connectorGrant.count({ where: { revokedBy: 'REUSE', revokedAt: { gt: new Date(now.getTime() - 30 * DAY_MS) } } }),
        prisma.connectorGrant.findMany({ where: { consentedAt: { gte: new Date(now.getTime() - 8 * DAY_MS) } }, select: { consentedAt: true } }),
        prisma.connectorReadDay.groupBy({ by: ['day'], where: { day: { gte: new Date(`${days[0]}T00:00:00Z`) } }, _sum: { reads: true } }),
    ]);
    return {
        ...client, live, reused,
        days: days.map((day) => ({
            day,
            connected: connected.filter((g) => vnDay(g.consentedAt) === day).length,
            reads: reads.find((r) => r.day.toISOString().slice(0, 10) === day)?._sum.reads ?? 0,
        })),
    };
}

/** The switches of docs/nghiep-vu/138 mục 9. They work on the next request, without a deploy. */
export async function switchConnector(action: AdminAction, now = new Date()): Promise<void> {
    if (action === 'revoke_all') {
        await prisma.$executeRaw`SELECT app_private.revoke_all_connectors(${now}::timestamptz)`;
        return;
    }
    const data = { pause: { active: false }, resume: { active: true }, open: { audience: 'ALL' }, close: { audience: 'ADMIN' } }[action];
    await prisma.connectorClient.update({ where: { id: CLIENT_ID }, data: { ...data, updatedAt: now } });
}

/** Nightly clean-up; nothing to do before the migration. */
export async function purgeConnectors(now = new Date()): Promise<void> {
    if (await connectorReady()) await prisma.$executeRaw`SELECT app_private.purge_connectors(${now}::timestamptz)`;
}

/**
 * Read-only Claude connector: rules shared by the server and the pages
 * (docs/nghiep-vu/138). No secrets, no database, no Node modules.
 */
import { isMinor } from '@/src/lib/player/age';

/** What a player can let Claude read. There is no write scope, and the database refuses one. */
export const SCOPES = ['xp:read', 'chip:read'] as const;
export type Scope = (typeof SCOPES)[number];
export const isScope = (v: unknown): v is Scope => (SCOPES as readonly unknown[]).includes(v);

/** Change this when the wording of the consent screen changes its meaning: it is kept with each consent. */
export const CONSENT_VERSION = '2026-12-24';
/** "Extend" is offered when a connection has this many days left or fewer. */
export const RENEW_WITHIN_DAYS = 30;
export const GRANT_DAYS = 180;

export type Audience = 'ADMIN' | 'ALL';
/** off: paused (or no table yet). soon: not open to players yet. */
export type LinkRefusal = 'off' | 'banned' | 'soon' | 'birth_year' | 'minor';

/** Why this account may not connect now; null when it may. Same rule as app_private.connector_player_ok. */
export function linkRefusal(
    client: { active: boolean; audience: string } | null,
    who: { role: string; isBanned: boolean; birthYear: number | null },
    year?: number,
): LinkRefusal | null {
    if (!client?.active) return 'off';
    if (who.isBanned) return 'banned';
    if (client.audience !== 'ALL' && who.role !== 'ADMIN') return 'soon';
    if (who.birthYear == null) return 'birth_year';
    if (isMinor(who.birthYear, year)) return 'minor';
    return null;
}

/** One live connection as /me/connections shows it. */
export interface ConnectionItem {
    id: string;
    scopes: Scope[];
    connectedAt: string;
    expiresAt: string;
    lastReadAt: string | null;
    canRenew: boolean;
}

/** GET /api/player/connections */
export interface ConnectionList {
    refusal: LinkRefusal | null;
    items: ConnectionItem[];
    /** Reads of the last 7 Vietnam days, oldest first. */
    reads: { day: string; reads: number }[];
}

/** GET /api/admin/connector: totals only, never who. */
export interface ConnectorReport {
    active: boolean;
    audience: Audience;
    live: number;
    days: { day: string; connected: number; reads: number }[];
    /** Connections cut in 30 days because an old refresh token came back. */
    reused: number;
}
export const ADMIN_ACTIONS = ['pause', 'resume', 'revoke_all', 'open', 'close'] as const;
export type AdminAction = (typeof ADMIN_ACTIONS)[number];

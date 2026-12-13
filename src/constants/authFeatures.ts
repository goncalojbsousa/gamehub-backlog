/**
 * Authentication feature flags (client-safe).
 *
 * Steam sign-in and Steam account linking are hidden by default because the
 * Steam Web API key cannot be provisioned where steamcommunity.com is blocked
 * (for example in Vietnam). The server-side provider is already skipped in that
 * case - see `buildProviders()` in src/lib/auth/authConfig.ts - so exposing the
 * button would only lead to a dead end.
 *
 * To re-enable: set NEXT_PUBLIC_STEAM_AUTH_ENABLED=true in the deployment
 * environment AND provide a real 32-character Steam Web API key as
 * NEXTAUTH_STEAM_SECRET. Rebuild afterwards, since NEXT_PUBLIC_* values are
 * inlined at build time.
 */
export const STEAM_AUTH_ENABLED = process.env.NEXT_PUBLIC_STEAM_AUTH_ENABLED === 'true';

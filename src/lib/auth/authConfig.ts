import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { readSteamLink } from '@/src/lib/auth/steam-link';
import Nodemailer from "next-auth/providers/nodemailer";
import Discord from "next-auth/providers/discord";
import SteamProvider from "authjs-steam-provider";
import Zalo from "@/src/lib/auth/zaloProvider";
import Credentials from "next-auth/providers/credentials";
import { challengeFrom } from "@/src/lib/passkey/challenge";
import { relyingParty } from "@/src/lib/passkey/relying-party";
import { MAX_RESPONSE_LENGTH, signInWithPasskey } from "@/src/lib/passkey/server";
import { clearStaleTokens } from "@/src/lib/auth/clearStaleTokenServerAction";
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from '@/src/lib/prisma';
import { generateUniqueUsername } from "./generateUniqueUsernameServerAction";
import { neutralUsername } from "./public-username";
import { syncToken } from "./sessionToken";
// Shared with the sign-in page through providerStatus, so the buttons and the
// registered providers are decided by exactly one predicate.
import { isConfigured, isZaloReady } from "./providerStatus";

// Debug: ensure env vars are loaded (no secrets printed)
if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.log('[Auth] Discord env present:', {
        id: Boolean(process.env.AUTH_DISCORD_ID),
        secret: Boolean(process.env.AUTH_DISCORD_SECRET),
    });
}

/**
 * Extends the NextAuth User interface to include custom fields
 * This ensures TypeScript recognizes our custom user properties
 */
declare module "next-auth" {
    interface User {
        username?: string; // Custom username field for profile URLs
        role?: string; // USER / ADMIN, for what the interface shows
        authAt?: number; // When this session last signed in (ms); adding a passkey asks for a fresh one
    }
}

// Initialize Prisma client for database operations

/**
 * Steam needs a valid Steam Web API key: the provider uses it to call
 * ISteamUser/GetPlayerSummaries right after the OpenID handshake. A random
 * string passes the provider's own non-empty check but fails at Steam with 401,
 * so validate the expected shape (32 hex chars) as well.
 */
const isSteamWebApiKey = (value: string | undefined): value is string =>
    isConfigured(value) && /^[0-9A-Fa-f]{32}$/.test(value.trim())

/** The Steam warning is logged once per server instance, not on every request. */
let steamWarned = false;

/**
 * Builds the provider list, skipping any provider whose credentials are absent.
 *
 * Every provider here is constructed eagerly. If one of them throws (Steam throws
 * when clientSecret is empty, Auth.js throws on missing Google credentials), the
 * whole provider array breaks and *every* sign-in method returns
 * `error=Configuration` — including ones that are correctly configured.
 * Opting out per provider keeps the remaining methods usable.
 */
const buildProviders = (req: Request | undefined) => {
    const providers = []

    // D1: Zalo first — most Vietnamese players have it, and it asks for no email.
    // Only with a relay in Vietnam (providerStatus.ts isZaloReady): without one Zalo withholds the id.
    if (isZaloReady()) {
        providers.push(Zalo({ clientId: process.env.AUTH_ZALO_ID as string, clientSecret: process.env.AUTH_ZALO_SECRET as string }))
    }

    const steamSecret = process.env.NEXTAUTH_STEAM_SECRET
    if (isSteamWebApiKey(steamSecret)) {
        providers.push(
            SteamProvider((req ?? new Request(`${process.env.NEXTAUTH_URL}/api/auth`)) as Request, {
                clientSecret: steamSecret,
                callbackUrl: `${process.env.NEXTAUTH_URL}/api/auth/oauth-proxy`,
            })
        )
    } else if (!steamWarned) {
        // Once per server instance: buildProviders runs on every request.
        steamWarned = true;
        console.warn(
            '[Auth] Steam sign-in disabled: NEXTAUTH_STEAM_SECRET must be a 32-character Steam Web API key (https://steamcommunity.com/dev/apikey).'
        )
    }

    if (isConfigured(process.env.AUTH_GOOGLE_ID) && isConfigured(process.env.AUTH_GOOGLE_SECRET)) {
        providers.push(
            Google({
                clientId: process.env.AUTH_GOOGLE_ID,
                clientSecret: process.env.AUTH_GOOGLE_SECRET,
                allowDangerousEmailAccountLinking: true, // Allow linking accounts with same email
                authorization: {
                    params: {
                        scope: 'openid email profile', // Requested OAuth scopes
                    },
                },
            })
        )
    } else {
        console.warn('[Auth] Google sign-in disabled: AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET not configured.')
    }

    if (isConfigured(process.env.AUTH_DISCORD_ID) && isConfigured(process.env.AUTH_DISCORD_SECRET)) {
        providers.push(
            Discord({
                clientId: process.env.AUTH_DISCORD_ID,
                clientSecret: process.env.AUTH_DISCORD_SECRET,
                allowDangerousEmailAccountLinking: true,
                // Discord now echoes RFC 9207 `iss=https://discord.com` on the
                // authorization response. The built-in provider declares no
                // issuer, so oauth4webapi compared that against its
                // `https://authjs.dev` placeholder and threw a non-AuthError
                // (`unexpected "iss" (issuer) response parameter value`), which
                // Auth.js maps to `?error=Configuration` — every Discord sign-in
                // died after the user clicked Authorize. Declaring the issuer
                // fixes the comparison. Token and userinfo URLs are explicit, so
                // no discovery request is made; a callback without `iss` still
                // passes because `authorization_response_iss_parameter_supported`
                // stays undefined.
                issuer: 'https://discord.com',
                authorization: {
                    params: {
                        scope: 'identify email',
                    },
                },
                profile(profile) {
                    // Ensure we only keep name, email, image (username handled separately)
                    return {
                        id: profile.id,
                        name: profile.global_name || profile.username,
                        // Accounts are joined by email (allowDangerousEmailAccountLinking): only an address
                        // Discord has verified may open the account of whoever owns it.
                        email: profile.verified === true ? profile.email : null,
                        image: profile.avatar
                            ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
                            : undefined,
                    } as any;
                },
            })
        )
    } else {
        console.warn('[Auth] Discord sign-in disabled: AUTH_DISCORD_ID / AUTH_DISCORD_SECRET not configured.')
    }

    if (
        isConfigured(process.env.EMAIL_SERVER_HOST) &&
        isConfigured(process.env.EMAIL_SERVER_USER) &&
        isConfigured(process.env.EMAIL_SERVER_PASSWORD)
    ) {
        providers.push(
            // Email provider for passwordless authentication
            Nodemailer({
                server: {
                    host: process.env.EMAIL_SERVER_HOST,
                    port: parseInt(process.env.EMAIL_SERVER_PORT || '587', 10),
                    auth: {
                        user: process.env.EMAIL_SERVER_USER,
                        pass: process.env.EMAIL_SERVER_PASSWORD,
                    },
                },
                // Gmail SMTP rewrites the envelope sender to the authenticated
                // mailbox anyway, so this only controls the display name and the
                // reply-to. A game9k.com address reads as the product; the old
                // example.com one reads as an unfinished template.
                from: process.env.EMAIL_FROM ?? 'Game9K <no-reply@game9k.com>'
            })
        )
    } else {
        console.warn('[Auth] Email sign-in disabled: EMAIL_SERVER_* credentials not configured.')
    }

    if (providers.length === 0) {
        console.error(
            '[Auth] No sign-in providers are configured. Set credentials for at least one provider or nobody can sign in.'
        )
    }

    // Passkeys (docs/nghiep-vu/116-dang-nhap-passkey.md): added to an existing account, checked here, no password anywhere.
    providers.push(
        Credentials({
            id: 'passkey',
            name: 'Passkey',
            credentials: { response: {} },
            async authorize(credentials, request) {
                try {
                    const text = credentials?.response;
                    const rp = relyingParty(request.headers);
                    const challenge = challengeFrom(request.headers, 'sign-in', null);
                    if (!rp || !challenge || typeof text !== 'string' || text.length > MAX_RESPONSE_LENGTH) return null;
                    const userId = await signInWithPasskey(prisma, { rp, challenge, response: JSON.parse(text) });
                    if (!userId) return null;
                    return await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, image: true } });
                } catch (error) {
                    console.error('[auth][passkey] sign-in failed', error);
                    return null;
                }
            },
        })
    )

    return providers
}


/**
 * NextAuth configuration object
 * Defines authentication providers, session strategy, and custom callbacks
 */
export const { handlers, signIn, signOut, auth } = NextAuth((req) => ({
    trustHost: true, // Trust the host for secure cookie handling
    adapter: PrismaAdapter(prisma), // Use Prisma adapter for database storage
    secret: process.env.AUTH_SECRET, // Secret key for JWT signing

    // Session configuration
    session: {
        strategy: "jwt", // Use JWT strategy for session management
        maxAge: 30 * 24 * 60 * 60, // 30 days in seconds (default Auth.js value)
    },

    // Custom page routes for authentication flows
    pages: {
        signIn: "/auth/sign-in", // Custom sign-in page
        verifyRequest: "/auth/auth-success", // Email verification success page
        error: "/auth/auth-error", // Authentication error page
    },

    // Authentication providers configuration (built dynamically: providers with
    // missing credentials are skipped so one broken provider cannot break the rest)
    providers: buildProviders(req),

    // Custom callbacks for token and session management
    callbacks: {
        // Intercept Steam linking to resolve OAuthAccountNotLinked by transferring from synthetic owners
        async signIn({ user, account }) {
            try {
                if (account?.provider === 'steam') {
                    const steamId = account.providerAccountId;
                    // Read target user from cookie set by /api/auth/link/steam
                    const cookieHeader = (req as Request | undefined)?.headers?.get?.('cookie') ?? '';
                    const match = /(?:^|;\s*)steam_link_user_id=([^;]+)/.exec(cookieHeader);
                    // Signed by /api/auth/link/steam: a forged or bare id is ignored (QA 19/12/2026).
                    const targetUserIdFromCookie = readSteamLink(match ? decodeURIComponent(match[1]) : undefined);
                    const targetUserId = targetUserIdFromCookie || user?.id;

                    if (!steamId || !targetUserId) {
                        if (process.env.NODE_ENV !== 'production') {
                            console.log('[auth][signIn] steam pre-transfer skipped (missing steamId or user.id)', { hasSteamId: Boolean(steamId), hasUserId: Boolean(user?.id) });
                        }
                        return true;
                    }

                    if (process.env.NODE_ENV !== 'production') {
                        console.log('[auth][signIn] steam attempt', { userId: targetUserId, steamId, hasCookieTarget: Boolean(targetUserIdFromCookie) });
                    }

                    // Find existing owner by Account
                    const existing = await prisma.account.findUnique({
                        where: { provider_providerAccountId: { provider: 'steam', providerAccountId: steamId } },
                        select: { userId: true },
                    });
                    let ownerId = existing?.userId;

                    // Fallback: if no Account record, try by User.steamId
                    if (!ownerId) {
                        const ownerByUser = await prisma.user.findFirst({ where: { steamId }, select: { id: true } });
                        ownerId = ownerByUser?.id;
                    }

                    if (ownerId && ownerId !== targetUserId) {
                        if (process.env.NODE_ENV !== 'production') {
                            console.log('[auth][signIn] steam owned by other user, evaluating transfer', { ownerId, currentUserId: targetUserId });
                        }
                        const owner = await prisma.user.findUnique({ where: { id: ownerId }, select: { id: true, email: true } });
                        const ownerIsSynthetic = !owner?.email || owner.email.endsWith('@steamcommunity.com');
                        const currentUser = await prisma.user.findUnique({ where: { id: targetUserId }, select: { email: true } });
                        const currentUserHasRealEmail = Boolean(currentUser?.email && !currentUser.email.endsWith('@steamcommunity.com'));
                        const currentUserOtherAccounts = await prisma.account.count({ where: { userId: targetUserId, NOT: { provider: 'steam' } } });

                        if (ownerIsSynthetic && (currentUserHasRealEmail || currentUserOtherAccounts > 0)) {
                            // Pre-transfer within a transaction so Auth.js can proceed without throwing
                            await prisma.$transaction(async (tx) => {
                                // Ensure an Account row exists pointing to the current user
                                await tx.account.upsert({
                                    where: { provider_providerAccountId: { provider: 'steam', providerAccountId: steamId } },
                                    update: { userId: targetUserId as string },
                                    create: { userId: targetUserId as string, provider: 'steam', type: 'oauth', providerAccountId: steamId },
                                });
                                // Clear steamId from owner or delete if truly synthetic
                                const ownerOtherAccounts = await tx.account.count({ where: { userId: ownerId, NOT: { provider: 'steam' } } });
                                if (ownerOtherAccounts === 0) {
                                    await tx.user.delete({ where: { id: ownerId } });
                                } else {
                                    await tx.user.update({ where: { id: ownerId }, data: { steamId: null } });
                                }
                                // Assign steamId to current user (after clearing)
                                await tx.user.update({ where: { id: targetUserId as string }, data: { steamId } });
                            });
                            if (process.env.NODE_ENV !== 'production') {
                                console.log('[auth][signIn] steam transferred from synthetic owner to current user', { from: ownerId, to: targetUserId });
                            }
                        }
                        // Not transferable:
                        // If there's no linking-intent cookie, inform UI with a targeted redirect back to settings.
                        // If a linking-intent cookie exists, allow sign-in to proceed so the client can call
                        // POST /api/user/complete-steam-link to finish the manual transfer.
                        if (!targetUserIdFromCookie) {
                            const url = new URL('/user/settings', process.env.NEXTAUTH_URL);
                            url.searchParams.set('steam_link_error', 'already_linked');
                            return url.toString();
                        }
                        return true;
                    }
                }
            } catch (e) {
                console.error('signIn callback steam pre-transfer error:', e);
                // Let Auth.js handle if our pre-transfer fails
            }
            return true;
        },
        /**
         * JWT callback - Handles token creation and updates
         * Runs when a JWT is created or updated
         */
        async jwt({ token, user }) {
            if (user) await clearStaleTokens();
            // Sync the token from the database, the single source of truth, on
            // sign-in and on every session check; null clears the cookie of a
            // deleted account (see syncToken).
            const synced = await syncToken(token, (user?.id ?? token.id) as string | undefined, (id) =>
                prisma.user.findUnique({
                    where: { id },
                    select: { id: true, name: true, email: true, image: true, username: true, role: true },
                }),
            );
            if (!synced) return null;
            token = synced;
            if (user) token.authAt = Date.now();

            return token;
        },

        /**
         * Session callback - Handles session creation and updates
         * Runs when a session is checked or updated
         */
        async session({ session, token }) {
            if (!token?.id) return session;
            // The jwt callback has just read the database, so the token is fresh.
            (session.user as any).id = token.id as string;
            // For the interface only (admin menu); every admin route checks the database itself.
            (session.user as any).role = (token as any).role ?? undefined;
            (session.user as any).authAt = token.authAt as number | undefined;
            (session.user as any).username = (token.username as string | null) ?? undefined;
            (session.user as any).name = (token.name as string | null) ?? null;
            (session.user as any).email = (token.email as string | null) ?? null;
            (session.user as any).image = (token.picture as string | null) ?? null;
            return session;
        },
    },

    // Events happen after the adapter persists user/account
    events: {
        async createUser({ user }) {
            try {
                // A7, spec 02 C2: a neutral name, never one made from the email or the real name.
                const username = await generateUniqueUsername(neutralUsername());
                await prisma.user.update({ where: { id: user.id }, data: { username } });
            } catch (e) {
                console.error('createUser event error:', e);
            }
        },
        async linkAccount({ user, account }) {
            try {
                if (account?.provider === 'steam') {
                    const steamId = account.providerAccountId;
                    if (!steamId) return;
                    if (!user?.id) return; // type safety

                    // Determine if some user already owns this steamId
                    const owner = await prisma.user.findFirst({ where: { steamId }, select: { id: true, email: true } });
                    if (owner && owner.id !== user.id) {
                        // If the existing owner is a steam-only synthetic (no real email or fake @steamcommunity.com)
                        // and the current user is a real user (has a non-fake email or other providers), transfer ownership
                        const ownerIsSynthetic = !owner.email || owner.email.endsWith('@steamcommunity.com');
                        const currentUser = await prisma.user.findUnique({ where: { id: user.id }, select: { email: true } });
                        const currentUserHasRealEmail = Boolean(currentUser?.email && !currentUser.email.endsWith('@steamcommunity.com'));
                        const currentUserOtherAccounts = await prisma.account.count({ where: { userId: user.id, NOT: { provider: 'steam' } } });

                        if (ownerIsSynthetic && (currentUserHasRealEmail || currentUserOtherAccounts > 0)) {
                            // Move Account to current user
                            await prisma.$transaction(async (tx) => {
                                // 1) Upsert steam account pointing to the current user
                                await tx.account.upsert({
                                    where: { provider_providerAccountId: { provider: 'steam', providerAccountId: steamId } },
                                    update: { userId: user.id as string },
                                    create: {
                                        userId: user.id as string,
                                        provider: 'steam',
                                        type: 'oauth',
                                        providerAccountId: steamId,
                                    },
                                });
                                // 2) If owner is truly synthetic (no other providers), delete it; otherwise, just clear steamId
                                const ownerOtherAccounts = await tx.account.count({ where: { userId: owner.id, NOT: { provider: 'steam' } } });
                                if (ownerOtherAccounts === 0) {
                                    await tx.user.delete({ where: { id: owner.id } });
                                } else {
                                    await tx.user.update({ where: { id: owner.id }, data: { steamId: null } });
                                }
                                // 3) Now set steamId on current user (after clearing from owner to satisfy unique constraint)
                                await tx.user.update({ where: { id: user.id as string }, data: { steamId } });
                            });
                            return;
                        }

                        // Otherwise, keep ownership with existing owner and do nothing.
                        // Note: If linking fails earlier due to unique constraints, the manual link flow handles it.
                        return;
                    }

                    // No existing owner (or owner is the same user): ensure steamId is set on this user
                    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { steamId: true } });
                    if (!dbUser?.steamId) {
                        await prisma.user.update({ where: { id: user.id }, data: { steamId } });
                    }
                }
            } catch (e) {
                console.error('linkAccount event error:', e);
            }
        },
    },
}))
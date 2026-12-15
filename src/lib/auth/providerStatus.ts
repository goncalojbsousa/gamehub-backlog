/**
 * Server-side provider availability.
 *
 * The sign-in page used to render every button unconditionally, so a provider
 * with placeholder credentials was still clickable and Auth.js sent the visitor
 * to `?error=Configuration`. Steam already avoided that with a build-time flag;
 * this module answers the same question from the credentials themselves, so a
 * button and the provider it calls can never disagree.
 *
 * Both helpers are server-only: reading the secrets is what decides the answer,
 * and the result is passed to the client as a boolean.
 */

/**
 * True when an env var holds a real value. Placeholders from `.env.example`
 * (`REPLACE_ME_*`) and empty strings count as missing.
 */
export const isConfigured = (value: string | undefined): value is string => {
    if (!value) return false
    const trimmed = value.trim()
    if (!trimmed) return false
    return !trimmed.startsWith('REPLACE_ME')
}

export interface AuthProviderAvailability {
    zalo: boolean
    google: boolean
    discord: boolean
    steam: boolean
}

/**
 * Which OAuth buttons the sign-in page may show.
 *
 * Must stay in step with `buildProviders()` in authConfig.ts - that function
 * decides what Auth.js actually registers, this one decides what is offered.
 */
export const getProviderAvailability = (): AuthProviderAvailability => ({
    zalo:
        isConfigured(process.env.AUTH_ZALO_ID) &&
        isConfigured(process.env.AUTH_ZALO_SECRET),
    google:
        isConfigured(process.env.AUTH_GOOGLE_ID) &&
        isConfigured(process.env.AUTH_GOOGLE_SECRET),
    discord:
        isConfigured(process.env.AUTH_DISCORD_ID) &&
        isConfigured(process.env.AUTH_DISCORD_SECRET),
    // Steam also needs a real 32-character Web API key, not just a non-empty
    // one; the build-time NEXT_PUBLIC_STEAM_AUTH_ENABLED flag remains the gate.
    steam: process.env.NEXT_PUBLIC_STEAM_AUTH_ENABLED === 'true',
})

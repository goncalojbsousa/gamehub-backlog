/**
 * Server side of passkeys (docs/nghiep-vu/116-dang-nhap-passkey.md): checks what the
 * browser sends with SimpleWebAuthn and keeps the public key. The database is
 * passed in, so tests/player/passkey.test.ts can run the real checks without one.
 */
import {
    generateAuthenticationOptions,
    generateRegistrationOptions,
    verifyAuthenticationResponse,
    verifyRegistrationResponse,
    type AuthenticationResponseJSON,
    type AuthenticatorTransport,
    type RegistrationResponseJSON,
} from '@simplewebauthn/server';
import type { Passkey, PrismaClient } from '@prisma/client';
import type { Challenge } from './challenge';
import type { RelyingParty } from './relying-party';
import { MAX_PASSKEYS, type PasskeyDevice, type PasskeyItem } from './rules';

type PasskeyTable = Pick<PrismaClient, 'passkey'>;

/** EdDSA, ES256, RS256: together every phone and computer that makes passkeys today. */
const ALGORITHMS = [-8, -7, -257];
/** Far above a real answer (about 1–2 kB without attestation). */
export const MAX_RESPONSE_LENGTH = 16_384;

export const toItem = (p: Passkey): PasskeyItem => ({
    id: p.id,
    device: p.device as PasskeyDevice,
    synced: p.synced,
    createdAt: p.createdAt.toISOString(),
    lastUsedAt: p.lastUsedAt?.toISOString() ?? null,
});

let tableSeen = false;
/** Has the migration run? Remembered once true, so the feature appears by itself after it. */
export async function passkeysReady(prisma: Pick<PrismaClient, '$queryRaw'>): Promise<boolean> {
    if (tableSeen) return true;
    try {
        const rows = await prisma.$queryRaw<{ ready: boolean }[]>`SELECT to_regclass('public."Passkey"') IS NOT NULL AS ready`;
        tableSeen = rows[0]?.ready === true;
    } catch (error) {
        console.error('[passkey] table check failed', error);
    }
    return tableSeen;
}

export function registrationOptions(
    rp: RelyingParty,
    // `username`, never the email: a password manager may copy it to its cloud (rule A7).
    user: { id: string; username: string | null; name: string | null },
    existing: Pick<Passkey, 'credentialId' | 'transports'>[],
    challenge: Uint8Array<ArrayBuffer>,
) {
    const username = user.username ?? 'Game9K';
    return generateRegistrationOptions({
        rpName: 'Game9K',
        rpID: rp.id,
        userName: username,
        userDisplayName: user.name && !user.name.includes('@') ? user.name : username,
        userID: new TextEncoder().encode(user.id),
        challenge,
        attestationType: 'none',
        excludeCredentials: existing.map((p) => ({ id: p.credentialId, transports: p.transports as AuthenticatorTransport[] })),
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
        supportedAlgorithmIDs: ALGORITHMS,
    });
}

export function signInOptions(rp: RelyingParty, challenge: Uint8Array<ArrayBuffer>) {
    return generateAuthenticationOptions({ rpID: rp.id, challenge, userVerification: 'required' });
}

/** Checks a new passkey and saves it. The caller has already checked that this account may add one. */
export async function savePasskey(
    prisma: Pick<PrismaClient, '$transaction'>,
    input: { rp: RelyingParty; userId: string; challenge: Challenge; response: RegistrationResponseJSON; device: PasskeyDevice },
): Promise<{ ok: true; passkey: PasskeyItem } | { ok: false; code: 'passkey.invalid' | 'passkey.too_many' | 'passkey.exists' }> {
    let verified;
    try {
        verified = await verifyRegistrationResponse({
            response: input.response,
            expectedChallenge: input.challenge.challenge,
            expectedOrigin: input.rp.origins,
            expectedRPID: input.rp.id,
            requireUserVerification: true,
            supportedAlgorithmIDs: ALGORITHMS,
        });
    } catch (error) {
        console.warn('[passkey] registration refused:', error instanceof Error ? error.message : error);
        return { ok: false, code: 'passkey.invalid' };
    }
    if (!verified.verified) return { ok: false, code: 'passkey.invalid' };
    const { credential, credentialBackedUp } = verified.registrationInfo;

    return prisma.$transaction(async (tx) => {
        // One at a time per account, so two tabs cannot pass the limit together.
        await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${input.userId}::uuid FOR UPDATE`;
        if ((await tx.passkey.count({ where: { userId: input.userId } })) >= MAX_PASSKEYS) return { ok: false, code: 'passkey.too_many' } as const;
        if (await tx.passkey.findUnique({ where: { credentialId: credential.id }, select: { id: true } })) return { ok: false, code: 'passkey.exists' } as const;
        const passkey = await tx.passkey.create({
            data: {
                userId: input.userId,
                credentialId: credential.id,
                publicKey: credential.publicKey,
                counter: BigInt(credential.counter),
                transports: (credential.transports ?? []).slice(0, 8),
                device: input.device,
                synced: credentialBackedUp,
            },
        });
        return { ok: true, passkey: toItem(passkey) } as const;
    });
}

/** The account id behind a passkey answer, or null. Never says why to the caller: the reason goes to the log. */
export async function signInWithPasskey(
    prisma: PasskeyTable,
    input: { rp: RelyingParty; challenge: Challenge; response: AuthenticationResponseJSON },
): Promise<string | null> {
    const id = input.response?.id;
    if (typeof id !== 'string') return null;
    const passkey = await prisma.passkey.findUnique({ where: { credentialId: id } });
    if (!passkey) return null;

    let verified;
    try {
        verified = await verifyAuthenticationResponse({
            response: input.response,
            expectedChallenge: input.challenge.challenge,
            expectedOrigin: input.rp.origins,
            expectedRPID: input.rp.id,
            requireUserVerification: true,
            credential: {
                id: passkey.credentialId,
                publicKey: new Uint8Array(passkey.publicKey),
                counter: Number(passkey.counter),
                transports: passkey.transports as AuthenticatorTransport[],
            },
        });
    } catch (error) {
        console.warn('[passkey] sign-in refused:', error instanceof Error ? error.message : error);
        return null;
    }
    if (!verified.verified) return null;

    // Uses the challenge up: the same answer sent twice, even at once, changes one row only the first time.
    const issued = new Date(input.challenge.issuedAt);
    const { count } = await prisma.passkey.updateMany({
        where: { id: passkey.id, counter: passkey.counter, OR: [{ lastChallengeAt: null }, { lastChallengeAt: { lt: issued } }] },
        data: {
            counter: BigInt(verified.authenticationInfo.newCounter),
            synced: verified.authenticationInfo.credentialBackedUp,
            lastUsedAt: new Date(),
            lastChallengeAt: issued,
        },
    });
    return count === 1 ? passkey.userId : null;
}

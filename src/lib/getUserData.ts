import { cache } from 'react';
import { prisma } from '@/src/lib/prisma';

/**
 * Public profile lookup for the profile page (server-side only).
 *
 * This used to call `/api/user/getUserData` over HTTP from the page itself:
 * `generateMetadata` and the page each made a self-request through the
 * deployment before a byte of HTML, and every request paid a lambda cold
 * start plus its own Prisma client for what is a single row read. It now
 * queries in-process, and React's `cache()` deduplicates the metadata call
 * and the page call into ONE query per render.
 *
 * @param username The username of the user to fetch
 * @returns The public profile fields, or null when not found
 */
export const getUserData = cache(async (username: string) => {
    const userData = await prisma.user.findFirst({
        where: { username },
        select: {
            id: true,
            name: true,
            image: true,
            createdAt: true,
            username: true,
            isBanned: true,
            bio: true,
            isProfilePublic: true,
        },
    });

    if (!userData) return null;

    // Guard invalid join dates exactly like the old API route did.
    let validCreatedAt = userData.createdAt;
    if (!validCreatedAt || isNaN(new Date(validCreatedAt).getTime())) {
        validCreatedAt = new Date();
    }

    // Normalise the nullable columns to the display shape the old JSON API
    // effectively handed the page (React renders '' exactly like null did),
    // so the page and its metadata stay free of null checks.
    return {
        id: userData.id,
        name: userData.name ?? '',
        image: userData.image ?? '',
        username: userData.username ?? '',
        createdAt: validCreatedAt,
        isBanned: Boolean(userData.isBanned),
        bio: userData.bio ?? '',
        isProfilePublic: Boolean(userData.isProfilePublic),
    };
});

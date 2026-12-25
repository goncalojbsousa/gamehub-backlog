'use server'

import { auth } from "@/src/lib/auth/authConfig";
import { prisma } from '@/src/lib/prisma';
import { isMinor } from '@/src/lib/player/age';


export const checkCanViewProfile = async (targetUsername: string) => {
    const session = await auth();
    if (!session?.user?.id) {
        return false;
    }

    try {
        // Check if current user is admin
        const currentUser = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        });

        // If user is admin, they can view any profile
        if (currentUser?.role === 'ADMIN') {
            return true;
        }

        // If user is viewing their own profile, they can always view it
        if (session.user.username === targetUsername) {
            return true;
        }

        // Check if target profile is public
        const targetUser = await prisma.user.findFirst({
            where: { username: targetUsername },
            select: { id: true, isProfilePublic: true, birthYear: true }
        });
        if (!targetUser) return false;
        if (targetUser.isProfilePublic) return true;

        // D3/B1: an under-18 profile is always private, except to people who
        // share a friend group with them (C3) while they share there.
        if (isMinor(targetUser.birthYear)) {
            const shared = await prisma.$queryRaw<Array<{ n: bigint }>>`
                SELECT count(*) AS n
                  FROM "FriendGroupMember" a
                  JOIN "Player" pa ON pa."id" = a."playerId"
                  JOIN "FriendGroupMember" b ON b."groupId" = a."groupId"
                  JOIN "Player" pb ON pb."id" = b."playerId"
                 WHERE pa."userId" = ${session.user.id}::uuid AND pb."userId" = ${targetUser.id}::uuid
                   AND b."sharePaused" = false`;
            return Number(shared[0]?.n ?? 0) > 0;
        }
        return false;
    } catch (error) {
        console.error('Error checking profile visibility:', error);
        return false;
    }
}; 
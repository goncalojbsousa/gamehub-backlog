'use server'

import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { cookies } from 'next/headers';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { STEAM_LINK_COOKIE, readSteamLink } from '@/src/lib/auth/steam-link';
import { refuseBanned } from '@/src/lib/auth/active-user';


export async function POST() {
  const banned = await refuseBanned();
  if (banned) return banned;
  const cookieStore = await cookies();
  // Only a cookie this server signed for a signed-in user, less than 10 minutes ago.
  const targetUserId = readSteamLink(cookieStore.get(STEAM_LINK_COOKIE)?.value);
  const currentUserId = await getUserId();

  if (!currentUserId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  if (!targetUserId) {
    return NextResponse.json({ message: 'Missing link cookie' }, { status: 400 });
  }

  try {
    // Find steam account for the CURRENT session user (the one that just returned from Steam)
    const steamAccount = await prisma.account.findFirst({
      where: { userId: currentUserId, provider: 'steam' },
    });

    if (!steamAccount) {
      return NextResponse.json({ message: 'Steam account not found for current user' }, { status: 404 });
    }

    const steamId = steamAccount.providerAccountId;

    // Link steamId to target user and move account to target user
    await prisma.$transaction(async (tx) => {
      // Assign steamId to the target user
      await tx.user.update({ where: { id: targetUserId }, data: { steamId } });

      // Move account to the target user (upsert for safety)
      await tx.account.upsert({
        where: { provider_providerAccountId: { provider: 'steam', providerAccountId: steamId } },
        update: { userId: targetUserId },
        create: {
          userId: targetUserId,
          provider: 'steam',
          type: 'oauth',
          providerAccountId: steamId,
        },
      });

      // If current user is a steam-only synthetic account with no other providers and no email, delete it
      if (currentUserId !== targetUserId) {
        const otherAccounts = await tx.account.count({ where: { userId: currentUserId, NOT: { provider: 'steam' } } });
        const currentUser = await tx.user.findUnique({ where: { id: currentUserId }, select: { email: true } });
        if (otherAccounts === 0 && (!currentUser?.email || currentUser.email.endsWith('@steamcommunity.com'))) {
          // Remove the user (accounts pointing to it have been moved)
          await tx.user.delete({ where: { id: currentUserId } });
        }
      }
    });

    // Clear cookie
    const res = NextResponse.json({ success: true });
    res.cookies.delete(STEAM_LINK_COOKIE);
    return res;
  } catch (error) {
    console.error('Error completing Steam link:', error);
    return NextResponse.json({ message: 'Failed to complete Steam link' }, { status: 500 });
  }
}

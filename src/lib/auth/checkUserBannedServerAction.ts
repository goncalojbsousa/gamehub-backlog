'use server';

import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';


export async function checkUserBanned() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return { isBanned: false, error: 'Not authenticated' };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isBanned: true }
    });

    if (!user) {
      return { isBanned: false, error: 'User not found' };
    }

    return { isBanned: user.isBanned };
  } catch (error) {
    console.error('Error checking user ban status:', error);
    return { isBanned: false, error: 'Internal server error' };
  }
} 
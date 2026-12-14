'use server';

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { isPlayComboId, targetFromSearchParams, targetWhere } from '@/src/lib/gameTarget';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    // Get user ID from session
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract the target (IGDB id or arcade slug) from the URL
    const url = new URL(request.url);
    const target = targetFromSearchParams(url.searchParams);
    if (target && target.source === 'PLAYCOMBO' && !isPlayComboId(target.playComboId)) {
      return NextResponse.json({ error: 'Unknown game' }, { status: 404 });
    }
    if (!target) {
      return NextResponse.json({ error: 'gameId or playComboId parameter is missing or invalid' }, { status: 400 });
    }

    // Fetch user's review for the game
    const review = await prisma.review.findFirst({
      where: {
        userId: userId,
        ...targetWhere(target),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true
          }
        }
      }
    });

    return NextResponse.json(review || null, { status: 200 });
  } catch (error) {
    console.error('Error fetching user review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
} 
'use server';

import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { targetFromSearchParams, targetWhere } from '@/src/lib/gameTarget';
import { isPlayComboId } from '@/src/lib/gameTargetServer';
import { reviewViewer, visibleReviewWhere } from '@/src/lib/reviewVisibility';


export async function GET(request: Request) {
  try {
    // Extract the target (IGDB id or arcade slug) from the URL
    const url = new URL(request.url);
    const target = targetFromSearchParams(url.searchParams);
    if (target && target.source === 'PLAYCOMBO' && !(await isPlayComboId(target.playComboId))) {
      return NextResponse.json({ error: 'Unknown game' }, { status: 404 });
    }
    if (!target) {
      return NextResponse.json({ error: 'gameId or playComboId parameter is missing or invalid' }, { status: 400 });
    }

    // Reviews whose author kept them private are hidden from everyone except
    // the author themselves and administrators.
    const viewer = await reviewViewer();

    // Fetch reviews for the game
    const reviews = await prisma.review.findMany({
      where: { ...targetWhere(target), ...visibleReviewWhere(viewer) },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            isProfilePublic: true,
            areReviewsPublic: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(reviews, { status: 200 });
  } catch (error) {
    console.error('Error fetching game reviews:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 
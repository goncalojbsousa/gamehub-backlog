import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { isPlayComboId, targetFromSearchParams, targetWhere } from '@/src/lib/gameTarget';
import { reviewViewer, visibleReviewWhere } from '@/src/lib/reviewVisibility';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const target = targetFromSearchParams(url.searchParams);

    if (target && target.source === 'PLAYCOMBO' && !isPlayComboId(target.playComboId)) {

      return NextResponse.json({ error: 'Unknown game' }, { status: 404 });

    }

    if (!target) {
      return NextResponse.json({ error: 'gameId or playComboId is required' }, { status: 400 });
    }

    // The aggregate follows the same visibility rule as the list: a reviewer
    // who kept their reviews private still counts for themselves, but does not
    // appear in the public average.
    const viewer = await reviewViewer();

    // Get average rating and count of reviews
    const result = await prisma.review.aggregate({
      where: { ...targetWhere(target), ...visibleReviewWhere(viewer) },
      _avg: {
        rating: true
      },
      _count: {
        rating: true
      }
    });

    const averageRating = result._avg.rating || 0;
    const reviewCount = result._count.rating || 0;

    return NextResponse.json({
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      reviewCount,
      hasReviews: reviewCount > 0
    });
  } catch (error) {
    console.error('Error fetching game rating:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
} 
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { CATALOGUE_ROWS } from '@/src/lib/gameTarget';
import { gameLookup } from '@/src/lib/catalog/studio';
import { cardImageUrl } from '@/src/data/playcombo';
import { reviewViewer, visibleReviewWhere } from '@/src/lib/reviewVisibility';
import { canViewProfileOf } from '@/src/lib/auth/profile-visibility';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    // Optional params for initial views
    const gameStatus = searchParams.get('status') || 'Played';
    const gamePage = parseInt(searchParams.get('gamePage') || '1');
    const gameLimit = parseInt(searchParams.get('gameLimit') || '48');

    const reviewPage = parseInt(searchParams.get('reviewPage') || '1');
    const reviewLimit = parseInt(searchParams.get('reviewLimit') || '10');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    // Private and under-18 profiles: same rule as the page (QA 19/12/2026, API-2).
    if (!(await canViewProfileOf(userId))) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // 1) The independent reads run together: viewer (headers + one row), the
    // status counts, the status total and the page of rows. 'all' is a real
    // filter value, not a missing one: the profile opens on a count of *every*
    // tracked game, so the grid behind it has to be able to ask for every
    // tracked game - without it the query filtered on the literal string "all"
    // and returned nothing, i.e. the page showed "Game (6)" above an empty grid.
    // Only the review pair has to wait for the viewer.
    const [viewer, statusGroups, totalGamesForStatus, userGameStatuses] = await Promise.all([
      reviewViewer(),
      prisma.userGameStatus.groupBy({
        by: ['status'],
        where: { userId, ...CATALOGUE_ROWS },
        _count: { status: true },
      }),
      prisma.userGameStatus.count({
        where: { userId, ...CATALOGUE_ROWS, ...(gameStatus === 'all' ? {} : { status: gameStatus }) },
      }),
      prisma.userGameStatus.findMany({
        where: { userId, ...CATALOGUE_ROWS, ...(gameStatus === 'all' ? {} : { status: gameStatus }) },
        select: { playComboId: true, status: true },
        skip: (gamePage - 1) * gameLimit,
        take: gameLimit,
      }),
    ]);

    const statusCounts: Record<string, number> = {};
    statusGroups.forEach(g => { statusCounts[g.status] = g._count.status; });

    // 2) Reviews: both queries need the viewer, so they share one wave.
    const reviewWhere = { userId, ...CATALOGUE_ROWS, ...visibleReviewWhere(viewer) };
    const [totalReviews, reviews] = await Promise.all([
      prisma.review.count({ where: reviewWhere }),
      prisma.review.findMany({
        where: reviewWhere,
        orderBy: { [sortBy]: sortOrder },
        skip: (reviewPage - 1) * reviewLimit,
        take: reviewLimit,
        include: {
          user: { select: { id: true, name: true, username: true, image: true, areReviewsPublic: true } },
        },
      }),
    ]);

    // 3) Compose response. Each row carries a `playComboGame` payload, so the
    // client can render its card without a second request.
    const games = await gameLookup();
    const combinedGames = userGameStatuses.map(s => {
      const arcade = s.playComboId ? games.get(s.playComboId) : undefined;
      return {
        ...s,
        playComboGame: arcade
          ? {
              id: arcade.id,
              title: arcade.title,
              image: cardImageUrl(arcade.image, 320),
              category: arcade.category,
              url: arcade.url,
              description: arcade.description,
            }
          : null,
      };
    });

    return NextResponse.json({
      statusCounts,
      games: {
        items: combinedGames,
        pagination: {
          currentPage: gamePage,
          totalPages: Math.ceil(totalGamesForStatus / gameLimit),
          totalItems: totalGamesForStatus,
        },
        selectedStatus: gameStatus,
      },
      reviews: {
        items: reviews,
        pagination: {
          currentPage: reviewPage,
          totalPages: Math.ceil(totalReviews / reviewLimit),
          totalReviews,
          hasNextPage: reviewPage < Math.ceil(totalReviews / reviewLimit),
          hasPreviousPage: reviewPage > 1,
        },
        sortBy,
        sortOrder,
      },
    });
  } catch (error) {
    console.error('Error in getInitialData:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

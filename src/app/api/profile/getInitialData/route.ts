import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { fetchGameDetailsByIds } from '@/src/services/igdbServices/getGameByIds';
import { getPlayComboGame } from '@/src/data/playcombo-games';
import { cardImageUrl } from '@/src/data/playcombo';
import { reviewViewer, visibleReviewWhere } from '@/src/lib/reviewVisibility';

const prisma = new PrismaClient();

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

    // 1) Fetch counts for user game statuses (to build sidebar and auto-select category)
    const statusGroups = await prisma.userGameStatus.groupBy({
      by: ['status'],
      where: { userId },
      _count: { status: true },
    });

    const statusCounts: Record<string, number> = {};
    statusGroups.forEach(g => { statusCounts[g.status] = g._count.status; });

    // 2) Fetch paginated user games for the selected status (only ids/progress/status)
    //
    // 'all' is a real filter value, not a missing one: the profile opens on a
    // count of *every* tracked game, so the grid behind it has to be able to ask
    // for every tracked game. Without this the query filtered on the literal
    // string "all" and returned nothing, i.e. the page showed "Game (6)" above
    // an empty grid.
    const gameSkip = (gamePage - 1) * gameLimit;
    const statusFilter = gameStatus === 'all' ? {} : { status: gameStatus };

    const totalGamesForStatus = await prisma.userGameStatus.count({
      where: { userId, ...statusFilter },
    });

    const userGameStatuses = await prisma.userGameStatus.findMany({
      where: { userId, ...statusFilter },
      select: { gameId: true, playComboId: true, source: true, status: true },
      skip: gameSkip,
      take: gameLimit,
    });

    // 3) Fetch paginated user reviews
    const reviewSkip = (reviewPage - 1) * reviewLimit;

    const viewer = await reviewViewer();
    const reviewWhere = { userId, ...visibleReviewWhere(viewer) };

    const totalReviews = await prisma.review.count({ where: reviewWhere });

    const reviews = await prisma.review.findMany({
      where: reviewWhere,
      orderBy: { [sortBy]: sortOrder },
      skip: reviewSkip,
      take: reviewLimit,
      include: {
        user: { select: { id: true, name: true, username: true, image: true, areReviewsPublic: true } },
      },
    });

    // 4) Build the union of *IGDB* game ids. Arcade rows have no IGDB id and are
    // resolved from the static catalogue instead of a network call.
    const gameIdsSet = new Set<number>();
    userGameStatuses.forEach(g => { if (g.gameId !== null) gameIdsSet.add(g.gameId); });
    reviews.forEach(r => { if (r.gameId !== null) gameIdsSet.add(r.gameId); });

    const gameIds = Array.from(gameIdsSet);

    // 5) Single IGDB request for all needed games
    const gameDetails = gameIds.length > 0
      ? await fetchGameDetailsByIds(gameIds)
      : [];

    // Map details for fast lookup
    const detailsById: Record<number, any> = {};
    for (const g of gameDetails) {
      detailsById[g.id] = g;
    }

    // 6) Compose response. Arcade rows carry a `playComboGame` payload shaped
    // like the fields the profile grid reads, so the client can render them with
    // the arcade card without a second request.
    const combinedGames = userGameStatuses.map(s => {
      if (s.source === 'PLAYCOMBO') {
        const arcade = s.playComboId ? getPlayComboGame(s.playComboId) : undefined;
        return {
          ...s,
          gameDetails: null,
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
      }
      return {
        ...s,
        gameDetails: s.gameId !== null ? detailsById[s.gameId] || null : null,
        playComboGame: null,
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
      gameDetailsById: detailsById,
    });
  } catch (error) {
    console.error('Error in getInitialData:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

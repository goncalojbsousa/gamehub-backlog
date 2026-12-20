import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { checkRateLimit } from '@/src/utils/rateLimit';
import { headers } from 'next/headers';
import { z } from 'zod';
import { fetchGameDetailsByIds } from '@/src/services/igdbServices/getGameByIds';
import { gameLookup } from '@/src/lib/catalog/studio';
import { cardImageUrl } from '@/src/data/playcombo';
import { canViewProfileOf } from '@/src/lib/auth/profile-visibility';


export async function GET(request: Request) {
    // GET CLIENT IP
    const headersList = await headers();
    const clientIp = headersList.get('x-forwarded-for') || 'unknown';

    if (typeof clientIp !== 'string' || clientIp === 'unknown') {
        return NextResponse.json({ message: 'Access temporarily blocked. Try again later.' }, { status: 403 });
    }

    if (!(await checkRateLimit(clientIp))) {
        return NextResponse.json({ message: 'Limit rate exceeded. Try again later.' }, { status: 429 });
    }

    // EXTRACT PARAMETERS FROM URL
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const status = url.searchParams.get('status');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = 48;

    // VALIDATE PARAMETERS
    const paramsSchema = z.object({
        userId: z.string().uuid(),
        status: z.string(),
        page: z.number().int().positive(),
    });

    try {
        paramsSchema.parse({ userId, status, page });
    } catch (error) {
        return NextResponse.json({ message: 'Invalid parameters' }, { status: 400 });
    }

    // Private and under-18 profiles: same rule as the page (QA 19/12/2026, API-2).
    if (!(await canViewProfileOf(userId))) {
        return NextResponse.json({ message: 'Profile not found' }, { status: 404 });
    }

    try {
        const skip = (page - 1) * limit;

        // 'all' means no status predicate. It has to be handled here as well as
        // in getInitialData: the profile switches between the two endpoints when
        // the visitor changes the filter, so a filter one route understands and
        // the other does not produces a grid that empties on the second click.
        const statusFilter = status === 'all' ? {} : { status: status! };

        // First, check if user has any games with this status
        const totalCount = await prisma.userGameStatus.count({
            where: {
                userId: userId!,
                ...statusFilter,
            },
        });

        // If no games found, return empty result immediately
        if (totalCount === 0) {
            return NextResponse.json({
                games: [],
                totalPages: 0,
                currentPage: page,
            }, { status: 200 });
        }

        const userGameStatuses = await prisma.userGameStatus.findMany({
            where: {
                userId: userId!,
                ...statusFilter,
            },
            select: {
                gameId: true,
                playComboId: true,
                source: true,
                status: true,
            },
            skip: skip,
            take: limit,
        });

        const gameIds = userGameStatuses
            .map(status => status.gameId)
            .filter((id): id is number => id !== null);
        
        // Only fetch game details if there are games to fetch
        let gameDetails: any[] = [];
        if (gameIds.length > 0) {
            gameDetails = await fetchGameDetailsByIds(gameIds);
        }

        const games = await gameLookup();
        const combinedData = userGameStatuses.map((status) => {
            if (status.source === 'PLAYCOMBO') {
                const arcade = status.playComboId ? games.get(status.playComboId) : undefined;
                return {
                    ...status,
                    gameDetails: null,
                    playComboGame: arcade
                        ? {
                            id: arcade.id,
                            title: arcade.title,
                            image: cardImageUrl(arcade.image, 320),
                            category: arcade.category,
                        }
                        : null,
                };
            }
            return {
                ...status,
                gameDetails: gameDetails.find((game: any) => game.id === status.gameId) || null,
                playComboGame: null,
            };
        });

        return NextResponse.json({
            games: combinedData,
            totalPages: Math.ceil(totalCount / limit),
            currentPage: page,
        }, { status: 200 });
    } catch (error) {
        console.error('Error fetching user game statuses or game details:', error);
        return NextResponse.json({ message: 'Internal server error', error: (error as Error).message }, { status: 500 });
    }

}
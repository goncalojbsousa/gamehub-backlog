import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { canViewProfileOf } from '@/src/lib/auth/profile-visibility';
import { CATALOGUE_ROWS } from '@/src/lib/gameTarget';
import { checkRateLimit } from '@/src/utils/rateLimit';
import { headers } from 'next/headers';
import { z } from 'zod';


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

    // VALIDATE PARAMETERS
    const paramsSchema = z.object({
        userId: z.string().uuid(),
    });

    try {
        paramsSchema.parse({ userId });
    } catch (error) {
        return NextResponse.json({ message: 'Invalid parameters' }, { status: 400 });
    }

    // Private and under-18 profiles: same rule as the page and its other APIs (API-2, API-17).
    if (!(await canViewProfileOf(userId))) {
        return NextResponse.json({ message: 'Profile not found' }, { status: 404 });
    }

    try {
        // Check if user has any games in any status
        const totalCount = await prisma.userGameStatus.count({
            where: {
                userId: userId!,
                ...CATALOGUE_ROWS
            },
        });

        // Get count by status for better UX
        const statusCounts = await prisma.userGameStatus.groupBy({
            by: ['status'],
            where: {
                userId: userId!,
                ...CATALOGUE_ROWS
            },
            _count: {
                status: true
            }
        });

        const statusCountMap = statusCounts.reduce((acc, item) => {
            acc[item.status] = item._count.status;
            return acc;
        }, {} as Record<string, number>);

        return NextResponse.json({
            hasGames: totalCount > 0,
            totalGames: totalCount,
            statusCounts: statusCountMap
        }, { status: 200 });
    } catch (error) {
        console.error('Error checking user games:', error);
        return NextResponse.json({ message: 'Internal server error', error: (error as Error).message }, { status: 500 });
    }
} 
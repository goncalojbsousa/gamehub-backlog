import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { CATALOGUE_ROWS } from '@/src/lib/gameTarget';
import { reviewViewer, visibleReviewWhere } from '@/src/lib/reviewVisibility';


export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json(
                { error: 'User ID is required' },
                { status: 400 }
            );
        }

        const viewer = await reviewViewer();
        const reviewCount = await prisma.review.count({
            where: { userId: userId, ...CATALOGUE_ROWS, ...visibleReviewWhere(viewer) }
        });

        return NextResponse.json({ count: reviewCount });

    } catch (error) {
        console.error('Error counting user reviews:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
} 
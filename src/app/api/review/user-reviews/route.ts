import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { CATALOGUE_ROWS } from '@/src/lib/gameTarget';
import { reviewViewer, visibleReviewWhere } from '@/src/lib/reviewVisibility';


export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const sortBy = searchParams.get('sortBy') || 'createdAt';
        const sortOrder = searchParams.get('sortOrder') || 'desc';

        if (!userId) {
            return NextResponse.json(
                { error: 'User ID is required' },
                { status: 400 }
            );
        }

        // Validate pagination parameters
        if (page < 1 || limit < 1 || limit > 50) {
            return NextResponse.json(
                { error: 'Invalid pagination parameters' },
                { status: 400 }
            );
        }

        // Validate sort parameters
        const validSortFields = ['createdAt', 'updatedAt', 'rating'];
        const validSortOrders = ['asc', 'desc'];
        
        if (!validSortFields.includes(sortBy) || !validSortOrders.includes(sortOrder)) {
            return NextResponse.json(
                { error: 'Invalid sort parameters' },
                { status: 400 }
            );
        }

        const offset = (page - 1) * limit;

        // Private reviews (areReviewsPublic = false) stay visible to their
        // author and to admins only, so the count and the page agree on what
        // the viewer may actually see.
        const viewer = await reviewViewer();
        const where = { userId, ...CATALOGUE_ROWS, ...visibleReviewWhere(viewer) };

        // Get total count of reviews for pagination
        const totalReviews = await prisma.review.count({ where });

        // Get reviews with pagination and sorting
        const primaryOrder: any = { [sortBy]: sortOrder };
        // Deterministic tie-breaker: when sorting by rating, use createdAt desc as secondary.
        // For date fields, fall back to id desc to keep consistent ordering.
        const secondaryOrder: any = sortBy === 'rating' ? { createdAt: 'desc' } : { id: 'desc' };

        const reviews = await prisma.review.findMany({
            where,
            orderBy: [primaryOrder, secondaryOrder],
            skip: offset,
            take: limit,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        image: true,
                        areReviewsPublic: true
                    }
                }
            }
        });

        const totalPages = Math.ceil(totalReviews / limit);

        return NextResponse.json({
            reviews,
            pagination: {
                currentPage: page,
                totalPages,
                totalReviews,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        console.error('Error fetching user reviews:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
} 
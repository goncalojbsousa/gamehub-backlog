import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { CATALOGUE_ROWS } from '@/src/lib/gameTarget';
import { auth } from '@/src/lib/auth/authConfig';


export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // The first of this month, 00:00 in Vietnam, as every other report counts.
    const firstDayOfMonth = new Date(`${vnDay().slice(0, 7)}-01T00:00:00+07:00`);

    // Get all statistics in parallel
    const [
      totalUsers,
      bannedUsers,
      totalReviews,
      totalGames,
      averageRating,
      reviewsThisMonth,
      usersThisMonth
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isBanned: true } }),
      prisma.review.count({ where: CATALOGUE_ROWS }),
      prisma.userGameStatus.groupBy({
        by: ['playComboId'],
        where: CATALOGUE_ROWS,
        _count: { playComboId: true }
      }),
      prisma.review.aggregate({
        where: CATALOGUE_ROWS,
        _avg: { rating: true }
      }),
      prisma.review.count({
        where: { ...CATALOGUE_ROWS, createdAt: { gte: firstDayOfMonth } }
      }),
      prisma.user.count({
        where: { createdAt: { gte: firstDayOfMonth } }
      })
    ]);

    const stats = {
      totalUsers,
      bannedUsers,
      activeUsers: totalUsers - bannedUsers,
      totalReviews,
      totalGames: totalGames.length,
      averageRating: averageRating._avg.rating || 0,
      reviewsThisMonth,
      usersThisMonth
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 
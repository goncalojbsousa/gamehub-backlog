import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { CATALOGUE_ROWS } from '@/src/lib/gameTarget';
import { gameLookup } from '@/src/lib/catalog/studio';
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

    // Get all reviews with user and game information
    const rows = await prisma.review.findMany({
      where: CATALOGUE_ROWS,
      select: {
        id: true,
        content: true,
        rating: true,
        isEdited: true,
        createdAt: true,
        updatedAt: true,
        playComboId: true,
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            isBanned: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // The game's name comes from the catalogue; a game that left it keeps its slug.
    const games = await gameLookup();
    const reviews = rows.map((r) => ({ ...r, gameTitle: (r.playComboId && games.get(r.playComboId)?.title) || null }));

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 
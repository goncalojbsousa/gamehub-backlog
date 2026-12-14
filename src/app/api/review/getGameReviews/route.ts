'use server';

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { targetFromSearchParams, targetWhere } from '@/src/lib/gameTarget';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    // Extract the target (IGDB id or arcade slug) from the URL
    const url = new URL(request.url);
    const target = targetFromSearchParams(url.searchParams);
    if (!target) {
      return NextResponse.json({ error: 'gameId or playComboId parameter is missing or invalid' }, { status: 400 });
    }

    // Fetch reviews for the game
    const reviews = await prisma.review.findMany({
      where: targetWhere(target),
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            isProfilePublic: true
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
  } finally {
    await prisma.$disconnect();
  }
} 
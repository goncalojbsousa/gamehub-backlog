'use server';

import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { z } from 'zod';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { validateReviewContent } from '@/src/utils/sanitizeReview';
import { ERROR_KEYS, reviewContentErrorCode } from '@/src/constants/errorCodes';
import { targetFrom, targetData } from '@/src/lib/gameTarget';
import { isPlayComboId } from '@/src/lib/gameTargetServer';
import { recordEvent } from '@/src/lib/gamification/award';
import { refuseBanned } from '@/src/lib/auth/active-user';

// Initialize Prisma client for database operations

/**
 * Input validation schema for review creation
 * Ensures data integrity and prevents malicious input
 */
const createReviewSchema = z
  .object({
    gameId: z.number().int().positive().optional(), // IGDB id
    playComboId: z.string().max(64).optional(), // arcade slug
    rating: z.number().int().min(1).max(5), // Rating must be between 1-5
    content: z.string().max(2000, "Review content cannot exceed 2000 characters").optional() // Optional review text
  })
  .refine((value) => (value.gameId === undefined) !== (value.playComboId === undefined), {
    message: 'Exactly one of gameId or playComboId is required',
  });

/**
 * POST endpoint for creating new game reviews
 * Allows authenticated users to submit reviews and ratings for games
 * 
 * @param request - The incoming HTTP request containing review data
 * @returns JSON response with created review or error message
 */
export async function POST(request: Request) {
  const banned = await refuseBanned();
  if (banned) return banned;
  try {
    // Verify user authentication and get user ID
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized', code: ERROR_KEYS.UNAUTHORIZED }, { status: 401 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createReviewSchema.parse(body);

    // Arcade slugs are validated against the shipped catalogue, so a review can
    // only ever land on a game the arcade can actually render.
    const target = targetFrom(validatedData);
    if (!target || (target.source === 'PLAYCOMBO' && !(await isPlayComboId(target.playComboId)))) {
      return NextResponse.json({ error: 'Unknown game', code: ERROR_KEYS.VALIDATION }, { status: 400 });
    }

    // Validate and sanitize review content if provided
    if (validatedData.content) {
      const validation = validateReviewContent(validatedData.content);
      if (!validation.isValid) {
        return NextResponse.json({ 
          error: 'Invalid review content',
          code: ERROR_KEYS[reviewContentErrorCode(validation.errors)],
          details: validation.errors 
        }, { status: 400 });
      }
      validatedData.content = validation.sanitizedContent;
    }

    // Check if user already has a review for this game
    // Prevents duplicate reviews from the same user. Arcade rows have no
    // generated composite key, so they are matched with a findFirst on the slug.
    const existingReview =
      target.source === 'IGDB'
        ? await prisma.review.findUnique({
            where: { userId_gameId: { userId: userId, gameId: target.gameId } },
          })
        : await prisma.review.findFirst({
            where: { userId: userId, playComboId: target.playComboId },
            select: { id: true },
          });

    if (existingReview) {
      return NextResponse.json({ error: 'User already has a review for this game', code: ERROR_KEYS.REVIEW_EXISTS }, { status: 409 });
    }

    // Create the new review in the database
    const review = await prisma.review.create({
      data: {
        userId: userId,
        ...targetData(target),
        rating: validatedData.rating,
        content: validatedData.content
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true
          }
        }
      }
    });

    // XP/HP: a review that was just persisted is a verified REVIEW_CREATED
    // event (once per game, enforced by the ledger's idempotency key).
    try {
      await recordEvent({ userId, type: 'REVIEW_CREATED', target });
    } catch (awardError) {
      console.error('Gamification award failed (review still saved):', awardError);
    }

    // Return successful response with created review data
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    // Handle validation errors from Zod
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', code: ERROR_KEYS.VALIDATION, details: error.issues }, { status: 400 });
    }
    
    // Handle unexpected errors
    console.error('Error creating review:', error);
    return NextResponse.json({ error: 'Internal Server Error', code: ERROR_KEYS.GENERIC }, { status: 500 });
  }
} 
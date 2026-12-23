'use server'

import { prisma } from '@/src/lib/prisma';
import { redirect } from 'next/navigation';
import { playPath } from '@/src/data/own-games';

interface Props {
  params: Promise<{ id: string }>
}


export default async function AdminReviewRedirect({ params }: Props) {
  const { id } = await params;
  const reviewId = Number(id);
  if (!reviewId || Number.isNaN(reviewId)) {
    redirect('/admin');
  }

  // Reviews of the PC/console games that left the product have no page to open.
  const review = await prisma.review.findUnique({ where: { id: reviewId }, select: { playComboId: true } });
  if (!review?.playComboId) {
    redirect('/admin');
  }

  // Deep link to the review on the game's page
  redirect(`${playPath(review.playComboId)}#review-${reviewId}`);
}

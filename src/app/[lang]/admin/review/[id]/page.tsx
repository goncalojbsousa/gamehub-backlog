'use server'

import { prisma } from '@/src/lib/prisma';
import { auth } from '@/src/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { playPath } from '@/src/data/own-game-paths';

interface Props {
  params: Promise<{ id: string }>
}


export default async function AdminReviewRedirect({ params }: Props) {
  const { id } = await params;
  // Admins only, as every page under /admin: a private review must not tell which game it is about.
  const session = await auth();
  if (!session?.user?.id) redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(`/admin/review/${id}`)}`);
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (user?.role !== 'ADMIN') redirect('/');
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

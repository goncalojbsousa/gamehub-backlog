import { notFound } from 'next/navigation';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { ReviewSecurityTest } from '@/src/components/review-security-test';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';

/** Internal check of the review sanitizer: admins only, a 404 for everyone else. */
export default async function SecurityTestPage() {
  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } })
    : null;
  if (user?.role !== 'ADMIN') notFound();

  return (
    <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-color_text mb-8">Review Security Testing</h1>
          <p className="text-color_text_sec mb-8">
            This page tests the security measures implemented for review content. 
            It demonstrates how malicious content is filtered and safe content is preserved.
          </p>
          
          <ReviewSecurityTest />
        </div>
      </div>
      
      <div className="mt-16">
        <Footer />
      </div>
    </main>
  );
} 
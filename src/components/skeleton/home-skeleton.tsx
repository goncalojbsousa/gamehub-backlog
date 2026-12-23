import React from 'react';
import { Navbar } from "@/src/components/navbar/navbar";
import { Footer } from "@/src/components/footer";
import { GameSectionSkeleton } from './game-section-skeleton';

export const HomeSkeleton: React.FC = () => {
  const mainStyle = {
    backgroundImage: `
        linear-gradient(to bottom, var(--gradient-start), var(--background)),
        url(/login-bg.webp)
    `,
    backgroundSize: '100% 1200px',
    backgroundPosition: 'center top',
    backgroundRepeat: 'no-repeat',
    backgroundColor: 'var(--background)',
  };

  return (
    <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen bg-background" style={mainStyle}>
      <Navbar />

      {/* The homepage no longer has a text hero (it moved to /about), so the
          fallback opens on the game shelves directly. A short heading bar keeps
          the layout stable while the arcade shelf paints. */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <div className="mb-8 rounded-xl border border-border_detail bg-color_sec p-6 shadow-lg">
            <div className="h-8 w-64 animate-pulse rounded bg-color_main" />
          </div>
        </div>
      </div>

      {/* Content Sections Skeleton */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          {/* Trending Now Section */}
          <GameSectionSkeleton cardCount={6} />
          
          {/* Best-of-the-year shelf */}
          <GameSectionSkeleton cardCount={6} />
          
          {/* Recently Released Section */}
          <GameSectionSkeleton cardCount={6} />
          
          {/* Coming Soon Section */}
          <GameSectionSkeleton cardCount={6} />
        </div>
      </div>

      <div className="mt-16">
        <Footer news={null} />
      </div>
    </main>
  );
}; 
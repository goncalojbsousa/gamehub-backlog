'use client'

import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import { useLanguage } from "@/src/context/languageContext";
import { FiLock } from 'react-icons/fi';
import Link from '@/src/components/locale-link';

/**
 * PrivateProfilePage component - Displays private profile message
 * Shows a user-friendly message when attempting to view a private profile
 * Uses the same background styling as the home page for consistency
 * 
 * @returns JSX element representing the private profile page
 */
export const PrivateProfilePage = () => {
  const { t } = useLanguage();

  // Background style similar to home page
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
    <div className="min-h-screen flex flex-col">
      <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative flex-1 bg-background" style={mainStyle}>
        {/* Navigation bar */}
        <Navbar />
        
        {/* Main content container */}
        <div className="relative z-10 flex-1">
          <div className="container mx-auto px-4 lg:px-8 py-8">
            <div className="max-w-2xl mx-auto text-center">
              {/* Private profile message card */}
              <div className="bg-color_sec rounded-xl p-8 shadow-lg border border-border_detail animate-slide-in-up">
                <div className="mb-4 text-color_icons"><FiLock className="w-16 h-16" /></div>
                <h1 className="text-2xl font-bold text-color_text mb-4">{t('errors.privateProfileTitle')}</h1>
                <p className="text-color_text_sec">
                  {t('errors.privateProfileText')}
                </p>
                <Link
                  href="/"
                  className="mt-6 inline-flex items-center justify-center rounded-lg bg-color_reverse_sec px-5 py-3 font-medium text-color_main transition hover:bg-color_reverse"
                >
                  {t('error.home')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}; 
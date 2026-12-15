'use client';

import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import { Logo } from "@/src/components/svg/logo";
import { useLanguage } from "@/src/context/languageContext";
import type { TranslationKey } from "@/src/constants/translations";
import Link from "next/link";

const REASONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/**
 * AboutPage component - Displays information about the Game9K platform
 * Provides users with details about the application's mission, features, and community
 * Includes sections for mission statement, community information, features overview, and contact details
 * 
 * @returns JSX element representing the complete about page
 */
export const AboutPage: React.FC = () => {
    const { t } = useLanguage();

    // Background styling with gradient overlay and background image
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
        <main className="transition-colors duration-200 pt-16 relative min-h-screen bg-background" style={mainStyle}>
            {/* Navigation bar */}
            <Navbar />
            
            {/* Background Pattern - Decorative overlay */}
            <div className="absolute inset-0 opacity-5">
            </div>

            {/* Main content container */}
            <div className="relative z-10">
                {/* Hero Section - Main heading and introduction */}
                <div className="relative bg-gradient-to-b from-black/20 to-transparent">
                    <div className="container mx-auto px-4 lg:px-8 py-12">
                        <div className="max-w-4xl mx-auto text-center">
                            {/* Logo and title with animation */}
                            <div className="flex items-center justify-center mb-6 animate-on-load animate-slide-in-up">
                                <Logo className="fill-color_icons mr-4 h-11 w-auto shrink-0" />
                                <h1 className="text-4xl lg:text-5xl font-bold text-color_text leading-tight">
                                    {t('about.title')}
                                </h1>
                            </div>
                            {/* Subtitle with delayed animation */}
                            <p className="text-xl text-color_text_sec leading-relaxed max-w-3xl mx-auto animate-on-load animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
                                {t('about.subtitle')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* F3: the old "to-do list" introduction is gone; one way in. */}
                <div className="container mx-auto px-4 lg:px-8 pt-4 text-center">
                    <Link
                        href="/play"
                        className="inline-flex items-center justify-center rounded-lg bg-color_reverse_sec px-8 py-3 text-lg font-semibold text-color_main transition hover:bg-color_reverse"
                    >
                        {t('play.nav')}
                    </Link>
                </div>

                {/* Content Sections - Main information blocks */}
                <div className="container mx-auto px-4 lg:px-8 py-8">
                    <div className="max-w-4xl mx-auto space-y-12">
                        
                        {/* Mission Section - Platform purpose and goals */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-on-load animate-slide-in-up" style={{ animationDelay: '0.4s' }}>
                            <h2 className="text-3xl font-bold text-color_text mb-6">{t('about.missionTitle')}</h2>
                            <div className="space-y-4 text-color_text">
                                <p className="text-lg leading-relaxed">
                                    {t('about.missionP1')}
                                </p>
                                <p className="leading-relaxed">
                                    {t('about.missionP2')}
                                </p>
                            </div>
                        </div>

                        {/* F3: ten reasons, each one something the product already does. */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-on-load animate-slide-in-up" style={{ animationDelay: '0.6s' }}>
                            <h2 className="text-3xl font-bold text-color_text mb-6">{t('about.reasonsTitle')}</h2>
                            <ol className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {REASONS.map((n) => (
                                    <li key={n} className="flex gap-4">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-color_reverse_sec font-bold text-color_main">
                                            {n}
                                        </span>
                                        <div>
                                            <h3 className="text-lg font-semibold text-color_text">{t(`about.reason${n}Title` as TranslationKey)}</h3>
                                            <p className="mt-1 text-color_text_sec leading-relaxed">{t(`about.reason${n}Text` as TranslationKey)}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>

                        {/* Future Section - Development roadmap and vision */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-on-load animate-slide-in-up" style={{ animationDelay: '1s' }}>
                            <h2 className="text-3xl font-bold text-color_text mb-6">{t('about.futureTitle')}</h2>
                            <div className="space-y-4 text-color_text">
                                <p className="text-lg leading-relaxed">
                                    {t('about.futureP1')}
                                </p>
                                <p className="leading-relaxed">
                                    {t('about.futureP2')}{' '}
                                    <Link href="/roadmap" className="font-medium underline underline-offset-2">/roadmap</Link>
                                </p>
                            </div>
                        </div>

                        {/* Contact Section - User feedback and communication */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-on-load animate-slide-in-up" style={{ animationDelay: '1.2s' }}>
                            <h2 className="text-3xl font-bold text-color_text mb-6">{t('about.contactTitle')}</h2>
                            <div className="text-center space-y-4">
                                <p className="text-color_text_sec leading-relaxed">
                                    {t('about.contactText')}
                                </p>
                                {/* Contact button with email link */}
                                <a 
                                    href="mailto:admin@game9k.com" 
                                    className="inline-block bg-blue-600 text-white dark:bg-blue-400 dark:text-background px-8 py-3 rounded-lg font-medium hover:bg-blue-700 dark:hover:bg-blue-500 transition duration-200 hover:shadow-lg hover:-translate-y-0.5 transform"
                                >
                                    {t('about.contactButton')}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer component */}
            <Footer />
        </main>
    );
}
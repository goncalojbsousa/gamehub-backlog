'use client';

import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import { Manifesto } from "@/src/components/manifesto";
import { useLanguage } from "@/src/context/languageContext";
import type { TranslationKey } from "@/src/constants/translations";
import Link from "@/src/components/locale-link";
import { figure, overFigure } from "@/src/lib/shelves/shelf-figure";
import { useAboutCopy } from "./copy";
import { REASON_IDS } from "./reason-ids";

const REASONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;


/**
 * AboutPage component - Displays information about the Game9K platform
 * Provides users with details about the application's mission, features, and community
 * Ten reasons for players, ways on for parents and studios, a section for investors, contact details
 * 
 * `games`: games on the shelves now. `library`: every game that opens, the figure the owner fixed.
 * @returns JSX element representing the complete about page
 */
export const AboutPage: React.FC<{ games: number; library: number }> = ({ games, library }) => {
    const { t, locale } = useLanguage();
    const c = useAboutCopy();
    const figures = { games: figure(library, locale), shelf: figure(overFigure(games), locale) };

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
        <main className="transition-colors duration-200 pt-16 sm:pt-32 lg:pt-16 relative min-h-screen bg-background" style={mainStyle}>
            {/* Navigation bar */}
            <Navbar />
            
            {/* Background Pattern - Decorative overlay */}
            <div className="absolute inset-0 opacity-5">
            </div>

            {/* Main content container */}
            <div className="relative z-10">
                {/* The Game9K mission, above everything else on this page. */}
                <Manifesto variant="hero" />

                {/* Owner 17/12/2026: no title or subtitle block under the manifesto; the heading stays for screen readers. */}
                <h1 className="sr-only">{t('about.title')}</h1>

                {/* F3: one way in - the manifesto's "Một chạm là chơi" button above. */}

                {/* Content Sections - Main information blocks */}
                <div className="container mx-auto px-4 lg:px-8 py-8">
                    <div className="max-w-4xl mx-auto space-y-12">
                        
                        {/* F3: ten reasons, each one something the product already does. */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-5 sm:p-8 animate-slide-in-up">
                            <h2 className="text-2xl sm:text-3xl font-bold text-color_text mb-6">{t('about.reasonsTitle')}</h2>
                            <ol className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {REASONS.map((n) => (
                                    <li key={n} id={(REASON_IDS as Partial<Record<number, string>>)[n]} className="flex scroll-mt-24 gap-4 sm:scroll-mt-36 lg:scroll-mt-24">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-color_reverse_sec font-bold text-color_main">
                                            {n}
                                        </span>
                                        <div>
                                            <h3 className="text-lg font-semibold text-color_text">{t(`about.reason${n}Title` as TranslationKey)}</h3>
                                            <p className="mt-1 text-color_text_sec leading-relaxed">{t(`about.reason${n}Text` as TranslationKey, figures)}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>

                        {/* Three readers, three next steps. */}
                        <div className="flex flex-wrap justify-center gap-3">
                            <Link href="/play" className="rounded-lg bg-color_accent px-5 py-3 font-semibold text-white dark:text-background hover:opacity-90">{t('play.nav')}</Link>
                            <Link href="/parents" className="rounded-lg border border-border_detail bg-color_sec px-5 py-3 font-semibold text-color_text hover:bg-color_hover">{t('footer.forParents')}</Link>
                            <Link href="/studio" className="rounded-lg border border-border_detail bg-color_sec px-5 py-3 font-semibold text-color_text hover:bg-color_hover">{t('footer.forStudios')}</Link>
                        </div>

                        <section id="investors" aria-labelledby="ab-invest" className="rounded-xl border border-border_detail bg-color_sec p-5 sm:p-8">
                            <h2 id="ab-invest" className="mb-4 text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h2>
                            <dl className="grid gap-6 md:grid-cols-2">
                                {c.points.map(([name, text]) => (
                                    <div key={name}>
                                        <dt className="text-lg font-semibold text-color_text">{name}</dt>
                                        <dd className="mt-1 leading-relaxed text-color_text_sec">{text.replace('{count}', games.toLocaleString(locale))}</dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="mt-6 text-sm text-color_text_sec">
                                {c.note}{' '}
                                <Link href="/launchpad" className="text-color_accent underline">{t('footer.launchpad')}</Link>{' · '}
                                <Link href="/roadmap" className="text-color_accent underline">{t('footer.roadmap')}</Link>{' · '}
                                <Link href="/support" className="text-color_accent underline">{t('footer.support')}</Link>
                            </p>
                        </section>

                        {/* Contact Section - User feedback and communication */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-slide-in-up">
                            <h2 className="text-3xl font-bold text-color_text mb-6">{t('about.contactTitle')}</h2>
                            <div className="text-center space-y-4">
                                <p className="text-color_text_sec leading-relaxed">
                                    {t('about.contactText')}
                                </p>
                                {/* Contact: email, or Góp ý without an account */}
                                <div className="flex flex-wrap justify-center gap-3">
                                <a 
                                    href="mailto:admin@game9k.com" 
                                    className="inline-block bg-blue-600 text-white dark:bg-blue-400 dark:text-background px-8 py-3 rounded-lg font-medium hover:bg-blue-700 dark:hover:bg-blue-500 transition duration-200 hover:shadow-lg hover:-translate-y-0.5 transform"
                                >
                                    {t('about.contactButton')}
                                </a>
                                <Link
                                    href="/feedback?from=%2Fabout"
                                    className="inline-block rounded-lg border border-border_detail px-8 py-3 font-medium text-color_text transition duration-200 hover:bg-color_hover"
                                >
                                    {t('about.feedbackButton')}
                                </Link>
                                </div>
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
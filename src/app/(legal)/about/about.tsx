'use client';

import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import { Logo } from "@/src/components/svg/logo";
import { useLanguage } from "@/src/context/languageContext";
import type { TranslationKey } from "@/src/constants/translations";
import Link from "next/link";

const REASONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** For investors and partners: what exists and what is planned, kept apart. Vietnamese and English only. */
const INVESTORS = {
    vi: {
        title: 'Dành cho nhà đầu tư và đối tác',
        points: [
            ['Đang chạy thật', '{count} game chơi ngay, 12 ngôn ngữ, điểm chất lượng tính từ lượt chơi thật và cổng studio từ khâu gửi game đến khâu duyệt.'],
            ['Lý do để quay lại', 'Một tiến trình chung cho mọi game: cấp độ, kỹ năng, chuỗi ngày, nhóm bạn. Chơi game nào cũng được cộng.'],
            ['Khó thay bằng cổng khác', 'Cả nhà cùng một nhóm, cha mẹ có nhãn tuổi và giới hạn giờ chơi theo luật Việt Nam.'],
            ['Doanh thu', 'Hiện chưa thu tiền người chơi. Studio đã đưa được kế hoạch từng phiên bản lên Launchpad. Đang chuẩn bị: chia doanh thu với studio và nhận tiền ủng hộ qua đơn vị có giấy phép.'],
        ],
        note: 'Chúng tôi không đăng số người dùng ước đoán; số liệu thật gửi theo yêu cầu qua email bên dưới. Trang này chỉ để giới thiệu, không phải lời chào bán chứng khoán.',
    },
    en: {
        title: 'For investors and partners',
        points: [
            ['Running today', '{count} instant-play games, 12 languages, a quality score built from real play, and a studio portal from submission to review.'],
            ['A reason to come back', 'One progress record for every game: levels, skills, streaks and friend groups. Whatever you play counts.'],
            ['Hard to swap for another portal', 'The family shares one group, and parents get age labels and the play-time limits set by Vietnamese law.'],
            ['Revenue', 'Players are not charged today. Studios can already publish version plans on the Launchpad. In preparation: revenue sharing with studios, and taking support through a licensed payment provider.'],
        ],
        note: 'We do not publish estimated user numbers; real figures are sent on request through the email below. This page is an introduction, not an offer of securities.',
    },
};

/**
 * AboutPage component - Displays information about the Game9K platform
 * Provides users with details about the application's mission, features, and community
 * Ten reasons for players, ways on for parents and studios, a section for investors, contact details
 * 
 * @returns JSX element representing the complete about page
 */
export const AboutPage: React.FC<{ games: number }> = ({ games }) => {
    const { t, locale } = useLanguage();
    const c = locale.startsWith('vi') ? INVESTORS.vi : INVESTORS.en;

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
                {/* Hero Section - Main heading and introduction */}
                <div className="relative bg-gradient-to-b from-black/20 to-transparent">
                    <div className="container mx-auto px-4 lg:px-8 py-12">
                        <div className="max-w-4xl mx-auto text-center">
                            {/* Logo and title with animation */}
                            <div className="flex items-center justify-center mb-6 animate-slide-in-up">
                                <Logo className="fill-color_icons mr-4 h-11 w-auto shrink-0" />
                                <h1 className="text-4xl lg:text-5xl font-bold text-color_text leading-tight">
                                    {t('about.title')}
                                </h1>
                            </div>
                            {/* Subtitle with delayed animation */}
                            <p className="text-xl text-color_text_sec leading-relaxed max-w-3xl mx-auto animate-slide-in-up">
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
                        
                        {/* F3: ten reasons, each one something the product already does. */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-5 sm:p-8 animate-slide-in-up">
                            <h2 className="text-2xl sm:text-3xl font-bold text-color_text mb-6">{t('about.reasonsTitle')}</h2>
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

                        {/* Three readers, three next steps. */}
                        <div className="flex flex-wrap justify-center gap-3">
                            <Link href="/play" className="rounded-lg bg-color_reverse px-5 py-3 font-semibold text-color_main hover:opacity-90">{t('play.nav')}</Link>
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
                                <Link href="/launchpad" className="text-color_accent underline">Launchpad</Link>{' · '}
                                <Link href="/roadmap" className="text-color_accent underline">{t('footer.roadmap')}</Link>
                            </p>
                        </section>

                        {/* Contact Section - User feedback and communication */}
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-slide-in-up">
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
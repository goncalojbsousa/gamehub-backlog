'use client';

import { Footer } from "@/src/components/footer";
import LegalNavbar from "@/src/components/legal/legal-navbar";
import Privacy from "@/src/components/legal/privacy";
import PrivacyVi from "@/src/components/legal/privacy-vi";
import { useLanguage } from "@/src/context/languageContext";
import { Navbar } from "@/src/components/navbar/navbar";

export const PrivacyPage: React.FC = () => {
    // F3: Vietnamese draft for vi; other languages keep the English text.
    const { locale } = useLanguage();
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
            <Navbar />
            
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
            </div>

            <div className="relative z-10">
                <div className="container mx-auto px-4 lg:px-8 py-8">
                    <div className="max-w-4xl mx-auto">
                        <LegalNavbar />
                        
                        <div className="bg-color_sec rounded-xl shadow-lg border border-border_detail p-8 animate-slide-in-up">
                            {locale === 'vi' ? <PrivacyVi /> : <Privacy />}
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </main>
    );
}
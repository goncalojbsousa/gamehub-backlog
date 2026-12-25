'use client';

/** S4 · Title of the expert area, translated in the browser. */
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';

export function ExpertHeader({ admin = false }: { admin?: boolean }) {
    const { t } = useLanguage();
    return (
        <header className="space-y-1">
            {admin && (
                <Link href="/admin" className="inline-flex min-h-11 items-center text-sm text-color_accent">
                    ← {t('xp.backAdmin')}
                </Link>
            )}
            <h1 className="text-2xl font-bold text-color_text">{t('xp.title')}</h1>
            <p className="text-sm text-color_text_sec">{t('xp.subtitle')}</p>
        </header>
    );
}

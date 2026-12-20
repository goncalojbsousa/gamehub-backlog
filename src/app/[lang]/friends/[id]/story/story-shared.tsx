'use client';

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';

export const wrap = 'container mx-auto max-w-2xl px-4 py-6';

/** Signed out, not a member, no such chapter: a sentence and a way on, never a dead end. */
export function StoryNotice({ text, next, signIn = false }: { text: TranslationKey; next: string; signIn?: boolean }) {
    const { t } = useLanguage();
    return (
        <div className={wrap}>
            <h1 className="text-2xl font-bold text-color_text">{t('story.title')}</h1>
            <div className="mt-4 rounded-2xl border border-border_detail bg-color_sec p-4 text-center">
                <p className="text-color_text">{t(text)}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                    {signIn ? (
                        <Link
                            href={`/auth/sign-in?callbackUrl=${encodeURIComponent(next)}`}
                            className="inline-flex min-h-11 items-center rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            {t('nav.signIn')}
                        </Link>
                    ) : (
                        <Link href={next} className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-5 text-sm font-medium text-color_text hover:bg-color_hover">
                            {t('story.back')}
                        </Link>
                    )}
                    <Link href="/daily" className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-5 text-sm font-medium text-color_text hover:bg-color_hover">
                        {t('story.playToday')}
                    </Link>
                </div>
            </div>
        </div>
    );
}

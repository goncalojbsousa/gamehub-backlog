'use client';

/** S4 · X5 badge text, in the reader's language (the page itself is cached for everyone). */
import { useLanguage } from '@/src/context/languageContext';

export function ExpertBadgeView({ signers, verifiedAt, buildVersion }: { signers: string[]; verifiedAt: string; buildVersion: string }) {
    const { t, locale } = useLanguage();
    const date = new Date(verifiedAt).toLocaleDateString(locale === 'vi' ? 'vi-VN' : locale);
    return (
        <section data-testid="expert-badge" aria-labelledby="expert-badge-title" className="mx-auto mt-4 w-full max-w-5xl px-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                <h2 id="expert-badge-title" className="flex items-center gap-2 text-base font-semibold text-emerald-900 dark:text-emerald-100">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2l2.4 2.1 3.2-.3.7 3.1 2.7 1.8-1.3 2.9 1.3 2.9-2.7 1.8-.7 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.7-3.1-2.7-1.8L4.3 12 3 9.1l2.7-1.8.7-3.1 3.2.3z" />
                        <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
                    </svg>
                    {t('xp.badge.title')}
                </h2>
                <ul className="mt-2 space-y-1 text-sm text-emerald-900 dark:text-emerald-100">
                    <li>✓ {t('xp.badge.smooth')}</li>
                    <li>✓ {t('xp.badge.noReading')}</li>
                    <li>✓ {t('xp.badge.age')}</li>
                </ul>
                <p className="mt-2 text-xs text-emerald-800 dark:text-emerald-200">{t('xp.badge.who', { who: signers.join(', '), date, v: buildVersion })}</p>
            </div>
        </section>
    );
}

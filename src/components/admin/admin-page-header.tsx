'use client';

import { useLanguage } from '@/src/context/languageContext';

/**
 * Localized page header for the admin dashboard.
 *
 * `src/app/[lang]/admin/page.tsx` is an async Server Component (it awaits `auth()` and
 * Prisma), so the translatable copy lives in this small client child instead of
 * forcing a client boundary onto the whole page.
 */
export const AdminPageHeader: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="mb-8">
      <h1 className="text-4xl font-bold text-color_text mb-2">{t('adm.pageTitle')}</h1>
      <p className="text-color_text_sec">
        {t('adm.pageSubtitle')}
      </p>
    </div>
  );
};

'use client';

import { useLanguage } from '@/src/context/languageContext';

/**
 * Fallback shown when the profile page throws while loading.
 *
 * ``src/app/[lang]/user/[username]/page.tsx`` is a Server Component, so the copy lives
 * in this small client child rather than pulling the whole page into the client
 * bundle.
 */
export const ProfileLoadError: React.FC = () => {
  const { t } = useLanguage();

  return <div>{t('error.profileLoad')}</div>;
};

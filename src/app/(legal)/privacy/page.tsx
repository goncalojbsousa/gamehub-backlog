import type { Metadata } from 'next';
import { translations } from '@/src/constants/translations';
import { defaultLocale } from '@/src/constants/locales';
import { PrivacyPage } from "@/src/app/(legal)/privacy/privacy";

/** In the default language, like every page's metadata (see the root layout). */
export const metadata: Metadata = { title: `${translations[defaultLocale]['footer.privacy']} | Game9K` };

export default async function Home() {

  return <PrivacyPage />;

}
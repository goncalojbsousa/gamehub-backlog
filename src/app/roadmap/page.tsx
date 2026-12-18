import type { Metadata } from 'next';
import { translations } from '@/src/constants/translations';
import { defaultLocale } from '@/src/constants/locales';
import Roadmap from './roadmap';

/** In the default language, like every page's metadata (see the root layout). */
export const metadata: Metadata = { title: `${translations[defaultLocale]['roadmap.title']} | Game9K` };

export default function RoadmapPage() {
  return <Roadmap />;
} 
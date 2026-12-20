import Roadmap from './roadmap';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('roadmap', undefined, { locale }));


export default function RoadmapPage() {
  return <Roadmap />;
} 
import Roadmap from './roadmap';
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('roadmap');


export default function RoadmapPage() {
  return <Roadmap />;
} 
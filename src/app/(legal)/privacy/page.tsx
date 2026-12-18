import { PrivacyPage } from "@/src/app/(legal)/privacy/privacy";
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('privacy');


export default async function Home() {

  return <PrivacyPage />;

}
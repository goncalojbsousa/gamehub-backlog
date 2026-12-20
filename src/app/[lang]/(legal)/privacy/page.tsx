import { PrivacyPage } from "@/src/app/[lang]/(legal)/privacy/privacy";
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('privacy', undefined, { locale }));


export default async function Home() {

  return <PrivacyPage />;

}
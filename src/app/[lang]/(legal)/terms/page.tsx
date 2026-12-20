import { TermsPage } from "@/src/app/[lang]/(legal)/terms/terms";
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('terms', undefined, { locale }));


export default async function Home() {

  return <TermsPage />;

}
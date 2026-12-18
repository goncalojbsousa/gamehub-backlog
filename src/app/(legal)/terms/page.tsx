import { TermsPage } from "@/src/app/(legal)/terms/terms";
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('terms');


export default async function Home() {

  return <TermsPage />;

}
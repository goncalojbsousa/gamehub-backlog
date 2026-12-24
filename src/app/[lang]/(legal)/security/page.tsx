import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import Link from '@/src/components/locale-link';
import { serverT } from '@/src/lib/i18n/server-t';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { SECURITY_COPY, SECURITY_SECTIONS } from './copy';

export const generateMetadata = metadataFor((locale) => seoMetadata('security', undefined, { locale }));

const CARD = 'rounded-xl border border-border_detail bg-color_sec p-5';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';

/**
 * /security: how to report a vulnerability (docs/nghiep-vu/126-bounty-game9k.md). public/.well-known/security.txt
 * points here. Drawn on the server, no form: reports arrive at the site's own contact address.
 */
export default async function SecurityPage({ params }: { params: Promise<{ lang?: string }> }) {
    const locale = langParam(await params);
    const c = SECURITY_COPY[locale];
    const [before, after] = c.noEmail.split('{link}');
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-6xl px-4 py-6 text-color_text lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-10 lg:px-6">
                <header className="lg:col-start-1">
                    <h1 className="text-2xl font-bold sm:text-3xl">{c.title}</h1>
                    <p className="mt-2 text-sm text-color_text_sec">{c.updated}</p>
                    <p className="mt-4 leading-relaxed">{c.lead}</p>
                </header>

                {/* On a phone the way to write to us comes before the rules; on a laptop it stays beside them. */}
                <aside className="mt-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
                    <section aria-labelledby="contact" className={CARD}>
                        <h2 id="contact" className="text-lg font-semibold">{c.contactTitle}</h2>
                        <p className="mt-2 text-sm text-color_text_sec">{c.contactText}</p>
                        <a
                            href="mailto:admin@game9k.com?subject=Game9K%20security%20report"
                            className={`mt-4 flex min-h-11 items-center justify-center rounded-lg bg-color_reverse px-4 text-center font-semibold text-color_main hover:opacity-90 ${FOCUS}`}
                        >
                            {c.contactButton}
                        </a>
                        <p dir="ltr" className="mt-2 text-center text-sm text-color_text_sec">admin@game9k.com</p>
                        <p className="mt-4 text-sm leading-relaxed text-color_text_sec">
                            {before}
                            <Link href="/feedback" className={`font-medium text-color_accent underline underline-offset-4 ${FOCUS}`}>{serverT(locale)('footer.feedback')}</Link>
                            {after}
                        </p>
                    </section>
                    <nav aria-label={c.onThisPage} className={`${CARD} mt-4 hidden lg:block`}>
                        <h2 className="font-semibold">{c.onThisPage}</h2>
                        <ul className="mt-2">
                            {SECURITY_SECTIONS.map((id) => (
                                <li key={id}>
                                    <a href={`#${id}`} className={`flex min-h-9 items-center text-color_text_sec underline-offset-4 hover:text-color_text hover:underline ${FOCUS}`}>{c.sections[id].title}</a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>

                <article className="lg:col-start-1">
                    {SECURITY_SECTIONS.map((id) => {
                        const s = c.sections[id];
                        return (
                            <section key={id} id={id} className="mt-8 scroll-mt-24">
                                <h2 className="text-lg font-semibold sm:text-xl">{s.title}</h2>
                                {s.text && <p className="mt-3 leading-relaxed">{s.text}</p>}
                                {s.items.length > 0 && (
                                    <ul className="mt-3 list-disc space-y-2 ps-5 leading-relaxed">
                                        {s.items.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        );
                    })}
                </article>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

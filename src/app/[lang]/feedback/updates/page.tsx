import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { langParam, metadataFor, pageMeta } from '@/src/lib/seo/meta';
import { publicUpdates, type SiteUpdateView } from '@/src/lib/feedback/server';
import { feedbackCopy } from '../copy';

/**
 * `/feedback/updates`: Bảng tin thay đổi. What Game9K fixed and improved, newest
 * first, and how many players' Góp ý led to each change. Public and the same for
 * everyone: no sender, no name, no account (A7). Rebuilt every 5 minutes; an
 * admin post revalidates it at once. Posts are written by the team in one
 * language; the labels follow the page's language.
 */
export const revalidate = 300;

export const generateMetadata = metadataFor((locale) => {
    const c = feedbackCopy(locale);
    return pageMeta({ title: c.updatesLink, description: c.upd_lead, path: '/feedback/updates', locale });
});

const KIND_STYLE: Record<SiteUpdateView['kind'], string> = {
    FIX: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
    NEW: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
    BETTER: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
};

export default async function UpdatesPage({ params }: { params: Promise<{ lang: string }> }) {
    const locale = langParam(await params);
    const c = feedbackCopy(locale);
    const updates = await publicUpdates();
    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-6xl px-4 py-6">
                <h1 className="text-2xl font-bold text-color_text sm:text-4xl">{c.updatesLink}</h1>
                <p className="mt-3 max-w-2xl text-lg text-color_text_sec">{c.upd_lead}</p>

                <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
                    {updates.length === 0 ? (
                        <p className="rounded-lg border border-border_detail bg-color_sec p-6 text-color_text_sec">{c.upd_empty}</p>
                    ) : (
                        <ol className="space-y-4">
                            {updates.map((u) => (
                                <li key={u.id} id={`u${u.id}`} className="scroll-mt-28 rounded-lg border border-border_detail bg-color_sec p-5">
                                    <article>
                                        <div className="flex flex-wrap items-center gap-2 text-sm">
                                            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${KIND_STYLE[u.kind]}`}>{c[`upd_kind_${u.kind}`]}</span>
                                            <time dateTime={u.createdAt} className="text-color_text_sec">{date(u.createdAt)}</time>
                                        </div>
                                        <h2 className="mt-2 text-lg font-semibold text-color_text">{u.title}</h2>
                                        <p className="mt-1 whitespace-pre-wrap break-words text-color_text">{u.body}</p>
                                        {u.fromFeedback > 0 ? (
                                            <p className="mt-3 text-sm font-medium text-color_text_sec">💬 {c.upd_from.replace('{n}', String(u.fromFeedback))}</p>
                                        ) : null}
                                    </article>
                                </li>
                            ))}
                        </ol>
                    )}

                    <aside className="rounded-lg border border-border_detail bg-color_sec p-5 lg:sticky lg:top-28">
                        <h2 className="font-semibold text-color_text">{c.title}</h2>
                        <p className="mt-2 text-sm text-color_text_sec">{c.lead}</p>
                        <Link
                            href="/feedback"
                            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-color_accent px-5 font-semibold text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-color_accent focus-visible:ring-offset-2 dark:text-background"
                        >
                            {c.upd_send}
                        </Link>
                        <Link href="/feedback#mine" className="mt-2 flex min-h-11 items-center justify-center text-sm font-medium text-color_text hover:underline">
                            {c.mine_title}
                        </Link>
                    </aside>
                </div>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

'use client';

/** Doc 76 · The label's text in the reader's language; a plain <details>, closed until asked for. */
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { KnowledgeCheckedView } from '@/src/lib/expert/knowledge-checked';

export function KnowledgeBadgeView({ check }: { check: KnowledgeCheckedView }) {
    const { t, locale } = useLanguage();
    // One day for everyone: the page is cached, so the server and the browser must agree.
    const date = new Date(check.signedAt).toLocaleDateString(locale === 'vi' ? 'vi-VN' : locale, { timeZone: 'Asia/Ho_Chi_Minh' });
    return (
        <details data-testid="knowledge-badge" className="group w-full min-w-0 rounded-xl border border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-50">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text [&::-webkit-details-marker]:hidden">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
                    <path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3" />
                    <path d="M8.8 10.4l2.3 2.3 4.4-4.6" />
                </svg>
                <h2 className="min-w-0 flex-1 text-base font-semibold">{t('kc.badge.title')}</h2>
                <span aria-hidden className="transition-transform group-open:rotate-90 motion-reduce:transition-none">▸</span>
            </summary>
            <div className="space-y-2 px-4 pb-4 text-sm">
                <p>{t('kc.badge.what', { n: check.total })}</p>
                <p>{t('kc.badge.counts', { ok: check.correct, clarify: check.clarify, none: check.unsourced })}</p>
                <p className="text-xs text-sky-900 dark:text-sky-200">{t('kc.badge.who', { who: check.signer, date, v: check.buildVersion })}</p>
                <h3 className="pt-1 font-semibold">{t('kc.badge.sources', { n: check.sources.length })}</h3>
                <ul className="grid gap-x-4 sm:grid-cols-2">
                    {check.sources.map((s, i) => (
                        <li key={i} className="min-w-0">
                            <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="flex min-h-11 items-center break-words underline underline-offset-2 hover:no-underline">
                                <span className="min-w-0">{s.name}<span aria-hidden>{'\u00a0↗'}</span></span>
                            </a>
                        </li>
                    ))}
                </ul>
                <Link href="/games?shelf=fact-checked" className="inline-flex min-h-11 items-center font-medium underline underline-offset-2 hover:no-underline">
                    {t('kc.badge.more')}
                </Link>
            </div>
        </details>
    );
}

'use client';

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { usePlaygroundCopy } from './copy';
import { PlaygroundShell, card, primary } from './shared';

/** `/playground`: make something small, then the way to a real game on Game9K. */
export function PlaygroundHome() {
    const { t } = useLanguage();
    const c = usePlaygroundCopy();
    return (
        <PlaygroundShell title={t('playground.title')} lead={t('playground.subtitle')} wide home>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
                {c.tools.map((tool) => (
                    <li key={tool.href}>
                        <Link href={tool.href} className={`${card} flex h-full gap-4 hover:bg-color_hover md:flex-col`}>
                            <span aria-hidden className="text-4xl">{tool.icon}</span>
                            <span className="min-w-0">
                                <span className="text-xs font-medium text-color_accent">{tool.tag}</span>
                                <span className="block text-lg font-semibold text-color_text">{tool.title}</span>
                                <span className="mt-1 block text-sm text-color_text_sec">{tool.text}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="mt-10 grid gap-8 md:grid-cols-2">
                <section aria-labelledby="pg-path">
                    <h2 id="pg-path" className="text-lg font-semibold text-color_text">{c.pathTitle}</h2>
                    <ol className="mt-4 space-y-3">
                        {c.path.map((line, i) => (
                            <li key={line} className="flex gap-3 text-color_text">
                                <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-color_accent text-sm font-semibold text-white dark:text-background">{i + 1}</span>
                                <span className="pt-0.5">{line}</span>
                            </li>
                        ))}
                    </ol>
                    <Link href="/studio" className={`${primary} mt-5 inline-block`}>{c.toStudio}</Link>
                </section>

                <section aria-labelledby="pg-engines">
                    <h2 id="pg-engines" className="text-lg font-semibold text-color_text">{c.enginesTitle}</h2>
                    <ul className="mt-3 divide-y divide-border_detail">
                        {c.engines.map(([name, href, text]) => (
                            <li key={name} className="py-3">
                                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-color_accent hover:underline">{name}</a>
                                <p className="text-sm text-color_text_sec">{text}</p>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-2 text-xs text-color_text_sec">{c.enginesNote}</p>
                </section>
            </div>
        </PlaygroundShell>
    );
}

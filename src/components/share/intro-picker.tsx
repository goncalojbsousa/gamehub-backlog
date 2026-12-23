'use client';

import type { ReactNode } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { introText, type ShareIntro } from '@/src/lib/share/intro';

/** The sheet stands inside the article, which is left to right on the Arabic page too; a line may also start with "Chip". */
const dirOf = (text: string) => (/[\u0600-\u06ff]/.test(text) ? 'rtl' : 'ltr');

/** "Lời giới thiệu soạn sẵn": numbered messages; the picked one opens with its preview and its copy button. */
export function IntroPicker({ intros, picked, busy, told, onPick, onCopy }: { intros: ShareIntro[]; picked: ShareIntro; busy: boolean; told: ReactNode; onPick: (intro: ShareIntro) => void; onCopy: () => void }) {
    const { t } = useLanguage();
    return (
        <section dir={dirOf(t('share.introTitle'))} aria-labelledby="intro-title" data-testid="share-intros" className="min-w-0 lg:row-span-2">
            <h3 id="intro-title" className="font-semibold text-color_text">
                {t('share.introTitle')}
            </h3>
            <p className="mb-2 text-sm text-color_text_sec">{t('share.introHint')}</p>
            <ol className="overflow-hidden rounded-xl border border-border_detail">
                {intros.map((x) => {
                    const on = x.no === picked.no;
                    return (
                        <li key={x.no} data-intro={x.no} className="border-b border-border_detail last:border-b-0">
                            <button
                                type="button"
                                aria-expanded={on}
                                onClick={() => (on ? undefined : onPick(x))}
                                className="flex min-h-11 w-full items-center gap-3 px-3 text-start text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-color_accent"
                            >
                                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${on ? 'bg-color_reverse text-color_main' : 'border border-border_detail'}`}>{x.no}</span>
                                {x.name}
                            </button>
                            {on ? (
                                <div className="px-3 pb-3">
                                    <p data-testid="intro-preview" dir={dirOf(x.text)} className="whitespace-pre-line break-words rounded-lg bg-color_main p-3 text-sm leading-relaxed text-color_text">
                                        {introText(x, `${window.location.host}/s/…`)}
                                    </p>
                                    <button
                                        type="button"
                                        data-share="intro-copy"
                                        disabled={busy}
                                        onClick={onCopy}
                                        className="mt-2 min-h-11 w-full rounded-lg bg-color_accent px-4 text-sm font-semibold text-white disabled:opacity-60 dark:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                    >
                                        {t('share.introCopy')}
                                    </button>
                                    {told}
                                </div>
                            ) : null}
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

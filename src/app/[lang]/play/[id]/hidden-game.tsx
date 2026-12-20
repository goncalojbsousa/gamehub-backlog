'use client';

import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-games';

/**
 * A2 · `/play/[id]` for a game that is off the shelf: say so and offer three
 * others. `removed` is a game gone for good: a card or gambling game, or with `lore` one about
 * aliens or unverified mysteries (rule A8).
 */
export function HiddenGame({ suggestions, removed = false, lore = false }: { suggestions: { id: string; title: string; image: string }[]; removed?: boolean; lore?: boolean }) {
    const { t } = useLanguage();
    return (
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-2xl px-4 py-10 text-center">
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t(removed ? 'play.removedTitle' : 'play.hiddenTitle')}</h1>
                <p className="mx-auto mt-3 max-w-xl text-color_text_sec">{t(removed ? (lore ? 'play.removedTextLore' : 'play.removedText') : 'play.hiddenText')}</p>
                {suggestions.length ? (
                    <>
                        <h2 className="mt-8 font-semibold text-color_text">{t('play.hiddenSuggest')}</h2>
                        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {suggestions.map((s) => (
                                <li key={s.id}>
                                    <Link href={`${playPath(s.id)}`} className="block overflow-hidden rounded-lg border border-border_detail bg-color_sec text-left hover:bg-color_hover">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={cardImageUrl(s.image, 300)} alt="" width={300} height={225} className="aspect-[4/3] w-full object-cover" />
                                        <span className="block truncate px-3 py-2 text-sm font-medium text-color_text">{gameTitle(s, t)}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </>
                ) : null}
                <Link href="/play" className="mt-8 inline-block rounded-lg bg-color_accent px-4 py-2 text-sm font-semibold text-white dark:text-background hover:opacity-90">
                    {t('play.backToCatalog')}
                </Link>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

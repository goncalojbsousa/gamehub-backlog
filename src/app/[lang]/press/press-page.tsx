'use client';

/**
 * `/press`: the Game9K press kit (docs/press/README.md). Fact sheet, approved logo and Chip,
 * real screenshots, ready-made descriptions, a sample release, brand rules and a contact.
 * Static and light: plain images (lazy), no outside script, no tracking. Facts and text
 * slots the owner has not filled yet (facts.ts, docs/press/) show as a neutral line.
 */

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Band, Hero, Icon, SectionHead, ui } from '@/src/components/studio-ui';
import { useLanguage } from '@/src/context/languageContext';
import { PENDING, boilerplates, fill, hiddenUntilFilled, onlySlots, type Block, type PressDoc, type PressLang, type Span } from '@/src/lib/press/markdown';
import type { PressTexts } from './content';
import { FACT_IDS, usePressCopy, type FactId } from './copy';
import { OWNER_FACTS, PUBLIC_EMAIL, isFilled } from './facts';
import { PRESS_DIR, PRESS_DRAWINGS, PRESS_SHOTS, PRESS_TEXTS, PRESS_ZIP, SHOTS_TAKEN, SHOT_SIZES, shotPath } from './files';

interface Props {
    games: number;
    ownGames: number;
    builtAt: string;
    texts: PressTexts;
    zipBytes: number;
}

const LANGUAGES = 12;

export function PressPage({ games, ownGames, builtAt, texts, zipBytes }: Props) {
    const { t, locale } = useLanguage();
    const c = usePressCopy();
    const [lang, setLang] = useState<PressLang>(locale === 'vi' ? 'vi' : 'en');
    const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    const num = (n: number) => n.toLocaleString(locale);
    const values = { games: games.toLocaleString(lang), ownGames: ownGames.toLocaleString(lang) };
    const size = zipBytes ? `${(zipBytes / 1024 / 1024).toLocaleString(locale, { maximumFractionDigits: 1 })} MB` : 'ZIP';

    const owner = (v: string) => (isFilled(v) ? v : <span className="text-color_text_sec">{c.pending}</span>);
    const fact: Record<FactId, ReactNode> = {
        name: 'Game9K',
        website: <a href="https://game9k.com" className="text-color_accent underline-offset-4 hover:underline">game9k.com</a>,
        product: c.values.product,
        games: c.values.games.replace('{n}', num(games)),
        ownGames: num(ownGames),
        languages: num(LANGUAGES),
        platforms: c.values.platforms,
        price: c.values.price,
        mascot: c.values.mascot,
        slogan: `"${t('j3.motto')}"`,
        mission: t('manifesto.mission'),
        launched: owner(OWNER_FACTS.launched),
        headquarters: owner(OWNER_FACTS.headquarters),
        founder: owner(OWNER_FACTS.founder),
    };
    const email = isFilled(OWNER_FACTS.pressEmail) ? OWNER_FACTS.pressEmail : PUBLIC_EMAIL;

    return (
        <>
            <Hero
                title={c.title}
                lead={c.lead}
                visual={
                    <div className="hidden items-end justify-center gap-6 lg:flex">
                        <Image src={`${PRESS_DIR}/game9k-logo-dark.svg`} alt="Game9K" width={330} height={81} priority />
                        <Image src={`${PRESS_DIR}/chip-wave.svg`} alt="" width={180} height={180} priority />
                    </div>
                }
            >
                <div className="flex flex-wrap items-center gap-3">
                    <a href={PRESS_ZIP} download className={ui.accent} data-testid="press-zip">
                        <Icon name="file" className="h-5 w-5" />
                        {c.downloadAll.replace('{size}', size)}
                    </a>
                    <a href="#contact" className={ui.onBand}>
                        <Icon name="mail" className="h-5 w-5" />
                        {c.contactTitle}
                    </a>
                </div>
            </Hero>

            <nav aria-label={c.title} className="border-b border-border_detail bg-background">
                <ul className="mx-auto flex w-full max-w-[1240px] gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8 [scrollbar-width:none]">
                    {c.jump.map(([id, label]) => (
                        <li key={id} className="flex-none">
                            <a href={`#${id}`} className="inline-flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-color_text_sec hover:bg-color_hover hover:text-color_text">
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <Band id="facts" label="pr-facts" className="scroll-mt-28">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <div>
                        <SectionHead id="pr-facts" title={c.factsTitle} lead={c.factsLead.replace('{date}', day(builtAt))} />
                        <dl className={`${ui.card} grid gap-x-8 p-0 sm:grid-cols-2 sm:p-0`}>
                            {FACT_IDS.map((id) => (
                                <div key={id} className={`border-b border-border_detail px-5 py-3.5 sm:px-6 ${id === 'mission' ? 'sm:col-span-2' : ''}`}>
                                    <dt className="text-[13px] font-semibold uppercase tracking-wide text-color_text_sec">{c.facts[id]}</dt>
                                    <dd className="mt-1 text-base leading-relaxed text-color_text" data-fact={id}>{fact[id]}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                    <aside id="contact" aria-labelledby="pr-contact" className="scroll-mt-28 lg:pt-[3.25rem]">
                        <div className={ui.card}>
                            <h2 id="pr-contact" className={ui.h3}>{c.contactTitle}</h2>
                            {isFilled(OWNER_FACTS.pressContactName) && <p className="mt-2 text-color_text">{OWNER_FACTS.pressContactName}</p>}
                            {!isFilled(OWNER_FACTS.pressEmail) && <p className="mt-2 text-[15px] leading-relaxed text-color_text_sec">{c.contactPending}</p>}
                            <a href={`mailto:${email}`} className={`${ui.primary} mt-4 w-full`}>
                                <Icon name="mail" className="h-5 w-5" />
                                {c.contactButton}
                            </a>
                            <p className="mt-2 text-center text-[15px] text-color_text">{email}</p>
                        </div>
                        <div className={`${ui.card} mt-4`}>
                            <h3 className={ui.h3}>{c.moreLinks}</h3>
                            <ul className="mt-1">
                                {([['/about', 'footer.aboutGame9K'], ['/roadmap', 'footer.roadmap'], ['/parents', 'footer.forParents'], ['/studio', 'footer.forStudios']] as const).map(([href, key]) => (
                                    <li key={href}>
                                        <Link href={href} className={ui.link}>
                                            {t(key)}
                                            <Icon name="next" className="h-4 w-4" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                </div>
            </Band>

            <Band tone="paper" id="assets" label="pr-assets" className="scroll-mt-28">
                <SectionHead id="pr-assets" title={c.assetsTitle} lead={c.assetsLead} />
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                    {PRESS_DRAWINGS.map((d) => (
                        <li key={d.id} className={`${ui.card} flex flex-col p-0 sm:p-0`}>
                            <div className={`flex h-28 items-center justify-center rounded-t-2xl p-4 sm:h-40 sm:p-6 ${d.dark ? 'bg-[#0B1026]' : 'bg-white'}`}>
                                <Image src={`${PRESS_DIR}/${d.name}.svg`} alt={c.drawings[d.id]} width={d.id.startsWith('logo') ? 300 : 120} height={d.id.startsWith('logo') ? 74 : 120} className="max-h-full w-auto max-w-full" />
                            </div>
                            <div className="flex flex-1 flex-col justify-between gap-1 border-t border-border_detail px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:px-5 sm:py-3">
                                <h3 className="text-[15px] font-semibold leading-snug text-color_text sm:text-base">{c.drawings[d.id]}</h3>
                                <div className="-ml-3 flex gap-1 sm:ml-0">
                                    {(['svg', 'png'] as const).map((f) => (
                                        <a key={f} href={`${PRESS_DIR}/${d.name}.${f}`} download className="inline-flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-color_accent hover:bg-color_hover" aria-label={`${c.download.replace('{format}', f.toUpperCase())}: ${c.drawings[d.id]}`}>
                                            {f.toUpperCase()}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </Band>

            <Band id="screens" label="pr-screens" className="scroll-mt-28">
                <SectionHead id="pr-screens" title={c.screensTitle} lead={c.screensLead.replace('{date}', day(SHOTS_TAKEN))} />
                <ul className="grid gap-4 lg:grid-cols-2">
                    {PRESS_SHOTS.map((s) => (
                        <li key={s.page} className={ui.card}>
                            <h3 className={ui.h3}>{c.shots[s.page]}</h3>
                            <div className="mt-3 grid grid-cols-[minmax(0,3.2fr)_minmax(0,1fr)] items-start gap-3">
                                {(['desktop', 'phone'] as const).map((size) => (
                                    <a key={size} href={shotPath(s.page, size)} download className="group block">
                                        <Image
                                            src={shotPath(s.page, size)}
                                            alt={`${c.shots[s.page]} · ${c[size]} ${SHOT_SIZES[size].join('×')}`}
                                            width={SHOT_SIZES[size][0]}
                                            height={SHOT_SIZES[size][1]}
                                            sizes={size === 'desktop' ? '(min-width: 1024px) 460px, 75vw' : '(min-width: 1024px) 140px, 25vw'}
                                            className="h-auto w-full rounded-lg border border-border_detail group-hover:opacity-90"
                                        />
                                        <span className="mt-1 block text-[13px] text-color_text_sec">{c[size]} · {SHOT_SIZES[size].join('×')}</span>
                                    </a>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 text-[13px] text-color_text_sec">{c.screensNote}</p>
            </Band>

            <Band tone="paper" id="about" label="pr-about" className="scroll-mt-28">
                <SectionHead id="pr-about" title={c.aboutTitle} lead={c.aboutLead} action={<LangSwitch lang={lang} onChange={setLang} label={c.textLang} />} />
                <ul className="grid gap-4 lg:grid-cols-3" lang={lang}>
                    {boilerplates(texts.boilerplate[lang]).map((b) => (
                        <li key={b.words} className={`${ui.card} flex flex-col`}>
                            <div className="flex items-center justify-between gap-2">
                                <h3 className={ui.h3}>{c.words.replace('{n}', num(b.words))}</h3>
                                <CopyButton text={fill(b.paragraphs.join('\n\n'), values)} label={c.copy} done={c.copied} />
                            </div>
                            <div className="mt-2 space-y-3 text-[15px] leading-relaxed text-color_text">
                                {b.paragraphs.map((p, i) => <p key={i}>{fill(p, values)}</p>)}
                            </div>
                        </li>
                    ))}
                </ul>
            </Band>

            <Band id="release" label="pr-release" className="scroll-mt-28">
                <SectionHead id="pr-release" title={c.releaseTitle} lead={c.releaseLead} action={<LangSwitch lang={lang} onChange={setLang} label={c.textLang} />} />
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <article lang={lang} className={`${ui.card} sm:p-8`}>
                        <Doc doc={texts.release[lang]} lang={lang} values={values} />
                    </article>
                    <aside className="flex flex-col gap-2 lg:sticky lg:top-32 lg:self-start">
                        {PRESS_TEXTS.filter((x) => x.lang === lang).map((x) => (
                            <a key={x.name} href={`${PRESS_DIR}/texts/${x.name}.txt`} download className={ui.secondary}>
                                <Icon name="file" className="h-5 w-5" />
                                {x.name.startsWith('launch') ? c.releaseTitle : c.aboutTitle}
                            </a>
                        ))}
                        <p className="text-[13px] text-color_text_sec">{c.downloadText}</p>
                    </aside>
                </div>
            </Band>

            <Band tone="paper" id="brand" label="pr-brand" className="scroll-mt-28">
                <SectionHead id="pr-brand" title={c.brandTitle} lead={c.brandLead} />
                <div className="grid gap-4 md:grid-cols-2">
                    {([[c.doTitle, c.dos, 'check', 'text-emerald-600 dark:text-emerald-400'], [c.dontTitle, c.donts, 'alert', 'text-rose-600 dark:text-rose-400']] as const).map(([title, items, icon, tone]) => (
                        <div key={title} className={ui.card}>
                            <h3 className={`${ui.h3} flex items-center gap-2`}>
                                <Icon name={icon} className={`h-5 w-5 ${tone}`} />
                                {title}
                            </h3>
                            <ul className="mt-3 space-y-2.5">
                                {items.map((item) => (
                                    <li key={item} className="flex gap-2.5 text-[15px] leading-relaxed text-color_text">
                                        <span aria-hidden className={`mt-2 h-1.5 w-1.5 flex-none rounded-full ${icon === 'check' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </Band>
        </>
    );
}

function LangSwitch({ lang, onChange, label }: { lang: PressLang; onChange: (l: PressLang) => void; label: string }) {
    return (
        <div role="group" aria-label={label} className="inline-flex rounded-xl border border-border_detail bg-color_sec p-1">
            {([['vi', 'Tiếng Việt'], ['en', 'English']] as const).map(([code, name]) => (
                <button
                    key={code}
                    type="button"
                    aria-pressed={lang === code}
                    onClick={() => onChange(code)}
                    className={`min-h-11 rounded-lg px-4 text-[15px] font-semibold ${lang === code ? 'bg-color_reverse text-color_main' : 'text-color_text_sec hover:text-color_text'}`}
                >
                    {name}
                </button>
            ))}
        </div>
    );
}

function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
    const [ok, setOk] = useState(false);
    return (
        <button
            type="button"
            onClick={() => {
                navigator.clipboard?.writeText(text).then(() => {
                    setOk(true);
                    setTimeout(() => setOk(false), 2000);
                }, () => {});
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-[15px] font-medium text-color_accent hover:bg-color_hover"
        >
            <Icon name={ok ? 'check' : 'file'} className="h-4 w-4" />
            <span aria-live="polite">{ok ? done : label}</span>
        </button>
    );
}

function Doc({ doc, lang, values }: { doc: PressDoc; lang: PressLang; values: Record<string, string> }) {
    const run = (s: Span[]) => {
        if (onlySlots(s)) return <span className="italic text-color_text_sec">{PENDING[lang].block}</span>;
        return s.map((x, i) => {
            const text = x.slot ? PENDING[lang].inline : fill(x.text, values);
            return x.bold ? <strong key={i}>{text}</strong> : <span key={i}>{text}</span>;
        });
    };
    const block = (b: Block, i: number) => {
        if (b.kind === 'h2') return <h4 key={i} className="mt-6 text-lg font-semibold text-color_text">{b.text}</h4>;
        if (b.kind === 'quote') return <blockquote key={i} className="mt-3 border-l-4 border-color_accent pl-4 text-color_text">{run(b.spans)}</blockquote>;
        if (b.kind === 'list') return <ul key={i} className="mt-3 list-disc space-y-1.5 pl-5">{b.items.map((it, j) => <li key={j}>{run(it)}</li>)}</ul>;
        if (hiddenUntilFilled(b.spans)) return null;
        return <p key={i} className="mt-3">{run(b.spans)}</p>;
    };
    return (
        <div className="text-base leading-relaxed text-color_text">
            <h3 className="text-xl font-bold leading-snug text-color_text sm:text-2xl">{doc.title}</h3>
            {doc.blocks.map(block)}
        </div>
    );
}

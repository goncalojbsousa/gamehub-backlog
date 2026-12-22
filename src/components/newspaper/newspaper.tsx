/**
 * One printed page, the React twin of public/g/news-page.js ("Tin Giọt Nước" of Giọt Nước Ao): the
 * same parts, the same class names and the same stylesheet, public/g/news-page.css, so the two
 * papers can never look different. Change the look there; change colours with --news-* on a parent.
 * tests/player/newspaper.test.ts keeps the two in step.
 */
import type { ReactNode } from 'react';

export interface NewspaperPart {
    title: string;
    text?: string;
    items?: readonly string[];
    strong?: boolean;
}

export interface NewspaperProps {
    paper: string;
    date: string;
    stamp?: string;
    /** 1–3, only the look of the stamp. */
    level?: 1 | 2 | 3;
    title: string;
    /** Id of the headline, for the dialog around the page. */
    titleId?: string;
    author?: string;
    by?: string;
    art?: ReactNode;
    caption?: string;
    latin?: string;
    parts?: readonly NewspaperPart[];
    foot?: string;
}

// The paper's headline face, the files the games already serve (SIL Open Font License, public/g/chip-courier/licenses.txt).
const FACE = `@font-face{font-family:'Baloo 2';font-weight:400 800;font-display:swap;src:url(/g/chip-courier/fonts/display-vietnamese.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:'Baloo 2';font-weight:400 800;font-display:swap;src:url(/g/chip-courier/fonts/display-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}`;

export function Newspaper(o: NewspaperProps) {
    return (
        <>
            {/* eslint-disable-next-line @next/next/no-css-tags -- the one stylesheet both papers share, served as a file for the games */}
            <link rel="stylesheet" href="/g/news-page.css" precedence="default" />
            <style>{FACE}</style>
            <article className={`newsPage level${o.level ?? 1}`}>
                <header>
                    <div className="newsName">{o.paper}</div>
                    <time className="newsDate">{o.date}</time>
                </header>
                {o.stamp ? <div className="newsStamp">{o.stamp}</div> : null}
                <h2 id={o.titleId} className="newsTitle">
                    {o.title}
                </h2>
                {o.author ? (
                    <p className="newsBy">
                        {o.by}
                        {o.author}
                    </p>
                ) : null}
                <div className="newsBody">
                    {o.art ? (
                        <figure>
                            {o.art}
                            <figcaption>
                                {o.caption ? <b>{o.caption}</b> : null}
                                {o.latin ? <i>{o.latin}</i> : null}
                            </figcaption>
                        </figure>
                    ) : null}
                    {o.parts?.map((p) => (
                        <section key={p.title} className={p.strong ? 'strong' : undefined}>
                            <h3>{p.title}</h3>
                            {p.text ? <p>{p.text}</p> : null}
                            {p.items?.length ? (
                                <ol style={{ listStyle: 'decimal' }}>
                                    {p.items.map((t) => (
                                        <li key={t}>{t}</li>
                                    ))}
                                </ol>
                            ) : null}
                        </section>
                    ))}
                </div>
                {o.foot ? <footer>{o.foot}</footer> : null}
            </article>
        </>
    );
}

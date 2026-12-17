'use client';

/** "Ví dụ hoàn chỉnh": the whole of bubble-pop.html with its three SDK blocks lit up. */
import { useMemo, useState } from 'react';
import { put, usePlaygroundCopy } from '../copy';
import { card, primary, secondary } from '../shared';
import { EXAMPLE_FILE, sdkBlocks } from './example';

const TINT = ['bg-amber-200/60 dark:bg-amber-500/25', 'bg-emerald-200/60 dark:bg-emerald-500/25', 'bg-sky-200/60 dark:bg-sky-500/25'];
const CHIP = ['bg-amber-500 text-white', 'bg-emerald-600 text-white', 'bg-sky-600 text-white'];

/** The file says where the SDK lives for a game hosted elsewhere; that address follows `site` (SITE_URL). */
const HOME = 'https://game9khub.vercel.app';

export function SdkExample({ source: file, site, onRun }: { source: string; site: string; onRun: () => void }) {
    const c = usePlaygroundCopy().example;
    const source = useMemo(() => file.replaceAll(HOME, site), [file, site]);
    const [copied, setCopied] = useState(false);
    const lines = useMemo(() => source.replace(/\n$/, '').split('\n'), [source]);
    const blocks = useMemo(() => sdkBlocks(source), [source]);
    const blockOf = (n: number) => blocks.findIndex((b) => n >= b.from && n <= b.to);

    const download = () => {
        const url = URL.createObjectURL(new Blob([source], { type: 'text/html' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = EXAMPLE_FILE;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <section id="sdk-example" aria-labelledby="pg-example" className={`${card} mt-6 min-w-0 scroll-mt-28`}>
            <h2 id="pg-example" className="text-lg font-semibold text-color_text">{c.title}</h2>
            <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>

            <ol className="mt-4 grid gap-3 md:grid-cols-3">
                {c.blocks.map(([mark, name, why], i) => (
                    <li key={mark} className={`rounded-lg p-3 ${TINT[i]}`}>
                        <p className="text-sm font-semibold text-color_text">
                            <span className={`mr-2 inline-grid h-6 w-6 place-items-center rounded-full text-xs ${CHIP[i]}`}>{mark}</span>
                            {name}
                            <a href={`#ex-l${blocks[i].from}`} className="ml-2 text-xs font-normal text-color_accent underline">{put(c.lineRef, blocks[i].from === blocks[i].to ? blocks[i].from : `${blocks[i].from}–${blocks[i].to}`)}</a>
                        </p>
                        <p className="mt-1 text-xs text-color_text">{why.replace('{site}', site)}</p>
                    </li>
                ))}
            </ol>

            <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={primary} onClick={onRun}>▶ {c.run}</button>
                <button type="button" className={secondary} onClick={() => void navigator.clipboard?.writeText(source).then(() => setCopied(true))}>{copied ? c.copied : c.copy}</button>
                <button type="button" className={secondary} onClick={download}>{c.download}</button>
            </div>
            <p className="mt-2 text-xs text-color_text_sec">{c.runNote}</p>

            <div className="mt-4 min-w-0 rounded-lg border border-border_detail bg-color_main">
                <p className="border-b border-border_detail px-3 py-2 font-mono text-xs text-color_text_sec">
                    {put(c.file, EXAMPLE_FILE)} · {put(c.lines, lines.length)}
                </p>
                <pre className="max-h-[70vh] overflow-auto py-2 text-xs leading-relaxed text-color_text">
                    <code className="block min-w-max">
                        {lines.map((line, i) => {
                            const n = i + 1;
                            const b = blockOf(n);
                            const first = b >= 0 && blocks[b].from === n;
                            return (
                                <span key={n} id={`ex-l${n}`} className={`flex scroll-mt-28 ${b >= 0 ? TINT[b] : ''}`}>
                                    <span aria-hidden className="w-10 shrink-0 select-none pr-3 text-right text-color_text_sec">{n}</span>
                                    <span className="whitespace-pre pr-4">
                                        {first ? <span className={`mr-2 rounded px-1.5 font-sans font-semibold ${CHIP[b]}`}>{blocks[b].mark}</span> : null}
                                        {line}
                                    </span>
                                </span>
                            );
                        })}
                    </code>
                </pre>
            </div>

            <h3 className="mt-6 font-semibold text-color_text">{c.mistakesTitle}</h3>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {c.mistakes.map(([name, text]) => (
                    <li key={name} className="rounded-lg border border-border_detail p-3">
                        <p className="text-sm font-medium text-color_text">✗ {name}</p>
                        <p className="mt-1 text-xs text-color_text_sec">{text}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}

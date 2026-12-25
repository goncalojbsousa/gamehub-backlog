'use client';

import { useRef, useState } from 'react';
import Link from '@/src/components/locale-link';
import { searchWiki, type WikiSearchItem } from '@/src/lib/wiki/search';

interface Props {
    lang: 'vi' | 'en';
    copy: { label: string; placeholder: string; none: string; failed: string; found: string };
    categories: Record<string, string>;
}

/** The wiki's search box. The list of pages loads when the box is first used, not with the page. */
export function WikiSearch({ lang, copy, categories }: Props) {
    const [query, setQuery] = useState('');
    const [items, setItems] = useState<WikiSearchItem[] | null>(null);
    const [failed, setFailed] = useState(false);
    const loading = useRef(false);

    const load = async () => {
        if (items || loading.current) return;
        loading.current = true;
        try {
            const res = await fetch(`/api/wiki/${lang}`);
            if (!res.ok) throw new Error(String(res.status));
            setItems(await res.json());
            setFailed(false);
        } catch {
            setFailed(true);
        } finally {
            loading.current = false;
        }
    };

    const typed = query.trim();
    const found = items && typed ? searchWiki(items, typed) : [];
    return (
        <div role="search">
            <input
                type="search"
                value={query}
                onFocus={load}
                onChange={(e) => {
                    setQuery(e.target.value);
                    void load();
                }}
                aria-label={copy.label}
                placeholder={copy.placeholder}
                autoComplete="off"
                enterKeyHint="search"
                className="min-h-12 w-full rounded-xl border border-border_detail bg-color_main px-4 text-base text-color_text placeholder:text-color_text_sec focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
            />
            <div aria-live="polite">
                {typed && failed ? <p className="mt-2 text-sm text-color_text_sec">{copy.failed}</p> : null}
                {typed && items && !found.length ? <p className="mt-2 text-sm text-color_text_sec">{copy.none}</p> : null}
                {found.length ? (
                    <ul aria-label={copy.found} data-testid="wiki-results" className="mt-2 divide-y divide-border_detail overflow-hidden rounded-xl border border-border_detail bg-color_main">
                        {found.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className="block min-h-11 px-4 py-2.5 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent">
                                    <span className="font-semibold text-color_text">{item.title}</span>
                                    <span className="ms-2 text-xs text-color_text_sec">{categories[item.category]}</span>
                                    <span className="line-clamp-1 text-sm text-color_text_sec">{item.summary}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : null}
            </div>
        </div>
    );
}

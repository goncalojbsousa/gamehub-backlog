/**
 * "Chip giải thích" (doc 117): finds the words of the glossary inside a page's text while the page is built. The first
 * time a word comes up it becomes a `term`, drawn underlined; headings, links, code and table heads are left alone.
 */
import type { LocaleCode } from '@/src/constants/locales';
import type { Block, Inline, ListBlock } from './markdown';
import { wikiIn, wikiPath, wikiText } from './pages';
import type { WikiPage } from './types';

export interface Term {
    title: string;
    summary: string;
    href: string;
}

/** Glossary pages written in the page's own language, except the one about the page's own subject (same slug or same title). */
export function termsFor(page: WikiPage, locale: LocaleCode): Term[] {
    const { lang, text } = wikiText(page, locale);
    return wikiIn('glossary').flatMap((g) => {
        const words = g.text[lang];
        if (!words || g.slug === page.slug || words.title.toLowerCase() === text.title.toLowerCase()) return [];
        return [{ title: words.title, summary: words.summary, href: wikiPath(g) }];
    });
}

export function linkTerms(blocks: Block[], terms: readonly Term[], lang: 'vi' | 'en'): Block[] {
    if (!terms.length) return blocks;
    const byTitle = new Map(terms.map((t) => [t.title.normalize('NFC').toLowerCase(), t]));
    // Longest first: "phản ứng hoá học" before "hoá học". English also takes the plural.
    const names = [...byTitle.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const find = new RegExp(`(?<![\\p{L}\\p{N}])(${names.join('|')})${lang === 'en' ? '(?:e?s)?' : ''}(?![\\p{L}\\p{N}])`, 'giu');
    const used = new Set<Term>();

    const inText = (source: string): Inline[] => {
        const text = source.normalize('NFC');
        const out: Inline[] = [];
        let from = 0;
        for (const m of text.matchAll(find)) {
            const term = byTitle.get(m[1].toLowerCase());
            if (!term || used.has(term)) continue;
            used.add(term);
            if (m.index > from) out.push({ kind: 'text', text: text.slice(from, m.index) });
            out.push({ kind: 'term', text: m[0], term });
            from = m.index + m[0].length;
        }
        if (from < text.length) out.push({ kind: 'text', text: text.slice(from) });
        return out;
    };
    const spans = (list: Inline[]): Inline[] =>
        list.flatMap((s): Inline[] => (s.kind === 'text' ? inText(s.text) : s.kind === 'bold' || s.kind === 'italic' ? [{ ...s, children: spans(s.children) }] : [s]));
    const items = (list: ListBlock): ListBlock => ({ ...list, items: list.items.map((i) => ({ text: spans(i.text), ...(i.sub ? { sub: items(i.sub) } : {}) })) });

    return blocks.map((b): Block => {
        if (b.kind === 'heading') return b;
        if (b.kind === 'list') return items(b);
        if (b.kind === 'table') return { ...b, rows: b.rows.map((row) => row.map(spans)) };
        return { ...b, text: spans(b.text) };
    });
}

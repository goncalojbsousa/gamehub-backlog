import type { Term } from './terms';

/**
 * The part of Markdown wiki pages use: `##` and `###` headings, paragraphs, `- ` and `1. ` lists (one level inside
 * another), tables, `> ` quotes, **bold**, *italic*, `code` and [links](/wiki/…). Read on the server into plain data,
 * drawn by src/components/wiki/markdown-body.tsx as React elements, so HTML in a page can only ever show as text.
 */
export type Inline =
    | { kind: 'text'; text: string }
    /** A word of the glossary, found by linkTerms (terms.ts). */
    | { kind: 'term'; text: string; term: Term }
    | { kind: 'code'; text: string }
    | { kind: 'bold' | 'italic'; children: Inline[] }
    | { kind: 'link'; href: string; external: boolean; children: Inline[] };

export interface ListItem {
    text: Inline[];
    sub?: ListBlock;
}
export interface ListBlock {
    kind: 'list';
    ordered: boolean;
    items: ListItem[];
}
export type Align = 'left' | 'center' | 'right';
export type Block =
    /** `id` counts headings, the same in every language: an address never carries Vietnamese words. */
    | { kind: 'heading'; level: 2 | 3; id: string; text: Inline[] }
    | { kind: 'paragraph' | 'quote'; text: Inline[] }
    | ListBlock
    | { kind: 'table'; align: Align[]; head: Inline[][]; rows: Inline[][][] };

const INLINE = /`([^`]+)`|\[([^\]]+)\]\(([^\s()]+(?:\([^\s()]*\)[^\s()]*)*)\)|\*\*(.+?)\*\*|\*([^\s*](?:[^*]*[^\s*])?)\*/;

export function inline(source: string): Inline[] {
    const out: Inline[] = [];
    let rest = source;
    while (rest) {
        const m = INLINE.exec(rest);
        if (!m) {
            out.push({ kind: 'text', text: rest });
            break;
        }
        if (m.index) out.push({ kind: 'text', text: rest.slice(0, m.index) });
        const [all, code, label, href, bold, italic] = m;
        if (code !== undefined) out.push({ kind: 'code', text: code });
        else if (bold !== undefined) out.push({ kind: 'bold', children: inline(bold) });
        else if (italic !== undefined) out.push({ kind: 'italic', children: inline(italic) });
        else if (/^https:\/\//.test(href)) out.push({ kind: 'link', href, external: true, children: inline(label) });
        else if (/^\/(?!\/)/.test(href)) out.push({ kind: 'link', href, external: false, children: inline(label) });
        // Any other scheme (javascript:, data:…) is not a link.
        else out.push(...inline(label));
        rest = rest.slice(m.index + all.length);
    }
    return out;
}

export const plain = (spans: Inline[]): string => spans.map((s) => ('text' in s ? s.text : plain(s.children))).join('');

const ITEM = /^(\s*)(?:[-*]|(\d+)\.)\s+(.*)$/;
const cells = (line: string): string[] => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const isDivider = (line: string | undefined): boolean => Boolean(line?.includes('-')) && /^\s*\|?[\s:|-]+\|?\s*$/.test(line!);
const alignOf = (cell: string): Align => (/^:.*:$/.test(cell) ? 'center' : cell.endsWith(':') ? 'right' : 'left');

export function parseMarkdown(source: string): Block[] {
    const lines = source.replace(/\r\n/g, '\n').split('\n');
    const blocks: Block[] = [];
    let headings = 0;
    let i = 0;
    const starts = (at: number): boolean => /^(#{2,3}|>)\s/.test(lines[at]) || ITEM.test(lines[at]) || (lines[at].trim().startsWith('|') && isDivider(lines[at + 1]));
    while (i < lines.length) {
        const line = lines[i];
        if (!line.trim()) {
            i++;
            continue;
        }
        const heading = /^(#{2,3})\s+(.*)$/.exec(line);
        if (heading) {
            blocks.push({ kind: 'heading', level: heading[1].length as 2 | 3, id: `section-${++headings}`, text: inline(heading[2].trim()) });
            i++;
            continue;
        }
        if (line.startsWith('> ')) {
            const text: string[] = [];
            while (i < lines.length && lines[i].startsWith('>')) text.push(lines[i++].replace(/^>\s?/, '').trim());
            blocks.push({ kind: 'quote', text: inline(text.join(' ').trim()) });
            continue;
        }
        if (line.trim().startsWith('|') && isDivider(lines[i + 1])) {
            const head = cells(line);
            const align = cells(lines[i + 1]).map(alignOf);
            const rows: Inline[][][] = [];
            for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) {
                const row = cells(lines[i]);
                rows.push(head.map((_, c) => inline(row[c] ?? '')));
            }
            blocks.push({ kind: 'table', align: head.map((_, c) => align[c] ?? 'left'), head: head.map(inline), rows });
            continue;
        }
        if (ITEM.test(line)) {
            // Each item's lines are joined first: a wrapped line belongs to the item above it.
            const items: Array<{ indent: number; ordered: boolean; text: string }> = [];
            for (; i < lines.length && lines[i].trim(); i++) {
                const m = ITEM.exec(lines[i]);
                if (m) items.push({ indent: m[1].length, ordered: m[2] !== undefined, text: m[3] });
                else if (/^\s/.test(lines[i])) items[items.length - 1].text += ` ${lines[i].trim()}`;
                else break;
            }
            const list: ListBlock = { kind: 'list', ordered: items[0].ordered, items: [] };
            for (const item of items) {
                const last = list.items[list.items.length - 1];
                if (item.indent > items[0].indent && last) {
                    last.sub ??= { kind: 'list', ordered: item.ordered, items: [] };
                    last.sub.items.push({ text: inline(item.text) });
                } else list.items.push({ text: inline(item.text) });
            }
            blocks.push(list);
            continue;
        }
        const text = [line.trim()];
        for (i++; i < lines.length && lines[i].trim() && !starts(i); i++) text.push(lines[i].trim());
        blocks.push({ kind: 'paragraph', text: inline(text.join(' ')) });
    }
    return blocks;
}

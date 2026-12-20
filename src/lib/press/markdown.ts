/**
 * The press texts live once, in docs/press/*.md, and /press shows them as they are.
 * This reads the small part of Markdown those files use: one `#` title, `##` headings,
 * paragraphs, `- ` lists, `> ` quotes and **bold**. HTML comments are notes for the
 * team and never shown.
 *
 * A slot the owner still has to fill is written `[chủ dự án điền: …]`. It never reaches
 * a reader: inside a sentence it becomes a short neutral word, and a paragraph that is
 * nothing but slots becomes a neutral line (PENDING below). A bold paragraph of slots only
 * (the place and date line of a release) is left out until it is filled. Pure, so tests can run it.
 */

export type PressLang = 'vi' | 'en';

/** A run of text; `slot` marks where the owner's text will go. */
export interface Span {
    text: string;
    bold?: boolean;
    slot?: boolean;
}

export type Block =
    | { kind: 'h2'; text: string }
    | { kind: 'p'; spans: Span[] }
    | { kind: 'quote'; spans: Span[] }
    | { kind: 'list'; items: Span[][] };

export interface PressDoc {
    title: string;
    blocks: Block[];
}

/** The owner's slot, as written in the files. */
export const SLOT = /\[chủ dự án điền(?::[^\]]*)?\]/g;

/** What a reader sees instead of a slot, in the language of the text. */
export const PENDING: Record<PressLang, { inline: string; block: string }> = {
    vi: { inline: '(đang cập nhật)', block: 'Phần này sẽ có trong bản phát hành chính thức.' },
    en: { inline: '(to be announced)', block: 'This part will be in the official release.' },
};

/** Text with **bold** and slots, cut into spans. */
export function spans(line: string): Span[] {
    const out: Span[] = [];
    line.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
        if (!part) return;
        const bold = part.startsWith('**') && part.endsWith('**');
        const body = bold ? part.slice(2, -2) : part;
        let last = 0;
        for (const m of body.matchAll(SLOT)) {
            if (m.index! > last) out.push({ text: body.slice(last, m.index), ...(bold ? { bold } : {}) });
            out.push({ text: m[0], slot: true, ...(bold ? { bold } : {}) });
            last = m.index! + m[0].length;
        }
        if (last < body.length) out.push({ text: body.slice(last), ...(bold ? { bold } : {}) });
    });
    return out;
}

export function parsePress(md: string): PressDoc {
    const lines = md.replace(/<!--[\s\S]*?-->/g, '').replace(/\r\n/g, '\n').split('\n');
    let title = '';
    const blocks: Block[] = [];
    let para: string[] = [];
    const flush = () => {
        if (para.length) blocks.push({ kind: 'p', spans: spans(para.join(' ')) });
        para = [];
    };
    for (const raw of lines) {
        const line = raw.trim();
        if (!line) {
            flush();
            continue;
        }
        if (line.startsWith('# ')) {
            flush();
            title = line.slice(2).trim();
        } else if (line.startsWith('## ')) {
            flush();
            blocks.push({ kind: 'h2', text: line.slice(3).trim() });
        } else if (line.startsWith('> ')) {
            flush();
            blocks.push({ kind: 'quote', spans: spans(line.slice(2).trim()) });
        } else if (line.startsWith('- ')) {
            flush();
            const prev = blocks[blocks.length - 1];
            const item = spans(line.slice(2).trim());
            if (prev?.kind === 'list') prev.items.push(item);
            else blocks.push({ kind: 'list', items: [item] });
        } else para.push(line);
    }
    flush();
    return { title, blocks };
}

/** True when a paragraph or quote holds nothing but slots (and punctuation). */
export function onlySlots(s: Span[]): boolean {
    return s.some((x) => x.slot) && s.every((x) => x.slot || !/[\p{L}\p{N}]/u.test(x.text));
}

/** A bold line of slots only (place and date of a release): shown once it is filled, never as a placeholder. */
export function hiddenUntilFilled(s: Span[]): boolean {
    return onlySlots(s) && s.every((x) => x.bold);
}

/** The same document with the slots' wording removed (the flag stays), so not even the page's source carries it. */
export function withoutSlotText(doc: PressDoc): PressDoc {
    const clean = (s: Span[]): Span[] => s.map((x) => (x.slot ? { ...x, text: '' } : x));
    return {
        title: doc.title,
        blocks: doc.blocks.map((b) => (b.kind === 'p' || b.kind === 'quote' ? { ...b, spans: clean(b.spans) } : b.kind === 'list' ? { ...b, items: b.items.map(clean) } : b)),
    };
}

/** Fills `{name}` with the page's numbers. */
export function fill(text: string, values: Record<string, string>): string {
    return text.replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all);
}

/** The sections of a boilerplate file: `## 50`, `## 100`, `## 250`, each one or more paragraphs. */
export function boilerplates(doc: PressDoc): Array<{ words: number; paragraphs: string[] }> {
    const out: Array<{ words: number; paragraphs: string[] }> = [];
    for (const b of doc.blocks) {
        if (b.kind === 'h2') out.push({ words: Number(b.text), paragraphs: [] });
        else if (b.kind === 'p' && out.length) out[out.length - 1].paragraphs.push(b.spans.map((s) => s.text).join(''));
    }
    return out;
}

/** Plain text of a document for a reader: slots replaced, numbers filled (the files in the zip). */
export function plainText(md: string, lang: PressLang, values: Record<string, string>): string {
    const doc = parsePress(md);
    const line = (s: Span[]) => (onlySlots(s) ? PENDING[lang].block : fill(s.map((x) => (x.slot ? PENDING[lang].inline : x.text)).join(''), values));
    const parts = [doc.title];
    for (const b of doc.blocks) {
        if (b.kind === 'h2') parts.push(b.text);
        else if (b.kind === 'p') {
            if (!hiddenUntilFilled(b.spans)) parts.push(line(b.spans));
        }
        else if (b.kind === 'quote') parts.push(`"${line(b.spans)}"`);
        else parts.push(b.items.map((i) => `- ${line(i)}`).join('\n'));
    }
    return `${parts.join('\n\n')}\n`;
}

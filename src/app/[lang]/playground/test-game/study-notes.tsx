'use client';

/**
 * "Sổ tay học tập" for studios (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md §4): what g9k-notes.json looks
 * like, the one SDK call, and a checker that runs in this page. The pasted text goes nowhere.
 */
import { useState } from 'react';
import { checkNotes, NOTE_LIMITS, NOTES_FILE, NOTES_VERSION } from '@/src/lib/learn/standard';
import { usePlaygroundCopy } from '../copy';
import { card, input, primary, secondary } from '../shared';

const SAMPLE = JSON.stringify(
    {
        version: NOTES_VERSION,
        notes: [
            {
                id: 'vitamin-c',
                kind: 'found',
                title: { vi: 'Cam và chanh có vitamin C', en: 'Oranges and limes have vitamin C' },
                text: { vi: 'Cơ thể người không tự tạo ra vitamin C, nên ta lấy nó từ rau quả.', en: 'The human body cannot make vitamin C, so we get it from fruit and vegetables.' },
                source: 'NIH Office of Dietary Supplements, Vitamin C',
            },
        ],
    },
    null,
    2
);
const CALL = `// the player has just met this note; saying it again is harmless\nif (window.G9K && G9K.learn) G9K.learn('vitamin-c');`;
/** Errors listed at once; the rest show after these are fixed. */
const SHOWN = 12;

const LIMITS: Record<string, number> = { version: NOTES_VERSION, max: NOTE_LIMITS.notes, title: NOTE_LIMITS.title, text: NOTE_LIMITS.text };
const limits = (line: string) => line.replace(/\{(\w+)\}/g, (_, k: string) => String(LIMITS[k]));

export function StudyNotes() {
    const c = usePlaygroundCopy().studyNotes;
    const [text, setText] = useState('');
    const [report, setReport] = useState<ReturnType<typeof checkNotes> | null>(null);
    const [copied, setCopied] = useState(false);
    const code = 'overflow-x-auto rounded-lg border border-border_detail bg-color_main p-3 text-xs leading-relaxed text-color_text';
    return (
        <section id="study-notes" aria-labelledby="pg-notes" className={`${card} mt-6 min-w-0 scroll-mt-28`}>
            <h2 id="pg-notes" className="text-lg font-semibold text-color_text">{c.title}</h2>
            <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>
            <ol className="mt-4 grid gap-5 lg:grid-cols-2">
                <li className="min-w-0">
                    <p className="mb-2 text-sm text-color_text">1. {c.file.replace('{file}', NOTES_FILE)}</p>
                    <pre dir="ltr" className={code}><code>{SAMPLE}</code></pre>
                    <button type="button" className={`${secondary} mt-2`} onClick={() => void navigator.clipboard?.writeText(SAMPLE).then(() => setCopied(true))}>
                        {copied ? c.copied : c.copy}
                    </button>
                </li>
                <li className="min-w-0">
                    <p className="mb-2 text-sm text-color_text">2. {c.call}</p>
                    <pre dir="ltr" className={code}><code>{CALL}</code></pre>
                    <p className="mb-2 mt-4 text-sm text-color_text">3. {c.review}</p>
                    <label className="mt-4 block text-sm font-medium text-color_text">
                        {c.paste.replace('{file}', NOTES_FILE)}
                        <textarea
                            dir="ltr"
                            rows={6}
                            spellCheck={false}
                            className={`${input} mt-2 font-mono`}
                            value={text}
                            onChange={(e) => {
                                setText(e.target.value);
                                setReport(null);
                            }}
                        />
                    </label>
                    <button type="button" className={`${primary} mt-2`} disabled={!text.trim()} onClick={() => setReport(checkNotes(text))}>
                        {c.check}
                    </button>
                    <div role="status" data-testid="notes-report" className="mt-3 text-sm text-color_text">
                        {report && !report.errors.length ? <p>✓ {c.ok.replace('{n}', String(report.notes.length))}</p> : null}
                        {report?.errors.length ? (
                            <ul className="space-y-1">
                                {report.errors.slice(0, SHOWN).map((e, i) => (
                                    <li key={i}>
                                        ✗ {[e.note, e.field].filter(Boolean).length ? <code dir="ltr">{[e.note, e.field].filter(Boolean).join(' · ')}</code> : null}{' '}
                                        {limits(c.err[e.code])}
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </div>
                </li>
            </ol>
        </section>
    );
}

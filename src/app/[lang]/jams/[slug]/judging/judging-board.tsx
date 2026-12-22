'use client';

/**
 * Doc 70 §7a · One judge's list: play, two marks, the fact check when that is their role, and standing aside.
 * Doc 79 · In a jam judged in blind pairs, the pairs come first and the list, which has names, opens on request.
 */
import { useCallback, useEffect, useState } from 'react';
import type { JudgeSeat, JudgingEntry } from '@/src/lib/jams/judging';
import type { FactCheck } from '@/src/lib/jams/rules';
import { PairBoard } from './pair-board';
import { judgingWords, type JudgingWords } from './words';

type Data = Omit<JudgeSeat, 'jamId'> & { entries: JudgingEntry[]; studios: Array<{ entryId: string; name: string; recused: boolean }> };
const BOX = 'rounded-xl border border-border_detail bg-color_sec p-4 sm:p-5';
const BTN = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_main px-4 text-sm font-semibold text-color_text hover:bg-color_hover disabled:opacity-50';
const FIELD = 'rounded-lg border border-border_detail bg-color_main px-3 py-2 text-base text-color_text';
const CHECKS: FactCheck[] = ['PENDING', 'PASS', 'FAIL', 'NOT_NEEDED'];

export function JudgingBoard({ slug, title, theme, vietnamese }: { slug: string; title: string; theme: string; vietnamese: boolean }) {
    const w = judgingWords(vietnamese);
    const [data, setData] = useState<Data | null>(null);
    const [failed, setFailed] = useState(false);
    /** Blind jam: the judge asked for the list with names, which the server gives once no pair is left. */
    const [named, setNamed] = useState(false);
    const [finished, setFinished] = useState(false);
    const load = useCallback(async () => {
        const res = await fetch(`/api/jams/${slug}/judging${named ? '?names=1' : ''}`, { cache: 'no-store', credentials: 'same-origin' }).catch(() => null);
        if (res?.ok) setData(await res.json());
        else setFailed(true);
    }, [slug, named]);
    useEffect(() => {
        void load();
    }, [load]);

    async function write(id: string, body: object): Promise<boolean> {
        const res = await fetch(`/api/jams/${slug}/judging/${id}`, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
        if (res?.ok) await load();
        return Boolean(res?.ok);
    }

    const blind = Boolean(data && data.mode !== 'SINGLE' && data.canScore);
    const marks = Boolean(data?.canScore && data.mode !== 'PAIRS');
    const toMark = data?.entries.filter((e) => e.accepted && !e.recused) ?? [];
    return (
        <>
            <header className="mb-5">
                <p className="text-sm font-semibold text-color_text_sec">{title}</p>
                <h1 className="text-3xl font-extrabold tracking-tight text-color_text">{w.heading}</h1>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-color_text_sec">{(blind ? w.pairLead : w.lead).replace('{theme}', () => theme)}</p>
                {data?.canScore && (!blind || data.published) ? (
                    <p className="mt-2 text-sm font-semibold text-color_text">
                        {data.published ? w.locked : w.progress.replace('{n}', String(toMark.filter((e) => e.mine).length)).replace('{total}', String(toMark.length))}
                    </p>
                ) : null}
            </header>
            {failed && !data ? <p role="alert" className={BOX}>{w.failed}</p> : null}
            {data && blind && !data.published ? (
                <>
                    {/* Standing aside from a studio may retire the open pair: start the board again. */}
                    <PairBoard key={data.studios.filter((s) => s.recused).length} slug={slug} w={w} both={data.mode === 'BOTH'} onFinished={setFinished} onRecused={() => void load()} />
                    <details className={`${BOX} mt-4`}>
                        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-color_text">{w.tiesTitle}</summary>
                        <p className="text-sm text-color_text_sec">{w.tiesLead}</p>
                        <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
                            {data.studios.map((s) => (
                                <li key={s.entryId} className="flex min-h-12 min-w-0 flex-wrap items-center justify-between gap-x-3 border-t border-border_detail text-sm text-color_text">
                                    <span className="min-w-0 break-words font-semibold">{s.name}</span>
                                    {s.recused ? (
                                        <span className="text-color_text_sec">{w.tiesOut}</span>
                                    ) : (
                                        <button type="button" onClick={() => window.confirm(w.recuseAsk) && void write(s.entryId, { recuse: '' })} className="min-h-11 font-medium text-color_text_sec underline">
                                            {w.recuse}
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </details>
                </>
            ) : null}
            {data && blind && (marks || data.canFactCheck) ? (
                <section className="mb-4 mt-8">
                    <h2 className="text-xl font-bold text-color_text">{marks ? w.namesSingle : w.namesFacts}</h2>
                    {!finished && !data.published ? (
                        <p className="mt-1 text-sm text-color_text_sec">{w.namesWarn}</p>
                    ) : named ? null : (
                        <button type="button" onClick={() => setNamed(true)} className={`${BTN} mt-2`}>
                            {w.namesOpen}
                        </button>
                    )}
                </section>
            ) : null}
            {data && data.entries.length === 0 && !blind ? <p className={BOX}>{w.empty}</p> : null}
            <ul className="grid gap-4 lg:grid-cols-2 lg:items-start">
                {data?.entries.map((e) => (
                    <li key={e.id} className={`${BOX} min-w-0`}>
                        <Entry e={e} can={data} marks={marks} w={w} write={(body) => write(e.id, body)} />
                    </li>
                ))}
            </ul>
        </>
    );
}

function Entry({ e, can, marks, w, write }: { e: JudgingEntry; can: Data; marks: boolean; w: JudgingWords; write: (body: object) => Promise<boolean> }) {
    const [judge, setJudge] = useState(e.mine ? String(e.mine.judgeScore) : '');
    const [theme, setTheme] = useState(e.mine ? String(e.mine.themeScore) : '');
    const [check, setCheck] = useState<FactCheck>(e.factCheck);
    const [note, setNote] = useState(e.factCheckNote);
    const [busy, setBusy] = useState(false);
    const [said, setSaid] = useState<{ ok: boolean; what: 'scores' | 'fact' | 'recuse' } | null>(null);
    const mark = (v: string) => (/^\d{1,3}$/.test(v) && Number(v) <= 100 ? Number(v) : null);
    const ready = mark(judge) !== null && mark(theme) !== null;

    async function save(what: 'scores' | 'fact' | 'recuse', body: object) {
        setBusy(true);
        setSaid({ ok: await write(body), what });
        setBusy(false);
    }
    const answer = (what: 'scores' | 'fact' | 'recuse') =>
        said?.what === what ? (
            <span role={said.ok ? 'status' : 'alert'} className={`text-sm font-semibold ${said.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600'}`}>
                {said.ok ? w.saved : w.error}
            </span>
        ) : null;

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-color_text">{e.title}</h2>
                    <p className="text-sm text-color_text_sec">{w.by.replace('{studio}', () => e.studio)}</p>
                </div>
                <a href={e.href} target="_blank" rel="noopener noreferrer" className={BTN}>
                    {w.play}
                </a>
            </div>
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-color_text">{e.description}</p>
            {e.note ? <p className="mt-1 whitespace-pre-line break-words text-sm text-color_text_sec">{e.note}</p> : null}
            {!e.accepted ? <p className="mt-2 text-sm text-color_text_sec">{w.external}</p> : null}

            {e.recused ? (
                <p className="mt-3 rounded-lg bg-color_main px-3 py-2 text-sm font-semibold text-color_text">{w.recused}</p>
            ) : (
                <>
                    {marks && !e.accepted ? <p className="mt-1 text-sm text-color_text_sec">{w.waiting}</p> : null}
                    {marks && e.accepted ? (
                        <form
                            className="mt-3 grid gap-3 sm:grid-cols-2"
                            onSubmit={(ev) => {
                                ev.preventDefault();
                                void save('scores', { scores: { judgeScore: mark(judge), themeScore: mark(theme) } });
                            }}
                        >
                            {([[w.judge, w.judgeHint, judge, setJudge], [w.themeMark, w.themeHint, theme, setTheme]] as const).map(([name, hint, value, set]) => (
                                <label key={name} className="grid content-between gap-1 text-sm font-semibold text-color_text">
                                    <span>
                                        {name}
                                        <span className="block text-xs font-normal leading-snug text-color_text_sec">{hint}</span>
                                    </span>
                                    <input type="number" inputMode="numeric" min={0} max={100} step={1} required disabled={can.published || busy} value={value} onChange={(ev) => set(ev.target.value)} className={`${FIELD} min-h-11 w-28`} />
                                </label>
                            ))}
                            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                                <button type="submit" disabled={!ready || busy || can.published} className={BTN}>
                                    {w.save}
                                </button>
                                {answer('scores')}
                            </div>
                        </form>
                    ) : null}
                    {can.canFactCheck ? (
                        <form
                            className="mt-4 grid gap-2 border-t border-border_detail pt-3"
                            onSubmit={(ev) => {
                                ev.preventDefault();
                                void save('fact', { factCheck: check, note });
                            }}
                        >
                            <label className="grid gap-1 text-sm font-semibold text-color_text">
                                {w.fact}
                                <select value={check} disabled={can.published || busy} onChange={(ev) => setCheck(ev.target.value as FactCheck)} className={`${FIELD} min-h-11 w-full sm:w-60`}>
                                    {CHECKS.map((k) => (
                                        <option key={k} value={k}>
                                            {w.facts[k]}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid gap-1 text-xs text-color_text_sec">
                                {w.factNote}
                                <textarea value={note} maxLength={500} disabled={can.published || busy} onChange={(ev) => setNote(ev.target.value)} className={`${FIELD} min-h-16`} />
                            </label>
                            <div className="flex flex-wrap items-center gap-3">
                                <button type="submit" disabled={busy || can.published || (check === 'FAIL' && note.trim().length < 10)} className={BTN}>
                                    {w.factSave}
                                </button>
                                {answer('fact')}
                            </div>
                        </form>
                    ) : null}
                    {!can.published ? (
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                            <button type="button" disabled={busy} onClick={() => window.confirm(w.recuseAsk) && void save('recuse', { recuse: '' })} className="min-h-11 text-sm font-medium text-color_text_sec underline">
                                {w.recuse}
                            </button>
                            {said?.ok ? null : answer('recuse')}
                        </div>
                    ) : null}
                </>
            )}
        </>
    );
}

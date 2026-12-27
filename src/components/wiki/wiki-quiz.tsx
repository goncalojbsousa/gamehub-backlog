'use client';

import { useEffect, useRef, useState } from 'react';
import type { WikiQuestion } from '@/src/lib/wiki/types';

export interface WikiQuizCopy {
    title: string;
    invite: string;
    start: string;
    /** {n} and {total} */
    step: string;
    right: string;
    /** {option} */
    wrong: string;
    next: string;
    finish: string;
    done: string;
    review: string;
    clean: string;
    again: string;
}

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const MAIN = `inline-flex min-h-12 items-center justify-center rounded-lg bg-color_accent px-6 font-bold text-white transition hover:brightness-110 dark:text-background ${FOCUS}`;

/**
 * "Chip đố bạn" (doc 118): the questions of one wiki page, one at a time, after the reading. No clock; a wrong answer is
 * crossed out and the reader picks again. It saves and sends nothing itself: `onDone` gets the number answered right at
 * the first pick, and only /chip/quiz passes `scoreLine` and keeps it (rule P8, doc 144).
 */
export function WikiQuiz({ questions, copy, onDone, scoreLine }: {
    questions: WikiQuestion[];
    copy: WikiQuizCopy;
    onDone?: (score: number) => void;
    /** "{n}/{total}" line for the end screen; without it the quiz shows no score. */
    scoreLine?: string;
}) {
    /** -1: not started; questions.length: finished. */
    const [at, setAt] = useState(-1);
    const [tried, setTried] = useState<number[]>([]);
    const [missed, setMissed] = useState<number[]>([]);
    const heading = useRef<HTMLParagraphElement>(null);

    // The button that was pressed is gone: a keyboard or screen reader goes on from the new question.
    useEffect(() => {
        if (at >= 0) heading.current?.focus({ preventScroll: true });
    }, [at]);

    const go = (to: number) => {
        setTried([]);
        if (to === 0) setMissed([]);
        setAt(to);
        if (to === questions.length) onDone?.(questions.length - missed.length);
    };
    const question = questions[at];
    const last = tried.at(-1);
    const solved = question !== undefined && last === question.answer;

    const pick = (option: number) => {
        if (solved || tried.includes(option)) return;
        setTried([...tried, option]);
        if (option !== question.answer && !missed.includes(at)) setMissed([...missed, at]);
    };

    return (
        <section aria-labelledby="quiz" data-testid="wiki-quiz" className="mt-8 rounded-xl border border-border_detail bg-color_hover p-4 sm:p-5">
            <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/brand/chip-fox/${solved || at === questions.length ? 'chip-cheer' : 'chip-think'}.svg`} width={56} height={56} alt="" loading="lazy" className="h-14 w-14 shrink-0 object-contain" />
                <div className="min-w-0">
                    <h2 id="quiz" className="text-xl font-bold text-color_text">{copy.title}</h2>
                    {question ? <p className="text-sm text-color_text_sec">{copy.step.replace('{n}', String(at + 1)).replace('{total}', String(questions.length))}</p> : null}
                </div>
            </div>

            {/* One bar per question: where the reader is. */}
            {question ? (
                <div aria-hidden="true" className="mt-3 flex gap-1.5">
                    {questions.map((q, i) => (
                        <span key={q.ask} className={`h-1.5 flex-1 rounded-full ${i < at || (i === at && solved) ? 'bg-color_accent' : 'bg-border_detail'}`} />
                    ))}
                </div>
            ) : null}

            {at < 0 ? (
                <>
                    <p className="mt-3 text-[17px] text-color_text">{copy.invite}</p>
                    <button type="button" onClick={() => go(0)} className={`${MAIN} mt-3`}>{copy.start}</button>
                </>
            ) : question ? (
                <>
                    <p ref={heading} tabIndex={-1} className="mt-3 text-lg font-bold text-color_text outline-none">{question.ask}</p>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {question.options.map((option, i) => {
                            const right = solved && i === question.answer;
                            const wrong = tried.includes(i) && i !== question.answer;
                            return (
                                <li key={option}>
                                    <button
                                        type="button"
                                        onClick={() => pick(i)}
                                        aria-disabled={solved || wrong}
                                        className={`flex min-h-12 w-full items-center gap-2 rounded-lg border bg-color_main px-4 py-2 text-left text-[17px] text-color_text ${FOCUS} ${right ? 'border-2 border-color_accent font-bold' : 'border-border_detail'} ${wrong ? 'text-color_text_sec line-through' : ''} ${solved || wrong ? 'cursor-default' : 'hover:border-color_accent'}`}
                                    >
                                        {right || wrong ? <span aria-hidden="true">{right ? '✓' : '✕'}</span> : null}
                                        {option}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    <p role="status" className="mt-3 min-h-[3.5rem] text-[17px] text-color_text">
                        {solved ? (
                            <><strong className="font-bold">{copy.right}</strong> {question.why}</>
                        ) : last !== undefined ? (
                            copy.wrong.replace('{option}', () => question.options[last])
                        ) : null}
                    </p>
                    {solved ? (
                        <button type="button" onClick={() => go(at + 1)} className={`${MAIN} mt-2`}>{at + 1 < questions.length ? copy.next : copy.finish}</button>
                    ) : null}
                </>
            ) : (
                <>
                    <p ref={heading} tabIndex={-1} className="mt-3 text-lg font-bold text-color_text outline-none">{copy.done}</p>
                    {scoreLine ? <p data-testid="quiz-score" className="mt-1 text-2xl font-bold text-color_text">{scoreLine.replace('{n}', String(questions.length - missed.length)).replace('{total}', String(questions.length))}</p> : null}
                    <p className="mt-1 text-[17px] text-color_text">{missed.length ? copy.review : copy.clean}</p>
                    {missed.length ? (
                        <ul className="mt-2 grid list-disc gap-1.5 ps-6 text-[17px] text-color_text">
                            {missed.map((i) => (
                                <li key={i}>{questions[i].ask} <strong className="font-bold">{questions[i].options[questions[i].answer]}</strong></li>
                            ))}
                        </ul>
                    ) : null}
                    <button type="button" onClick={() => go(0)} className={`${MAIN} mt-4`}>{copy.again}</button>
                </>
            )}
        </section>
    );
}

'use client';

/** One quiz on a /chip/quiz page: remembers that it was finished, shares its address, offers an unfinished one. */
import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { WikiQuiz, type WikiQuizCopy } from '@/src/components/wiki/wiki-quiz';
import { markSolved, nextUnsolved, readSolved } from '@/src/lib/quiz/solved';
import { saveRound } from '@/src/lib/quiz/scores';
import { summary, type QuizTotal, type QuizTotals } from '@/src/lib/quiz/stats';
import type { WikiQuestion } from '@/src/lib/wiki/types';

export interface QuizRunCopy {
    share: string;
    copied: string;
    next: string;
    /** {n} and {total} */
    score: string;
    /** {avg}, {total} and {n} */
    everyone: string;
}

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const SECOND = `inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-bold text-color_text hover:border-color_accent ${FOCUS}`;

export function QuizRun({
    gameId,
    questions,
    quizCopy,
    copy,
    path,
    order,
    locale,
}: {
    gameId: string;
    questions: WikiQuestion[];
    quizCopy: WikiQuizCopy;
    copy: QuizRunCopy;
    /** The address to share, with the language prefix. */
    path: string;
    /** Every quiz id and address, to pick the next one. */
    order: { id: string; href: string }[];
    /** For writing numbers. */
    locale: string;
}) {
    const [next, setNext] = useState<string>();
    const [copied, setCopied] = useState(false);

    const [total, setTotal] = useState<QuizTotal>();
    useEffect(() => {
        let live = true;
        fetch('/api/quiz/stats')
            .then((r) => (r.ok ? (r.json() as Promise<QuizTotals>) : null))
            // A round posted meanwhile is newer than this (cached) list.
            .then((all) => { if (live && all?.[gameId]) setTotal((now) => now ?? all[gameId]); })
            .catch(() => {});
        return () => { live = false; };
    }, [gameId]);
    const shared = total && summary([total]);

    const done = (score: number) => {
        markSolved(gameId);
        saveRound(gameId, score);
        fetch('/api/quiz/stats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quizId: gameId, score }), keepalive: true })
            .then((r) => (r.ok ? (r.json() as Promise<QuizTotal>) : null))
            .then((t) => { if (t) setTotal(t); })
            .catch(() => {});
        const id = nextUnsolved(order.map((o) => o.id), gameId, readSolved());
        setNext(order.find((o) => o.id === id)?.href);
    };

    const share = async () => {
        const url = `${window.location.origin}${path}`;
        try {
            if (navigator.share) await navigator.share({ title: quizCopy.title, url });
            else {
                await navigator.clipboard.writeText(url);
                setCopied(true);
            }
        } catch {
            // The share sheet was closed, or the clipboard is refused: nothing to do.
        }
    };

    return (
        <>
            <WikiQuiz questions={questions} copy={quizCopy} onDone={done} scoreLine={copy.score} />
            {shared ? (
                <p data-testid="quiz-everyone" className="mt-2 text-sm text-color_text_sec">
                    {copy.everyone.replace('{avg}', shared.average.toLocaleString(locale)).replace('{total}', String(questions.length)).replace('{n}', shared.attempts.toLocaleString(locale))}
                </p>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center gap-3">
                {next ? (
                    <Link href={next} prefetch={false} data-testid="quiz-next" className={SECOND}>{copy.next} →</Link>
                ) : null}
                <button type="button" onClick={share} className={SECOND}>{copy.share}</button>
                <span role="status" className="text-sm text-color_text_sec">{copied ? copy.copied : ''}</span>
            </div>
        </>
    );
}

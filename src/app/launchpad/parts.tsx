'use client';

import { isLate, progressOf, type MilestoneView, type RoundStatus, type RoundView } from '@/src/lib/launchpad/rules';
import { fill } from '@/src/app/studio/copy';
import { useLaunchpadCopy } from './copy';

const STYLE: Record<RoundStatus, string> = {
    REVIEW: 'bg-color_hover text-color_text',
    CHANGES: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    OPEN: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    BUILDING: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    DELIVERED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    CANCELLED: 'bg-color_hover text-color_text_sec',
    REJECTED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
};

export function RoundPill({ status }: { status: RoundStatus }) {
    const { c } = useLaunchpadCopy();
    return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLE[status]}`}>{c.status[status]}</span>;
}

/** Accepted work as a share of the budget. */
export function RoundProgress({ round }: { round: Pick<RoundView, 'milestones'> }) {
    const { c } = useLaunchpadCopy();
    const n = progressOf(round.milestones);
    const label = fill(c.progress, { n });
    return (
        <div>
            <div role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-color_hover">
                <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${n}%` }} />
            </div>
            <p className="mt-1 text-sm text-color_text_sec">{label}</p>
        </div>
    );
}

export function MilestoneList({ milestones, closed = false }: { milestones: MilestoneView[]; closed?: boolean }) {
    const { c, date } = useLaunchpadCopy();
    return (
        <ol className="space-y-4">
            {milestones.map((m) => (
                <li key={m.position} className="flex gap-3">
                    <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${m.status === 'ACCEPTED' ? 'bg-emerald-600 text-white' : 'bg-color_hover text-color_text'}`}>
                        {m.status === 'ACCEPTED' ? '✓' : m.position}
                    </span>
                    <div className="min-w-0">
                        <p className="break-words font-medium text-color_text">{m.deliverable}</p>
                        <p className="text-sm text-color_text_sec">
                            {m.percent}% · {fill(c.due, { date: date(m.dueOn) })} · {c.milestone[m.status]}
                            {!closed && isLate(m) && <span className="font-semibold text-amber-800 dark:text-amber-300"> · {c.late}</span>}
                        </p>
                        {m.report && <p className="mt-1 whitespace-pre-line break-words text-sm text-color_text">{m.report}</p>}
                        {m.evidenceUrl && (
                            <a href={m.evidenceUrl} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">
                                {c.openEvidence}
                            </a>
                        )}
                    </div>
                </li>
            ))}
        </ol>
    );
}

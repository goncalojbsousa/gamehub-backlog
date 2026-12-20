'use client';

import { isLate, progressOf, type MilestoneView, type RoundStatus, type RoundView } from '@/src/lib/launchpad/rules';
import { fill } from '@/src/app/[lang]/studio/copy';
import { Bar, Icon, Pill, Steps, type Tone } from '@/src/components/studio-ui';
import { useLaunchpadCopy } from './copy';

const TONE: Record<RoundStatus, Tone> = {
    REVIEW: 'neutral',
    CHANGES: 'warn',
    OPEN: 'info',
    BUILDING: 'progress',
    DELIVERED: 'success',
    CANCELLED: 'muted',
    REJECTED: 'danger',
};

export function RoundPill({ status, onBand = false }: { status: RoundStatus; onBand?: boolean }) {
    const { c } = useLaunchpadCopy();
    return (
        <Pill tone={TONE[status]} onBand={onBand}>
            {c.status[status]}
        </Pill>
    );
}

/** Accepted work as a share of the budget. */
export function RoundProgress({ round, onBand = false, size }: { round: Pick<RoundView, 'milestones'>; onBand?: boolean; size?: 'md' | 'lg' }) {
    const { c } = useLaunchpadCopy();
    const n = progressOf(round.milestones);
    return <Bar value={n} label={fill(c.progress, { n })} onBand={onBand} size={size} />;
}

export function MilestoneList({ milestones, closed = false }: { milestones: MilestoneView[]; closed?: boolean }) {
    const { c, date } = useLaunchpadCopy();
    const current = milestones.find((m) => m.status !== 'ACCEPTED');
    return (
        <Steps
            layout="column"
            steps={milestones.map((m) => ({
                state: m.status === 'ACCEPTED' ? 'done' : m === current && !closed ? 'current' : 'todo',
                title: <span className="break-words">{m.deliverable}</span>,
                text: (
                    <>
                        {m.percent}% · {fill(c.due, { date: date(m.dueOn) })} · {c.milestone[m.status]}
                        {!closed && isLate(m) && <span className="font-semibold text-orange-700 dark:text-orange-300"> · {c.late}</span>}
                    </>
                ),
                extra: (
                    <>
                        {m.report && <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed text-color_text">{m.report}</p>}
                        {m.evidenceUrl && (
                            <a href={m.evidenceUrl} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-color_accent hover:underline">
                                {c.openEvidence}
                                <Icon name="external" className="h-4 w-4" />
                            </a>
                        )}
                    </>
                ),
            }))}
        />
    );
}

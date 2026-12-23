/**
 * The look of "Góp ý cùng Chip" (docs/nghiep-vu/95-gop-y-theo-game.md), drawn twice from the same
 * parts: once on the server as plain HTML, once in the browser with the buttons working (voice-live).
 * So nothing moves when the working copy takes over. No text of its own: words come from the server.
 */
import type { ReactNode } from 'react';
import type { VoiceCopy } from '@/src/lib/game-voice/copy';
import type { IdeaStatus, TagKind } from '@/src/lib/game-voice/rules';

export interface TagView { id: string; kind: TagKind; words: string; count: number }
export interface IdeaView { id: string; title: string; status: IdeaStatus; open: boolean; reason: string | null; votes: number; update: { id: string; href: string; title: string } | null }
/** Everything both copies draw; already in the page's language. */
export interface VoiceView { game: string; title: string; /** The game's studio reads what is written. */ studio: boolean; build: number | null; lang: string; tags: TagView[]; ideas: IdeaView[]; c: VoiceCopy }

export interface VoiceActions {
    tapped: ReadonlySet<string>;
    voted: ReadonlySet<string>;
    /** The idea named in the address (#idea-12), ringed. */
    here: string | null;
    onTag: (id: string) => void;
    onVote: (id: string) => void;
    onShare: (idea: IdeaView) => void;
    notice: { text: string; at: 'tags' | string } | null;
    /** The private box, opened by a tap (voice-note.tsx); the server draws only its button. */
    note: ReactNode;
}

const KINDS: readonly TagKind[] = ['LIKE', 'PROBLEM', 'IDEA'];
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const pill = `inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-left text-sm font-medium ${focus}`;
const off = 'border-border_detail bg-background text-color_text hover:bg-color_hover';
const on = 'border-color_accent bg-color_accent text-white dark:text-background';
const STATUS: Record<IdeaStatus, string> = {
    REVIEW: 'border-border_detail text-color_text',
    PLANNED: 'border-amber-400 text-amber-700 dark:text-amber-300',
    DONE: 'border-emerald-500 text-emerald-700 dark:text-emerald-300',
    DECLINED: 'border-border_detail text-color_text_sec',
};

export function NoteButton({ label, onClick }: { label: string; onClick?: () => void }) {
    return (
        <button type="button" onClick={onClick} className={`mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-color_accent underline underline-offset-4 ${focus}`}>
            <span aria-hidden="true">✎</span>
            {label}
        </button>
    );
}

export function VoiceParts({ view, act }: { view: VoiceView; act?: VoiceActions }) {
    const { c, tags, ideas } = view;
    const notice = (at: string) => (act?.notice?.at === at ? act.notice.text : '');
    return (
        <>
            <div className="mt-4 grid gap-5 lg:grid-cols-3">
                {KINDS.map((kind) => (
                    <div key={kind} role="group" aria-label={c[`kind_${kind}`]} className="min-w-0">
                        <h3 className="font-semibold text-color_text">{c[`kind_${kind}`]}</h3>
                        <ul className="mt-2 flex flex-wrap gap-2">
                            {tags.filter((t) => t.kind === kind).map((t) => {
                                const done = act?.tapped.has(t.id) ?? false;
                                return (
                                    <li key={t.id}>
                                        <button type="button" aria-pressed={done} onClick={act && !done ? () => act.onTag(t.id) : undefined} className={`${pill} ${done ? on : off}`}>
                                            {done ? <span aria-hidden="true">✓</span> : null}
                                            {t.words}
                                            {t.count > 0 ? <span className={`tabular-nums ${done ? '' : 'text-color_text_sec'}`}>{t.count}</span> : null}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
            <p role="status" className="mt-2 min-h-5 text-sm text-color_text_sec">{notice('tags')}</p>

            {act?.note ?? <NoteButton label={c.note} />}

            {ideas.length ? (
                <div id="ideas" className="mt-3 scroll-mt-24 border-t border-border_detail pt-4">
                    <h3 className="text-lg font-bold text-color_text">{c.ideas}</h3>
                    <p className="text-sm text-color_text_sec">{c.ideasLead}</p>
                    <ul className="mt-3 grid gap-3 xl:grid-cols-2">
                        {ideas.map((i) => {
                            const done = act?.voted.has(i.id) ?? false;
                            const note = notice(i.id);
                            return (
                                <li
                                    key={i.id}
                                    id={`idea-${i.id}`}
                                    className={`flex min-w-0 scroll-mt-24 flex-col rounded-lg border bg-background p-4 target:ring-2 target:ring-color_accent ${act?.here === i.id ? 'border-color_accent ring-2 ring-color_accent' : 'border-border_detail'}`}
                                >
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                                        <span className={`rounded-full border px-2.5 py-0.5 font-medium ${STATUS[i.status]}`}>{c[`st_${i.status}`]}</span>
                                        {i.votes > 0 ? <span className="tabular-nums text-color_text_sec">{c.wants.replace('{n}', String(i.votes))}</span> : null}
                                    </div>
                                    <p className="mt-2 break-words text-lg font-semibold text-color_text">{i.title}</p>
                                    {i.reason ? <p className="mt-1 break-words text-color_text_sec">{i.reason}</p> : null}
                                    {i.update ? (
                                        <a href={i.update.href} className={`mt-1 inline-flex min-h-11 items-center self-start text-sm font-medium text-color_accent hover:underline ${focus}`}>
                                            {i.update.title} →
                                        </a>
                                    ) : null}
                                    {i.status !== 'DECLINED' ? (
                                        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                                            {i.open ? (
                                                <button type="button" aria-pressed={done} onClick={act && !done ? () => act.onVote(i.id) : undefined} className={`${pill} ${done ? on : off}`}>
                                                    {done ? <><span aria-hidden="true">✓</span>{c.plusDone}</> : c.plus}
                                                </button>
                                            ) : null}
                                            <button type="button" aria-label={c.shareIdea.replace('{idea}', i.title)} onClick={act ? () => act.onShare(i) : undefined} className={`${pill} ${off}`}>
                                                {c.share}
                                            </button>
                                        </div>
                                    ) : null}
                                    {note ? <p role="status" className="mt-2 text-sm text-color_text_sec">{note}</p> : null}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ) : null}
        </>
    );
}

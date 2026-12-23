'use client';

/**
 * "Viết thêm, chỉ gửi riêng" (doc 95 §3.2): a private line about the game, from anyone, children and guests
 * included. Who reads it is said above the box, before a word is typed. The server covers personal details
 * before it keeps anything; Chip then says so, kindly, and shows the text as it was kept.
 */
import { useId, useRef, useState, type FormEvent } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { NOTE_MAX, NOTE_MIN, TAG_KINDS, type TagKind } from '@/src/lib/game-voice/rules';
import { authHeaders, registerGuest } from '@/src/lib/player/sync';
import { NoteButton, type VoiceView } from './voice-parts';

type Outcome = { say: string; kept?: string };

export function VoiceNote({ view }: { view: VoiceView }) {
    const { c } = view;
    const id = useId();
    const player = useOptionalPlayer();
    const box = useRef<HTMLTextAreaElement>(null);
    const [open, setOpen] = useState(false);
    const [kind, setKind] = useState<TagKind>('IDEA');
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [outcome, setOutcome] = useState<Outcome | null>(null);

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (busy || text.trim().length < NOTE_MIN) return;
        setBusy(true);
        setOutcome(null);
        try {
            // The anonymous player of this device; without one the note is kept with no player at all.
            const who = player?.identity ?? null;
            const known = who ? await registerGuest(who).catch(() => false) : false;
            const res = await fetch('/api/game-feedback/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(who && known ? authHeaders(who) : {}) },
                body: JSON.stringify({ game: view.game, kind, text, build: view.build, lang: view.lang }),
            });
            if (res.ok) {
                const kept = (await res.json()) as { text: string; masked: boolean };
                setText('');
                setOutcome(kept.masked ? { say: c.noteMasked, kept: kept.text } : { say: c.thanks });
            } else setOutcome({ say: res.status === 429 ? c.noteRate : c.failed });
        } catch {
            setOutcome({ say: c.failed });
        }
        setBusy(false);
    }

    if (!open) {
        return (
            <NoteButton
                label={c.note}
                onClick={() => {
                    setOpen(true);
                    // A keyboard that jumps up on a phone would cover who reads this.
                    if (window.matchMedia('(pointer: fine)').matches) requestAnimationFrame(() => box.current?.focus());
                }}
            />
        );
    }
    return (
        <form onSubmit={submit} data-testid="game-note" data-clarity-mask="true" className="mt-2 rounded-lg border border-border_detail bg-background p-4">
            <p className="font-semibold text-color_text">{c.note}</p>
            <p id={`${id}-who`} className="mt-1 text-sm text-color_text_sec">🔒 {view.studio ? c.noteStudio : c.noteTeam}</p>
            <fieldset className="mt-3">
                <legend className="text-sm font-semibold text-color_text">{c.noteAbout}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                    {TAG_KINDS.map((k) => (
                        <label key={k} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-color_accent ${kind === k ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                            <input type="radio" name={`${id}-kind`} value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
                            {c[`kind_${k}`]}
                        </label>
                    ))}
                </div>
            </fieldset>
            <label htmlFor={`${id}-text`} className="mt-3 block text-sm font-semibold text-color_text">{c.noteText}</label>
            <textarea
                ref={box}
                id={`${id}-text`}
                value={text}
                rows={3}
                maxLength={NOTE_MAX}
                autoComplete="off"
                aria-describedby={`${id}-who ${id}-count`}
                onChange={(e) => {
                    setText(e.target.value.slice(0, NOTE_MAX));
                    if (outcome) setOutcome(null);
                }}
                className="mt-1 w-full rounded-lg border border-border_detail bg-background p-3 text-base text-color_text focus:border-color_accent focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
                <button type="submit" disabled={busy || text.trim().length < NOTE_MIN} className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-5 font-semibold text-white hover:opacity-90 disabled:opacity-60 dark:text-background">
                    {c.noteSend}
                </button>
                <span id={`${id}-count`} className="text-sm tabular-nums text-color_text_sec">{text.trim().length}/{NOTE_MAX}</span>
            </div>
            <div role="status" className="text-sm text-color_text">
                {outcome ? <p className="mt-3">{outcome.say}</p> : null}
                {outcome?.kept ? <p className="mt-1 whitespace-pre-wrap break-words rounded-lg bg-color_hover px-3 py-2 text-color_text_sec">{outcome.kept}</p> : null}
            </div>
        </form>
    );
}

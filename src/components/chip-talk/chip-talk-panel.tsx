'use client';

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-games';
import { usePhoneLayout, useScrollLock, useVisibleBox, type VisibleBox } from '@/src/lib/mobile/use-visible-box';
import {
    GAME_QUESTIONS,
    GENERAL_QUESTIONS,
    TALK_MAX_CHARS,
    TALK_STORE,
    answerFor,
    type Mood,
    type QuestionId,
    type TalkFacts,
    type TalkGame,
} from '@/src/lib/chip/talk';
import type { TypedResult } from '@/src/lib/chip/talk-core';
import { Mascot } from '@/src/components/chat/mascot';
import { put, useChipTalkCopy, type ChipTalkCopy } from './copy';
import { useChipVoice } from './use-voice';

/** What the panel is about: a catalogue game, a game known only by its IGDB page, or nothing (general questions). */
export interface TalkTarget {
    /** Catalogue id, when the game is playable here. */
    id: string | null;
    /** Name shown in the title and the answers. */
    name: string;
    /** IGDB genre names, for a game that is not in the catalogue. */
    genres?: string[];
    /** Stable key for this game (slug), for the visit's conversation and similar picks. */
    key: string;
}

type Msg =
    | { id: number; from: 'me'; text: string }
    | { id: number; from: 'chip'; text: string; mood: Mood; games: TalkGame[]; ai?: boolean }
    | { id: number; from: 'wait' };

const KEEP = 24;
const storeKey = (target: TalkTarget | null) => `${TALK_STORE}:${target?.key ?? '-'}`;

function load(target: TalkTarget | null): Msg[] {
    try {
        const raw = sessionStorage.getItem(storeKey(target));
        const list = raw ? (JSON.parse(raw) as Msg[]) : [];
        return Array.isArray(list) ? list.filter((m) => m.from !== 'wait') : [];
    } catch {
        return [];
    }
}

/** The site header stays visible above the sheet unless the keyboard needs the room (as in the chat). */
const NAV_PX = 56;
function phoneBox(box: VisibleBox | null): React.CSSProperties | undefined {
    if (!box) return undefined;
    const gap = box.keyboard ? 0 : NAV_PX;
    return { top: box.top + gap, height: Math.max(0, box.height - gap), bottom: 'auto' };
}

function factsUrl(target: TalkTarget | null): string {
    const p = new URLSearchParams();
    if (target?.id) p.set('game', target.id);
    else if (target) {
        if (target.genres?.length) p.set('genres', target.genres.join(','));
        p.set('seed', target.key);
    }
    const q = p.toString();
    return `/api/chip/talk${q ? `?${q}` : ''}`;
}

const FALLBACK_KEY: Record<Extract<TypedResult, { kind: 'fallback' }>['reason'], keyof ChipTalkCopy['fallback']> = {
    'not-allowed': 'notAllowed',
    busy: 'busy',
    error: 'error',
    unsafe: 'unsafe',
    pii: 'pii',
    link: 'link',
    forbidden: 'forbidden',
    empty: 'empty',
    long: 'long',
};

/**
 * "Hỏi Chip về game" (doc 39): a sheet where a player asks Chip, and only
 * Chip, about one game. Ready-made questions for everyone, answered here from
 * the facts the server sends; a typing box only when the server says this is a
 * signed-in adult (and CHIP_TALK=ai with a model key). The conversation lives
 * in sessionStorage for the visit. Downloaded on the first tap, never before.
 */
export function ChipTalkPanel({
    open,
    onClose,
    target,
    source,
    initialFacts = null,
}: {
    open: boolean;
    onClose: () => void;
    target: TalkTarget | null;
    source: 'game' | 'chat';
    initialFacts?: TalkFacts | null;
}) {
    const { locale } = useLanguage();
    const c = useChipTalkCopy();
    const player = useOptionalPlayer();
    const voice = useChipVoice(locale);
    const stopVoice = voice.stop;
    const [facts, setFacts] = useState<TalkFacts | null>(initialFacts);
    const [failed, setFailed] = useState(false);
    const [messages, setMessages] = useState<Msg[]>([]);
    const [text, setText] = useState('');
    const listRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const nextId = useRef(1);
    const opened = useRef(false);

    const track = useCallback((name: string, props: Record<string, string | number>) => void player?.record({ kind: 'track', name, props }), [player]);
    const gameId = target?.id ?? '';

    const fetchFacts = useCallback(async () => {
        setFailed(false);
        try {
            const res = await fetch(factsUrl(target));
            if (!res.ok) throw new Error(String(res.status));
            setFacts((await res.json()) as TalkFacts);
        } catch {
            setFailed(true);
        }
    }, [target]);

    useEffect(() => {
        const saved = load(target);
        nextId.current = saved.reduce((max, m) => Math.max(max, m.id), 0) + 1;
        setMessages(saved);
        if (!initialFacts) void fetchFacts();
    }, [target, initialFacts, fetchFacts]);

    useEffect(() => {
        try {
            sessionStorage.setItem(storeKey(target), JSON.stringify(messages.filter((m) => m.from !== 'wait').slice(-KEEP)));
        } catch {
            /* private mode: still works, just not kept */
        }
    }, [messages, target]);

    // Counted once per opening: which game and from where, never who.
    useEffect(() => {
        if (!open) {
            opened.current = false;
            stopVoice();
            return;
        }
        if (opened.current || !facts) return;
        opened.current = true;
        track('chip_talk_open', { source, game: gameId, kind: facts.game?.kind ?? 'general' });
    }, [open, facts, source, gameId, track, stopVoice]);

    const phone = usePhoneLayout();
    const box = useVisibleBox(open && phone);
    useScrollLock(open && phone);

    useEffect(() => {
        if (!open) return;
        const id = requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight }));
        return () => cancelAnimationFrame(id);
    }, [messages, open, box?.height]);

    useEffect(() => {
        if (!open) return;
        if (window.matchMedia('(pointer: fine)').matches) closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    const name = target?.name ?? '';
    const questions: readonly QuestionId[] = target ? GAME_QUESTIONS : GENERAL_QUESTIONS;
    const label = (q: QuestionId) => (q === 'learn' && !target ? c.learnGeneralQuestion : c.questions[q]);

    const ask = (q: QuestionId) => {
        if (!facts) return;
        const a = answerFor(q, facts, c.words, locale, name);
        const me = nextId.current++;
        const chip = nextId.current++;
        setMessages((list) => [...list, { id: me, from: 'me', text: label(q) }, { id: chip, from: 'chip', text: a.text, mood: a.mood, games: a.games }]);
        track('chip_talk_question', { q, game: gameId, kind: facts.game?.kind ?? 'general' });
        voice.speak(a.text);
    };

    const send = async (e: React.FormEvent) => {
        e.preventDefault();
        const question = text.trim();
        if (question.length < 2 || !facts?.canType) return;
        setText('');
        const me = nextId.current++;
        const wait = nextId.current++;
        setMessages((list) => [...list, { id: me, from: 'me', text: question }, { id: wait, from: 'wait' }]);
        // Counted without its words.
        track('chip_talk_typed', { game: gameId });
        let result: TypedResult;
        try {
            const res = await fetch('/api/chip/talk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: question, game: target?.id ?? null, name: target?.id ? '' : name, genres: target?.genres ?? [], locale }),
            });
            result = res.ok ? ((await res.json()) as TypedResult) : { kind: 'fallback', reason: 'error' };
        } catch {
            result = { kind: 'fallback', reason: 'error' };
        }
        const reply: Msg =
            result.kind === 'ai'
                ? { id: wait, from: 'chip', text: result.reply, mood: result.mood, games: result.games, ai: true }
                : { id: wait, from: 'chip', text: c.fallback[FALLBACK_KEY[result.reason] ?? 'error'], mood: 'nghi', games: [] };
        setMessages((list) => list.map((m) => (m.id === wait ? reply : m)));
        if (reply.from === 'chip') voice.speak(reply.text);
    };

    const lastMood = useMemo(() => [...messages].reverse().find((m): m is Extract<Msg, { from: 'chip' }> => m.from === 'chip')?.mood ?? 'vui', [messages]);
    const waiting = messages.some((m) => m.from === 'wait');

    if (!open) return null;

    const title = target ? put(c.title, { game: name }) : c.titleGeneral;
    const greeting = target ? put(c.greeting, { game: name }) : c.greetingGeneral;

    return (
        <div
            role="dialog"
            aria-modal="false"
            aria-labelledby="chip-talk-title"
            data-testid="chip-talk-panel"
            style={phoneBox(box)}
            className="fixed inset-x-0 bottom-0 top-14 z-[60] flex flex-col overflow-hidden rounded-t-2xl border border-border_detail bg-color_main shadow-2xl sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[min(42rem,calc(100dvh-6rem))] sm:w-[26rem] sm:rounded-2xl"
        >
            <div className="flex items-center gap-3 border-b border-border_detail bg-color_sec px-4 py-3">
                <Mascot size={52} mood={waiting ? 'nghi' : lastMood} mouthOpen={voice.mouthOpen} talking={voice.speaking} />
                <div className="min-w-0 flex-1">
                    <h2 id="chip-talk-title" className="line-clamp-2 text-base font-bold leading-snug text-color_text">
                        {title}
                    </h2>
                    <p className="line-clamp-2 text-sm leading-snug text-color_text_sec">{c.subtitle}</p>
                </div>
                <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    aria-label={c.close}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-color_text_sec hover:bg-color_hover hover:text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                >
                    ×
                </button>
            </div>

            {(voice.supported || messages.length > 0) && (
                <div className="flex items-center gap-2 border-b border-border_detail px-3 py-1">
                    {voice.supported && (
                        <button
                            type="button"
                            onClick={voice.toggle}
                            aria-pressed={voice.on}
                            data-testid="chip-talk-voice"
                            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent ${
                                voice.on ? 'text-color_text' : 'text-color_text_sec'
                            } hover:bg-color_hover`}
                        >
                            <span aria-hidden="true">{voice.on ? '🔊' : '🔈'}</span>
                            {voice.on ? c.voiceOn : c.voiceOff}
                        </button>
                    )}
                    <span className="flex-1" />
                    {messages.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setMessages([])}
                            className="min-h-11 rounded-lg px-3 text-sm text-color_text_sec hover:bg-color_hover hover:text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                        >
                            {c.clear}
                        </button>
                    )}
                </div>
            )}

            <div ref={listRef} data-clarity-mask="true" className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
                <Bubble>{greeting}</Bubble>
                {messages.map((m) =>
                    m.from === 'me' ? (
                        <div key={m.id} className="flex justify-end">
                            <p className="max-w-[80%] break-words rounded-2xl rounded-br-sm bg-color_reverse_sec px-3.5 py-2 text-sm text-color_main">{m.text}</p>
                        </div>
                    ) : m.from === 'wait' ? (
                        <Bubble key={m.id}>
                            <span className="inline-flex items-center gap-1" aria-label={c.thinking}>
                                {[0, 1, 2].map((i) => (
                                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-color_text_sec motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }} />
                                ))}
                            </span>
                        </Bubble>
                    ) : (
                        <div key={m.id} className="space-y-2">
                            <Bubble mood={m.mood}>
                                <p>{m.text}</p>
                                {m.ai && <p className="mt-1.5 text-sm text-color_text_sec">{c.aiLabel}</p>}
                            </Bubble>
                            {m.games.length > 0 && (
                                <ul className="ml-9 space-y-2">
                                    {m.games.map((g) => (
                                        <li key={g.id}>
                                            <Link
                                                href={playPath(g.id)}
                                                onClick={() => track('chip_talk_pick', { gameSlug: g.id, from: gameId })}
                                                className="group flex min-h-11 items-center gap-3 overflow-hidden rounded-xl border border-border_detail bg-color_sec p-1.5 pr-3 transition hover:border-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                            >
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={cardImageUrl(g.image, 260)} alt="" width={64} height={48} loading="lazy" decoding="async" className="h-12 w-16 shrink-0 rounded-lg object-cover" draggable={false} />
                                                <span className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold text-color_text">{g.title}</span>
                                                <span className="shrink-0 rounded-full bg-color_accent px-3 py-1 text-sm font-semibold text-white dark:text-background">▶ {c.play}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ),
                )}

                {failed ? (
                    <Bubble mood="nghi">
                        <p>{c.loadError}</p>
                        <button type="button" onClick={() => void fetchFacts()} className="mt-2 min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background">
                            {c.retry}
                        </button>
                    </Bubble>
                ) : facts ? (
                    <div className="pl-9">
                        {messages.length > 0 && <p className="mb-1.5 text-sm font-semibold text-color_text_sec">{c.askMore}</p>}
                        <ul className="flex flex-wrap gap-2" data-testid="chip-talk-questions">
                            {questions.map((q) => (
                                <li key={q}>
                                    <button
                                        type="button"
                                        onClick={() => ask(q)}
                                        className="min-h-11 rounded-full border border-border_detail bg-color_sec px-4 text-left text-sm font-medium text-color_text transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                    >
                                        {label(q)}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className="pl-9 text-sm text-color_text_sec">{c.thinking}</p>
                )}
            </div>

            {facts?.canType ? (
                <form onSubmit={send} data-clarity-mask="true" className="border-t border-border_detail bg-color_sec p-3">
                    <div className="flex gap-2">
                        <label htmlFor="chip-talk-input" className="sr-only">
                            {c.typeLabel}
                        </label>
                        <input
                            id="chip-talk-input"
                            data-testid="chip-talk-input"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            maxLength={TALK_MAX_CHARS}
                            autoComplete="off"
                            enterKeyHint="send"
                            placeholder={c.typePlaceholder}
                            className="min-w-0 flex-1 rounded-xl border border-border_detail bg-color_main px-3 py-2.5 text-base text-color_text placeholder-color_text_sec focus:border-input_detail focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                        />
                        <button
                            type="submit"
                            disabled={text.trim().length < 2 || waiting}
                            className="min-h-11 rounded-xl bg-color_accent px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-40 dark:text-background"
                        >
                            {c.send}
                        </button>
                    </div>
                    <p className="mt-2 text-sm leading-snug text-color_text_sec">{c.typeNote}</p>
                </form>
            ) : (
                <p className="border-t border-border_detail bg-color_sec px-4 py-3 text-sm leading-snug text-color_text_sec">{c.pickNote}</p>
            )}
        </div>
    );
}

function Bubble({ children, mood }: { children: React.ReactNode; mood?: Mood }) {
    return (
        <div className="flex items-start gap-2">
            <Mascot size={28} mood={mood} className="mt-0.5" />
            <div className="max-w-[88%] break-words rounded-2xl rounded-tl-sm border border-border_detail bg-color_sec px-3.5 py-2.5 text-sm leading-relaxed text-color_text">{children}</div>
        </div>
    );
}

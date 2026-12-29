'use client';

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { usePhoneLayout, useScrollLock, useVisibleBox, type VisibleBox } from '@/src/lib/mobile/use-visible-box';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cardImageUrl, categoryLabel, type PlayComboCategoryId } from '@/src/data/playcombo';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { nextValues, type AskValue } from '@/src/lib/search/ask';
import type { FinderWhy } from '@/src/lib/search/finder';
import type { FinderReply } from '@/src/app/api/finder/route';
import { ValueDot, sayKey, searchHref } from '@/src/components/search/finder-box';
import { useReducedMotion } from '@/src/components/season/use-season';
import { fill, useStudyCopy } from '@/src/components/study/copy';
import { Mascot } from './mascot';
import { ChipTalkChatEntry } from '@/src/components/chip-talk/chat-entry';
import { playPath } from '@/src/data/play-path';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { chatStarters } from '@/src/lib/chip/chat-starters';
import type { Skill, SkillReport } from '@/src/lib/player/skillMeta';

type Msg =
    | { id: number; from: 'me'; text: string }
    | { id: number; from: 'bot'; q: string | null; state: 'loading' | 'ok' | 'error'; reply?: FinderReply };

/** Kept for the visit only (sessionStorage): closing the tab forgets it. */
const STORE = 'g9k:chat';
const KEEP = 24;

function load(): Msg[] {
    try {
        const raw = sessionStorage.getItem(STORE);
        const list = raw ? (JSON.parse(raw) as Msg[]) : [];
        // A reply that was still on its way when the page changed is asked again.
        return Array.isArray(list) ? list.filter((m) => m.from === 'me' || m.state === 'ok') : [];
    } catch {
        return [];
    }
}

/**
 * The finder as a conversation. Each question goes to `/api/finder` (the same
 * reading and picks as /search); a follow-up chip adds to the last question,
 * so "Hai người một máy" then "+ Chỉ có 5 phút" asks for both.
 */
/** NAV_PX: the site header stays visible above the sheet unless the keyboard needs the room. */
const NAV_PX = 56;
function phoneBox(box: VisibleBox | null): React.CSSProperties | undefined {
    if (!box) return undefined;
    const gap = box.keyboard ? 0 : NAV_PX;
    return { top: box.top + gap, height: Math.max(0, box.height - gap), bottom: 'auto' };
}

export function ChatPanel({ open, onClose, chipNew = false }: { open: boolean; onClose: () => void; chipNew?: boolean }) {
    const { t } = useLanguage();
    const reduced = useReducedMotion();
    const [messages, setMessages] = useState<Msg[]>([]);
    const [text, setText] = useState('');
    const [typing, setTyping] = useState<number | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const nextId = useRef(1);
    const identity = useOptionalPlayer()?.identity ?? null;
    const [weakest, setWeakest] = useState<Skill | null>(null);

    // Doc 152: the skill starter follows the player's own play. Asked only while
    // the chat is open and still empty; on any failure it stays Logic.
    // Not "empty" until the saved chat is read, or a chat with history would ask too.
    const [loaded, setLoaded] = useState(false);
    const empty = loaded && messages.length === 0;
    useEffect(() => {
        setWeakest(null);
        if (!open || !empty || !identity || identity.ephemeral || (identity.kind === 'guest' && !identity.registered)) return;
        let cancelled = false;
        fetch('/api/player/skills', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                if (!res.ok) return;
                const report = (await res.json()) as SkillReport;
                if (!cancelled) setWeakest(report.weakest);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [open, empty, identity]);

    useEffect(() => {
        const saved = load();
        nextId.current = saved.reduce((max, m) => Math.max(max, m.id), 0) + 1;
        setMessages(saved);
        setLoaded(true);
    }, []);

    useEffect(() => {
        try {
            sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-KEEP)));
        } catch {
            /* private mode: the chat still works, it just is not kept */
        }
    }, [messages]);

    // Follow the conversation down, again when a reply's games appear.
    useEffect(() => {
        if (!open) return;
        const id = requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduced ? 'auto' : 'smooth' }));
        return () => cancelAnimationFrame(id);
    }, [messages, typing, open, reduced]);

    const phone = usePhoneLayout();
    const box = useVisibleBox(open && phone);
    useScrollLock(open && phone);

    // Keep the latest message in sight when the keyboard opens and the panel shrinks.
    useEffect(() => {
        if (box?.keyboard) listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    }, [box?.keyboard, box?.height]);

    useEffect(() => {
        if (!open) return;
        // Phones: no keyboard until the player taps the box, so Chip's suggestions stay in view.
        if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    const ask = useCallback(
        async (q: string, shown: string) => {
            const me = nextId.current++;
            const bot = nextId.current++;
            setMessages((list) => [...list, { id: me, from: 'me', text: shown }, { id: bot, from: 'bot', q, state: 'loading' }]);
            try {
                const res = await fetch(`/api/finder?q=${encodeURIComponent(q)}`);
                if (!res.ok) throw new Error(String(res.status));
                const reply = (await res.json()) as FinderReply;
                setMessages((list) => list.map((m) => (m.id === bot ? { ...m, state: 'ok', reply } : m)));
                setTyping(bot);
            } catch {
                setMessages((list) => list.map((m) => (m.id === bot ? { ...m, state: 'error' } : m)));
            }
        },
        [],
    );

    const retry = (id: number, q: string) => {
        setMessages((list) => list.filter((m) => m.id !== id && !(m.from === 'me' && m.id === id - 1)));
        void ask(q, q);
    };

    const send = (e: React.FormEvent) => {
        e.preventDefault();
        const q = text.trim().slice(0, 200);
        if (q.length < 2) return;
        setText('');
        void ask(q, q);
    };

    const lastBot = [...messages].reverse().find((m): m is Extract<Msg, { from: 'bot' }> => m.from === 'bot');
    const lastQ = lastBot?.q ?? null;

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="false"
            aria-labelledby="chat-title"
            data-testid="chat-panel"
            style={phoneBox(box)}
            className="fixed inset-x-0 bottom-0 top-14 z-50 flex flex-col overflow-hidden rounded-t-2xl border border-border_detail bg-color_main shadow-2xl sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[min(40rem,calc(100dvh-6rem))] sm:w-[24rem] sm:rounded-2xl"
        >
            {/* Header: Chip, and what it is for. */}
            <div className="flex items-center gap-3 border-b border-border_detail bg-color_sec px-4 py-3">
                <Mascot size={44} talking={typing !== null} />
                <div className="min-w-0 flex-1">
                    <h2 id="chat-title" className="truncate font-bold text-color_text">
                        {t('chat.title')}
                    </h2>
                    <p className="truncate text-xs text-color_text_sec">{t('chat.subtitle')}</p>
                </div>
                {messages.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setMessages([])}
                        className="rounded-lg px-2 py-1 text-xs text-color_text_sec hover:bg-color_hover hover:text-color_text"
                    >
                        {t('chat.clear')}
                    </button>
                )}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t('chat.close')}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-color_text_sec hover:bg-color_hover hover:text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                >
                    ×
                </button>
            </div>

            {/* Chip's messages of the day (/chip), one tap away. */}
            <Link
                href="/chip"
                data-testid="chat-chip-link"
                className="flex min-h-11 items-center gap-2 border-b border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent"
            >
                <span aria-hidden="true">📩</span>
                <span className="flex-1 truncate">{t('chip.open')}</span>
                {chipNew ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{t('chip.new')}</span> : <span aria-hidden="true" className="text-color_text_sec">›</span>}
            </Link>

            {/* Hỏi Chip về game vừa chơi (doc 39): ready-made questions, opens its own sheet. */}
            <ChipTalkChatEntry />

            <div ref={listRef} data-clarity-mask="true" className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
                {/* The greeting, and ways to start. */}
                <BotBubble>
                    <Typed text={t('chat.greeting')} on={messages.length === 0 && !reduced} onDone={() => undefined} />
                </BotBubble>
                {messages.length === 0 && (
                    <ul className="flex flex-wrap gap-2 pl-9">
                        {chatStarters(weakest).map((v) => (
                            <li key={v}>
                                <Chip value={v} label={t(sayKey(v))} onClick={() => void ask(t(sayKey(v)), t(sayKey(v)))} />
                            </li>
                        ))}
                    </ul>
                )}

                {messages.map((m) =>
                    m.from === 'me' ? (
                        <div key={m.id} className="flex justify-end">
                            <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-color_reverse_sec px-3.5 py-2 text-sm text-color_main">{m.text}</p>
                        </div>
                    ) : (
                        <BotTurn
                            key={m.id}
                            msg={m}
                            typing={typing === m.id && !reduced}
                            onTyped={() => setTyping((id) => (id === m.id ? null : id))}
                            onRetry={() => m.q && retry(m.id, m.q)}
                            isLast={m.id === lastBot?.id}
                            onFollow={(v) => m.q && void ask(`${m.q}, ${t(sayKey(v))}`, `+ ${t(sayKey(v))}`)}
                        />
                    ),
                )}
            </div>

            <form onSubmit={send} data-clarity-mask="true" className="frost-chat border-t border-border_detail bg-color_sec p-3 pt-4">
                <div className="flex gap-2">
                    <label htmlFor="chat-input" className="sr-only">
                        {t('chat.placeholder')}
                    </label>
                    <input
                        ref={inputRef}
                        id="chat-input"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={200}
                        autoComplete="off"
                        enterKeyHint="send"
                        placeholder={t('chat.placeholder')}
                        className="min-w-0 flex-1 rounded-xl border border-border_detail bg-color_main px-3 py-2.5 text-base text-color_text placeholder-color_text_sec focus:border-input_detail focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent sm:text-sm"
                    />
                    <button
                        type="submit"
                        disabled={text.trim().length < 2}
                        className="rounded-xl bg-color_reverse_sec px-4 text-sm font-semibold text-color_main transition hover:bg-color_reverse disabled:opacity-40"
                    >
                        {t('chat.send')}
                    </button>
                </div>
                <p className="mt-2 flex items-center justify-between gap-2 text-[11px] text-color_text_sec">
                    <span>{t('chat.privacy')}</span>
                    {lastQ && (
                        <Link href={searchHref(lastQ)} className="shrink-0 font-semibold text-color_text underline decoration-color_accent underline-offset-2">
                            {t('chat.seeAll')}
                        </Link>
                    )}
                </p>
            </form>
        </div>
    );
}

function BotBubble({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-start gap-2">
            <Mascot size={28} className="mt-0.5" />
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-border_detail bg-color_sec px-3.5 py-2.5 text-sm text-color_text">{children}</div>
        </div>
    );
}

function Chip({ value, label, onClick, plus = false }: { value: AskValue; label: string; onClick: () => void; plus?: boolean }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_sec px-3 py-1.5 text-xs font-medium text-color_text transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
        >
            {plus ? <span aria-hidden className="text-color_text_sec">+</span> : <ValueDot value={value} />}
            {label}
        </button>
    );
}

/** Writes a line out a few letters at a time while Chip "talks". */
function Typed({ text, on, onDone }: { text: string; on: boolean; onDone: () => void }) {
    const [shown, setShown] = useState(on ? 0 : text.length);
    const done = useRef(onDone);
    done.current = onDone;
    useEffect(() => {
        if (!on) {
            setShown(text.length);
            return;
        }
        setShown(0);
        const id = window.setInterval(() => {
            setShown((n) => {
                const next = Math.min(text.length, n + 2);
                if (next >= text.length) {
                    window.clearInterval(id);
                    window.setTimeout(() => done.current(), 0);
                }
                return next;
            });
        }, 22);
        return () => window.clearInterval(id);
    }, [text, on]);
    return (
        <>
            <span>{text.slice(0, shown)}</span>
            {shown < text.length && <span className="sr-only">{text}</span>}
        </>
    );
}

function BotTurn({
    msg,
    typing,
    onTyped,
    onRetry,
    onFollow,
    isLast,
}: {
    msg: Extract<Msg, { from: 'bot' }>;
    typing: boolean;
    onTyped: () => void;
    onRetry: () => void;
    onFollow: (v: AskValue) => void;
    isLast: boolean;
}) {
    const { t } = useLanguage();
    const c = useStudyCopy();

    if (msg.state === 'loading') {
        return (
            <BotBubble>
                <span className="inline-flex items-center gap-1" aria-label={t('chat.thinking')}>
                    {[0, 1, 2].map((i) => (
                        <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-color_text_sec motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }} />
                    ))}
                </span>
            </BotBubble>
        );
    }
    if (msg.state === 'error' || !msg.reply) {
        return (
            <BotBubble>
                <p>{t('chat.error')}</p>
                <button type="button" onClick={onRetry} className="mt-2 rounded-lg bg-color_reverse_sec px-3 py-1 text-xs font-semibold text-color_main">
                    {t('chat.retry')}
                </button>
            </BotBubble>
        );
    }

    const reply = msg.reply;
    const understood = reply.values.length > 0;
    const study = reply.study ?? null;
    const base = study
        ? fill(study.ready ? c.found : reply.picks.length ? c.nearest : c.nothing, { subject: c.names[study.subject] }) + (study.soon && study.subject in c.making ? ` ${fill(c.soon, { game: c.making[study.subject as keyof typeof c.making] })}` : '')
        : understood
        ? reply.picks.length
            ? t('finder.found', { count: reply.picks.length })
            : t('finder.none')
        : reply.picks.length
          ? t('chat.titleHits')
          : t('chat.nothing');
    // The model's own line first when it read the message; the count stays ours.
    const intro = reply.reply ? (reply.picks.length ? `${reply.reply} ${base}` : reply.reply) : base;
    const label = (v: AskValue) => (v === 'company.kid' && reply.age ? t('finder.kidAge', { age: reply.age }) : t(sayKey(v)));
    const why = (w: FinderWhy) =>
        w === 'near' ? c.nearWhy : w === 'topic' ? t('finder.why.topic', { topic: reply.rest }) : w.startsWith('skill.') || w.startsWith('subject.') ? t(sayKey(w)) : t(`finder.why.${w}` as TranslationKey);
    const follow = understood ? nextValues(reply.values, 3) : (['mood.chill', 'time.short', 'company.two'] as AskValue[]);
    // S13 · A kind asked for that no game shown is of: said plainly, never papered over.
    const missing = reply.picks.length ? missingKinds(reply) : [];

    return (
        <div className="space-y-2">
            <BotBubble>
                {understood && (
                    <div className="mb-2">
                        <p className="text-xs text-color_text_sec">{t('finder.understood')}</p>
                        <ul className="mt-1 flex flex-wrap gap-1.5">
                            {reply.values.map((v) => (
                                <li key={v} className="inline-flex items-center gap-1 rounded-full bg-color_main px-2 py-0.5 text-xs font-medium">
                                    <ValueDot value={v} />
                                    {label(v)}
                                </li>
                            ))}
                            {reply.rest && (
                                <li className="inline-flex items-center gap-1 rounded-full bg-color_main px-2 py-0.5 text-xs font-medium">
                                    <ValueDot value="topic" />“{reply.rest}”
                                </li>
                            )}
                        </ul>
                    </div>
                )}
                <Typed text={intro} on={typing} onDone={onTyped} />
                {!typing &&
                    missing.map((v) => (
                        <p key={v} className="mt-1.5 text-xs text-color_text_sec">
                            {v === 'genre.shooter' && reply.picks.some((p) => p.why.includes('genre.action'))
                                ? t('finder.noShooter')
                                : t('finder.missing', { kind: label(v) })}
                        </p>
                    ))}
                {reply.ai && <p className="mt-1.5 text-[10px] text-color_text_sec">{t('chat.aiLabel')}</p>}
            </BotBubble>

            {reply.picks.length > 0 && !typing && (
                <ul className="ml-9 space-y-2">
                    {reply.picks.map((p, i) => (
                        <li key={p.id}>
                            <Link
                                href={`${playPath(p.id)}`}
                                className="group flex items-center gap-3 overflow-hidden rounded-xl border border-border_detail bg-color_sec p-1.5 pr-3 transition hover:border-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                            >
                                <GameCover
                                    src={cardImageUrl(p.image, 320)}
                                    title={p.title}
                                    width={i === 0 ? 128 : 64}
                                    height={i === 0 ? 96 : 48}
                                    loading="lazy"
                                    className={`shrink-0 rounded-lg object-cover ${i === 0 ? 'h-24 w-32' : 'h-12 w-16'}`}
                                    draggable={false}
                                />
                                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    {i === 0 && <span className="text-[10px] uppercase tracking-wide text-color_text_sec">{categoryLabel(p.category as PlayComboCategoryId, t)}</span>}
                                    <span className={`line-clamp-1 font-semibold text-color_text ${i === 0 ? 'text-sm' : 'text-xs'}`}>{p.title}</span>
                                    {p.why.slice(0, i === 0 ? 2 : 1).map((w) => (
                                        <span key={w} className="flex items-center gap-1 text-[11px] text-color_text_sec">
                                            <ValueDot value={w} />
                                            <span className="line-clamp-1">{why(w)}</span>
                                        </span>
                                    ))}
                                    {i === 0 && (
                                        <span className="mt-1 self-start rounded-full bg-color_reverse_sec px-3 py-1 text-[11px] font-semibold text-color_main transition group-hover:bg-color_reverse">
                                            ▶ {t('finder.playFirst')}
                                        </span>
                                    )}
                                </span>
                                {i > 0 && (
                                    <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-color_reverse_sec text-[10px] text-color_main transition group-hover:bg-color_reverse">
                                        ▶
                                    </span>
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            {isLast && !typing && follow.length > 0 && (
                <div className="ml-9">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-color_text_sec">{understood ? t('finder.more') : t('finder.tryAsking')}</p>
                    <ul className="flex flex-wrap gap-1.5">
                        {follow.map((v) => (
                            <li key={v}>
                                <Chip value={v} label={t(sayKey(v))} plus={understood} onClick={() => onFollow(v)} />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

/** S13 · The kinds of game the question named that none of the games shown is of. */
export function missingKinds(reply: Pick<FinderReply, 'values' | 'picks'>): AskValue[] {
    return reply.values.filter((v) => v.startsWith('genre.') && !reply.picks.some((p) => p.why.includes(v)));
}

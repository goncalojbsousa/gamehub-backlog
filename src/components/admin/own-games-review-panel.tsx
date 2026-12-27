'use client';

/**
 * Admin › Game tự làm: the five gates of each own game. Loads the saved review
 * and each game's shelf row from the API, and saves one game at a time.
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
    CHECK_IDS,
    EMPTY_REVIEW,
    E_FLOOR,
    MANUAL_ITEMS,
    REVIEW_DAYS,
    allGates,
    autoChecks,
    checklistDone,
    daysSince,
    passedCount,
    vietnamToday,
    type GameFacts,
    type GateState,
    type ReviewInput,
} from '@/src/lib/admin/own-game-gates';
import { useOwnGamesReviewCopy, type OwnGamesReviewCopy } from './own-games-review-copy';

type LoadState = 'loading' | 'ready' | 'notMigrated' | 'error';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** One own game as the server sends it: catalogue facts only, no copy from the client bundle. */
interface ApiGame {
    id: string;
    title: string;
    url?: string;
    image?: string;
    skills: readonly (string | undefined)[];
    englishLength: number | null;
}

interface ApiReview {
    gameSlug: string;
    gScore: number | null;
    launchedOn: string | null;
    percentile: number | null;
    fixedOnce: boolean;
    checks: string[];
    updatedAt: string;
}

const STATE_STYLE: Record<GateState, string> = {
    todo: 'border-border_detail text-color_text_sec',
    pass: 'border-color_accent text-color_accent',
    fail: 'border-color_error text-color_error',
    wait: 'border-border_detail text-color_text_sec',
    fixOnce: 'border-color_accent text-color_text',
    remove: 'border-color_error text-color_error',
};

function stateLabel(state: GateState, c: OwnGamesReviewCopy): string {
    const map: Record<GateState, string> = {
        todo: c.sTodo,
        pass: c.sPass,
        fail: c.sFail,
        wait: c.sWait,
        fixOnce: c.sFix,
        remove: c.sRemove,
    };
    return map[state];
}

/** Parses a number input; blank or not a number means not entered. */
function parseNumber(text: string, min: number, max: number): number | null {
    if (text.trim() === '') return null;
    const n = Number(text);
    if (!Number.isFinite(n)) return null;
    return Math.min(max, Math.max(min, Math.round(n)));
}

function factsOf(g: ApiGame): GameFacts {
    return {
        url: g.url,
        image: g.image,
        skills: g.skills,
        englishLength: g.englishLength ?? undefined,
    };
}

function fromApi(r: ApiReview): ReviewInput {
    return { gScore: r.gScore, launchedOn: r.launchedOn, percentile: r.percentile, fixedOnce: r.fixedOnce, checks: r.checks };
}

const sameReview = (a: ReviewInput, b: ReviewInput) =>
    a.gScore === b.gScore &&
    a.launchedOn === b.launchedOn &&
    a.percentile === b.percentile &&
    a.fixedOnce === b.fixedOnce &&
    a.checks.length === b.checks.length &&
    a.checks.every((x) => b.checks.includes(x));

function GateCard({ title, hint, state, label, children }: {
    title: string;
    hint: string;
    state: GateState;
    label: string;
    children: ReactNode;
}) {
    return (
        <section className="space-y-3 rounded-xl border border-border_detail bg-color_sec p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                    <h3 className="font-semibold text-color_text">{title}</h3>
                    <p className="text-sm text-color_text_sec">{hint}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${STATE_STYLE[state]}`}>{label}</span>
            </div>
            {children}
        </section>
    );
}

const inputClass = 'min-h-11 w-full rounded-lg border border-input_detail bg-background px-3 text-color_text focus-visible:outline-2 focus-visible:outline-color_accent';

function Check({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-1 py-2 text-sm text-color_text">
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-color_accent"
            />
            <span>{label}</span>
        </label>
    );
}

export function OwnGamesReviewPanel() {
    const c = useOwnGamesReviewCopy();
    const [query, setQuery] = useState('');
    const [games, setGames] = useState<ApiGame[]>([]);
    const [selected, setSelected] = useState<string>('');
    const [loadState, setLoadState] = useState<LoadState>('loading');
    const [saved, setSaved] = useState<Record<string, ReviewInput>>({});
    const [reviews, setReviews] = useState<Record<string, ReviewInput>>({});
    const [shelves, setShelves] = useState<Record<string, string>>({});
    const [saveStates, setSaveStates] = useState<Record<string, { state: SaveState; at?: string }>>({});
    const [today, setToday] = useState<string | null>(null);

    useEffect(() => {
        setToday(vietnamToday());
        let cancelled = false;
        fetch('/api/admin/own-games/review', { cache: 'no-store', credentials: 'same-origin' })
            .then(async (res) => {
                if (res.status === 503) return 'notMigrated' as const;
                if (!res.ok) throw new Error(String(res.status));
                return (await res.json()) as { games: ApiGame[]; reviews: ApiReview[]; shelves: Record<string, string> };
            })
            .then((data) => {
                if (cancelled) return;
                if (data === 'notMigrated') {
                    setLoadState('notMigrated');
                    return;
                }
                const loaded = Object.fromEntries(data.reviews.map((r) => [r.gameSlug, fromApi(r)]));
                setGames(data.games);
                setSelected((cur) => cur || data.games[0]?.id || '');
                setSaved(loaded);
                setReviews(loaded);
                setShelves(data.shelves);
                setLoadState('ready');
            })
            .catch(() => !cancelled && setLoadState('error'));
        return () => {
            cancelled = true;
        };
    }, []);

    const list = useMemo(() => {
        const q = query.trim().toLowerCase();
        return games.filter((g) => !q || g.title.toLowerCase().includes(q) || g.id.toLowerCase().includes(q));
    }, [query, games]);

    const current = games.find((g) => g.id === selected) ?? null;
    const review = (id: string): ReviewInput => reviews[id] ?? EMPTY_REVIEW;
    const patch = (id: string, p: Partial<ReviewInput>) =>
        setReviews((prev) => ({ ...prev, [id]: { ...(prev[id] ?? EMPTY_REVIEW), ...p } }));
    const toggleCheck = (id: string, item: string, v: boolean) => {
        const cur = review(id).checks;
        const next = v ? [...cur.filter((x) => x !== item), item] : cur.filter((x) => x !== item);
        patch(id, { checks: CHECK_IDS.filter((x) => next.includes(x)) });
    };

    const save = async (id: string) => {
        setSaveStates((s) => ({ ...s, [id]: { state: 'saving' } }));
        const body = review(id);
        try {
            const res = await fetch(`/api/admin/own-games/review/${encodeURIComponent(id)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { updatedAt: string };
            setSaved((s) => ({ ...s, [id]: body }));
            setSaveStates((s) => ({ ...s, [id]: { state: 'saved', at: data.updatedAt } }));
        } catch {
            setSaveStates((s) => ({ ...s, [id]: { state: 'error' } }));
        }
    };

    const notice = loadState === 'notMigrated' ? c.notMigrated : loadState === 'error' ? c.loadError : null;
    const canSave = loadState === 'ready';

    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-border_detail bg-color_sec p-4">
                <h2 className="text-lg font-semibold text-color_text">{c.title}</h2>
                <p className="mt-1 text-sm text-color_text_sec">{c.lead}</p>
                {loadState === 'loading' && <p className="mt-2 text-sm text-color_text_sec">{c.loading}</p>}
                {notice && <p role="status" className="mt-2 text-sm text-color_error">{notice}</p>}
            </div>

            <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
                <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={c.search}
                        aria-label={c.search}
                        className={inputClass}
                    />
                    <p className="text-xs text-color_text_sec">{c.count.replace('{n}', String(list.length))}</p>
                    {list.length === 0 && <p className="text-sm text-color_text_sec">{c.noMatch}</p>}
                    <ul className="max-h-[70vh] space-y-1 overflow-y-auto pr-1">
                        {list.map((g) => {
                            const done = passedCount(allGates(factsOf(g), review(g.id), today ?? '1970-01-01'));
                            const active = g.id === selected;
                            return (
                                <li key={g.id}>
                                    <button
                                        type="button"
                                        onClick={() => setSelected(g.id)}
                                        aria-pressed={active}
                                        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${
                                            active ? 'border-color_reverse bg-color_reverse text-background' : 'border-border_detail bg-background text-color_text hover:bg-color_hover'
                                        }`}
                                    >
                                        <span className="min-w-0 truncate">{g.title}</span>
                                        <span className="shrink-0 tabular-nums text-xs opacity-80">{done}/5</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </aside>

                {current ? (
                    <GameReview
                        key={current.id}
                        id={current.id}
                        title={current.title}
                        facts={factsOf(current)}
                        input={review(current.id)}
                        dirty={!sameReview(review(current.id), saved[current.id] ?? EMPTY_REVIEW)}
                        shelf={shelves[current.id] ?? null}
                        today={today}
                        save={saveStates[current.id] ?? { state: 'idle' }}
                        canSave={canSave}
                        onPatch={(p) => patch(current.id, p)}
                        onCheck={(item, v) => toggleCheck(current.id, item, v)}
                        onSave={() => save(current.id)}
                        c={c}
                    />
                ) : null}
            </div>
        </div>
    );
}

function GameReview({ id, title, facts, input, dirty, shelf, today, save, canSave, onPatch, onCheck, onSave, c }: {
    id: string;
    title: string;
    facts: GameFacts;
    input: ReviewInput;
    dirty: boolean;
    shelf: string | null;
    today: string | null;
    save: { state: SaveState; at?: string };
    canSave: boolean;
    onPatch: (p: Partial<ReviewInput>) => void;
    onCheck: (item: string, v: boolean) => void;
    onSave: () => void;
    c: OwnGamesReviewCopy;
}) {
    const states = allGates(facts, input, today ?? '1970-01-01');
    const auto = autoChecks(facts);
    const progress = (ids: readonly string[]) => c.progress.replace('{n}', String(checklistDone(ids, input.checks))).replace('{m}', String(ids.length));
    const days = today ? daysSince(input.launchedOn, today) : null;
    const savedTime = save.at ? new Date(save.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : '';

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="min-w-0">
                    <h2 className="truncate text-xl font-semibold text-color_text">{title}</h2>
                    <p className="text-xs text-color_text_sec">{id}</p>
                    <p className="mt-1 text-sm text-color_text_sec">
                        {c.shelfNow}: <span className="font-medium text-color_text">{shelf ?? c.noShelf}</span>
                    </p>
                </div>
                <p className="text-sm font-medium text-color_text">{passedCount(states)}/5</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border_detail bg-color_sec p-3">
                <button
                    type="button"
                    onClick={onSave}
                    disabled={!canSave || save.state === 'saving'}
                    className="min-h-11 rounded-lg bg-color_accent px-5 font-medium text-white transition hover:opacity-90 disabled:opacity-50 dark:text-background"
                >
                    {save.state === 'saving' ? c.saving : c.save}
                </button>
                <span role="status" className="text-sm text-color_text_sec">
                    {save.state === 'error' ? <span className="text-color_error">{c.saveError}</span> : dirty ? c.unsaved : save.state === 'saved' ? c.saved.replace('{t}', savedTime) : null}
                </span>
            </div>

            <GateCard title={c.g1} hint={c.g1h} state={states.g1} label={stateLabel(states.g1, c)}>
                <label className="block space-y-1">
                    <span className="text-sm text-color_text_sec">{c.gScore}</span>
                    <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={100}
                        value={input.gScore ?? ''}
                        onChange={(e) => onPatch({ gScore: parseNumber(e.target.value, 0, 100) })}
                        className={inputClass}
                    />
                </label>
            </GateCard>

            <GateCard title={c.g2} hint={c.g2h} state={states.g2} label={stateLabel(states.g2, c)}>
                <p className="text-xs text-color_text_sec">{progress(MANUAL_ITEMS.g2)}</p>
                {MANUAL_ITEMS.g2.map((item) => (
                    <Check key={item} id={`${id}-${item}`} label={c[item]} checked={input.checks.includes(item)} onChange={(v) => onCheck(item, v)} />
                ))}
            </GateCard>

            <GateCard title={c.g3} hint={c.g3h} state={states.g3} label={stateLabel(states.g3, c)}>
                <p className="text-xs text-color_text_sec">{progress(MANUAL_ITEMS.g3)}</p>
                {MANUAL_ITEMS.g3.map((item) => (
                    <Check key={item} id={`${id}-${item}`} label={c[item]} checked={input.checks.includes(item)} onChange={(v) => onCheck(item, v)} />
                ))}
            </GateCard>

            <GateCard title={c.g4} hint={c.g4h} state={states.g4} label={stateLabel(states.g4, c)}>
                <ul className="space-y-1 rounded-lg border border-border_detail bg-background p-3">
                    <li className="text-xs font-medium uppercase tracking-wide text-color_text_sec">{c.auto}</li>
                    {auto.map((a) => (
                        <li key={a.id} className={`flex items-center justify-between gap-3 text-sm ${a.ok ? 'text-color_text' : 'text-color_error'}`}>
                            <span>{c[a.id]}</span>
                            <span aria-label={a.ok ? c.sPass : c.sFail}>{a.ok ? '✓' : '✗'}</span>
                        </li>
                    ))}
                </ul>
                <p className="text-xs font-medium uppercase tracking-wide text-color_text_sec">{c.manual} · {progress(MANUAL_ITEMS.g4)}</p>
                {MANUAL_ITEMS.g4.map((item) => (
                    <Check key={item} id={`${id}-${item}`} label={c[item]} checked={input.checks.includes(item)} onChange={(v) => onCheck(item, v)} />
                ))}
            </GateCard>

            <GateCard title={c.g5} hint={c.g5h} state={states.g5} label={stateLabel(states.g5, c)}>
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                        <span className="text-sm text-color_text_sec">{c.launchedOn}</span>
                        <input
                            type="date"
                            value={input.launchedOn ?? ''}
                            onChange={(e) => onPatch({ launchedOn: e.target.value || null })}
                            className={inputClass}
                        />
                        <span className="block text-xs text-color_text_sec">
                            {input.launchedOn === null ? c.notLaunched : days === null ? '' : c.daysSince.replace('{n}', String(days))}
                        </span>
                    </label>
                    <label className="block space-y-1">
                        <span className="text-sm text-color_text_sec">{c.pct}</span>
                        <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={100}
                            value={input.percentile ?? ''}
                            onChange={(e) => onPatch({ percentile: parseNumber(e.target.value, 0, 100) })}
                            className={inputClass}
                        />
                    </label>
                </div>
                <Check id={`${id}-fixed`} label={c.fixed} checked={input.fixedOnce} onChange={(v) => onPatch({ fixedOnce: v })} />
                <p className="text-xs text-color_text_sec">{`${REVIEW_DAYS}+ · E ≥ ${E_FLOOR}`}</p>
            </GateCard>
        </div>
    );
}

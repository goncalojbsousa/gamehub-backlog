/**
 * Game9K Portal curation criteria (design S12 — Playground).
 *
 * A deterministic, on-device review of a catalogue game against five
 * criteria. Every check reads a field that actually exists in
 * `playcombo-games.json` — nothing is inferred, nothing is fetched, and
 * the runtime calls no model APIs (the same committed-data philosophy as
 * the `ai-browser-games` benchmark: generate offline, browse without keys).
 *
 * "AI-quality discovery" in the charter sense is staged: this is the
 * honest bar the Portal applies TODAY; LLM-assisted discovery that
 * *finds* new games is a later pipeline, not a claim this page makes.
 */

import { parseIntent } from './gamePlanIntent';

export interface CurationCheck {
    id: 'profile' | 'axis' | 'image' | 'sandbox' | 'detail';
    /** i18n key for the criterion label. */
    labelKey: string;
    pass: boolean;
    /** Short machine-readable evidence (shown as-is in the mock; localized in UI via label only). */
    evidence: string;
}

export interface CurationResult {
    checks: CurationCheck[];
    passed: number;
    /** Portal bar: at least 4 of 5. */
    verdict: boolean;
}

/** Fields present on every playcombo catalogue entry. */
export interface CatalogueGame {
    id: string;
    title: string;
    description: string;
    category: string;
    image: string;
    url: string;
}

const words = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

/**
 * Evaluate one game. Pure function — same input, same verdict, so the
 * "Bước 1/5" walkthrough and the score are reproducible from the URL.
 */
export function evaluateGame(game: CatalogueGame): CurationResult {
    const desc = game.description ?? '';
    const title = game.title ?? '';

    const intent = parseIntent(`${title} ${desc} ${game.category ?? ''}`);
    const hasAxis = intent.skills.length > 0 || intent.virtues.length > 0 || !!intent.verse;

    const checks: CurationCheck[] = [
        {
            id: 'profile',
            labelKey: 'playground.c1',
            pass: title.trim().length > 0 && words(desc) >= 12,
            evidence: `${words(desc)} từ mô tả`,
        },
        {
            id: 'axis',
            labelKey: 'playground.c2',
            pass: hasAxis,
            evidence: hasAxis
                ? [...intent.skills, ...intent.virtues].slice(0, 3).join(', ')
                : 'không khớp trục nào',
        },
        {
            id: 'image',
            labelKey: 'playground.c3',
            pass: (game.image ?? '').startsWith('https://'),
            evidence: game.image?.startsWith('https://') ? 'https' : 'không phải https',
        },
        {
            id: 'sandbox',
            labelKey: 'playground.c4',
            pass: (game.url ?? '').startsWith('https://'),
            evidence: game.url?.startsWith('https://') ? 'https' : 'không phải https',
        },
        {
            id: 'detail',
            labelKey: 'playground.c5',
            pass: words(desc) >= 25,
            evidence: `${words(desc)} từ (cần ≥25)`,
        },
    ];

    const passed = checks.filter((c) => c.pass).length;
    return { checks, passed, verdict: passed >= 4 };
}

/**
 * Order the catalogue by curation strength — ties broken by id so the
 * queue is stable across reloads (no Math.random, no hidden state).
 */
export function rankCatalogue(games: CatalogueGame[]): Array<{ game: CatalogueGame; result: CurationResult }> {
    return games
        .map((game) => ({ game, result: evaluateGame(game) }))
        .sort((a, b) => b.result.passed - a.result.passed || a.game.id.localeCompare(b.game.id));
}

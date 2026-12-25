'use client';

/**
 * Chip hoa tiêu: one line, one big button, on the result card between rounds.
 * Loaded with the card (next/dynamic), never during a round.
 *
 * Rules: src/lib/chip/next-step.ts. Spec: docs/nghiep-vu/49-chip-hoa-tieu.md.
 * The line can be read aloud with the device's own voices (off by default,
 * remembered on this device). Speaking only: never the microphone, never
 * speech recognition (rule A7).
 */

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { useChipVoice } from '@/src/components/chip-talk/use-voice';
import { laterStep, type NextStep, type NextStepGame } from '@/src/lib/chip/next-step';
import { playHref } from '@/src/components/play/play-extras';
import { readWornLayers } from '@/src/lib/chip-items/worn';
import { cardImageUrl } from '@/src/data/playcombo';

/** The navigator's own voice switch, apart from the chat's (src/lib/chip/talk.ts). */
export const NAVI_VOICE_KEY = 'g9k:chip-navi-voice';
/** Today's challenge has this long to answer; after that Chip offers a game instead. */
const DAILY_WAIT_MS = 2500;

interface DailyAnswer {
    challenge: { gameSlug: string; goal: 'SCORE' | 'ROUNDS' | 'PLAY_MINUTES'; target: number } | null;
    game: { id: string; title: string; image: string } | null;
    progress: { rounds: number } | null;
}

export interface ChipNavigatorProps {
    /** Rules 1-2, already known when the round ended (or null). */
    early: NextStep | null;
    gameSlug: string;
    candidates: readonly NextStepGame[];
    maxAge: number;
    isGone: (id: string) => boolean;
    /** Id of the line, so the card's "Chơi lại" can point at it for a near record. */
    lineId: string;
}

function useLaterStep(props: ChipNavigatorProps): NextStep | null | undefined {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [step, setStep] = useState<NextStep | null | undefined>(props.early ?? undefined);
    const { early, gameSlug, candidates, maxAge, isGone } = props;

    useEffect(() => {
        if (early) {
            setStep(early);
            return;
        }
        let done = false;
        const ctrl = new AbortController();
        const finish = (answer: DailyAnswer | null) => {
            if (done) return;
            done = true;
            const c = answer?.challenge;
            const g = answer?.game;
            const daily =
                c && g
                    ? {
                          // The day's game is always one for every age (pickChallengeGame: ageRating ALL, minAge 0).
                          game: { id: g.id, title: g.title, image: g.image, age: 0 },
                          played: (answer?.progress?.rounds ?? 0) > 0,
                          minutes: c.goal === 'PLAY_MINUTES' ? c.target : null,
                      }
                    : null;
            setStep(laterStep({ gameSlug, daily, candidates, maxAge, isGone }));
        };
        const timer = window.setTimeout(() => {
            ctrl.abort();
            finish(null);
        }, DAILY_WAIT_MS);
        const headers = identity && !identity.ephemeral ? authHeaders(identity) : undefined;
        fetch('/api/daily', { headers, credentials: 'same-origin', cache: 'no-store', signal: ctrl.signal })
            .then((r) => (r.ok ? (r.json() as Promise<DailyAnswer>) : null))
            .then((d) => finish(d))
            .catch(() => finish(null));
        return () => {
            window.clearTimeout(timer);
            ctrl.abort();
        };
        // Chosen once per result card: a later sync must not swap the line under the player's thumb.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [early]);
    return step;
}

/** Chip in the clothes the player chose in the Garage (doc 134 B), read from this device; null: the usual pointing Chip. */
function useMyChip(): string[] | null {
    const playerId = useOptionalPlayer()?.identity?.playerId;
    const [layers, setLayers] = useState<string[] | null>(null);
    useEffect(() => {
        if (!playerId) return;
        let live = true;
        void readWornLayers(playerId).then((l) => live && setLayers(l));
        return () => {
            live = false;
        };
    }, [playerId]);
    return layers;
}

export function ChipNavigator(props: ChipNavigatorProps) {
    const { t, locale } = useLanguage();
    const step = useLaterStep(props);
    const mine = useMyChip();
    const voice = useChipVoice(locale, NAVI_VOICE_KEY);
    const fmt = (n: number) => n.toLocaleString(locale);

    const text = useMemo(() => {
        if (!step) return '';
        switch (step.kind) {
            case 'limitHit':
                return t('navi.limitHit');
            case 'limit':
                return t('navi.limit');
            case 'rest':
                return t('navi.rest');
            case 'record':
                return step.lowerIsBetter ? t('navi.recordTime', { n: fmt(step.gap) }) : t('navi.record', { n: fmt(step.gap) });
            case 'daily':
                return step.minutes ? t('navi.dailyMinutes', { n: fmt(step.minutes) }) : t('navi.daily', { game: step.game.title });
            case 'suggest':
                return t('navi.suggest', { game: step.game.title });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step, locale]);

    // Read the line once when it is chosen, only if the player turned the voice on.
    const spoken = useRef('');
    const { speak, on } = voice;
    useEffect(() => {
        if (!text || !on || spoken.current === text) return;
        spoken.current = text;
        speak(text);
    }, [text, on, speak]);

    // Still asking for today's challenge: keep the place so the card does not jump.
    if (step === undefined) return <div className="mt-4 min-h-[4.5rem] rounded-xl bg-color_sec" aria-hidden />;
    if (step === null) return null;

    const resting = step.kind === 'rest' || step.kind === 'limit' || step.kind === 'limitHit';
    const button = 'flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-border_detail bg-color_sec px-4 py-2 text-base font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text';

    return (
        <section data-testid="chip-navigator" data-step={step.kind} aria-label={t('navi.label')} className="mt-4 rounded-xl border border-border_detail p-3">
            <div className="flex items-center gap-3">
                {mine && !resting ? (
                    <span data-testid="my-chip" aria-hidden className="relative block h-14 w-[3.35rem] shrink-0">
                        {mine.map((f) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={f} src={`/brand/chip-items/${f}`} alt="" width={196} height={206} decoding="async" className="absolute inset-0 h-full w-full" />
                        ))}
                    </span>
                ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={resting ? '/brand/chip-fox/chip-sleep.svg' : '/brand/chip-fox/chip-point.svg'} alt="" width={40} height={40} decoding="async" className="h-10 w-10 shrink-0" />
                )}
                <p id={props.lineId} data-testid="chip-navigator-line" aria-live="polite" className="min-w-0 flex-1 text-base font-semibold leading-snug text-color_text">
                    <span aria-hidden>→ </span>
                    {text}
                </p>
                {voice.supported ? (
                    <button
                        type="button"
                        data-testid="chip-navigator-voice"
                        onClick={() => {
                            const turningOn = !voice.on;
                            voice.toggle();
                            if (turningOn) {
                                spoken.current = text;
                                voice.speak(text, true);
                            }
                        }}
                        aria-pressed={voice.on}
                        aria-label={voice.on ? t('navi.voiceOff') : t('navi.voiceOn')}
                        title={voice.on ? t('navi.voiceOff') : t('navi.voiceOn')}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                    >
                        <span aria-hidden>{voice.on ? '🔊' : '🔈'}</span>
                    </button>
                ) : null}
            </div>
            {/* The one big button. A near record has none here: "Chơi lại" below is that step. */}
            {resting ? (
                <Link href="/" data-testid="chip-navigator-go" className={`mt-3 ${button}`}>
                    {t('navi.restCta')}
                </Link>
            ) : step.kind === 'daily' ? (
                <Link href={`${playHref(step.game.id, step.game.title)}?daily=1`} data-testid="chip-navigator-go" className={`mt-3 ${button}`}>
                    {t('navi.dailyCta')}
                </Link>
            ) : step.kind === 'suggest' ? (
                <Link href={playHref(step.game.id, step.game.title)} data-testid="chip-navigator-go" className={`mt-3 ${button} justify-start`}>
                    {step.game.image ? (
                        <GameCover title={step.game.title} src={cardImageUrl(step.game.image, 120)} width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    ) : null}
                    <span className="min-w-0 flex-1 truncate text-left">{t('navi.suggestCta', { game: step.game.title })}</span>
                </Link>
            ) : null}
        </section>
    );
}

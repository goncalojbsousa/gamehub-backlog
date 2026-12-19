'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { Mascot } from '@/src/components/chat/mascot';
import { talkOffHere, type TalkFacts, type TalkMode } from '@/src/lib/chip/talk';
import type { TalkTarget } from './chip-talk-panel';

/** The panel, its wording and its answers download on the first tap, never before (skill game9k-fast-load). */
const ChipTalkPanel = dynamic(() => import('./chip-talk-panel').then((m) => m.ChipTalkPanel), { ssr: false });

/**
 * The "Hỏi Chip" door: a button on the game page, or a card in the chat panel.
 * Hidden when CHIP_TALK=off or when a parent turned it off on this device
 * (/family). Never shown while playing (/play has neither the button nor the chat).
 */
export function AskChipButton({
    target,
    source,
    mode = 'rules',
    variant = 'button',
    initialFacts = null,
}: {
    target: TalkTarget | null;
    source: 'game' | 'chat';
    mode?: TalkMode;
    variant?: 'button' | 'card';
    initialFacts?: TalkFacts | null;
}) {
    const { t } = useLanguage();
    const [hidden, setHidden] = useState(true);
    const [open, setOpen] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const ref = useRef<HTMLButtonElement>(null);

    useEffect(() => setHidden(mode === 'off' || talkOffHere()), [mode]);

    const show = () => {
        setLoaded(true);
        setOpen(true);
    };
    const close = useCallback(() => {
        setOpen(false);
        requestAnimationFrame(() => ref.current?.focus());
    }, []);

    if (hidden) return null;

    return (
        <>
            {variant === 'card' ? (
                <button
                    ref={ref}
                    type="button"
                    onClick={show}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    data-testid="chip-talk-card"
                    className="flex min-h-11 w-full items-center gap-2 border-b border-border_detail px-4 py-1.5 text-left text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent"
                >
                    <Mascot size={28} mood="vui" />
                    <span className="min-w-0 flex-1 truncate">{target ? t('chipTalk.card', { game: target.name }) : t('chipTalk.cardGeneral')}</span>
                    <span aria-hidden="true" className="text-color_text_sec">
                        ›
                    </span>
                </button>
            ) : (
                <button
                    ref={ref}
                    type="button"
                    onClick={show}
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    data-testid="chip-talk-open"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border_detail bg-color_sec py-1 pl-1.5 pr-4 font-semibold text-color_text shadow transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                    <Mascot size={34} mood="vui" />
                    {t('chipTalk.open')}
                </button>
            )}
            {loaded && <ChipTalkPanel open={open} onClose={close} target={target} source={source} initialFacts={initialFacts} />}
        </>
    );
}

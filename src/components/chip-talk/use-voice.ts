'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { LocaleCode } from '@/src/constants/locales';
import { TALK_VOICE_KEY } from '@/src/lib/chip/talk';

const LANG: Record<LocaleCode, string> = {
    vi: 'vi-VN',
    en: 'en-US',
    zh: 'zh-CN',
    es: 'es-ES',
    hi: 'hi-IN',
    ar: 'ar-SA',
    fr: 'fr-FR',
    pt: 'pt-BR',
    ru: 'ru-RU',
    ja: 'ja-JP',
    ko: 'ko-KR',
    it: 'it-IT',
};

/**
 * Chip reads its answers aloud with the voices already on the device
 * (speechSynthesis): nothing is downloaded and nothing leaves the device. Off
 * until the player turns it on; the choice is remembered on this device. The
 * mouth opens on each word boundary and closes a moment later.
 *
 * `storageKey`: where the on/off choice is kept. The result card's navigator
 * (Chip hoa tiêu) keeps its own, so turning the voice on in the chat does not
 * make the result card speak.
 *
 * Speaking only: no microphone, no speech recognition (rule A7: Chrome sends
 * recognised speech to Google's servers). tests/player/chip-navigator.test.ts.
 */
export function useChipVoice(locale: LocaleCode, storageKey: string = TALK_VOICE_KEY) {
    const [supported, setSupported] = useState(false);
    const [on, setOn] = useState(false);
    const [speaking, setSpeaking] = useState(false);
    const [mouthOpen, setMouthOpen] = useState(false);
    const close = useRef<number | null>(null);

    useEffect(() => {
        const ok = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
        setSupported(ok);
        try {
            setOn(ok && window.localStorage.getItem(storageKey) === '1');
        } catch {
            /* storage blocked: stays off */
        }
        return () => {
            if (ok) window.speechSynthesis.cancel();
            if (close.current) window.clearTimeout(close.current);
        };
    }, [storageKey]);

    const stop = useCallback(() => {
        if (supported) window.speechSynthesis.cancel();
        setSpeaking(false);
        setMouthOpen(false);
    }, [supported]);

    const speak = useCallback(
        (text: string, force = false) => {
            if (!supported || (!on && !force) || !text) return;
            const synth = window.speechSynthesis;
            synth.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = LANG[locale] ?? 'vi-VN';
            const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(u.lang.slice(0, 2).toLowerCase()));
            if (voice) u.voice = voice;
            u.rate = 1;
            u.onstart = () => setSpeaking(true);
            u.onboundary = () => {
                setMouthOpen(true);
                if (close.current) window.clearTimeout(close.current);
                close.current = window.setTimeout(() => setMouthOpen(false), 140);
            };
            u.onend = u.onerror = () => {
                setSpeaking(false);
                setMouthOpen(false);
            };
            synth.speak(u);
        },
        [supported, on, locale],
    );

    const toggle = useCallback(() => {
        setOn((was) => {
            const next = !was;
            try {
                window.localStorage.setItem(storageKey, next ? '1' : '0');
            } catch {
                /* not remembered, still works for this visit */
            }
            if (!next && supported) window.speechSynthesis.cancel();
            return next;
        });
    }, [supported, storageKey]);

    return { supported, on, toggle, speak, stop, speaking, mouthOpen: speaking ? mouthOpen : undefined };
}

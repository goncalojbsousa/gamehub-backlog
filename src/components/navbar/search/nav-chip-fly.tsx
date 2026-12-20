'use client'

import { useEffect, useState, type ComponentType } from 'react';
import { usePathname } from '@/src/lib/i18n/locale-router';

/**
 * The navbar's "Chip bay tìm Game9K" 🚀 (fly-button.tsx), right after the
 * search field. The navbar is on every page, the game page included, whose
 * first load is at its budget: so the button itself arrives just after the
 * page starts (a 44px box holds its place, no layout shift), and never on a
 * game page (/play/<id>): while playing, only the game. Icon only, with
 * aria-label and title, at every width: the field beside it stays wide.
 */
const PLAYING = /^\/play\/(?!random(?:\/|$))[^/]+/;

type FlyButton = ComponentType<{ labelClass?: string }>;

export function NavChipFly() {
    const playing = PLAYING.test(usePathname() ?? '');
    const [Button, setButton] = useState<FlyButton | null>(null);
    useEffect(() => {
        if (playing || Button) return;
        let live = true;
        void import('@/src/components/play/chip-launch/fly-button').then((m) => live && setButton(() => m.ChipFlyButton));
        return () => {
            live = false;
        };
    }, [playing, Button]);
    if (playing) return null;
    return Button ? <Button labelClass="sr-only" /> : <span aria-hidden className="block h-11 w-11 shrink-0" />;
}

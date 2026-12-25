'use client';

/**
 * Real-player speed: LCP, INP, CLS, FCP and TTFB from one visit in ten, sent
 * as `web_vital` track events through the same outbox as everything else
 * (no extra script, no third party). Only the route's first segment is kept,
 * so a game id or a username never leaves the page.
 */

import { useReportWebVitals } from 'next/web-vitals';
import { useCallback, useRef } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { splitLocalePath } from '@/src/lib/i18n/locale-path';

const SAMPLE = 0.1;
const KEEP = new Set(['LCP', 'INP', 'CLS', 'FCP', 'TTFB']);

export function WebVitals() {
    const player = useOptionalPlayer();
    const sampled = useRef<boolean | null>(null);
    // A stable callback: a new function each render would subscribe again.
    const playerRef = useRef(player);
    playerRef.current = player;
    const report = useCallback((metric: Parameters<Parameters<typeof useReportWebVitals>[0]>[0]) => {
        const player = playerRef.current;
        if (sampled.current === null) sampled.current = Math.random() < SAMPLE;
        if (!sampled.current || !KEEP.has(metric.name) || !player?.record) return;
        // The first part of the path without its language: /en/play/x and /play/x are both /play.
        const route = '/' + (splitLocalePath(window.location.pathname).path.split('/')[1] ?? '');
        void player.record({
            kind: 'track',
            name: 'web_vital',
            props: {
                metric: metric.name,
                value: metric.name === 'CLS' ? Math.round(metric.value * 1000) / 1000 : Math.round(metric.value),
                rating: metric.rating,
                route,
                nav: metric.navigationType ?? null,
            },
        });
    }, []);
    useReportWebVitals(report);
    return null;
}

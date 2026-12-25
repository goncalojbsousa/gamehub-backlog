'use client';

/**
 * Snow at Christmas, peach petals at Tết: a light canvas over the events pages
 * while a seasonal event is near or live.
 *
 * Kept deliberately quiet so it never competes with the games:
 * - only on the events pages, with at most 40 small, translucent particles;
 * - no clicks or focus (pointer-events: none, aria-hidden);
 * - stops for prefers-reduced-motion (followed live), for the visitor's own
 *   switch, and while the tab is hidden (no work in the background).
 *
 * It also marks <html data-season="…"> so any part of the site can dress up.
 */

import { usePathname } from '@/src/lib/i18n/locale-router';
import { useEffect, useRef } from 'react';
import type { Season } from '@/src/lib/events/seasonal';
import { useReducedMotion, useSeason, useSeasonFx } from '@/src/components/season/use-season';

interface Particle {
    x: number;
    y: number;
    r: number;
    vy: number;
    vx: number;
    phase: number;
    spin: number;
    angle: number;
    alpha: number;
}

const PETAL_COLOURS = ['#fbcfe8', '#f9a8d4', '#fda4af'];

function spawn(w: number, h: number, anywhere: boolean): Particle {
    return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: 1.2 + Math.random() * 2.4,
        vy: 0.35 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        angle: Math.random() * Math.PI,
        alpha: 0.45 + Math.random() * 0.4,
    };
}

function draw(ctx: CanvasRenderingContext2D, p: Particle, season: Season, i: number) {
    ctx.globalAlpha = p.alpha;
    if (season === 'christmas') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        return;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = PETAL_COLOURS[i % PETAL_COLOURS.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 2.2, p.r * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

export function SeasonFx() {
    const { event } = useSeason();
    const [fxOn] = useSeasonFx();
    const reduced = useReducedMotion();
    const pathname = usePathname() ?? '';
    const canvas = useRef<HTMLCanvasElement>(null);

    const season = event?.season ?? null;
    // Only on the events pages: the rest of the site stays a clean grid of games
    // (as on Poki and CrazyGames), and a game deserves the whole screen.
    const eventRoute = pathname === '/events' || pathname.startsWith('/events/');
    const running = Boolean(season) && fxOn && !reduced && eventRoute;

    useEffect(() => {
        const root = document.documentElement;
        if (season) root.dataset.season = season;
        else delete root.dataset.season;
        return () => {
            delete root.dataset.season;
        };
    }, [season]);

    useEffect(() => {
        const el = canvas.current;
        if (!running || !season || !el) return;
        const ctx = el.getContext('2d');
        if (!ctx) return;

        let w = 0;
        let h = 0;
        let particles: Particle[] = [];
        let frame = 0;
        let t = 0;

        const resize = () => {
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            w = window.innerWidth;
            h = window.innerHeight;
            el.width = Math.round(w * dpr);
            el.height = Math.round(h * dpr);
            el.style.width = `${w}px`;
            el.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(40, Math.round(w / 32));
            particles = particles.slice(0, count);
            while (particles.length < count) particles.push(spawn(w, h, true));
        };

        const step = () => {
            t += 1;
            ctx.clearRect(0, 0, w, h);
            particles.forEach((p, i) => {
                p.y += p.vy;
                p.x += p.vx + Math.sin(t / 60 + p.phase) * 0.35;
                p.angle += p.spin;
                if (p.y > h + 10 || p.x < -20 || p.x > w + 20) particles[i] = spawn(w, h, false);
                draw(ctx, particles[i], season, i);
            });
            ctx.globalAlpha = 1;
            frame = window.requestAnimationFrame(step);
        };

        const start = () => {
            if (!frame && !document.hidden) frame = window.requestAnimationFrame(step);
        };
        const stop = () => {
            if (frame) window.cancelAnimationFrame(frame);
            frame = 0;
        };
        const onVisibility = () => (document.hidden ? stop() : start());

        resize();
        start();
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            stop();
            ctx.clearRect(0, 0, w, h);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [running, season]);

    if (!running) return null;
    return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45]" />;
}

'use client';

/**
 * T2 · Lanterns over the group's planet picture, once the group reached the
 * Tết goal and until the end of tháng Giêng. A light 2D overlay (inline SVG,
 * no request): put it inside a `relative` box that holds <PlanetStage>. It
 * never takes taps (pointer-events-none), so "Xem 3D" still works, and it
 * hides itself when there are no lanterns.
 *
 *   <div className="relative"><PlanetStage … /><StoryLanterns groupId={id} /></div>
 */

import { useLanguage } from '@/src/context/languageContext';
import { useStorySummary } from './use-story';

const SWAY = `
@media (prefers-reduced-motion: no-preference) {
  .g9k-lantern { transform-origin: 50% 0; animation: g9k-sway 3.2s ease-in-out infinite alternate; }
  .g9k-lantern:nth-child(2) { animation-delay: -1.1s; animation-duration: 3.8s; }
  .g9k-lantern:nth-child(3) { animation-delay: -2.2s; animation-duration: 3.5s; }
}
@keyframes g9k-sway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
`;

function Lantern({ x, drop, scale }: { x: number; drop: number; scale: number }) {
    return (
        <g transform={`translate(${x} 0)`}>
            <g className="g9k-lantern">
                <line x1="0" y1="0" x2="0" y2={drop} stroke="#fde68a" strokeWidth="1.2" />
                <g transform={`translate(0 ${drop}) scale(${scale})`}>
                    <rect x="-6" y="0" width="12" height="4" rx="1" fill="#b45309" />
                    <ellipse cx="0" cy="17" rx="14" ry="13" fill="#dc2626" />
                    <ellipse cx="0" cy="17" rx="7" ry="13" fill="none" stroke="#fbbf24" strokeWidth="1" opacity="0.8" />
                    <ellipse cx="0" cy="17" rx="10" ry="9" fill="#fca5a5" opacity="0.35" />
                    <rect x="-6" y="29" width="12" height="4" rx="1" fill="#b45309" />
                    <line x1="0" y1="33" x2="0" y2="42" stroke="#fbbf24" strokeWidth="2" />
                </g>
            </g>
        </g>
    );
}

export function StoryLanterns({ groupId, lit, compact = false }: { groupId?: string; lit?: boolean; compact?: boolean }) {
    const { t } = useLanguage();
    // Hooks run either way; with `lit` given, the summary is not fetched.
    const summary = useStorySummaryMaybe(groupId, lit === undefined);
    const on = lit ?? Boolean(summary?.lanterns);
    if (!on) return null;
    return (
        <div className="pointer-events-none absolute inset-0 z-10" role="img" aria-label={t('story.lanterns')}>
            <style>{SWAY}</style>
            <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMin meet" className="absolute inset-x-0 top-0 h-full w-full" aria-hidden="true">
                <path d="M0 4 Q100 26 200 4" stroke="#fde68a" strokeWidth="1.2" fill="none" opacity="0.9" />
                {compact ? (
                    <Lantern x={100} drop={10} scale={1.5} />
                ) : (
                    <>
                        <Lantern x={46} drop={12} scale={0.9} />
                        <Lantern x={100} drop={20} scale={1.1} />
                        <Lantern x={154} drop={12} scale={0.9} />
                    </>
                )}
            </svg>
        </div>
    );
}

function useStorySummaryMaybe(groupId: string | undefined, enabled: boolean) {
    // A stable hook order: always call, with an empty id when disabled.
    const data = useStorySummary(enabled && groupId ? groupId : '');
    return enabled ? data : undefined;
}

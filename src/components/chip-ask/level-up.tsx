'use client';

/**
 * The level-up screen (docs/nghiep-vu/75-sua-tram-9kship.md §9): rays, "Cấp N · danh hiệu", what the
 * level opened, one "Tiếp tục". What it lists is read from the station's marks, the Garage's
 * catalogue and Chip's tricks, so it never promises something else. No sound, nothing to claim,
 * nothing by chance; with reduced motion the rays are left out.
 */

import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { levelTitleKey } from '@/src/lib/gamification/rules';
import { PIECES, openedByLevels } from '@/src/lib/chip/station';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { useGarageCopy } from '@/src/app/[lang]/chip/garage/copy';
import { useChipHomeCopy } from '@/src/app/[lang]/chip/home/copy';
import { useStationCopy } from '@/src/app/[lang]/chip/station/copy';
import { useChipAskCopy } from './copy';

const CSS = `
@keyframes lv-turn { to { transform: translate(-50%, -50%) rotate(360deg) } }
@keyframes lv-pop { from { opacity: 0; transform: translateY(12px) scale(.96) } to { opacity: 1; transform: none } }
.lv-rays { position: absolute; left: 50%; top: 50%; width: 46rem; height: 46rem; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none;
  background: repeating-conic-gradient(rgba(251,191,36,.34) 0 9deg, transparent 9deg 22.5deg); -webkit-mask: radial-gradient(circle, #000 12%, transparent 66%); mask: radial-gradient(circle, #000 12%, transparent 66%);
  animation: lv-turn 40s linear infinite }
.lv-pop { animation: lv-pop .45s ease-out both }
@media (prefers-reduced-motion: reduce) { .lv-rays { display: none } .lv-pop { animation: none } }`;

export function LevelUp({ from, to, onShown, onClose }: { from: number; to: number; onShown: () => void; onClose: () => void }) {
    const { t } = useLanguage();
    const c = useChipAskCopy();
    const s = useStationCopy();
    const g = useGarageCopy();
    const h = useChipHomeCopy();
    const button = useRef<HTMLButtonElement>(null);
    useScrollLock(true);
    useEffect(() => onShown(), [onShown]);

    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        button.current?.focus();
        // Before the result card's own Esc: one press closes one thing. Tab stays on the only button.
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Tab') e.preventDefault();
            if (e.key !== 'Escape') return;
            e.stopImmediatePropagation();
            onClose();
        };
        window.addEventListener('keydown', onKey, true);
        return () => {
            window.removeEventListener('keydown', onKey, true);
            before?.focus?.();
        };
    }, [onClose]);

    const { pieces, items } = openedByLevels(from, to);
    const tricks = h.tricks.slice(from, to);
    const rows = [
        ...pieces.map((id) => ({ key: id, icon: `/brand/chip-station/${PIECES.find((p) => p.id === id)!.id}.svg`, name: s.pieces[id].name, line: s.pieces[id].say })),
        ...items.map((id) => ({ key: id, icon: `/brand/chip-items/${id}-icon.svg`, name: g.items[id]?.name ?? id, line: g.items[id]?.desc ?? '' })),
        ...tricks.map((name) => ({ key: name, icon: '/brand/chip-fox/chip-wave.svg', name, line: c.level.trick })),
    ];

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="level-up-title" data-testid="level-up" onClick={(e) => e.stopPropagation()} className="fixed inset-0 z-[80] overflow-y-auto overflow-x-hidden overscroll-contain bg-[#131A3F] text-white">
            <style>{CSS}</style>
            <div className="flex min-h-[100dvh] flex-col items-center justify-center px-4 py-6">
                <div className="lv-pop flex w-full max-w-md flex-col items-center text-center">
                    <div className="relative flex h-44 w-44 items-center justify-center">
                        <span aria-hidden className="lv-rays" />
                        <span aria-hidden className="absolute inset-3 rounded-full bg-amber-300" />
                        {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                        <img src="/brand/chip-fox/chip-cheer.svg" alt="" width={160} height={160} className="relative h-40 w-40" />
                    </div>
                    <p className="relative mt-3 text-sm font-semibold uppercase tracking-[0.2em] text-amber-200">{c.level.title}</p>
                    <h2 id="level-up-title" className="relative mt-1 text-3xl font-extrabold">
                        {t('level.pair', { level: to, title: t(levelTitleKey(to)) })}
                    </h2>
                    {rows.length ? (
                        <section className="relative mt-5 w-full rounded-2xl bg-white/10 p-3 text-start backdrop-blur-sm" aria-label={c.level.opened}>
                            <h3 className="px-1 text-sm font-bold text-amber-200">{c.level.opened}</h3>
                            <ul className="mt-1">
                                {rows.map((r) => (
                                    <li key={r.key} className="flex items-center gap-3 py-1.5">
                                        <span aria-hidden className="flex h-12 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-200 p-1">
                                            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG */}
                                            <img src={r.icon} alt="" width={48} height={40} className="h-full w-full object-contain" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block font-semibold leading-tight">{r.name}</span>
                                            <span className="block text-sm text-indigo-100">{r.line}</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                    <button
                        ref={button}
                        type="button"
                        onClick={onClose}
                        className="relative mt-5 min-h-12 w-full max-w-xs rounded-xl bg-amber-300 px-6 font-bold text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        {t('j3.moment.continue')}
                    </button>
                </div>
            </div>
        </div>
    );
}

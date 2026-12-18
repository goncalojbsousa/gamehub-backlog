/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/components/WorldNavigationDock.tsx and the camera/time blocks of src/App.tsx).
 */

'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import type { PocketWorldController } from '../three/PocketWorldScene';
import type { CameraViewId, CelestialFocusTarget, PlanetOrientationPreset, TimeMode, WorldState } from '../types/world';
import { TIME_MODES, VIEW_IDS } from '@/src/lib/planet/unlocks';
import type { Gate } from './gate';
import { dyn } from './labels';
import { LockButton } from './lock';
import { Section } from './section';

const STEP = Math.PI / 8; // 22.5° a tap, as in the source
const ORIENTATIONS: PlanetOrientationPreset[] = ['front', 'back', 'left', 'right', 'top', 'bottom'];
const TIME_ICON: Record<TimeMode, string> = { auto: '🕰️', day: '☀️', twilight: '🌇', night: '🌙' };
/** The source's celestial focus targets: the Sun at (0, 0, 0), the Earth 1 AU away, the Moon on its true orbit. */
const FOCUS: { id: CelestialFocusTarget; icon: string }[] = [
    { id: 'earth', icon: '🌍' },
    { id: 'moon', icon: '🌙' },
    { id: 'sun', icon: '☀️' },
    { id: 'earth_moon', icon: '🌗' },
    { id: 'solar_system', icon: '🪐' },
];

/** Tap: one step. Hold: keeps turning (the source's HoldActionButton). */
function HoldButton({ label, onTap, onHold, disabled, children }: { label: string; onTap: () => void; onHold: (dt: number) => void; disabled: boolean; children: ReactNode }) {
    const raf = useRef<number | null>(null);
    const down = useRef(false);
    const holding = useRef(false);
    const stop = (tap: boolean) => {
        if (!down.current) return;
        down.current = false;
        if (raf.current !== null) cancelAnimationFrame(raf.current);
        raf.current = null;
        if (tap && !holding.current) onTap();
        holding.current = false;
    };
    useEffect(() => () => {
        if (raf.current !== null) cancelAnimationFrame(raf.current);
    }, []);
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            disabled={disabled}
            onPointerDown={(e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                down.current = true;
                holding.current = false;
                const start = performance.now();
                let last = start;
                const tick = (now: number) => {
                    if (!down.current) return;
                    const dt = Math.min((now - last) / 1000, 0.05);
                    last = now;
                    if (now - start >= 160) {
                        holding.current = true;
                        onHold(dt);
                    }
                    raf.current = requestAnimationFrame(tick);
                };
                raf.current = requestAnimationFrame(tick);
            }}
            onPointerUp={() => stop(true)}
            onPointerLeave={() => stop(false)}
            onPointerCancel={() => stop(false)}
            onClick={(e) => {
                if (e.detail === 0) onTap();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-terra-line bg-terra-raised text-lg text-terra-ink active:scale-95 disabled:opacity-40"
        >
            {children}
        </button>
    );
}

export function ViewPanel({ gate, world, state }: { gate: Gate; world: PocketWorldController | null; state: WorldState }) {
    const { t } = gate;
    const navOpen = gate.open('menu:nav');
    const orbit = state.interactionMode === 'orbit';
    const turn = (yaw: number, pitch: number, roll = 0) => {
        if (orbit && roll === 0) world?.orbitCameraBy(-yaw * 0.75, pitch * 0.75);
        else world?.rotateWorldBy(yaw, pitch, roll, true);
    };
    const hold = (dt: number, yaw: number, pitch: number, roll = 0) => {
        if (orbit && roll === 0) world?.orbitCameraBy(-yaw * dt * 0.9, pitch * dt * 0.9);
        else world?.rotateWorldBy(yaw * dt, pitch * dt, roll * dt, false);
    };
    const nav = (id: string, label: string, active: boolean, run: () => void, icon: ReactNode) => (
        <LockButton key={id} t={t} label={label} locked={!navOpen} xp={gate.need('menu:nav')} pct={gate.pct('menu:nav')} onLocked={() => gate.locked('menu:nav')} onClick={run} active={active}>
            <span aria-hidden="true">{icon}</span>
            <span className="min-w-0 flex-1 leading-tight">{label}</span>
        </LockButton>
    );

    return (
        <div className="space-y-5">
            <Section title={t('workshop.menu.views')} menu="menu:views" gate={gate}>
                <div className="grid grid-cols-2 gap-2">
                    {VIEW_IDS.map((v) => {
                        const id = `view:${v}`;
                        const menuOpen = gate.open('menu:views');
                        const label = t(dyn(`workshop.view.${v}`));
                        return (
                            <LockButton
                                key={v}
                                t={t}
                                label={label}
                                locked={!menuOpen || !gate.open(id)}
                                xp={Math.max(gate.need(id), gate.need('menu:views'))}
                                pct={Math.max(gate.pct(id), gate.pct('menu:views'))}
                                onLocked={() => gate.locked(menuOpen ? id : 'menu:views')}
                                onClick={() => {
                                    world?.stopTour();
                                    world?.applyCameraPreset(v as CameraViewId);
                                }}
                                active={state.activeView === v}
                            >
                                <span className="min-w-0 flex-1 leading-tight">{label}</span>
                            </LockButton>
                        );
                    })}
                </div>
            </Section>

            <Section title={t('workshop.focus.title')} menu="menu:views" gate={gate}>
                <div className="grid grid-cols-2 gap-2">
                    {FOCUS.map(({ id, icon }) => {
                        const label = t(dyn(`workshop.focus.${id}`));
                        return (
                            <LockButton
                                key={id}
                                t={t}
                                label={label}
                                locked={!gate.open('menu:views')}
                                xp={gate.need('menu:views')}
                                pct={gate.pct('menu:views')}
                                onLocked={() => gate.locked('menu:views')}
                                onClick={() => {
                                    world?.stopTour();
                                    world?.focusCelestialBody(id);
                                }}
                                active={state.celestialFocus === id}
                            >
                                <span aria-hidden="true">{icon}</span>
                                <span className="min-w-0 flex-1 leading-tight">{label}</span>
                            </LockButton>
                        );
                    })}
                </div>
            </Section>

            <Section title={t('workshop.menu.time')} menu="menu:time" gate={gate}>
                <div className="grid grid-cols-2 gap-2">
                    {TIME_MODES.map((m) => {
                        const id = `time:${m}`;
                        const menuOpen = gate.open('menu:time');
                        const label = m === 'auto' ? t('earth.time.real') : t(dyn(`workshop.time.${m}`));
                        return (
                            <LockButton
                                key={m}
                                t={t}
                                label={label}
                                locked={!menuOpen || !gate.open(id)}
                                xp={Math.max(gate.need(id), gate.need('menu:time'))}
                                pct={Math.max(gate.pct(id), gate.pct('menu:time'))}
                                onLocked={() => gate.locked(menuOpen ? id : 'menu:time')}
                                onClick={() => (gate.canEdit ? world?.setTimeMode(m) : gate.viewerOnly())}
                                active={state.timeMode === m}
                            >
                                <span aria-hidden="true">{TIME_ICON[m]}</span>
                                <span className="min-w-0 flex-1 leading-tight">{label}</span>
                            </LockButton>
                        );
                    })}
                </div>
            </Section>

            <Section title={t('workshop.menu.nav')} menu="menu:nav" gate={gate}>
                <div className="grid grid-cols-2 gap-2">
                    {nav('spin', t('workshop.nav.spin'), !orbit, () => world?.setInteractionMode('spin'), '🌍')}
                    {nav('orbit', t('workshop.nav.orbit'), orbit, () => world?.setInteractionMode('orbit'), '🛰️')}
                    {nav('auto', t('workshop.nav.autoRotate'), state.autoRotate, () => world?.setAutoRotate(!state.autoRotate), '⟳')}
                    {nav('reset', t('workshop.nav.reset'), false, () => world?.resetWorldView(), '↺')}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <HoldButton label={t('workshop.nav.zoomOut')} disabled={!navOpen} onTap={() => world?.zoomBy(1 / 1.18)} onHold={(dt) => world?.zoomBy(1 / (1 + dt * 1.2))}>
                        −
                    </HoldButton>
                    <button
                        type="button"
                        disabled={!navOpen}
                        onClick={() => world?.setZoomPercent(100)}
                        className="h-11 min-w-16 rounded-xl border border-terra-line bg-terra-raised px-2 text-sm tabular-nums disabled:opacity-40"
                        aria-label={t('workshop.nav.zoomReset', { pct: state.zoomPercent })}
                    >
                        {state.zoomPercent}%
                    </button>
                    <HoldButton label={t('workshop.nav.zoomIn')} disabled={!navOpen} onTap={() => world?.zoomBy(1.18)} onHold={(dt) => world?.zoomBy(1 + dt * 1.2)}>
                        +
                    </HoldButton>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <HoldButton label={t('workshop.nav.left')} disabled={!navOpen} onTap={() => turn(-STEP, 0)} onHold={(dt) => hold(dt, -1.35, 0)}>
                        ←
                    </HoldButton>
                    <HoldButton label={t('workshop.nav.up')} disabled={!navOpen} onTap={() => turn(0, -STEP)} onHold={(dt) => hold(dt, 0, -1.35)}>
                        ↑
                    </HoldButton>
                    <HoldButton label={t('workshop.nav.down')} disabled={!navOpen} onTap={() => turn(0, STEP)} onHold={(dt) => hold(dt, 0, 1.35)}>
                        ↓
                    </HoldButton>
                    <HoldButton label={t('workshop.nav.right')} disabled={!navOpen} onTap={() => turn(STEP, 0)} onHold={(dt) => hold(dt, 1.35, 0)}>
                        →
                    </HoldButton>
                    <HoldButton label={t('workshop.nav.rollLeft')} disabled={!navOpen} onTap={() => turn(0, 0, -STEP)} onHold={(dt) => hold(dt, 0, 0, -1.35)}>
                        ⟲
                    </HoldButton>
                    <HoldButton label={t('workshop.nav.rollRight')} disabled={!navOpen} onTap={() => turn(0, 0, STEP)} onHold={(dt) => hold(dt, 0, 0, 1.35)}>
                        ⟳
                    </HoldButton>
                </div>
                <p className="text-xs text-terra-mute">
                    {t('workshop.nav.angles', { yaw: Math.round(state.rotationDeg.yaw), pitch: Math.round(state.rotationDeg.pitch), roll: Math.round(state.rotationDeg.roll) })}
                </p>
                <div className="grid grid-cols-3 gap-2">
                    {ORIENTATIONS.map((o) => (
                        <button
                            key={o}
                            type="button"
                            disabled={!navOpen}
                            onClick={() => world?.snapPlanetOrientation(o)}
                            className="h-11 rounded-xl border border-terra-line bg-terra-raised px-1 text-xs disabled:opacity-40"
                        >
                            {t(dyn(`workshop.face.${o}`))}
                        </button>
                    ))}
                </div>
            </Section>
        </div>
    );
}

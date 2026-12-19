'use client';

/**
 * H5 · The Solar System in 3D, loaded only after "Xem 3D" (three.js is not in the page's first load).
 * Ecliptic J2000: Z (the camera's up) towards the north ecliptic pole, X towards the March equinox.
 * Orbits keep their true inclination (Mercury 7°), each spin axis its true direction (Earth
 * 23.44°, Uranus 97.77°, Venus upside down because it turns backwards). The camera turns freely;
 * the axes stay.
 *
 * "Trục XYZ" (on by default): X red, Y green, Z blue through the Sun at (0, 0, 0), named at their
 * ends, the negative halves faint, with marks at 1, 5, 10, 20 and 30 AU that follow the distance
 * mode. The chosen body gets a line down to the ecliptic plane (its Z) and from there to the Sun.
 *
 * Hệ Mặt Trời đẹp (19/12/2026): real surface pictures (surface-image.ts) over the painted maps,
 * the Sun's glow, the Earth's air on its day side, Saturn's real rings, the real sky (Milky Way
 * and the bright stars where they are) and each orbit in its planet's colour, brightest just
 * behind the planet. Drawing stops while the tab is hidden.
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FACTS, PLANETS, type DistanceMode, type PlanetId } from '@/src/lib/journey/ephemeris';
import { LOOKS, axisMarks, bodyPosition, drawRadius, isOwned, moonOffset, orbitPath, scaled, type BodyId, type BodyState } from './bodies';
import { bodyFrame } from './render';
import { THREE, animate, atmosphere, axisLine, disposeTree, makeRenderer, orient, realSky, realSurface, saturnRings, sunGlow, surfaceTexture, textSprite, v3 } from './three-bits';
import { preferBig } from './surface-image';

const EDGE = 100;
const BODIES: BodyId[] = ['sun', ...PLANETS, 'moon'];

const AXIS_LEN = EDGE * 1.15;
const AXES: { dir: [number, number, number]; color: number; name: string }[] = [
    { dir: [1, 0, 0], color: 0xef4444, name: 'X ♈' },
    { dir: [0, 1, 0], color: 0x22c55e, name: 'Y' },
    { dir: [0, 0, 1], color: 0x3b82f6, name: 'Z' },
];

interface Props {
    at: Date;
    mode: DistanceMode;
    states: Record<BodyId, BodyState>;
    /** Names drawn next to the bodies (none without). */
    names?: Record<BodyId, string>;
    label: string;
    /** Show the X·Y·Z axes through the Sun. */
    axes: boolean;
    /** The body whose coordinates are read out (drawn with its projection lines). */
    selected: BodyId | null;
    onReady: () => void;
    onFail: () => void;
}

interface View {
    at: Date;
    mode: DistanceMode;
    states: Record<BodyId, BodyState>;
    axes: boolean;
    selected: BodyId | null;
}

interface Scene {
    update: (v: View) => void;
    dispose: () => void;
}

/** The three axes through the origin, their names and the Sun's "0, 0, 0" (the AU marks are added per mode). Also used by the three-body lab. */
export function axesGroup(originLabel = '☉ 0, 0, 0'): THREE.Group {
    const g = new THREE.Group();
    for (const a of AXES) {
        const d = new THREE.Vector3(...a.dir);
        const pos = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), d.clone().multiplyScalar(AXIS_LEN)]),
            new THREE.LineBasicMaterial({ color: a.color }),
        );
        const neg = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), d.clone().multiplyScalar(-AXIS_LEN)]),
            new THREE.LineBasicMaterial({ color: a.color, transparent: true, opacity: 0.3 }),
        );
        const name = textSprite(a.name, 7, `#${a.color.toString(16).padStart(6, '0')}`);
        name.position.copy(d.clone().multiplyScalar(AXIS_LEN + 6));
        g.add(pos, neg, name);
    }
    const origin = textSprite(originLabel, 5, '#fde68a');
    origin.position.set(0, 0, -9);
    g.add(origin);
    return g;
}

/** Ticks and numbers along +X and +Y at 1, 5, 10, 20, 30 AU, where the distance mode puts them. */
function marksGroup(mode: DistanceMode): THREE.Group {
    const g = new THREE.Group();
    const tick = new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.7 });
    for (const m of axisMarks(mode, EDGE, 9)) {
        for (const [ax, side] of [[0, 1], [1, 0]] as const) {
            const p = new THREE.Vector3(ax === 0 ? m.r : 0, ax === 1 ? m.r : 0, 0);
            const off = new THREE.Vector3(side === 1 ? 0 : 1.6, side === 1 ? 1.6 : 0, 0);
            g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p.clone().sub(off), p.clone().add(off)]), tick));
            if (m.labelled && ax === 0) {
                const s = textSprite(m.au === 30 ? '30 AU' : String(m.au), 3.6);
                s.position.set(m.r, -4.5, 0);
                g.add(s);
            }
        }
    }
    return g;
}

/** Orbit points per planet; the planet sits at the middle point when the orbit is built. */
const ORBIT_N = 240;

/** Each orbit's colour: the planet's own, softened towards slate so the bodies stay the brightest thing. */
function orbitColor(id: PlanetId): THREE.Color {
    return new THREE.Color(LOOKS[id].color).lerp(new THREE.Color(0x94a3b8), 0.35);
}

/**
 * Brightness along an orbit: strongest just behind the planet, fading round to a faint line ahead.
 * `at` is where the planet is along the points (0..ORBIT_N, the middle when built).
 */
function trailAlpha(alpha: Float32Array, at: number): void {
    for (let i = 0; i <= ORBIT_N; i++) {
        const behind = (((at - i) % ORBIT_N) + ORBIT_N) % ORBIT_N; // 0 at the planet, growing backwards
        const f = 1 - behind / ORBIT_N;
        alpha[i] = 0.12 + 0.68 * f * f;
    }
}

function build(box: HTMLDivElement, names?: Record<BodyId, string>): Scene {
    const renderer = makeRenderer(box);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x01030b);
    const big = preferBig();
    const camera = new THREE.PerspectiveCamera(45, box.clientWidth / Math.max(1, box.clientHeight), 0.1, 3000);
    camera.up.set(0, 0, 1);
    camera.position.set(-40, -190, 120);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 15;
    controls.maxDistance = 600;

    // The real sky, kept centred on the camera so it is always "at infinity".
    const sky = realSky(1200, big);
    scene.add(sky);
    scene.add(new THREE.AmbientLight(0xffffff, 0.09));
    const sunLight = new THREE.PointLight(0xfff4e0, 2.8, 0, 0);
    scene.add(sunLight);
    const axes = axesGroup();
    scene.add(axes);
    let marks = new THREE.Group();
    let marksMode: DistanceMode | null = null;
    axes.add(marks);
    // The chosen body: down to the ecliptic plane (Z), then along the plane to the Sun.
    const pick = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineDashedMaterial({ color: 0xfde68a, dashSize: 1.6, gapSize: 1.2, transparent: true, opacity: 0.9 }),
    );
    scene.add(pick);

    const airs: ReturnType<typeof atmosphere>[] = [];
    const meshes = new Map<BodyId, THREE.Mesh>();
    const holders = new Map<BodyId, THREE.Group>();
    for (const id of BODIES) {
        const r = id === 'moon' ? 1.1 : drawRadius(id, id === 'sun' ? 2.2 : 3);
        const mat =
            id === 'sun'
                ? new THREE.MeshBasicMaterial({ map: surfaceTexture('sun', 256) })
                : new THREE.MeshLambertMaterial({ map: surfaceTexture(id, 256), transparent: true });
        // Bodies are small here: the phone-sized picture (1024 px) is plenty.
        realSurface(id, false, mat);
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), mat);
        const holder = new THREE.Group();
        holder.add(mesh);
        if (id !== 'sun') mesh.add(axisLine(r * 1.7, 0xffffff, 0.55));
        if (id === 'saturn') mesh.add(saturnRings(r));
        if (id === 'sun') holder.add(sunGlow(r, 9));
        if (id === 'earth') {
            const air = atmosphere(r, 0x6aa8ff, 1.3);
            holder.add(air);
            airs.push(air);
        }
        if (names && id !== 'moon') {
            const tag = textSprite(names[id], 4.4, id === 'sun' ? '#fde68a' : '#e2e8f0');
            tag.position.set(0, 0, r + (id === 'saturn' ? 4.5 : 3.2));
            holder.add(tag);
        }
        scene.add(holder);
        meshes.set(id, mesh);
        holders.set(id, holder);
    }

    let orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    let orbitKey = '';
    let orbitBuiltAt = 0;
    const trails = new Map<PlanetId, THREE.BufferAttribute>();

    const stop = animate(() => {
        controls.update();
        sky.position.copy(camera.position);
        renderer.render(scene, camera);
    });

    const resize = () => {
        const w = box.clientWidth, h = Math.max(1, box.clientHeight);
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);

    return {
        update({ at, mode, states, axes: showAxes, selected }) {
            axes.visible = showAxes;
            if (mode !== marksMode) {
                marksMode = mode;
                axes.remove(marks);
                disposeTree(marks);
                marks = marksGroup(mode);
                axes.add(marks);
            }
            const key = `${mode}:${Math.round(at.getTime() / (30 * 86_400_000))}`;
            if (key !== orbitKey) {
                orbitKey = key;
                scene.remove(orbitGroup);
                disposeTree(orbitGroup);
                orbitGroup = new THREE.Group();
                orbitBuiltAt = at.getTime();
                trails.clear();
                for (const id of PLANETS) {
                    const pts = orbitPath(id, at, ORBIT_N).map((p) => v3(scaled(p, mode, EDGE)));
                    const geo = new THREE.BufferGeometry().setFromPoints(pts);
                    const c = orbitColor(id);
                    const col = new Float32Array((ORBIT_N + 1) * 4);
                    for (let i = 0; i <= ORBIT_N; i++) col.set([c.r, c.g, c.b, 0.3], i * 4);
                    const attr = new THREE.BufferAttribute(col, 4);
                    geo.setAttribute('color', attr);
                    trails.set(id, attr);
                    orbitGroup.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
                }
                scene.add(orbitGroup);
            }
            // Slide each orbit's bright stretch to where the planet is now (the points stay).
            const alpha = new Float32Array(ORBIT_N + 1);
            for (const [id, attr] of trails) {
                const days = FACTS[id].orbitDays ?? 365;
                const along = ORBIT_N / 2 + ((at.getTime() - orbitBuiltAt) / (days * 86_400_000)) * ORBIT_N;
                trailAlpha(alpha, along);
                const arr = attr.array as Float32Array;
                for (let i = 0; i <= ORBIT_N; i++) arr[i * 4 + 3] = alpha[i];
                attr.needsUpdate = true;
            }
            const earthAt = scaled(bodyPosition('earth', at), mode, EDGE);
            for (const id of BODIES) {
                const holder = holders.get(id)!;
                const mesh = meshes.get(id)!;
                if (id === 'moon') {
                    const off = moonOffset(at, 5.5);
                    holder.position.set(earthAt.x + off.x, earthAt.y + off.y, earthAt.z + off.z);
                } else {
                    holder.position.copy(v3(scaled(bodyPosition(id, at), mode, EDGE)));
                }
                orient(mesh, bodyFrame(id, at));
                if (id === 'earth') for (const air of airs) air.userData.sun.copy(holder.position).negate().normalize();
                if (id !== 'sun') {
                    const dim = !isOwned(states[id]);
                    const m = mesh.material as THREE.MeshLambertMaterial;
                    m.opacity = dim ? 0.35 : 1;
                    m.depthWrite = !dim;
                }
            }
            const target = selected && selected !== 'sun' ? holders.get(selected)!.position : null;
            pick.visible = showAxes && target !== null;
            if (target) {
                const pos = pick.geometry.attributes.position as THREE.BufferAttribute;
                pos.setXYZ(0, target.x, target.y, target.z);
                pos.setXYZ(1, target.x, target.y, 0);
                pos.setXYZ(2, 0, 0, 0);
                pos.needsUpdate = true;
                pick.geometry.computeBoundingSphere();
                pick.computeLineDistances();
            }
        },
        dispose() {
            stop();
            ro.disconnect();
            controls.dispose();
            disposeTree(scene);
            renderer.dispose();
            renderer.domElement.remove();
        },
    };
}

export default function Solar3d({ at, mode, states, names, label, axes, selected, onReady, onFail }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const scene = useRef<Scene | null>(null);
    const latest = useRef<View>({ at, mode, states, axes, selected });
    latest.current = { at, mode, states, axes, selected };

    useEffect(() => {
        if (!box.current) return;
        try {
            scene.current = build(box.current, names);
            scene.current.update(latest.current);
            onReady();
        } catch {
            onFail();
        }
        return () => {
            scene.current?.dispose();
            scene.current = null;
        };
        // Built once; the props below only move things.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        scene.current?.update({ at, mode, states, axes, selected });
    }, [at, mode, states, axes, selected]);

    return <div ref={box} role="img" aria-label={label} className="absolute inset-0" />;
}

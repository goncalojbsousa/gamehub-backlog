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
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PLANETS, type DistanceMode } from '@/src/lib/journey/ephemeris';
import { axisMarks, bodyPosition, drawRadius, isOwned, moonOffset, orbitPath, scaled, type BodyId, type BodyState } from './bodies';
import { bodyFrame } from './render';
import { THREE, axisLine, disposeTree, makeRenderer, orient, saturnRings, surfaceTexture, textSprite, v3 } from './three-bits';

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

function build(box: HTMLDivElement): Scene {
    const renderer = makeRenderer(box);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    const camera = new THREE.PerspectiveCamera(45, box.clientWidth / Math.max(1, box.clientHeight), 0.1, 2000);
    camera.up.set(0, 0, 1);
    camera.position.set(-40, -190, 120);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 15;
    controls.maxDistance = 600;

    scene.add(new THREE.AmbientLight(0xffffff, 0.18));
    const sunLight = new THREE.PointLight(0xffffff, 2.6, 0, 0);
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

    const meshes = new Map<BodyId, THREE.Mesh>();
    const holders = new Map<BodyId, THREE.Group>();
    for (const id of BODIES) {
        const r = id === 'moon' ? 1.1 : drawRadius(id, id === 'sun' ? 2.2 : 3);
        const mat =
            id === 'sun'
                ? new THREE.MeshBasicMaterial({ map: surfaceTexture('sun', 256) })
                : new THREE.MeshStandardMaterial({ map: surfaceTexture(id, 256), roughness: 1, metalness: 0, transparent: true });
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), mat);
        const holder = new THREE.Group();
        holder.add(mesh);
        if (id !== 'sun') mesh.add(axisLine(r * 1.7, 0xffffff, 0.8));
        if (id === 'saturn') mesh.add(saturnRings(r));
        scene.add(holder);
        meshes.set(id, mesh);
        holders.set(id, holder);
    }

    let orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    let orbitKey = '';

    let frameId = 0;
    const loop = () => {
        frameId = requestAnimationFrame(loop);
        controls.update();
        renderer.render(scene, camera);
    };
    loop();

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
                for (const id of PLANETS) {
                    const pts = orbitPath(id, at, 200).map((p) => v3(scaled(p, mode, EDGE)));
                    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 }));
                    orbitGroup.add(line);
                }
                scene.add(orbitGroup);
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
                if (id !== 'sun') {
                    const dim = !isOwned(states[id]);
                    const m = mesh.material as THREE.MeshStandardMaterial;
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
            cancelAnimationFrame(frameId);
            ro.disconnect();
            controls.dispose();
            disposeTree(scene);
            renderer.dispose();
            renderer.domElement.remove();
        },
    };
}

export default function Solar3d({ at, mode, states, label, axes, selected, onReady, onFail }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const scene = useRef<Scene | null>(null);
    const latest = useRef<View>({ at, mode, states, axes, selected });
    latest.current = { at, mode, states, axes, selected };

    useEffect(() => {
        if (!box.current) return;
        try {
            scene.current = build(box.current);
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

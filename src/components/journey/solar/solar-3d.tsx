'use client';

/**
 * H5 · The Solar System in 3D, loaded only after "Xem 3D" (three.js is not in the page's first load).
 * Ecliptic J2000: Z (the camera's up) towards the north ecliptic pole, X towards the March equinox.
 * Orbits keep their true inclination (Mercury 7°), each spin axis its true direction (Earth
 * 23.44°, Uranus 97.77°, Venus upside down because it turns backwards). The camera turns freely;
 * the axes stay.
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PLANETS, type DistanceMode } from '@/src/lib/journey/ephemeris';
import { bodyPosition, drawRadius, moonOffset, orbitPath, scaled, type BodyId, type BodyState } from './bodies';
import { bodyFrame } from './render';
import { THREE, axisLine, disposeTree, makeRenderer, orient, saturnRings, surfaceTexture, v3 } from './three-bits';

const EDGE = 100;
const BODIES: BodyId[] = ['sun', ...PLANETS, 'moon'];

interface Props {
    at: Date;
    mode: DistanceMode;
    states: Record<BodyId, BodyState>;
    label: string;
    onReady: () => void;
    onFail: () => void;
}

interface Scene {
    update: (at: Date, mode: DistanceMode, states: Record<BodyId, BodyState>) => void;
    dispose: () => void;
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
    scene.add(new THREE.AxesHelper(EDGE * 1.15)); // X red, Y green, Z blue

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
        update(at, mode, states) {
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
                    const dim = states[id] === 'locked' || states[id] === 'current';
                    const m = mesh.material as THREE.MeshStandardMaterial;
                    m.opacity = dim ? 0.35 : 1;
                    m.depthWrite = !dim;
                }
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

export default function Solar3d({ at, mode, states, label, onReady, onFail }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const scene = useRef<Scene | null>(null);
    const latest = useRef({ at, mode, states });
    latest.current = { at, mode, states };

    useEffect(() => {
        if (!box.current) return;
        try {
            scene.current = build(box.current);
            const p = latest.current;
            scene.current.update(p.at, p.mode, p.states);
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
        scene.current?.update(at, mode, states);
    }, [at, mode, states]);

    return <div ref={box} role="img" aria-label={label} className="absolute inset-0" />;
}

'use client';

/**
 * Phòng thí nghiệm quỹ đạo · the lab in 3D, loaded only after "Xem 3D": the same paths and bodies as the
 * 2D canvas (Z up, the X·Y·Z axes of the Solar System pages through the centre of mass), with a
 * camera that turns freely. The numbers come from the 2D page's run; nothing is worked out here.
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PRESETS, type PresetId } from '@/src/lib/astro/three-body';
import { THREE, disposeTree, makeRenderer } from '@/src/components/journey/solar/three-bits';
import { axesGroup } from '@/src/components/journey/solar/solar-3d';

const EDGE = 100;

interface Props {
    preset: PresetId;
    trail: Float64Array[];
    now: Float64Array | null;
    /** Changes every frame of a run: redraw. */
    frame: number;
    axes: boolean;
    follow: number | null;
    radius: number;
    label: string;
    originLabel: string;
}

interface Scene {
    update: (p: Props) => void;
    dispose: () => void;
}

function build(box: HTMLDivElement, preset: PresetId, originLabel: string): Scene {
    const renderer = makeRenderer(box);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    const camera = new THREE.PerspectiveCamera(45, box.clientWidth / Math.max(1, box.clientHeight), 0.1, 4000);
    camera.up.set(0, 0, 1);
    camera.position.set(-60, -230, 150);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    const axes = axesGroup(`0, 0, 0 · ${originLabel}`);
    scene.add(axes);
    const looks = PRESETS[preset].looks;
    const lines = looks.map((l) => {
        const line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: l.color, transparent: true, opacity: 0.8 }));
        scene.add(line);
        return line;
    });
    const balls = looks.map((l) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(l.px * 0.7, 20, 14), new THREE.MeshBasicMaterial({ color: l.color }));
        scene.add(m);
        return m;
    });
    let live = true;
    const tick = () => {
        if (!live) return;
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const ro = new ResizeObserver(() => {
        const w = box.clientWidth, h = box.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
    });
    ro.observe(box);
    return {
        update({ trail, now, axes: showAxes, follow, radius }) {
            axes.visible = showAxes;
            const k = EDGE / radius;
            const at = (q: Float64Array, i: number, s: number): [number, number, number] => {
                const ox = follow === null ? 0 : q[3 * follow];
                const oy = follow === null ? 0 : q[3 * follow + 1];
                const oz = follow === null ? 0 : q[3 * follow + 2];
                return [(q[3 * i] - ox) * k * s, (q[3 * i + 1] - oy) * k * s, (q[3 * i + 2] - oz) * k * s];
            };
            lines.forEach((line, i) => {
                const pts = new Float32Array(trail.length * 3);
                trail.forEach((q, j) => pts.set(at(q, i, 1), j * 3));
                line.geometry.dispose();
                line.geometry = new THREE.BufferGeometry();
                line.geometry.setAttribute('position', new THREE.BufferAttribute(pts, 3));
            });
            if (now) balls.forEach((b, i) => b.position.set(...at(now, i, 1)));
        },
        dispose() {
            live = false;
            ro.disconnect();
            controls.dispose();
            disposeTree(scene);
            renderer.dispose();
            renderer.domElement.remove();
        },
    };
}

export default function Lab3d(props: Props) {
    const box = useRef<HTMLDivElement>(null);
    const scene = useRef<Scene | null>(null);
    const latest = useRef(props);
    latest.current = props;

    useEffect(() => {
        if (!box.current) return;
        try {
            scene.current = build(box.current, props.preset, props.originLabel);
            scene.current.update(latest.current);
        } catch {
            scene.current = null;
        }
        return () => {
            scene.current?.dispose();
            scene.current = null;
        };
        // Built per preset; the props below only move things.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.preset]);

    // Every third frame is enough for the eye and spares the phone.
    useEffect(() => {
        if (props.frame % 3 === 0 || !props.frame) scene.current?.update(latest.current);
    }, [props.frame, props.axes, props.follow, props.radius]);

    return <div ref={box} role="img" aria-label={props.label} className="absolute inset-0" />;
}

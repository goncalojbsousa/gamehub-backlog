'use client';

/**
 * H4 · One collected body in 3D, loaded only after "Xem 3D". Ecliptic frame (Z up = north
 * ecliptic pole), lit from the Sun's true direction now, turning about its true spin axis
 * (sped up so the turning shows; the page says so). The camera turns freely; the axes stay.
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LOOKS, type BodyId } from './bodies';
import { bodyFrame, defaultView } from './render';
import { THREE, axisLine, disposeTree, makeRenderer, orient, reducedMotion, saturnRings, surfaceTexture, v3 } from './three-bits';

interface Props {
    id: BodyId;
    at: Date;
    label: string;
    onReady: () => void;
    onFail: () => void;
}

export default function Planet3d({ id, at, label, onReady, onFail }: Props) {
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = box.current;
        if (!el) return;
        let renderer: THREE.WebGLRenderer;
        try {
            renderer = makeRenderer(el);
        } catch {
            onFail();
            return;
        }
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x020617);
        const frame = bodyFrame(id, at);
        const view = defaultView(id, at);
        const ext = LOOKS[id].rings ? 2.6 : 1.4;

        const camera = new THREE.PerspectiveCamera(35, el.clientWidth / Math.max(1, el.clientHeight), 0.05, 200);
        camera.up.set(0, 0, 1);
        const fit = ext / Math.tan((17.5 * Math.PI) / 180) / Math.min(1, el.clientWidth / Math.max(1, el.clientHeight));
        camera.position.copy(v3(view.eye).multiplyScalar(fit * 1.05));
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minDistance = 1.6;
        controls.maxDistance = 20;

        // Stars far away, fixed.
        const starPts: number[] = [];
        for (let i = 0; i < 600; i++) {
            const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 80;
            starPts.push(r * Math.sqrt(1 - u * u) * Math.cos(a), r * Math.sqrt(1 - u * u) * Math.sin(a), r * u);
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
        scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.18, sizeAttenuation: true })));

        const holder = new THREE.Group();
        orient(holder, frame);
        scene.add(holder);
        const spinner = new THREE.Group();
        holder.add(spinner);
        const mat = id === 'sun' ? new THREE.MeshBasicMaterial({ map: surfaceTexture('sun', 512) }) : new THREE.MeshStandardMaterial({ map: surfaceTexture(id, 512), roughness: 1, metalness: 0 });
        spinner.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), mat));
        if (id !== 'sun') holder.add(axisLine(1.45));
        if (id === 'saturn') holder.add(saturnRings(1));

        // Dashed line to the north ecliptic pole, for comparison with the spin axis.
        const north = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 1.45)]),
            new THREE.LineDashedMaterial({ color: 0xe2e8f0, dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.7 })
        );
        north.computeLineDistances();
        if (id !== 'sun') scene.add(north);

        scene.add(new THREE.AmbientLight(0xffffff, 0.08));
        if (frame.light) {
            const sun = new THREE.DirectionalLight(0xffffff, 3);
            sun.position.copy(v3(frame.light).multiplyScalar(10));
            scene.add(sun);
        }

        const still = reducedMotion();
        const rate = ((2 * Math.PI) / 20) * Math.max(0.08, Math.min(2.5, 23.93 / Math.abs(LOOKS[id].rotationHours)));
        let last = performance.now();
        let frameId = 0;
        const loop = (ts: number) => {
            frameId = requestAnimationFrame(loop);
            const dt = (ts - last) / 1000;
            last = ts;
            if (!still && id !== 'moon') spinner.rotation.y += rate * dt;
            controls.update();
            renderer.render(scene, camera);
        };
        frameId = requestAnimationFrame(loop);
        const ro = new ResizeObserver(() => {
            const w = el.clientWidth, h = Math.max(1, el.clientHeight);
            renderer.setSize(w, h);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        });
        ro.observe(el);
        onReady();

        return () => {
            cancelAnimationFrame(frameId);
            ro.disconnect();
            controls.dispose();
            disposeTree(scene);
            renderer.dispose();
            renderer.domElement.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, at]);

    return <div ref={box} role="img" aria-label={label} className="absolute inset-0" />;
}

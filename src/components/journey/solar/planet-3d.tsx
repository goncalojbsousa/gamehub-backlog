'use client';

/**
 * H4 · One collected body in 3D, loaded only after "Xem 3D". Ecliptic frame (Z up = north
 * ecliptic pole), lit from the Sun's true direction now, turning about its true spin axis
 * (sped up so the turning shows; the page says so). The camera turns freely; the axes stay.
 *
 * Hệ Mặt Trời đẹp (19/12/2026): the real surface picture (2048 px on a wide screen, 1024 on a
 * phone) over the painted map, the real sky behind, a Fresnel atmosphere on the day side, the
 * Earth's clouds and its city lights on the night side only, the Sun's glow, Saturn's real rings.
 * Nothing turns with prefers-reduced-motion; nothing is drawn while the tab is hidden.
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LOOKS, type BodyId } from './bodies';
import { bodyFrame, defaultView } from './render';
import { THREE, animate, atmosphere, axisLine, disposeTree, loadColorTexture, makeRenderer, orient, realSky, realSurface, reducedMotion, saturnRings, sunGlow, surfaceTexture, v3 } from './three-bits';
import { earthCloudsUrl, earthNightUrl, preferBig } from './surface-image';

/** Colour and strength of the thin air seen edge-on. */
const AIR: Partial<Record<BodyId, [number, number]>> = {
    earth: [0x6aa8ff, 1.5],
    venus: [0xffe2a8, 0.9],
    mars: [0xf0a070, 0.5],
    jupiter: [0xf5dcc0, 0.45],
    saturn: [0xf5e2c0, 0.4],
    uranus: [0xb0eef0, 0.7],
    neptune: [0x7aa0ff, 0.7],
};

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

        const big = preferBig();
        // The real sky: Milky Way and bright stars where they are (ecliptic frame).
        scene.add(realSky(90, big));

        const holder = new THREE.Group();
        orient(holder, frame);
        scene.add(holder);
        const spinner = new THREE.Group();
        holder.add(spinner);
        const mat = id === 'sun' ? new THREE.MeshBasicMaterial({ map: surfaceTexture('sun', 512) }) : new THREE.MeshLambertMaterial({ map: surfaceTexture(id, 512) });
        realSurface(id, big, mat);
        spinner.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), mat));
        if (id !== 'sun') holder.add(axisLine(1.45));
        if (id === 'saturn') holder.add(saturnRings(1));
        if (id === 'sun') scene.add(sunGlow(1, 5.5));
        const air = AIR[id];
        const sunDir = frame.light ? v3(frame.light) : new THREE.Vector3(1, 0, 0);
        if (air) {
            const a = atmosphere(1, air[0], air[1]);
            a.userData.sun.copy(sunDir);
            scene.add(a);
        }
        let alive = true;
        let clouds: THREE.Texture | null = null;
        if (id === 'earth' && mat instanceof THREE.MeshLambertMaterial) {
            // City lights only where it is night (fading across the terminator), and the clouds of one
            // real moment painted on the ground in the same pass: no second, see-through sphere to draw.
            const sunWorld = { value: sunDir.clone() };
            const cloudsMap = { value: null as THREE.Texture | null };
            const cloudsOn = { value: 0 };
            mat.emissive.set(0xffd9a0);
            mat.emissiveIntensity = 0;
            loadColorTexture(earthNightUrl(big), (t) => {
                if (!alive) return t.dispose();
                mat.emissiveMap = t;
                mat.emissiveIntensity = 1.4;
                mat.needsUpdate = true;
            });
            loadColorTexture(earthCloudsUrl(big), (t) => {
                if (!alive) return t.dispose();
                t.colorSpace = THREE.NoColorSpace;
                cloudsMap.value = t;
                cloudsOn.value = 0.9;
                clouds = t;
            });
            mat.onBeforeCompile = (shader) => {
                Object.assign(shader.uniforms, { sunWorld, cloudsMap, cloudsOn });
                shader.vertexShader = shader.vertexShader
                    .replace('#include <common>', '#include <common>\nvarying vec3 vWorldNormal;')
                    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWorldNormal = normalize(mat3(modelMatrix) * objectNormal);');
                shader.fragmentShader = shader.fragmentShader
                    .replace('#include <common>', '#include <common>\nvarying vec3 vWorldNormal;\nuniform vec3 sunWorld;\nuniform sampler2D cloudsMap;\nuniform float cloudsOn;\nfloat cloudCover = 0.0;')
                    .replace(
                        '#include <map_fragment>',
                        '#include <map_fragment>\ncloudCover = cloudsOn > 0.0 ? texture2D(cloudsMap, vMapUv).r * cloudsOn : 0.0;\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), cloudCover);'
                    )
                    .replace(
                        '#include <emissivemap_fragment>',
                        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= (1.0 - smoothstep(-0.2, 0.1, dot(normalize(vWorldNormal), normalize(sunWorld)))) * (1.0 - 0.8 * cloudCover);'
                    );
            };
        }

        // Dashed line to the north ecliptic pole, for comparison with the spin axis.
        const north = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 1.45)]),
            new THREE.LineDashedMaterial({ color: 0xe2e8f0, dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.7 })
        );
        north.computeLineDistances();
        if (id !== 'sun') scene.add(north);

        scene.add(new THREE.AmbientLight(0xffffff, 0.05));
        if (frame.light) {
            const sun = new THREE.DirectionalLight(0xffffff, 3);
            sun.position.copy(v3(frame.light).multiplyScalar(10));
            scene.add(sun);
        }

        const still = reducedMotion();
        const rate = ((2 * Math.PI) / 20) * Math.max(0.08, Math.min(2.5, 23.93 / Math.abs(LOOKS[id].rotationHours)));
        let last = performance.now();
        const stop = animate((ts) => {
            // After a hidden tab the gap is long: do not jump.
            const dt = Math.min(0.1, Math.max(0, (ts - last) / 1000));
            last = ts;
            // The clouds are one real picture of one moment: they turn with the ground.
            if (!still && id !== 'moon') spinner.rotation.y += rate * dt;
            controls.update();
            renderer.render(scene, camera);
        });
        const ro = new ResizeObserver(() => {
            const w = el.clientWidth, h = Math.max(1, el.clientHeight);
            renderer.setSize(w, h);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        });
        ro.observe(el);
        onReady();

        return () => {
            alive = false;
            clouds?.dispose();
            stop();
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

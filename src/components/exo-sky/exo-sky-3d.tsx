'use client';

/**
 * Bầu trời hành tinh xa · the 3D sky, loaded only on /journey/sky and only on a device that can draw it
 * (three.js never reaches another page). Every planet is one vertex of ONE `THREE.Points`; a shader
 * paints each as a small lit ball whose look follows its kind (bands for giants, pale for
 * Neptune-sized, glowing red-orange for very hot, blue-green for temperate, tan for rocky).
 *
 * Frame: ecliptic J2000 like the journey's other scenes, so the real sky behind (Milky Way +
 * Yale bright stars, `realSky`) lines up: a planet sits in the direction of its star, at a distance
 * from the Sun on a log scale (`skyRadius`). The year, the kind in focus and the hidden planets are
 * uniforms: moving the timeline changes no buffer.
 */

import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { THREE, disposeTree, realSky, reducedMotion, sunGlow, textSprite } from '@/src/components/journey/solar/three-bits';
import { EXO_KINDS, dotSize, equatorial, skyRadius, toEcliptic, type ExoKind, type ExoPlanet } from '@/src/lib/exo/sky';

interface Props {
    planets: ExoPlanet[];
    year: number;
    focus: ExoKind | null;
    selected: number | null;
    onPick: (i: number | null, tap: boolean) => void;
    label: string;
    sunLabel: string;
    ringLabel: (ly: number) => string;
}

interface Scene {
    update: (p: Props) => void;
    dispose: () => void;
}

const VERTEX = /* glsl */ `
    attribute float aSize; attribute float aYear; attribute float aKind; attribute float aSeed; attribute float aTemp;
    uniform float uYear; uniform float uFocus; uniform float uDpr; uniform float uScale;
    varying float vKind; varying float vSeed; varying float vTemp; varying float vDim; varying float vNew;
    void main() {
        vKind = aKind; vSeed = aSeed; vTemp = aTemp;
        vDim = (uFocus >= 0.0 && abs(aKind - uFocus) > 0.5) ? 1.0 : 0.0;
        vNew = abs(aYear - uYear) < 0.5 ? 1.0 : 0.0;
        if (aYear > uYear + 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float s = aSize * (vNew > 0.5 ? 1.35 : 1.0) * (vDim > 0.5 ? 0.6 : 1.0);
        gl_PointSize = clamp(s * uDpr * uScale / -mv.z, 1.5 * uDpr, 72.0 * uDpr);
        gl_Position = projectionMatrix * mv;
    }`;

const FRAGMENT = /* glsl */ `
    varying float vKind; varying float vSeed; varying float vTemp; varying float vDim; varying float vNew;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0; c.y = -c.y;
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        vec3 n = vec3(c, sqrt(1.0 - r2));
        // A little tilt per planet so the bands do not all lie the same way.
        float tilt = (vSeed - 0.5) * 0.9;
        float lat = n.y * cos(tilt) + n.x * sin(tilt);
        vec2 uv = vec2(atan(n.x, n.z) + vSeed * 6.28, lat) * 3.0;
        vec3 col; float glow = 0.0;
        int k = int(vKind + 0.5);
        if (k == 0) {
            float band = sin(lat * 16.0 + vSeed * 9.0 + sin(lat * 5.0 + vSeed * 3.0) * 1.6 + noise(uv * 2.0) * 0.8);
            vec3 a = mix(vec3(0.93, 0.82, 0.64), vec3(1.0, 0.62, 0.38), clamp((vTemp - 700.0) / 1200.0, 0.0, 1.0));
            vec3 b = mix(vec3(0.62, 0.42, 0.26), vec3(0.75, 0.24, 0.14), clamp((vTemp - 700.0) / 1200.0, 0.0, 1.0));
            col = mix(b, a, band * 0.5 + 0.5);
        } else if (k == 1) {
            float band = sin(lat * 9.0 + vSeed * 5.0) * 0.5 + 0.5;
            col = mix(vec3(0.58, 0.80, 0.92), vec3(0.80, 0.93, 0.98), band * 0.6 + noise(uv * 3.0) * 0.2);
        } else if (k == 2) {
            float cracks = smoothstep(0.42, 0.5, noise(uv * 4.0)) * (1.0 - smoothstep(0.5, 0.58, noise(uv * 4.0)));
            col = mix(vec3(0.36, 0.08, 0.04), vec3(1.0, 0.55, 0.16), cracks + noise(uv * 2.0) * 0.35);
            glow = 0.55;
        } else if (k == 3) {
            col = mix(vec3(0.55, 0.46, 0.38), vec3(0.78, 0.70, 0.60), noise(uv * 3.0) * 0.8 + noise(uv * 9.0) * 0.2);
        } else if (k == 4) {
            float land = smoothstep(0.48, 0.56, noise(uv * 2.5 + 7.0));
            col = mix(vec3(0.16, 0.42, 0.72), vec3(0.32, 0.62, 0.36), land);
            col = mix(col, vec3(0.95), smoothstep(0.62, 0.8, noise(uv * 4.0 + 3.0)) * 0.6);
        } else {
            col = vec3(0.6, 0.64, 0.7);
        }
        vec3 L = normalize(vec3(-0.45, 0.5, 0.75));
        float light = max(dot(n, L), 0.0) * 0.85 + 0.18;
        float rim = pow(1.0 - n.z, 2.5);
        vec3 air = k == 4 ? vec3(0.45, 0.7, 1.0) : k == 1 ? vec3(0.7, 0.9, 1.0) : vec3(0.0);
        vec3 outc = col * mix(light, 1.0, glow) + air * rim * 0.6 + col * glow * 0.4;
        outc *= 1.0 + vNew * 0.35;
        float edge = smoothstep(1.0, 0.86, r2);
        float a = edge * (vDim > 0.5 ? 0.18 : 1.0);
        gl_FragColor = vec4(outc, a);
    }`;

function ringTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(32, 32, 26, 0, Math.PI * 2);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

function build(box: HTMLDivElement, init: Props, pick: { current: Props['onPick'] }): Scene {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.5, alpha: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(dpr);
    renderer.setSize(box.clientWidth, box.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040c);
    const sky = realSky(1800, false);
    scene.add(sky);
    const camera = new THREE.PerspectiveCamera(50, box.clientWidth / Math.max(1, box.clientHeight), 0.5, 5000);
    camera.up.set(0, 0, 1);
    camera.position.set(-210, -330, 190);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 25;
    controls.maxDistance = 900;
    controls.enablePan = false;
    controls.autoRotate = !reducedMotion();
    controls.autoRotateSpeed = 0.35;

    // The Sun, and rings at 10 / 100 / 1 000 / 10 000 light years on the ecliptic plane.
    const sun = sunGlow(3, 7);
    scene.add(sun);
    const sunText = textSprite(init.sunLabel, 5, '#fde68a');
    sunText.position.set(0, 0, 7);
    scene.add(sunText);
    for (const ly of [10, 100, 1000, 10000]) {
        const r = skyRadius(ly);
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 128; k++) pts.push(new THREE.Vector3(Math.cos((k / 128) * Math.PI * 2) * r, Math.sin((k / 128) * Math.PI * 2) * r, 0));
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.28 })));
        const label = textSprite(init.ringLabel(ly), 4.2, '#94a3b8');
        label.position.set(r * Math.SQRT1_2, -r * Math.SQRT1_2, 0);
        scene.add(label);
    }

    // One vertex per planet.
    const n = init.planets.length;
    const pos = new Float32Array(n * 3);
    const size = new Float32Array(n), year = new Float32Array(n), kind = new Float32Array(n), seed = new Float32Array(n), temp = new Float32Array(n);
    init.planets.forEach((p, i) => {
        const [x, y, z] = toEcliptic(equatorial(p.ra, p.dec));
        // Planets of one star share a place: spread them a hair so each can be tapped.
        const r = skyRadius(p.distLy) + (p.name.charCodeAt(p.name.length - 1) % 8) * 0.35;
        pos.set([x * r, y * r, z * r], i * 3);
        size[i] = dotSize(p);
        year[i] = p.year;
        kind[i] = EXO_KINDS.indexOf(p.kind);
        seed[i] = ((i * 2654435761) % 1000) / 1000;
        temp[i] = p.temp ?? 0;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aYear', new THREE.BufferAttribute(year, 1));
    geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aTemp', new THREE.BufferAttribute(temp, 1));
    const uniforms = {
        uYear: { value: init.year },
        uFocus: { value: -1 },
        uDpr: { value: dpr },
        uScale: { value: 120 },
    };
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: true });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture(), color: 0xffffff, depthTest: false, sizeAttenuation: false, transparent: true }));
    marker.scale.set(0.07, 0.07, 1);
    marker.renderOrder = 40;
    marker.visible = false;
    scene.add(marker);

    let state = init;
    let running = false, raf = 0, onScreen = true;
    const frame = () => {
        raf = requestAnimationFrame(frame);
        controls.update();
        sky.position.copy(camera.position);
        renderer.render(scene, camera);
    };
    const start = () => {
        if (running || document.hidden || !onScreen) return;
        running = true;
        raf = requestAnimationFrame(frame);
    };
    const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
    };
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    // Scrolled out of view: no drawing at all.
    const io = new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        if (onScreen) start();
        else stop();
    });
    io.observe(box);
    start();

    const resize = () => {
        const w = box.clientWidth, h = box.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        // Point sizes follow the height of the view, like the rest of the scene.
        uniforms.uScale.value = (h / 2 / Math.tan((camera.fov * Math.PI) / 360)) * 0.24;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);

    // Picking: project the shown planets, take the nearest under the finger or pointer.
    const v = new THREE.Vector3();
    const nearest = (cx: number, cy: number, slack: number): number | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        const x = cx - rect.left, y = cy - rect.top;
        const fk = state.focus ? EXO_KINDS.indexOf(state.focus) : -1;
        let best: number | null = null, bestD = Infinity;
        for (let i = 0; i < n; i++) {
            if (year[i] > state.year) continue;
            if (fk >= 0 && kind[i] !== fk) continue;
            v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).project(camera);
            if (v.z > 1) continue;
            const sx = ((v.x + 1) / 2) * rect.width, sy = ((1 - v.y) / 2) * rect.height;
            const d = Math.hypot(sx - x, sy - y);
            if (d < bestD) (bestD = d), (best = i);
        }
        return best !== null && bestD <= slack ? best : null;
    };
    let down: { x: number; y: number } | null = null;
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => {
        down = { x: e.clientX, y: e.clientY };
        controls.autoRotate = false;
    };
    const onUp = (e: PointerEvent) => {
        if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) pick.current(nearest(e.clientX, e.clientY, e.pointerType === 'mouse' ? 14 : 24), true);
        down = null;
    };
    let hoverAt = 0;
    const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || e.buttons) return;
        const now = performance.now();
        if (now - hoverAt < 50) return;
        hoverAt = now;
        pick.current(nearest(e.clientX, e.clientY, 12), false);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('wheel', () => (controls.autoRotate = false), { passive: true });

    return {
        update(p) {
            state = p;
            uniforms.uYear.value = p.year;
            uniforms.uFocus.value = p.focus ? EXO_KINDS.indexOf(p.focus) : -1;
            if (p.selected !== null && p.planets[p.selected] && p.planets[p.selected].year <= p.year) {
                marker.position.set(pos[p.selected * 3], pos[p.selected * 3 + 1], pos[p.selected * 3 + 2]);
                marker.visible = true;
            } else marker.visible = false;
        },
        dispose() {
            stop();
            document.removeEventListener('visibilitychange', onVis);
            io.disconnect();
            ro.disconnect();
            el.removeEventListener('pointerdown', onDown);
            el.removeEventListener('pointerup', onUp);
            el.removeEventListener('pointermove', onMove);
            controls.dispose();
            disposeTree(scene);
            renderer.dispose();
            el.remove();
        },
    };
}

export default function ExoSky3d(props: Props) {
    const box = useRef<HTMLDivElement>(null);
    const scene = useRef<Scene | null>(null);
    const pick = useRef(props.onPick);
    pick.current = props.onPick;
    const latest = useRef(props);
    latest.current = props;

    useEffect(() => {
        if (!box.current) return;
        try {
            scene.current = build(box.current, latest.current, pick);
            scene.current.update(latest.current);
        } catch {
            scene.current = null;
        }
        return () => {
            scene.current?.dispose();
            scene.current = null;
        };
        // Built once per planet list; the rest only moves uniforms.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.planets]);

    useEffect(() => {
        scene.current?.update(latest.current);
    }, [props.year, props.focus, props.selected]);

    return <div ref={box} role="img" aria-label={props.label} className="absolute inset-0" />;
}

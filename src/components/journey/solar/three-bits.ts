/**
 * H4 · H5 · three.js pieces shared by the two 3D scenes. Imported only by the scenes, which load
 * after "Xem 3D" is tapped: three.js never reaches a page's first load.
 *
 * World frame = ecliptic J2000 of the ephemeris: X towards the March equinox, Z towards the
 * north ecliptic pole (the camera's up). A body's mesh is a sphere whose local Y is its spin
 * vector and local X its prime meridian, so its surface map turns the way the body does.
 */

import * as THREE from 'three';
import { paintTexture } from './textures';
import { LOOKS, type BodyId, type Vec3 } from './bodies';
import { ringAlpha, type BodyFrame } from './render';
import { eclipticToGalactic, ringUrl, skyUv, starColor, starDirection, starListUrl, starsUrl, surfaceUrl } from './surface-image';

export const v3 = (p: Vec3) => new THREE.Vector3(p.x, p.y, p.z);

export function surfaceTexture(id: BodyId, w: number): THREE.DataTexture {
    const t = paintTexture(id, w, true);
    const tex = new THREE.DataTexture(t.data, t.w, t.h, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
}

const loader = () => new THREE.TextureLoader();

/** A picture from public/ as a colour texture; `onLoad` gets it, nothing happens if it fails. */
export function loadColorTexture(url: string, onLoad: (t: THREE.Texture) => void): void {
    loader().load(
        url,
        (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.wrapS = THREE.RepeatWrapping;
            onLoad(t);
        },
        undefined,
        () => {}
    );
}

/**
 * The body's real surface picture (surface-image.ts) on `mat`, in place of the map painted in code
 * once it has loaded. Same layout (column 0 at 180° W), so nothing else moves.
 */
export function realSurface(id: BodyId, big: boolean, mat: THREE.MeshLambertMaterial | THREE.MeshStandardMaterial | THREE.MeshBasicMaterial): void {
    loadColorTexture(surfaceUrl(id, big), (t) => {
        if (!mat.map) return t.dispose(); // disposed meanwhile
        mat.map.dispose();
        mat.map = t;
        mat.needsUpdate = true;
    });
}

/**
 * A thin atmosphere: a slightly larger sphere drawn from the inside out, bright where it is seen
 * edge-on (Fresnel) and only on the day side. `lightDir` is a world direction towards the Sun,
 * updated by the caller (the uniform is shared).
 */
export function atmosphere(radius: number, color: THREE.ColorRepresentation, strength = 1): THREE.Mesh & { userData: { sun: THREE.Vector3 } } {
    const sun = new THREE.Vector3(1, 0, 0);
    const mat = new THREE.ShaderMaterial({
        uniforms: { glow: { value: new THREE.Color(color) }, sunDir: { value: sun }, strength: { value: strength } },
        vertexShader: `
            varying vec3 vN; varying vec3 vView; varying vec3 vWorldN;
            void main() {
                vec4 mv = modelViewMatrix * vec4(position, 1.0);
                vN = normalize(normalMatrix * normal);
                vWorldN = normalize(mat3(modelMatrix) * normal);
                vView = normalize(-mv.xyz);
                gl_Position = projectionMatrix * mv;
            }`,
        fragmentShader: `
            uniform vec3 glow; uniform vec3 sunDir; uniform float strength;
            varying vec3 vN; varying vec3 vView; varying vec3 vWorldN;
            void main() {
                float rim = 1.0 - abs(dot(vN, vView));
                float edge = pow(rim, 3.0);
                float day = smoothstep(-0.25, 0.35, dot(vWorldN, normalize(sunDir)));
                gl_FragColor = vec4(glow * edge * day * strength, edge * day * strength);
            }`,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.035, 64, 32), mat) as unknown as THREE.Mesh & { userData: { sun: THREE.Vector3 } };
    mesh.userData.sun = sun;
    return mesh;
}

/** The Sun's glow: a soft sprite drawn over its disc, additive (no post-processing, no extra pass). */
export function sunGlow(radius: number, scale = 7): THREE.Sprite {
    const n = 128;
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,240,200,0.95)');
    g.addColorStop(0.12, 'rgba(255,214,130,0.6)');
    g.addColorStop(0.3, 'rgba(255,170,60,0.22)');
    g.addColorStop(0.6, 'rgba(255,130,30,0.06)');
    g.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sprite.scale.set(radius * scale, radius * scale, 1);
    return sprite;
}

/**
 * The real sky around the scene, in the ecliptic J2000 frame: the Milky Way picture (Solar System
 * Scope, galactic coordinates) on a far sphere whose texture coordinates are worked out from each
 * vertex's direction, and the stars of the Yale Bright Star Catalogue down to magnitude 5 as points
 * of their own colour. Drawn first, never in front of anything.
 */
export function realSky(radius: number, big: boolean): THREE.Group {
    const g = new THREE.Group();
    const geo = new THREE.SphereGeometry(radius, 64, 32).toNonIndexed();
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let t = 0; t < pos.count; t += 3) {
        const us: number[] = [];
        for (let j = 0; j < 3; j++) {
            const i = t + j;
            const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            const d = Math.hypot(x, y, z) || 1;
            const [l, b] = eclipticToGalactic(x / d, y / d, z / d);
            const [u, v] = skyUv(l, b);
            uv.setXY(i, u, v);
            us.push(u);
        }
        // A triangle across the picture's edge (u = 0 | 1) would smear all of it: wrap its low side past 1.
        if (Math.max(...us) - Math.min(...us) > 0.5) for (let j = 0; j < 3; j++) if (us[j] < 0.5) uv.setX(t + j, us[j] + 1);
    }
    const sphereMat = new THREE.MeshBasicMaterial({ color: 0x8a94a8, side: THREE.BackSide, depthWrite: false, fog: false });
    const sphere = new THREE.Mesh(geo, sphereMat);
    sphere.renderOrder = -10;
    g.add(sphere);
    loadColorTexture(starsUrl(big), (t) => {
        // Seen at about one texel per pixel: no mipmaps to build or read.
        t.generateMipmaps = false;
        t.minFilter = THREE.LinearFilter;
        sphereMat.map = t;
        sphereMat.color.set(0xffffff);
        sphereMat.needsUpdate = true;
    });

    fetch(starListUrl)
        .then((r) => (r.ok ? r.json() : null))
        .then((list: [number, number, number, number][] | null) => {
            if (!list) return;
            const p: number[] = [], c: number[] = [], s: number[] = [];
            for (const [ra, dec, mag, k] of list) {
                const [x, y, z] = starDirection(ra, dec);
                p.push(x * radius * 0.98, y * radius * 0.98, z * radius * 0.98);
                const [r, gg, b] = starColor(k);
                const bright = Math.min(1, Math.pow(2.512, (2.5 - mag) / 2));
                c.push(r * bright, gg * bright, b * bright);
                s.push(Math.max(1.2, 4.2 - mag * 0.55));
            }
            const sg = new THREE.BufferGeometry();
            sg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
            sg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
            sg.setAttribute('size', new THREE.Float32BufferAttribute(s, 1));
            const pts = new THREE.Points(
                sg,
                new THREE.ShaderMaterial({
                    uniforms: { dpr: { value: Math.min(2, window.devicePixelRatio || 1) } },
                    vertexShader: `
                        attribute float size; varying vec3 vColor; uniform float dpr;
                        void main() { vColor = color; gl_PointSize = size * dpr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
                    fragmentShader: `
                        varying vec3 vColor;
                        void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(vColor * a, a); }`,
                    vertexColors: true,
                    transparent: true,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending,
                })
            );
            pts.renderOrder = -9;
            g.add(pts);
        })
        .catch(() => {});
    return g;
}

/** Turn a body mesh (sphere with poles on local Y, longitude 0 on local +X) to its frame. */
export function orient(obj: THREE.Object3D, frame: BodyFrame): void {
    const a = v3(frame.a);
    const s = v3(frame.s);
    const m = new THREE.Matrix4().makeBasis(a, s, new THREE.Vector3().crossVectors(a, s));
    obj.quaternion.setFromRotationMatrix(m);
}

/** Saturn's rings: a flat disc in the body's equator plane (local XZ), brightness by radius. */
export function saturnRings(radius: number): THREE.Mesh {
    const [r1, r2] = LOOKS.saturn.rings!;
    const geo = new THREE.RingGeometry(r1 * radius, r2 * radius, 128, 1);
    // RingGeometry puts u along the radius only through its own UVs; set u = (r − r1)/(r2 − r1).
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
        const r = Math.hypot(pos.getX(i), pos.getY(i)) / radius;
        uv.setXY(i, (r - r1) / (r2 - r1), 0.5);
    }
    const w = 256;
    const data = new Uint8Array(w * 4);
    for (let i = 0; i < w; i++) {
        const r = r1 + ((i + 0.5) / w) * (r2 - r1);
        const tone = r > 2.025 ? 200 : 222;
        data.set([tone, tone * 0.92, tone * 0.78, ringAlpha(r) * 255], i * 4);
    }
    const tex = new THREE.DataTexture(data, w, 1, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    // The real ring picture (colour and see-through, inner edge to outer), once it has loaded.
    loadColorTexture(ringUrl, (t) => {
        if (!mat.map) return t.dispose();
        t.wrapS = THREE.ClampToEdgeWrapping;
        mat.map.dispose();
        mat.map = t;
        mat.needsUpdate = true;
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2; // the disc's plane XY → the body's equator XZ
    return mesh;
}

/** A line along the body's spin axis, through it and out of both poles. */
export function axisLine(length: number, color = 0xffffff, opacity = 0.9): THREE.Line {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -length, 0), new THREE.Vector3(0, length, 0)]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
}

export function makeRenderer(box: HTMLElement): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(box.clientWidth, box.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    box.appendChild(renderer.domElement);
    return renderer;
}

/** Free every geometry, material and texture under `root`. */
export function disposeTree(root: THREE.Object3D): void {
    root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        for (const m of mats) {
            const std = m as THREE.MeshStandardMaterial;
            for (const key of ['map', 'emissiveMap', 'alphaMap'] as const) {
                std[key]?.dispose();
                // Null, so a picture still loading knows not to attach itself.
                if (key in std) std[key] = null;
            }
            m.dispose();
        }
    });
}

/**
 * A text label that always faces the camera (axis names, AU marks, the origin). Drawn on a small
 * canvas; `height` is its height in world units, the width follows the text.
 */
export function textSprite(text: string, height: number, color = '#e2e8f0'): THREE.Sprite {
    const px = 48;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const font = `600 ${px}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 16;
    canvas.width = w;
    canvas.height = px + 16;
    ctx.font = font;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(2,6,23,0.9)';
    ctx.strokeText(text, 8, canvas.height / 2);
    ctx.fillStyle = color;
    ctx.fillText(text, 8, canvas.height / 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
    sprite.renderOrder = 30;
    return sprite;
}

/**
 * Run `frame` on every animation frame while the page is shown; stop while the tab is hidden
 * (no drawing, no battery) and go on when it comes back. Returns the stop function.
 */
export function animate(frame: (ts: number) => void): () => void {
    let id = 0;
    let running = false;
    const loop = (ts: number) => {
        id = requestAnimationFrame(loop);
        frame(ts);
    };
    const start = () => {
        if (running || document.hidden) return;
        running = true;
        id = requestAnimationFrame(loop);
    };
    const pause = () => {
        running = false;
        cancelAnimationFrame(id);
    };
    const onVis = () => (document.hidden ? pause() : start());
    document.addEventListener('visibilitychange', onVis);
    start();
    return () => {
        pause();
        document.removeEventListener('visibilitychange', onVis);
    };
}

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export { THREE };

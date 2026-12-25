/**
 * The 3D view of Họ nhà Cún, Garage and Trạm: plain three.js, loaded only when the player presses "3D".
 * Draws what the page already knows (items and which are still locked); stores nothing.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type Layout = 'family' | 'garage' | 'station';
export interface Item3D {
    id: string;
    name: string;
    note?: string;
    /** Not earned or not mended yet: drawn as a see-through outline. */
    locked?: boolean;
    /** Family only: the portrait and the place in the tree. */
    image?: string;
    at?: [number, number];
}

const PI = Math.PI;
const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.25, ...extra });
const glow = (color: number) => mat(color, { emissive: color, emissiveIntensity: 1.1 });
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const cyl = (a: number, b: number, h: number, open = false) => new THREE.CylinderGeometry(a, b, h, 28, 1, open);
const ball = (r: number) => new THREE.SphereGeometry(r, 24, 16);
const ring = (r: number, t: number, arc = PI * 2) => new THREE.TorusGeometry(r, t, 10, 72, arc);

export function createChipScene(canvas: HTMLCanvasElement, layout: Layout, items: Item3D[], onPick: (id: string | null) => void) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a1f);
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 300);
    scene.add(new THREE.HemisphereLight(0x9db4ff, 0x2a1430, 2));
    const key = new THREE.DirectionalLight(0xffdcb0, 2.8);
    key.position.set(8, 14, 9);
    const rim = new THREE.DirectionalLight(0x4f7bff, 1.6);
    rim.position.set(-9, 5, -8);
    scene.add(key, rim);

    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
        const o = new THREE.Mesh(geo, m);
        o.position.set(x, y, z);
        parent.add(o);
        return o;
    };
    const ghost = new THREE.MeshBasicMaterial({ color: 0x8ea2ff, wireframe: true, transparent: true, opacity: 0.16 });
    const picks: THREE.Object3D[] = [];
    const groups = new Map<string, THREE.Group>();
    const faces: THREE.Object3D[] = [];
    const register = (item: Item3D, g: THREE.Group) => {
        groups.set(item.id, g);
        g.traverse((o) => {
            if (!(o instanceof THREE.Mesh)) return;
            if (item.locked) o.material = ghost;
            o.userData.item = item.id;
            picks.push(o);
        });
    };

    // Stars.
    const stars: number[] = [];
    for (let i = 0; i < 1800; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 60);
        stars.push(v.x, v.y, v.z);
    }
    const starGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
    const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.3, color: 0xcfd9ff }));
    scene.add(starField);

    const floor = (r: number) => {
        add(scene, cyl(r, r + 0.6, 0.4), mat(0x141b40, { roughness: 0.85 }), 0, -2.4, 0);
        for (const [q, c] of [[r - 0.1, 0xf97316], [r * 0.62, 0x2563eb]]) add(scene, ring(q, 0.04), glow(c), 0, -2.18, 0).rotation.x = PI / 2;
    };

    const family = () => {
        const loader = new THREE.TextureLoader();
        for (const item of items) {
            const g = new THREE.Group();
            const [x, y] = item.at ?? [440, 400];
            g.position.set((x - 440) / 50, (400 - y) / 62, 0);
            scene.add(g);
            const face = new THREE.Group();
            g.add(face);
            faces.push(face);
            const map = loader.load(item.image ?? '');
            map.colorSpace = THREE.SRGBColorSpace;
            add(face, new THREE.CircleGeometry(1.12, 48), new THREE.MeshBasicMaterial({ color: 0x1b2660 }));
            add(face, new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map, transparent: true, color: 0xdddddd }), 0, 0, 0.05);
            add(face, ring(1.14, 0.04), glow(item.id === 'chip' ? 0xf97316 : 0x3b6ef0));
            add(g, cyl(0.6, 0.8, 0.15), mat(0x26346f, { metalness: 0.7 }), 0, -1.35, 0);
            register(item, g);
        }
        // Couples and the lines down to their children, behind the portraits.
        for (const [x1, y1, x2, y2] of [[340, 110, 540, 110], [440, 110, 440, 300], [440, 300, 640, 300], [540, 300, 540, 400], [340, 400, 740, 400], [340, 400, 340, 490], [540, 400, 540, 490], [740, 400, 740, 490], [140, 490, 340, 490], [240, 490, 240, 590], [180, 590, 300, 590], [180, 590, 180, 670], [300, 590, 300, 670]]) {
            const a = new THREE.Vector3((x1 - 440) / 50, (400 - y1) / 62, -0.5);
            const b = new THREE.Vector3((x2 - 440) / 50, (400 - y2) / 62, -0.5);
            add(scene, new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.03, 6), glow(0xfbbf24));
        }
    };

    const white = mat(0xf4f6ff);
    const orange = mat(0xf97316);
    const blue = mat(0x2563eb, { metalness: 0.5 });
    const dark = mat(0x34448c, { metalness: 0.7 });
    const car = (g: THREE.Group, plow = false) => {
        add(g, box(3.4, 0.75, 1.8), white, 0, -1, 0);
        add(g, ball(0.85), mat(0x60a5fa, { transparent: true, opacity: 0.6, metalness: 0.8, roughness: 0.1 }), 0.6, -0.55, 0);
        add(g, box(3.45, 0.18, 1.85), orange, 0, -1.15, 0);
        for (const x of [-1.35, 0, 1.35]) for (const z of [-1.1, 1.1]) add(g, cyl(0.55, 0.55, 0.4), mat(0x1c2038), x, -1.63, z).rotation.x = PI / 2;
        if (plow) add(g, box(0.25, 1, 2.6), orange, 2.1, -1.5, 0).rotation.z = -0.25;
    };

    const shipPart: Record<string, (g: THREE.Group) => void> = {
        'part-frame': (g) => {
            for (let i = 0; i < 6; i++) add(g, cyl(0.06, 0.06, 3.6), dark, Math.cos((i * PI) / 3) * 1.08, 0.3, Math.sin((i * PI) / 3) * 1.08);
            for (const y of [-1.5, 2.05]) add(g, ring(1.12, 0.09), blue, 0, y, 0).rotation.x = PI / 2;
        },
        'part-hull': (g) => void add(g, cyl(1.02, 1.1, 3.4), white, 0, 0.3, 0),
        'part-engines': (g) => {
            for (const x of [-1.45, 1.45]) {
                add(g, cyl(0.38, 0.5, 1.7), white, x, -0.8, 0);
                add(g, new THREE.ConeGeometry(0.38, 0.6, 28), orange, x, 0.35, 0);
            }
        },
        'part-nose': (g) => {
            add(g, new THREE.SphereGeometry(1.02, 32, 16, 0, PI * 2, 0, PI / 2), orange, 0, 2, 0).scale.y = 1.9;
            add(g, ring(0.46, 0.11), blue, 0, 1.3, 1.02);
            add(g, ball(0.44), glow(0x3b8cff), 0, 1.3, 0.72);
        },
        'part-legs': (g) => {
            for (let i = 0; i < 4; i++) {
                const a = PI / 4 + (i * PI) / 2;
                const from = new THREE.Vector3(Math.cos(a), -1, Math.sin(a));
                const to = new THREE.Vector3(Math.cos(a) * 1.72, -2.1, Math.sin(a) * 1.72);
                const d = to.clone().sub(from);
                const mid = from.clone().addScaledVector(d, 0.5);
                add(g, cyl(0.08, 0.08, d.length()), dark, mid.x, mid.y, mid.z).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
                add(g, cyl(0.35, 0.42, 0.12), blue, to.x, to.y, to.z);
            }
        },
        'part-chute': (g) => void add(g, cyl(0.25, 0.25, 0.5), blue, 0, 4, 0),
        'part-heat-shield': (g) => void add(g, cyl(1.15, 0.7, 0.3), mat(0x7a3b1d), 0, -1.6, 0),
        'part-sunshade': (g) => void add(g, new THREE.CircleGeometry(1.1, 6), mat(0xd9e2ff, { side: THREE.DoubleSide }), 0, 2.6, -1.5),
        'part-solar': (g) => {
            for (const s of [-1, 1]) {
                add(g, cyl(0.05, 0.05, 1.5), white, s * 1.7, 0.9, 0).rotation.z = PI / 2;
                for (let i = 0; i < 3; i++) add(g, box(0.6, 1.3, 0.06), mat(0x1d4ed8, { metalness: 0.8, emissive: 0x0b1f66 }), s * (2.6 + i * 0.65), 0.9, 0);
            }
        },
        'part-dish': (g) => void add(g, new THREE.ConeGeometry(0.7, 0.3, 32, 1, true), mat(0xe8ecff, { side: THREE.DoubleSide }), 0, 1, -1.6).rotation.set(PI / 2, 0, 0),
        'part-lamp': (g) => void add(g, ball(0.18), glow(0xfbbf24), 0, 4.45, 0),
        'part-foil': (g) => void add(g, cyl(1.14, 1.14, 0.5), mat(0xf5c542, { metalness: 0.85, roughness: 0.25 }), 0, -0.7, 0),
        'part-filter': (g) => void add(g, ring(0.55, 0.07), glow(0x34d399), 0, 0.2, 1.1),
    };

    const piece: Record<string, (g: THREE.Group) => void> = {
        lights: (g) => {
            add(g, cyl(0.08, 0.3, 2), dark, 0, 1, 0);
            add(g, ball(0.35), glow(0xffd27a), 0, 2.2, 0);
        },
        radio: (g) => {
            add(g, box(1.4, 0.9, 0.7), orange, 0, 0.6, 0);
            add(g, cyl(0.03, 0.03, 1.2), white, 0.5, 1.6, 0).rotation.z = -0.3;
        },
        microscope: (g) => {
            add(g, box(1, 0.2, 0.8), dark, 0, 0.2, 0);
            add(g, ring(0.6, 0.12, PI), white, 0, 0.85, 0).rotation.z = PI / 2;
            add(g, cyl(0.18, 0.18, 0.9), blue, 0.15, 1.45, 0).rotation.z = 0.5;
        },
        telescope: (g) => {
            add(g, cyl(0.08, 0.3, 1.4), dark, 0, 0.7, 0);
            add(g, cyl(0.34, 0.22, 2), white, 0, 1.6, 0).rotation.z = -0.9;
        },
        workbench: (g) => {
            add(g, box(1.9, 0.2, 1), orange, 0, 1, 0);
            for (const x of [-0.8, 0.8]) add(g, box(0.15, 1, 0.8), dark, x, 0.45, 0);
            add(g, box(0.6, 0.35, 0.4), blue, -0.4, 1.3, 0);
        },
        window: (g) => {
            add(g, ring(1, 0.16), white, 0, 1.3, 0);
            add(g, new THREE.CircleGeometry(0.95, 40), mat(0x0a1650, { emissive: 0x12247a, side: THREE.DoubleSide }), 0, 1.3, 0);
        },
        orrery: (g) => {
            add(g, cyl(0.08, 0.4, 1.2), dark, 0, 0.6, 0);
            add(g, ball(0.32), glow(0xffb020), 0, 1.5, 0);
            [0xaaaaaa, 0xf5c26b, 0x3b82f6, 0xef6b4a, 0xd9a066, 0xe8d28a].forEach((c, i) => {
                const r = 0.5 + i * 0.2;
                add(g, ring(r, 0.008), dark, 0, 1.5, 0).rotation.x = PI / 2;
                add(g, ball(i > 3 ? 0.14 : 0.08), mat(c), Math.cos(i * 2.3) * r, 1.5, Math.sin(i * 2.3) * r);
            });
        },
        records: (g) => {
            add(g, box(1.8, 1.5, 0.1), dark, 0, 1.3, 0);
            [0.4, 0.7, 0.55, 1.1].forEach((h, i) => add(g, box(0.25, h, 0.1), glow([0x60a5fa, 0xfbbf24, 0x34d399, 0xf97316][i]), -0.55 + i * 0.37, 0.7 + h / 2, 0.1));
        },
        'star-map': (g) => {
            add(g, cyl(0.15, 0.4, 0.9), dark, 0, 0.45, 0);
            add(g, cyl(1, 1, 0.12), blue, 0, 0.95, 0);
            add(g, ball(0.22), mat(0x3b82f6), -0.5, 1.2, 0.2);
            add(g, ball(0.12), white, 0.55, 1.15, -0.3);
        },
        'car-bay': (g) => {
            const c = new THREE.Group();
            car(c);
            c.scale.setScalar(0.48);
            c.position.y = 1.1;
            g.add(c);
        },
    };

    if (layout === 'family') family();
    else if (layout === 'garage') {
        floor(5.5);
        for (const item of items) {
            const g = new THREE.Group();
            if (item.id === '9kcar' || item.id === '9kplow') car(g, item.id === '9kplow');
            else shipPart[item.id]?.(g);
            scene.add(g);
            register(item, g);
        }
    } else {
        floor(8.6);
        items.forEach((item, i) => {
            const a = (i / items.length) * PI * 2;
            const g = new THREE.Group();
            g.position.set(Math.sin(a) * 6.4, -2.2, Math.cos(a) * 6.4);
            g.rotation.y = a;
            piece[item.id]?.(g);
            scene.add(g);
            register(item, g);
        });
        add(scene, new THREE.IcosahedronGeometry(1.2, 0), mat(0x2563eb, { emissive: 0x1b3fb0, flatShading: true }), 0, 0, 0);
    }

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.45, 0.88));
    composer.addPass(new OutputPass());

    const view = { family: { y: 0.1, r: 16, w: 16.5, phi: 1.55 }, garage: { y: 0.6, r: 13.5, w: 10, phi: 1.28 }, station: { y: -1.4, r: 17, w: 19, phi: 1.02 } }[layout];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let theta = 0;
    let phi = view.phi;
    let zoom = 1;
    let selected: string | null = null;
    let touched = false;
    const look = new THREE.Vector3(0, view.y, 0);
    const goal = new THREE.Vector3();

    const resize = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        composer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();

    const pointers = new Map<number, [number, number]>();
    let moved = 0;
    let pinch = 0;
    const down = (e: PointerEvent) => {
        if (!pointers.size) moved = 0;
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        pinch = 0;
        touched = true;
    };
    const move = (e: PointerEvent) => {
        const p = pointers.get(e.pointerId);
        if (!p) return;
        const dx = e.clientX - p[0];
        const dy = e.clientY - p[1];
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        moved += Math.abs(dx) + Math.abs(dy);
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
            if (pinch) zoom = THREE.MathUtils.clamp((zoom * pinch) / d, 0.5, 1.5);
            pinch = d;
            moved = 99;
        } else {
            theta -= dx * 0.006;
            phi = THREE.MathUtils.clamp(phi - dy * 0.004, 0.6, 1.65);
        }
    };
    const up = (e: PointerEvent) => {
        if (!pointers.delete(e.pointerId) || e.type !== 'pointerup' || moved > 8) return;
        const r = canvas.getBoundingClientRect();
        const ray = new THREE.Raycaster();
        ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
        const hit = ray.intersectObjects(picks)[0];
        onPick(hit ? (hit.object.userData.item as string) : null);
    };
    // Only a trackpad pinch (or Ctrl + wheel) zooms, so the page still scrolls over the view.
    const wheel = (e: WheelEvent) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        zoom = THREE.MathUtils.clamp(zoom * (1 + e.deltaY * 0.01), 0.5, 1.5);
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', up);
    canvas.addEventListener('wheel', wheel, { passive: false });

    let visible = true;
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    seen.observe(canvas);
    const clock = new THREE.Clock();
    let first = true;
    renderer.setAnimationLoop(() => {
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!visible) return;
        const t = still ? 0 : clock.elapsedTime;
        const k = still || first ? 1 : 1 - Math.exp(-dt * 4);
        first = false;
        if (!still && !touched && layout !== 'family') theta += dt * 0.12;
        starField.rotation.y = t * 0.006;
        goal.set(0, view.y, 0);
        let radius = Math.max(view.r, view.w / camera.aspect);
        const g = selected ? groups.get(selected) : undefined;
        if (g && layout !== 'garage') {
            new THREE.Box3().setFromObject(g).getCenter(goal);
            radius = 8 * Math.max(1, 0.9 / camera.aspect);
        }
        look.lerp(goal, k);
        goal.setFromSphericalCoords(radius * zoom, phi, theta).add(look);
        camera.position.lerp(goal, k);
        camera.lookAt(look);
        faces.forEach((f, i) => {
            f.quaternion.copy(camera.quaternion);
            f.position.y = still ? 0 : Math.sin(t * 1.4 + i) * 0.08;
        });
        groups.forEach((group, id) => group.scale.setScalar(id === selected && layout !== 'garage' ? 1.18 : 1));
        composer.render();
    });

    return {
        select(id: string | null) {
            selected = id;
            const g = id ? groups.get(id) : undefined;
            // Turn the station so the chosen piece faces the player.
            if (g && layout === 'station') theta = g.rotation.y;
            if (g && layout === 'family') theta = 0;
            touched ||= Boolean(id);
        },
        dispose() {
            renderer.setAnimationLoop(null);
            sizes.disconnect();
            seen.disconnect();
            canvas.removeEventListener('pointerdown', down);
            canvas.removeEventListener('pointermove', move);
            canvas.removeEventListener('pointerup', up);
            canvas.removeEventListener('pointercancel', up);
            canvas.removeEventListener('pointerleave', up);
            canvas.removeEventListener('wheel', wheel);
            scene.traverse((o) => {
                if (!(o instanceof THREE.Mesh) && !(o instanceof THREE.Points)) return;
                o.geometry.dispose();
                for (const m of [o.material].flat()) {
                    (m as THREE.MeshBasicMaterial).map?.dispose();
                    m.dispose();
                }
            });
            ghost.dispose();
            composer.passes.forEach((p) => p.dispose());
            composer.dispose();
            renderer.dispose();
        },
    };
}

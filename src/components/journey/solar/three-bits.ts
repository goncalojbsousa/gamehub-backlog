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
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, roughness: 1, metalness: 0, depthWrite: false }));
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
            (m as THREE.MeshStandardMaterial).map?.dispose();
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

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export { THREE };

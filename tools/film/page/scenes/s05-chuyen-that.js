// Cảnh 5: chuyện có thật (2011). Hình minh hoạ chung, không logo, không giao diện của trò chơi
// nào: dải protein dạng ruy băng xoắn lơ lửng; hàng nghìn chấm sáng (người chơi khắp thế giới)
// cùng gấp nó lại cho tới khi khớp. Bảng lịch lật nhanh "hơn 10 năm" rồi dừng ở "3 tuần".
// Nguồn: Khatib F. và cộng sự, Nature Structural & Molecular Biology 18, 1175–1177 (2011).
import * as THREE from 'three';
import { C, el, seg, ease, lerp, clamp, rnd } from '../lib.js';

const N = 16; // số điểm điều khiển của xương sống
function extended(i) {
    const x = (i / (N - 1) - 0.5) * 11;
    return new THREE.Vector3(x, Math.sin(i * 0.8) * 0.9, Math.cos(i * 0.55) * 0.8);
}
function folded(i) {
    // Bó gọn: bốn đoạn chạy lên xuống quanh một lõi, như một bó xoắn nhỏ.
    const segI = Math.floor(i / 4), j = i % 4;
    const corners = [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]];
    const [cx, cz] = corners[segI];
    const y = (segI % 2 === 0 ? j : 3 - j) * 0.95 - 1.45;
    return new THREE.Vector3(cx, y, cz);
}

export default {
    build(layer) {
        layer.style.background = `radial-gradient(circle at 50% 42%, #26215E 0%, #12153A 45%, ${C.sky} 100%)`;
        const canvas = el('canvas', { width: 1920, height: 1080, style: 'position:absolute;inset:0' }, layer);
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(1);
        renderer.setSize(1920, 1080, false);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, 1920 / 1080, 0.1, 100);
        camera.position.set(0, 0.6, 14);
        scene.add(new THREE.AmbientLight(0xffffff, 0.55));
        const key = new THREE.DirectionalLight(0xfff2d6, 2.2); key.position.set(4, 6, 8); scene.add(key);
        const rim = new THREE.DirectionalLight(0x7dd3fc, 1.4); rim.position.set(-6, -2, -4); scene.add(rim);
        const group = new THREE.Group(); scene.add(group);
        const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.1, emissive: 0x1e1b4b, emissiveIntensity: 0.35 });
        const ribbon = new THREE.Mesh(new THREE.BufferGeometry(), mat);
        group.add(ribbon);
        // Chấm sáng: người chơi.
        const M = 2200;
        const pos = new Float32Array(M * 3), col = new Float32Array(M * 3);
        const start = [], target = [];
        for (let k = 0; k < M; k++) {
            const th = rnd(k * 1.7) * Math.PI * 2, ph = Math.acos(2 * rnd(k * 2.3 + 5) - 1), r = 9 + rnd(k * 0.7) * 5;
            start.push(new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th) - 3));
            target.push([rnd(k * 3.1 + 1), rnd(k * 5.3 + 2) * Math.PI * 2, 0.25 + rnd(k * 7.7) * 0.25]);
            const c = new THREE.Color(rnd(k) > 0.6 ? C.gold : rnd(k + 1) > 0.5 ? '#7DD3FC' : '#FDE68A');
            col.set([c.r, c.g, c.b], k * 3);
        }
        const pg = new THREE.BufferGeometry();
        pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
        const points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.16, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        scene.add(points);
        // Chữ.
        const title = el('div', { html: `<div style="font:800 64px/1 Inter;color:#fff">Chuyện có thật <span style="color:${C.gold}">·</span> 2011</div><div style="margin-top:14px;font:italic 500 26px/1 Inter;color:#CBD5E1">Nguồn: Nature Structural &amp; Molecular Biology, 2011</div>`, style: 'position:absolute;left:0;right:0;top:40px;text-align:center' }, layer);
        const cal = el('div', { style: 'position:absolute;left:50%;top:730px;transform:translateX(-50%);display:flex;gap:26px;align-items:center' }, layer);
        return { renderer, scene, camera, group, ribbon, points, pg, start, target, title, cal };
    },
    render(st, t, D) {
        const u = t / D;
        const kf = ease.inOut(seg(u, 0.18, 0.62)); // mức gấp
        const click = seg(u, 0.6, 0.72);
        // Xương sống nội suy giữa duỗi và gấp.
        const ctrl = [];
        for (let i = 0; i < N; i++) ctrl.push(extended(i).lerp(folded(i), kf));
        const curve = new THREE.CatmullRomCurve3(ctrl, false, 'catmullrom', 0.5);
        // Đường xoắn (xoắn alpha) quanh xương sống, dựng thành ruy băng dẹt.
        const S = 900, width = 0.32;
        const verts = [], cols = [], idx = [];
        const frames = curve.computeFrenetFrames(S, false);
        for (let s = 0; s <= S; s++) {
            const k = s / S, p = curve.getPointAt(k);
            const nrm = frames.normals[s], bin = frames.binormals[s];
            const helix = (Math.floor(k * 6) % 2 === 0) ? 1 : 0.25; // đoạn xoắn và đoạn nối
            const a = k * Math.PI * 2 * 26;
            const r = 0.42 * helix;
            const c = p.clone().addScaledVector(nrm, Math.cos(a) * r).addScaledVector(bin, Math.sin(a) * r);
            const side = nrm.clone().multiplyScalar(-Math.sin(a)).addScaledVector(bin, Math.cos(a)).normalize().multiplyScalar(width / 2);
            verts.push(c.x + side.x, c.y + side.y, c.z + side.z, c.x - side.x, c.y - side.y, c.z - side.z);
            const col = new THREE.Color().setHSL(lerp(0.55, 0.78, k), 0.75, 0.6 + 0.15 * click * Math.sin(k * 20 + t * 6));
            cols.push(col.r, col.g, col.b, col.r, col.g, col.b);
            if (s < S) { const b = s * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        st.ribbon.geometry.dispose();
        st.ribbon.geometry = geo;
        st.ribbon.material.side = THREE.DoubleSide;
        st.ribbon.material.emissiveIntensity = 0.35 + 0.9 * (click > 0 && click < 1 ? Math.sin(click * Math.PI) : 0);
        st.group.rotation.y = t * 0.25 + kf * 0.6;
        st.group.rotation.x = 0.25 * Math.sin(t * 0.3);
        st.group.scale.setScalar(lerp(1, 1.35, kf));
        st.group.position.y = 0.9;
        // Chấm sáng bay tới bám lên ruy băng, cùng "kéo" nó gấp lại.
        const arr = st.pg.attributes.position.array;
        st.group.updateMatrixWorld();
        const tmp = new THREE.Vector3();
        for (let k = 0; k < st.start.length; k++) {
            const [ck, ca, cr] = st.target[k];
            const arrive = ease.inOut(clamp((u - 0.04 - (k % 50) / 50 * 0.18) / 0.28));
            const p = curve.getPointAt(ck);
            tmp.set(p.x + Math.cos(ca + t) * cr * 1.6, p.y + Math.sin(ca + t) * cr * 1.6, p.z + Math.sin(ca) * cr);
            tmp.applyMatrix4(st.group.matrixWorld);
            const s0 = st.start[k];
            const w = Math.sin(t * 0.7 + k) * 0.2;
            arr[k * 3] = lerp(s0.x + w, tmp.x, arrive);
            arr[k * 3 + 1] = lerp(s0.y + w, tmp.y, arrive);
            arr[k * 3 + 2] = lerp(s0.z, tmp.z, arrive);
        }
        st.pg.attributes.position.needsUpdate = true;
        st.points.material.opacity = 0.9;
        st.camera.position.z = lerp(15, 12.5, ease.inOut(u));
        st.renderer.render(st.scene, st.camera);
        // Bảng lịch.
        const yrA = u < 0.5 ? 0 : seg(u, 0.5, 0.74);
        const flipping = u >= 0.5 && u < 0.74;
        const card = (top, big, hi) => `<div style="text-align:center"><div style="font:600 28px/1 Inter;color:#CBD5E1;margin-bottom:12px">${top}</div>
            <div style="min-width:260px;padding:22px 30px;border-radius:22px;background:${hi ? C.gold : '#fff'};color:${C.night};font:800 64px/1 Inter;box-shadow:0 18px 40px rgba(0,0,0,.35);position:relative;overflow:hidden">${big}
            <div style="position:absolute;left:0;right:0;top:50%;height:3px;background:rgba(15,23,42,.18)"></div></div></div>`;
        let html = '';
        if (u >= 0.46) {
            const yr = 2000 + Math.min(11, Math.floor(yrA * 12));
            html += card('Các nhà khoa học', flipping ? String(yr) : u >= 0.74 ? 'hơn 10 năm' : '2000', false);
        }
        if (u >= 0.76) html += `<div style="font:800 60px/1 Inter;color:#fff;opacity:${seg(u, 0.76, 0.8)}">→</div>` + card('Game thủ', '3 tuần', true);
        st.cal.innerHTML = html;
        st.cal.style.opacity = seg(u, 0.46, 0.5);
        const pop = ease.back(seg(u, 0.76, 0.81));
        const last = st.cal.lastElementChild;
        if (u >= 0.76 && last) last.style.transform = `scale(${0.6 + 0.4 * pop})`;
        st.title.style.opacity = clamp(t / 0.6);
    },
    subs(D) {
        return [
            { a: 0.04 * D, b: 0.44 * D, who: 'dan', text: 'Năm 2011, game thủ một trò chơi gấp protein đã giúp các nhà khoa học giải một bài toán về virus.' },
            { a: 0.46 * D, b: 0.72 * D, who: 'dan', text: 'Họ đã bế tắc hơn mười năm.' },
            { a: 0.74 * D, b: 0.98 * D, who: 'dan', text: 'Game thủ làm được trong ba tuần.' },
        ];
    },
    sfx(D) {
        const out = [{ t: 0.62 * D, type: 'chime-low' }];
        for (let k = 0; k < 12; k++) out.push({ t: (0.5 + (0.24 * k) / 12) * D, type: 'tick' });
        out.push({ t: 0.76 * D, type: 'ting' });
        return out;
    },
};

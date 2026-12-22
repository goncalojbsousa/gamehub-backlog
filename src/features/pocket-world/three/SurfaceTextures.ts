/*
 * Game9K · Vân bề mặt cho Pocket World (docs/nghiep-vu/69-pocket-world-van-be-mat.md, nối tiếp tài liệu 66).
 *
 * Nạp bằng import() sau khung hình đầu của cảnh 3D, nên không nằm trong tải đầu của trang. Dùng đúng lõi
 * chung src/lib/procedural-textures (không gọi mạng, không tệp ảnh, Game9K tự viết).
 *
 * - Địa hình hành tinh nhóm: vân cỏ, đá, tuyết lấy mẫu theo các mặt phẳng toạ độ (địa hình không có UV; bỏ mặt phẳng gần như không góp),
 *   NHÂN lên màu đỉnh sẵn có (không thay màu) và normal map nhẹ. Hạt rất nhỏ (lá cỏ, sỏi, gợn tuyết):
 *   không đổi hình núi, biển do người chơi nặn.
 * - Nước: normal map sóng nhẹ trôi chậm.
 * - Đồ vật nhỏ, xe ủi tuyết: gỗ, đá, kim loại xước, vải theo tên chất liệu; vân gần trắng nên giữ
 *   nguyên màu đồ chơi.
 * - KHÔNG đụng Mặt Trời, Mặt Trăng, hành tinh trong không gian (SpacePlanets.ts), và không phủ địa hình
 *   khi chủ đề là một hành tinh thật khác (Sao Thuỷ … Sao Hải Vương): chỉ vân thật, không bịa bề mặt.
 * - Địa hình và nước chỉ trên máy hạng vừa và mạnh (tier() ≥ 1); điện thoại, máy yếu chỉ có vân đồ vật.
 * - Tôn trọng ?tex=off, localStorage "g9k-tex"; cỡ theo pickSize (256 trên điện thoại); tạo dần từng lát;
 *   FPS thấp thì fpsGuard gỡ hết (trừ khi ?tex=on, dùng cho công cụ chụp và đo).
 */

import * as THREE from 'three';
import { apply, enabled, fpsGuard, load, onStrip, pickSize, tier, type MaterialName, type TexData } from '../../../lib/procedural-textures';

/* ─────────────── Đồ vật: chọn chất liệu theo tên ─────────────── */

interface ObjectLook {
    name: MaterialName;
    colors: string[];
    normal: number;
}
// Bảng màu gần trắng: vân nhân lên màu chất liệu, nên nhà hồng vẫn hồng, cối xay vẫn trắng.
const LOOKS: Record<'wood' | 'stone' | 'metal' | 'fabric', ObjectLook> = {
    wood: { name: 'wood', colors: ['#ffffff', '#d8cfc6', '#b5a89c'], normal: 0.7 },
    // Đá: hạt granite mịn (vân nhựa đường đổi màu gần trắng); vân cuội to quá rối trên viên đá nhỏ.
    stone: { name: 'asphalt', colors: ['#f4f2ee', '#dcd9d4', '#ffffff'], normal: 1.2 },
    metal: { name: 'metal', colors: ['#f2f2f2', '#d4d4d4', '#ffffff'], normal: 0.6 },
    fabric: { name: 'fabric', colors: ['#ffffff', '#dedad4'], normal: 1.4 },
};

/** Tên chất liệu (đặt trong MiniatureObjects.ts, SnowPlowCharacters.ts) → loại vân. Không khớp: giữ màu phẳng. */
export function lookFor(materialName: string): keyof typeof LOOKS | null {
    const n = materialName.toLowerCase();
    if (/rim|glass|win|lamp|lantern|crystal|ice|eye|skin|cheek|nose|hair|fur|wool|feather|plumage|petal|leaf|frond|cloud|core|flecks|cargo/.test(n)) return null;
    if (/iron|brass|metal|gold|buckle|hub|burner|blade/.test(n)) return 'metal';
    if (/wood|timber|trunk|bark|plank|log|door|shutter|frame|hull|bench|basket|coconut|coco/.test(n)) return 'wood';
    if (/stone|rock|plinth|quoin|chimney|slate/.test(n)) return 'stone';
    if (/rope|sail|canvas|sack|cloth|scarf|tunic|trouser|beanie|sandbag|straw|belt/.test(n)) return 'fabric';
    return null;
}

/* ─────────────── Địa hình: ba mặt phẳng toạ độ ─────────────── */

// Ba lớp hạt gói vào ba kênh của một ảnh (R cỏ, G đá, B tuyết/cát), normal map gói hai kênh xy mỗi lớp:
// 3 ảnh × 1–3 mặt phẳng (phần lớn 1–2) lần lấy mẫu, bỏ mặt phẳng gần như không góp.
function packTerrain(grass: TexData, rock: TexData, snow: TexData) {
    const n = grass.size * grass.size;
    const detail = new Uint8Array(n * 4);
    const nA = new Uint8Array(n * 4);
    const nB = new Uint8Array(n * 4);
    const mean = [0, 0, 0];
    const lum = (d: Uint8ClampedArray, j: number) => 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
    for (let i = 0, j = 0; i < n; i++, j += 4) {
        const l = [lum(grass.color, j), lum(rock.color, j), lum(snow.color, j)];
        for (let k = 0; k < 3; k++) {
            detail[j + k] = Math.round(l[k]);
            mean[k] += l[k] / 255;
        }
        detail[j + 3] = 255;
        nA[j] = grass.normal[j];
        nA[j + 1] = grass.normal[j + 1];
        nA[j + 2] = rock.normal[j];
        nA[j + 3] = rock.normal[j + 1];
        nB[j] = snow.normal[j];
        nB[j + 1] = snow.normal[j + 1];
        nB[j + 2] = 128;
        nB[j + 3] = 255;
    }
    const tex = (data: Uint8Array) => {
        const t = new THREE.DataTexture(data, grass.size, grass.size, THREE.RGBAFormat);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        t.anisotropy = 4;
        t.needsUpdate = true;
        return t;
    };
    return { detail: tex(detail), nA: tex(nA), nB: tex(nB), mean: new THREE.Vector3(mean[0] / n, mean[1] / n, mean[2] / n) };
}

const TRIPLANAR_VERT_DECL = /* glsl */ `
varying vec3 vTpPos;
varying vec3 vTpAx;
varying vec3 vTpAy;
varying vec3 vTpAz;
`;
const TRIPLANAR_VERT = /* glsl */ `
vTpPos = position;
vTpAx = normalMatrix * vec3(1.0, 0.0, 0.0);
vTpAy = normalMatrix * vec3(0.0, 1.0, 0.0);
vTpAz = normalMatrix * vec3(0.0, 0.0, 1.0);
`;
// Pháp tuyến mặt trong toạ độ của lưới, hướng ra ngoài hành tinh; trộn normal map các mặt phẳng
// kiểu "UDN" rồi cộng phần lệch vào pháp tuyến nhìn của three.js.
const TRIPLANAR_FRAG_DECL = /* glsl */ `
varying vec3 vTpPos;
varying vec3 vTpAx;
varying vec3 vTpAy;
varying vec3 vTpAz;
uniform float uTpScale;
vec3 tpGeomNormal() {
  vec3 n = normalize(cross(dFdx(vTpPos), dFdy(vTpPos)));
  return dot(n, vTpPos) < 0.0 ? -n : n;
}
// Mặt phân cách sắc (mũ 8) và bỏ mặt phẳng có trọng số dưới 3 %: cả một mặt tam giác đi cùng nhánh,
// nên phần lớn mặt chỉ lấy mẫu 1–2 mặt phẳng thay cho 3.
vec3 tpWeights(vec3 n) {
  vec3 w = pow(abs(n), vec3(8.0));
  w /= (w.x + w.y + w.z);
  w = max(w - 0.03, 0.0);
  return w / (w.x + w.y + w.z);
}
vec3 tpBlendNormal(vec2 tX, vec2 tY, vec2 tZ, vec3 n, vec3 w) {
  vec3 a = vec3(tX + n.zy, n.x).zyx;
  vec3 b = vec3(tY + n.xz, n.y).xzy;
  vec3 c = vec3(tZ + n.xy, n.z);
  return normalize(a * w.x + b * w.y + c * w.z);
}
vec3 tpToView(vec3 d) {
  return vTpAx * d.x + vTpAy * d.y + vTpAz * d.z;
}
`;

const TERRAIN_FRAG_DECL = /* glsl */ `
uniform sampler2D uTpDetail;
uniform sampler2D uTpNA;
uniform sampler2D uTpNB;
uniform vec3 uTpMean;
uniform vec4 uTpAmp; // cỏ, đá, tuyết, cát
uniform float uTpNormal;
vec4 tpKinds(vec3 c) {
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  float snow = smoothstep(0.74, 0.86, lum) * (1.0 - smoothstep(0.08, 0.16, sat));
  float rock = (1.0 - smoothstep(0.07, 0.15, sat)) * (1.0 - snow);
  float green = smoothstep(0.0, 0.06, c.g - max(c.r, c.b));
  float rest = max(0.0, 1.0 - snow - rock);
  return vec4(rest * green, rock, snow, rest * (1.0 - green));
}
`;
const TERRAIN_FRAG = /* glsl */ `
{
  vec3 tpN = tpGeomNormal();
  vec3 tpW = tpWeights(tpN);
  vec3 p = vTpPos * uTpScale;
  vec4 kinds = tpKinds(vColor.rgb);
  float gw = kinds.x, rw = kinds.y, sw = kinds.z + kinds.w * 0.6;
  vec3 d = vec3(0.0);
  vec2 tX = vec2(0.0), tY = vec2(0.0), tZ = vec2(0.0);
  if (tpW.x > 0.0) {
    d += texture2D(uTpDetail, p.zy).rgb * tpW.x;
    vec4 a = texture2D(uTpNA, p.zy);
    tX = (a.xy * 2.0 - 1.0) * gw + (a.zw * 2.0 - 1.0) * rw + (texture2D(uTpNB, p.zy).xy * 2.0 - 1.0) * sw;
  }
  if (tpW.y > 0.0) {
    d += texture2D(uTpDetail, p.xz).rgb * tpW.y;
    vec4 a = texture2D(uTpNA, p.xz);
    tY = (a.xy * 2.0 - 1.0) * gw + (a.zw * 2.0 - 1.0) * rw + (texture2D(uTpNB, p.xz).xy * 2.0 - 1.0) * sw;
  }
  if (tpW.z > 0.0) {
    d += texture2D(uTpDetail, p.xy).rgb * tpW.z;
    vec4 a = texture2D(uTpNA, p.xy);
    tZ = (a.xy * 2.0 - 1.0) * gw + (a.zw * 2.0 - 1.0) * rw + (texture2D(uTpNB, p.xy).xy * 2.0 - 1.0) * sw;
  }
  vec3 rel = d / uTpMean - 1.0;
  float k = 1.0 + kinds.x * uTpAmp.x * rel.x + kinds.y * uTpAmp.y * rel.y + kinds.z * uTpAmp.z * rel.z + kinds.w * uTpAmp.w * rel.z;
  diffuseColor.rgb *= clamp(k, 0.6, 1.35);
  vec3 tpP = tpBlendNormal(tX * uTpNormal, tY * uTpNormal, tZ * uTpNormal, tpN, tpW);
  tpOffset = tpToView(tpP - tpN);
}
`;

const WATER_FRAG_DECL = /* glsl */ `
uniform sampler2D uTpWater;
uniform float uTpTime;
uniform float uTpNormal;
`;
const WATER_FRAG = /* glsl */ `
{
  vec3 tpN = tpGeomNormal();
  vec3 tpW = tpWeights(tpN);
  vec3 p = vTpPos * uTpScale;
  vec2 drift = vec2(uTpTime * 0.018, uTpTime * 0.011);
  vec2 tX = vec2(0.0), tY = vec2(0.0), tZ = vec2(0.0);
  if (tpW.x > 0.0) tX = texture2D(uTpWater, p.zy + drift).xy * 2.0 - 1.0;
  if (tpW.y > 0.0) tY = texture2D(uTpWater, p.xz - drift).xy * 2.0 - 1.0;
  if (tpW.z > 0.0) tZ = texture2D(uTpWater, p.xy + drift.yx).xy * 2.0 - 1.0;
  vec3 tpP = tpBlendNormal(tX * uTpNormal, tY * uTpNormal, tZ * uTpNormal, tpN, tpW);
  tpOffset = tpToView(tpP - tpN);
}
`;

type Uniforms = Record<string, THREE.IUniform>;

/** Nối shader ba mặt phẳng vào một chất liệu three.js; trả hàm bật/tắt (tắt = biên dịch lại như cũ). */
function triplanar(mat: THREE.Material, key: string, uniforms: Uniforms, fragDecl: string, frag: string): (on: boolean) => void {
    const prevCompile = mat.onBeforeCompile;
    const prevKey = mat.customProgramCacheKey;
    let on = true;
    mat.onBeforeCompile = (shader, renderer) => {
        prevCompile.call(mat, shader, renderer);
        if (!on) return;
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\n' + TRIPLANAR_VERT_DECL)
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + TRIPLANAR_VERT);
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\n' + TRIPLANAR_FRAG_DECL + fragDecl)
            .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 tpOffset = vec3(0.0);\n' + frag)
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + tpOffset);');
    };
    mat.customProgramCacheKey = () => prevKey.call(mat) + (on ? '|g9k-tp-' + key : '');
    mat.needsUpdate = true;
    return (next) => {
        if (next === on) return;
        on = next;
        mat.needsUpdate = true;
    };
}

/* ─────────────── Gắn vào cảnh ─────────────── */

export interface SurfaceTextureParts {
    terrainMaterial: THREE.Material;
    waterMaterial: THREE.Material;
    /** Nhóm chứa đồ vật, cư dân, xe ủi tuyết. Không đưa Mặt Trời, Mặt Trăng, hành tinh vào đây. */
    objectGroups: THREE.Object3D[];
}

export interface SurfaceTextures {
    /** Gọi mỗi khung: canh FPS, sóng nước trôi, phủ vân cho đồ vật mới đặt. */
    frame(elapsed: number): void;
    /** Chủ đề là hành tinh thật khác thì bỏ vân địa hình (luật hành tinh, tài liệu 69). */
    setTerrainAllowed(allowed: boolean): void;
    dispose(): void;
}

/** null nếu vân đang tắt (?tex=off, localStorage "g9k-tex" = "off"). */
export function attachSurfaceTextures(parts: SurfaceTextureParts, terrainAllowed: boolean): SurfaceTextures | null {
    if (!enabled()) return null;
    const size = pickSize(512);
    let alive = true;
    let stripped = false;
    let allowTerrain = terrainAllowed;
    const toggles: ((on: boolean) => void)[] = [];
    let terrainToggle: ((on: boolean) => void) | null = null;
    const owned: THREE.Texture[] = [];
    const uTime = { value: 0 };

    // ?tex=on ép bật (công cụ chụp, đo trên máy không GPU): vân địa hình mọi máy, không gỡ vân khi FPS thấp.
    const forced = typeof location !== 'undefined' && /[?&]tex=on\b/.test(location.search);
    // Địa hình và nước (shader lấy 3–9 mẫu mỗi điểm ảnh) chỉ trên máy hạng vừa và mạnh, như Xe ủi tuyết (tài liệu 66).
    // Điện thoại và máy yếu chỉ có vân đồ vật (256 px, rẻ).
    const ground = forced || tier() >= 1;

    // Địa hình: cỏ, đá, tuyết (một lần, cùng cỡ).
    const opts = (colors: string[], seed: number, normal: number) => ({ size, seed, colors, normal });
    if (ground) Promise.all([
        load('turf', opts(['#8a8a8a', '#b4b4b4', '#e2e2e2', '#ffffff'], 69, 1.6)),
        load('stone', opts(['#d6d6d6', '#bdbdbd', '#e4e4e4', '#8a8a8a'], 69, 2.2)),
        load('snow', opts(['#ffffff', '#e8e8e8', '#cfcfcf'], 69, 1.6)),
    ]).then(([g, r, s]) => {
        if (!alive || stripped) return;
        const packed = packTerrain(g, r, s);
        owned.push(packed.detail, packed.nA, packed.nB);
        const uniforms: Uniforms = {
            uTpScale: { value: 4.5 },
            uTpDetail: { value: packed.detail },
            uTpNA: { value: packed.nA },
            uTpNB: { value: packed.nB },
            uTpMean: { value: packed.mean },
            uTpAmp: { value: new THREE.Vector4(0.55, 0.45, 0.32, 0.18) },
            uTpNormal: { value: 0.55 },
        };
        terrainToggle = triplanar(parts.terrainMaterial, 'terrain', uniforms, TERRAIN_FRAG_DECL, TERRAIN_FRAG);
        terrainToggle(allowTerrain);
        toggles.push(terrainToggle);
    });

    // Nước: chỉ normal map sóng, giữ màu nông sâu sẵn có.
    if (ground) load('water', { size, seed: 69, normal: 3 }).then((w) => {
        if (!alive || stripped) return;
        const t = new THREE.DataTexture(new Uint8Array(w.normal), w.size, w.size, THREE.RGBAFormat);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        t.needsUpdate = true;
        owned.push(t);
        const uniforms: Uniforms = { uTpScale: { value: 2.4 }, uTpWater: { value: t }, uTpTime: uTime, uTpNormal: { value: 0.8 } };
        toggles.push(triplanar(parts.waterMaterial, 'water', uniforms, WATER_FRAG_DECL, WATER_FRAG));
    });

    // Đồ vật: phủ vân cho chất liệu chưa phủ, lại khi số đồ vật đổi (người chơi đặt thêm, phát lại thế giới đã lưu).
    const seen = new WeakSet<THREE.Material>();
    let lastCount = -1;
    const scan = () => {
        let count = 0;
        for (const g of parts.objectGroups) count += g.children.length;
        if (count === lastCount) return;
        lastCount = count;
        for (const g of parts.objectGroups) {
            g.traverse((o) => {
                const mesh = o as THREE.Mesh;
                if (!mesh.isMesh) return;
                for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
                    if (seen.has(m)) continue;
                    seen.add(m);
                    const std = m as THREE.MeshStandardMaterial;
                    if (!std.isMeshStandardMaterial || std.map || std.normalMap) continue;
                    const kind = lookFor(std.name || '');
                    if (!kind) continue;
                    const look = LOOKS[kind];
                    void apply(THREE, std as never, look.name, { size: Math.min(size, 256), seed: 69, colors: look.colors, normal: look.normal, normalScale: 0.6 });
                }
            });
        }
    };

    const guard = forced ? null : fpsGuard();
    onStrip(() => {
        stripped = true;
        for (const t of toggles) t(false);
    });

    let tick = 0;
    return {
        frame(elapsed) {
            if (!alive || stripped) return;
            uTime.value = elapsed;
            guard?.frame();
            if ((tick++ & 31) === 0) scan();
        },
        setTerrainAllowed(allowed) {
            allowTerrain = allowed;
            if (terrainToggle && !stripped) terrainToggle(allowed);
        },
        dispose() {
            alive = false;
            for (const t of owned) t.dispose();
        },
    };
}

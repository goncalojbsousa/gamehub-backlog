// Build public/g/procedural-textures.js (window.G9KTex) từ đúng lõi src/lib/procedural-textures/ (tài liệu 66).
// node tools/textures/build-procedural-textures.mjs           → ghi tệp
// node tools/textures/build-procedural-textures.mjs --check   → báo lỗi nếu tệp đã commit lệch với lõi
import { buildSync } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = 'public/g/procedural-textures.js';
const HEADER = `/*
 * Vân bề mặt viết bằng code · Game9K (docs/nghiep-vu/66-van-be-mat-bang-code.md).
 * TỆP SINH RA, đừng sửa tay: sửa src/lib/procedural-textures/ rồi chạy
 * node tools/textures/build-procedural-textures.mjs. Game9K tự viết, không chép mã nguồn nào; không gọi mạng.
 * Dùng: G9KTex.apply(THREE, material, 'wood', { size: G9KTex.pickSize(512), repeat: [2, 2] }).
 */
`;

export function build() {
    const r = buildSync({
        stdin: { contents: "export * from './src/lib/procedural-textures/index';", resolveDir: process.cwd(), loader: 'ts' },
        bundle: true,
        format: 'iife',
        globalName: 'G9KTex',
        target: 'es2018',
        write: false,
        legalComments: 'none',
        charset: 'utf8',
    });
    return HEADER + r.outputFiles[0].text;
}

if (process.argv[1] && process.argv[1].endsWith('build-procedural-textures.mjs')) {
    const js = build();
    if (process.argv.includes('--check')) {
        if (readFileSync(OUT, 'utf8') !== js) {
            console.error(OUT + ' lệch với src/lib/procedural-textures: chạy node tools/textures/build-procedural-textures.mjs');
            process.exit(1);
        }
        console.log(OUT + ' khớp lõi');
    } else {
        writeFileSync(OUT, js);
        console.log(OUT, js.length, 'byte');
    }
}

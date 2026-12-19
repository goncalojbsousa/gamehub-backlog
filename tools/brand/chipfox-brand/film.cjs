/**
 * Storyboard và animatic cho phim 30 giây "Chip và 9KShip" (docs/video/10-chip-quang-cao-30s.md).
 *
 *   node tools/brand/chipfox-brand/film.cjs
 *     → docs/video/chip-animatic/khung-01.svg … khung-10.svg (storyboard 1600 × 1020)
 *     → docs/video/chip-animatic/animatic.html (một file, chạy thẳng trong trình duyệt, Web Animations)
 *   node tools/brand/chipfox-brand/record.cjs   → quay animatic thành video (Playwright recordVideo)
 *
 * Mọi hình Chip lấy từ docs/brand/chip-fox/*.svg; 9KShip và người minh hoạ vẽ trong lib.cjs.
 * Người trong phim là nhân vật hoạt hình tự vẽ, không có thật, không có địa điểm thật.
 */
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const { C, r1, star, fox, game9k, word, ship, placePerson, phone, ripples } = L;

const OUT = path.join(L.ROOT, 'docs/video/chip-animatic');
fs.mkdirSync(OUT, { recursive: true });
const W = 1600, H = 900;

const skyDay = `<defs><linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="#E0F2FE"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#day)"/>`;
const skyNight = (id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.space}"/><stop offset="1" stop-color="${C.night}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 389) % W}" cy="${(i * 211) % H}" r="${1 + (i % 3) * 0.8}" fill="#fff" opacity="${0.25 + (i % 4) * 0.18}"/>`).join('')}`;
const hill = (y = 720, col = C.grass) => `<path d="M-40 ${H}C100 ${y - 40} ${W - 100} ${y - 40} ${W + 40} ${H}Z" fill="${col}" stroke="${C.night}" stroke-width="5"/>`;
const sun = `<circle cx="1420" cy="140" r="70" fill="${C.gold}"/><circle cx="1420" cy="140" r="96" fill="${C.gold}" opacity="0.25"/>`;
const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="0.95"><ellipse cx="0" cy="0" rx="70" ry="34" fill="#fff"/><ellipse cx="50" cy="-18" rx="50" ry="36" fill="#fff"/><ellipse cx="-50" cy="6" rx="44" ry="26" fill="#fff"/></g>`;
const at = (x, y, s, inner, id) => `<g${id ? ` id="${id}"` : ''}><g transform="translate(${r1(x)} ${r1(y)}) scale(${s})">${inner}</g></g>`;
const xpBar = (x, y, w, pct) => `<g><rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="#fff" stroke="${C.night}" stroke-width="4"/><rect id="xp" x="${x + 6}" y="${y + 6}" width="${r1((w - 12) * pct)}" height="22" rx="11" fill="${C.gold}"/><path d="${star(x + w + 26, y + 17, 20)}" fill="${C.gold}" stroke="${C.night}" stroke-width="3"/></g>`;
const tiles = (x, y, s) => {
    const cols = ['#FDE68A', '#FDBA74', '#FCA5A5', '#93C5FD', '#86EFAC', '#C4B5FD', '#FDE68A', '#FDBA74', '#F9A8D4'];
    return `<g transform="translate(${x} ${y}) scale(${s})">${cols.map((c, i) => `<rect x="${(i % 3) * 64}" y="${Math.floor(i / 3) * 64}" width="56" height="56" rx="12" fill="${c}" stroke="${C.night}" stroke-width="3"/>`).join('')}</g>`;
};

/**
 * Mười cảnh, mỗi cảnh 3 giây. `anims`: [selector, keyframes, options] cho Web Animations;
 * selector tìm trong cảnh. Phụ đề VI/EN khớp bảng trong kịch bản 10.
 */
const SCENES = [
    {
        t: '0–3s', vi: 'Chào bạn! Mình là Chip.', en: "Hi! I'm Chip.",
        cam: 'Toàn cảnh, đẩy máy chậm vào Chip',
        svg: () => skyDay + sun + cloud(260, 150) + cloud(980, 110, 0.8) + hill(700) + at(1060, 250, 2, ship({ stage: 'frame' })) + fox('chip-vay-tay', 420, 300, 520, { id: 'chip' }),
        anims: [['#chip', [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(0)' }], { duration: 900, iterations: 3, easing: 'ease-in-out' }]],
    },
    {
        t: '3–6s', vi: 'Mỗi ván game nhỏ bạn chơi…', en: 'Every little game you play…',
        cam: 'Cận cảnh điện thoại, ngón tay chạm',
        svg: () => `<rect width="${W}" height="${H}" fill="${C.paper}"/>` + `<g transform="translate(560 40)"><rect width="480" height="820" rx="70" fill="${C.night}"/><rect x="26" y="40" width="428" height="740" rx="46" fill="#EFF6FF"/>${tiles(80, 240, 1.6)}</g>` +
            `<g id="tap">${ripples(800, 470, 120, C.blue)}</g>` + `<g id="finger"><path d="M790 520C786 600 800 700 820 760L900 760C910 700 900 640 880 600L860 540C852 520 830 520 826 540L822 520C818 470 790 470 790 520Z" fill="#F2C9A0" stroke="${C.night}" stroke-width="5"/></g>` +
            `<g id="piece"><rect x="1180" y="300" width="110" height="70" rx="10" fill="${C.cream}" stroke="${C.night}" stroke-width="5"/><path d="M1180 335H1290" stroke="${C.blue}" stroke-width="10"/><path d="${star(1300, 290, 22)}" fill="${C.gold}"/></g>` + fox('chip-chi-duong', 1180, 520, 300),
        anims: [
            ['#tap', [{ transform: 'scale(0.2)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 1000, iterations: 2 }],
            ['#finger', [{ transform: 'translateY(40px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(40px)' }], { duration: 1000, iterations: 3 }],
            ['#piece', [{ transform: 'translate(-400px,160px) scale(0.2)', opacity: 0 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: 1400, delay: 600, fill: 'both', easing: 'ease-out' }],
        ],
    },
    {
        t: '6–9s', vi: '…góp một mảnh để đóng 9KShip.', en: '…adds a piece to build the 9KShip.',
        cam: 'Lia ngang từ cả nhà sang giàn tàu',
        svg: () => skyDay + hill(740, '#86EFAC') + `<rect x="80" y="560" width="620" height="150" rx="40" fill="#FDBA74" stroke="${C.night}" stroke-width="5"/>` +
            placePerson(120, 330, 380, { kind: 'elder', shirt: '#A78BFA', phone: true }) + placePerson(300, 330, 380, { shirt: C.blue, phone: true }) + placePerson(490, 420, 380, { kind: 'child', shirt: C.grass, hair: '#5B3A29', phone: true }) +
            `<g id="sparks">${[0, 1, 2, 3, 4].map((i) => `<path d="${star(760 + i * 90, 420 - i * 40, 16)}" fill="${C.gold}" stroke="${C.night}" stroke-width="2"/>`).join('')}</g>` +
            at(1120, 200, 2, ship({ stage: 'half' })) + xpBar(820, 110, 600, 0.55),
        anims: [
            ['#sparks', [{ transform: 'translate(-200px,60px)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(260px,-40px)', opacity: 0 }], { duration: 1500, iterations: 2 }],
            ['#xp', [{ transform: 'scaleX(0.6)' }, { transform: 'scaleX(1)' }], { duration: 2600, fill: 'both', easing: 'ease-out' }],
        ],
    },
    {
        t: '9–12s', vi: 'Chạm mình để rủ người thân nhé!', en: 'Tap me to invite your family!',
        cam: 'Cận cảnh hai điện thoại chạm nhau',
        svg: () => `<rect width="${W}" height="${H}" fill="${C.paper}"/>` + `<g transform="rotate(-8 600 470)">${phone(430, 220, 300, { face: false })}</g><g transform="rotate(8 1000 470)">${phone(870, 220, 300, { face: false })}</g>` +
            `<g id="ring">${ripples(800, 400, 170, C.gold)}</g>` + `<g id="hop">${fox('chip-chan-dung', 470, 330, 220)}</g>` +
            `<text x="800" y="140" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="40" fill="${C.night}" text-anchor="middle">Chạm NFC hoặc quét QR</text>`,
        anims: [
            ['#hop', [{ transform: 'translate(0,0)' }, { transform: 'translate(220px,-180px)' }, { transform: 'translate(440px,0)' }], { duration: 1400, delay: 500, fill: 'both', easing: 'ease-in-out' }],
            ['#ring', [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 0 }], { duration: 1000, iterations: 3 }],
        ],
    },
    {
        t: '12–15s', vi: 'Bạn bè cũng lên cùng một tàu.', en: 'Friends join the same ship.',
        cam: 'Máy từ trên cao, vòng tròn bạn bè',
        svg: () => skyDay + hill(640, '#4ADE80') + `<g id="ring">${ripples(800, 600, 300, C.gold)}</g>` +
            placePerson(330, 380, 340, { kind: 'child', shirt: C.coral, hair: '#1F2937', phone: true }) + placePerson(560, 360, 340, { kind: 'child', shirt: C.blue, hair: '#7C2D12', phone: true, wave: true }) +
            placePerson(900, 360, 340, { kind: 'child', shirt: C.gold, hair: '#111827', phone: true }) + placePerson(1130, 380, 340, { kind: 'child', shirt: '#A78BFA', hair: '#3F2A1D', phone: true, wave: true }) +
            fox('chip-vui-mung', 690, 420, 240, { id: 'chip' }),
        anims: [
            ['#ring', [{ transform: 'scale(0.4)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 0 }], { duration: 1200, iterations: 3 }],
            ['#chip', [{ transform: 'translateY(0)' }, { transform: 'translateY(-40px)' }, { transform: 'translateY(0)' }], { duration: 700, iterations: 4, easing: 'ease-out' }],
        ],
    },
    {
        t: '15–18s', vi: 'Xong rồi! 9KShip sẵn sàng.', en: 'Done! The 9KShip is ready.',
        cam: 'Máy hất từ dưới lên thân tàu',
        svg: () => skyDay + sun + hill(720) + at(880, 120, 2.3, ship({ stage: 'ready', pilot: false }), 'shipBody') + fox('chip-vui-mung', 300, 330, 440, { id: 'chip' }) + xpBar(200, 110, 600, 1) +
            `<g id="confetti">${Array.from({ length: 24 }, (_, i) => `<path d="${star(120 + ((i * 263) % 1360), 120 + ((i * 97) % 300), 10 + (i % 3) * 5)}" fill="${[C.gold, C.coral, C.blue, C.orange][i % 4]}"/>`).join('')}</g>`,
        anims: [
            ['#confetti', [{ transform: 'translateY(-200px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(200px)', opacity: 0 }], { duration: 2400, fill: 'both' }],
            ['#chip', [{ transform: 'translateY(0)' }, { transform: 'translateY(-50px)' }, { transform: 'translateY(0)' }], { duration: 800, iterations: 3 }],
        ],
    },
    {
        t: '18–21s', vi: 'Ba, hai, một… bay nào!', en: 'Three, two, one… lift off!',
        cam: 'Máy đứng yên, tàu vụt lên khỏi khung',
        svg: () => skyDay + cloud(300, 200) + cloud(1300, 260, 0.9) + hill(760) +
            `<g id="ship">${at(640, 160, 1.6, ship({ stage: 'flying', pilot: true }))}<g id="smoke">${[0, 1, 2, 3].map((i) => `<circle cx="${700 + i * 70}" cy="${720 + (i % 2) * 20}" r="${50 + (i % 2) * 14}" fill="#fff" stroke="#CBD5E1" stroke-width="4"/>`).join('')}</g></g>` +
            placePerson(110, 520, 300, { kind: 'elder', shirt: '#A78BFA', wave: true }) + placePerson(250, 520, 300, { shirt: C.blue, wave: true }) + placePerson(1210, 560, 300, { kind: 'child', shirt: C.grass, wave: true }) + placePerson(1360, 520, 300, { shirt: C.coral, hair: '#111827', wave: true }),
        anims: [
            ['#ship', [{ transform: 'translateY(0)' }, { transform: 'translateY(8px)', offset: 0.3 }, { transform: 'translateY(-1100px)' }], { duration: 2800, delay: 200, fill: 'both', easing: 'cubic-bezier(.6,0,.9,.6)' }],
        ],
    },
    {
        t: '21–24s', vi: 'Tới Mặt Trăng, cách khoảng 384.000 km.', en: 'Off to the Moon, about 384,000 km away.',
        cam: 'Lia theo tàu qua khoảng không',
        svg: () => skyNight('n1') + `<g id="earth"><circle cx="220" cy="760" r="170" fill="${C.sea}" stroke="${C.night}" stroke-width="5"/><path d="M110 700C160 650 240 690 230 740C220 800 140 790 110 700ZM260 620C320 610 360 650 340 690C300 700 270 670 260 620Z" fill="${C.grass}"/></g>` +
            `<g id="moon"><circle cx="1350" cy="250" r="150" fill="#E5E7EB" stroke="${C.night}" stroke-width="5"/><circle cx="1300" cy="210" r="28" fill="#CBD5E1"/><circle cx="1400" cy="300" r="20" fill="#CBD5E1"/></g>` +
            `<path d="M330 650C620 520 900 420 1180 320" stroke="#fff" stroke-width="4" stroke-dasharray="6 16" fill="none" opacity="0.6"/>` +
            `<g id="ship"><g transform="translate(650 330) rotate(60) scale(0.9)"><g transform="translate(-100 -160)">${ship({ stage: 'flying', pilot: true })}</g></g></g>`,
        anims: [
            ['#ship', [{ transform: 'translate(-260px,170px)' }, { transform: 'translate(380px,-120px)' }], { duration: 3000, fill: 'both' }],
            ['#moon', [{ transform: 'scale(0.8)' }, { transform: 'scale(1.1)' }], { duration: 3000, fill: 'both' }],
            ['#earth', [{ transform: 'scale(1.1)' }, { transform: 'scale(0.8)' }], { duration: 3000, fill: 'both' }],
        ],
    },
    {
        t: '24–27s', vi: 'Chơi để hiểu thế giới, sống để thương nhau.', en: 'Play to understand the world, live to love one another.',
        cam: 'Toàn cảnh mặt Trăng, Trái Đất mọc phía xa',
        svg: () => skyNight('n2') + `<g id="earth"><circle cx="1230" cy="250" r="90" fill="${C.sea}" stroke="${C.night}" stroke-width="4"/><path d="M1170 230C1200 200 1240 220 1236 250C1230 280 1190 276 1170 230Z" fill="${C.grass}"/></g>` +
            `<path d="M-40 ${H}C200 660 1400 640 ${W + 40} ${H}Z" fill="#D1D5DB" stroke="${C.night}" stroke-width="5"/><ellipse cx="300" cy="820" rx="80" ry="20" fill="#9CA3AF"/><ellipse cx="1250" cy="800" rx="60" ry="14" fill="#9CA3AF"/>` +
            at(560, 160, 2.2, ship({ stage: 'ready', pilot: true })),
        anims: [['#earth', [{ transform: 'translateY(60px)' }, { transform: 'translateY(0)' }], { duration: 3000, fill: 'both', easing: 'ease-out' }]],
    },
    {
        t: '27–30s', vi: 'Một chạm là chơi. game9k.com/chip', en: 'One tap to play. game9k.com/chip',
        cam: 'Thẻ kết, logo bật vào',
        svg: () => {
            const logoInner = fs.readFileSync(path.join(L.ROOT, 'docs/brand/chipfox-brand/lockup-game9k-sang.svg'), 'utf8');
            const vb = logoInner.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
            const w = 1200, hh = (w * vb[3]) / vb[2];
            const body = logoInner.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
            // 16:9: lockup ngang. 9:16 (animatic.html?r=916, chỉ thấy dải giữa rộng ~506): xếp dọc.
            const wm = word('ChipFox', 96, 0, 0, { colors: [C.night, C.night, C.night, C.night, C.orangeInk, C.orangeInk, C.orangeInk] });
            const g = game9k(800 - 150, 560, 70);
            const horiz = `<g class="h"><g id="lockup"><svg x="${(W - w) / 2}" y="200" width="${w}" height="${r1(hh)}" viewBox="${vb.join(' ')}">${body}</svg></g>` +
                `<text x="800" y="640" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="60" fill="${C.night}" text-anchor="middle">Một chạm là chơi</text><text x="800" y="720" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="44" fill="${C.blue}" text-anchor="middle">game9k.com/chip</text></g>`;
            const vert = `<g class="v"><g id="lockupV"><g transform="translate(720 90) scale(0.8)">${L.faceBadge()}</g><g transform="translate(${r1(800 - wm.w / 2)} 360)">${wm.svg}</g>` +
                `<path d="M700 420H900" stroke="#1E1B4B33" stroke-width="3"/><svg x="${r1(800 - g.w * 0.5)}" y="450" width="${r1(g.w)}" height="70" viewBox="0 0 ${r1(g.w)} 70">${g.svg.replace(/x="[^"]+" y="[^"]+"/, 'x="0" y="0"')}</svg></g>` +
                `<text x="800" y="640" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="44" fill="${C.night}" text-anchor="middle">Một chạm là chơi</text><text x="800" y="700" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="34" fill="${C.blue}" text-anchor="middle">game9k.com/chip</text></g>`;
            return `<rect width="${W}" height="${H}" fill="#fff"/>${horiz}${vert}`;
        },
        anims: [['#lockup, #lockupV', [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1.05)', opacity: 1, offset: 0.5 }, { transform: 'scale(1)', opacity: 1 }], { duration: 900, fill: 'both', easing: 'ease-out' }]],
    },
];

// ------------------------------------------------------------------ storyboard frames
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Tính năng chưa có thật phải ghi "Sắp ra mắt" trên màn hình (docs/video/README).
const SOON = `<g><rect x="635" y="30" width="330" height="52" rx="26" fill="${C.night}" opacity="0.88"/><text x="800" y="65" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="26" fill="${C.gold}" text-anchor="middle">9KShip · Sắp ra mắt</text></g>`;
const frames = SCENES.map((s, i) => {
    const art = s.svg() + (i >= 2 && i <= 8 ? SOON : '');
    const band = `<rect y="${H}" width="${W}" height="120" fill="${C.night}"/><text x="40" y="${H + 52}" font-family="Be Vietnam Pro,Inter,sans-serif" font-weight="800" font-size="34" fill="${C.gold}">${i + 1} · ${s.t}</text><text x="300" y="${H + 52}" font-family="Be Vietnam Pro,Inter,sans-serif" font-weight="800" font-size="34" fill="#fff">${esc(s.vi)}</text><text x="300" y="${H + 96}" font-family="Inter,sans-serif" font-size="26" fill="#fff" opacity="0.75">${esc(s.en)} · Máy: ${esc(s.cam)}</text>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 120}" width="${W}" height="${H + 120}" role="img" aria-label="Khung ${i + 1}: ${esc(s.vi)}"><style>.v{display:none}</style>${art}${band}</svg>\n`;
    fs.writeFileSync(path.join(OUT, `khung-${String(i + 1).padStart(2, '0')}.svg`), svg);
    return art;
});

// ------------------------------------------------------------------ animatic.html
const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Animatic · Chip và 9KShip · 30 giây</title>
<!-- Sinh bởi tools/brand/chipfox-brand/film.cjs. Bản dựng nháp, không tiếng. ?r=916 xem khung dọc 9:16; ?auto=0 để chờ bấm. -->
<style>
html,body{margin:0;height:100%;background:#000;font-family:"Be Vietnam Pro",Inter,system-ui,sans-serif}
#stage{position:absolute;inset:0;margin:auto;aspect-ratio:16/9;max-width:100vw;max-height:100vh;overflow:hidden;background:#fff}
body.v #stage{aspect-ratio:9/16}
.scene{position:absolute;inset:0;opacity:0}
.scene>svg{position:absolute;top:0;left:50%;height:100%;transform:translateX(-50%)}
.scene g[id]{transform-box:fill-box;transform-origin:center}
.scene #xp{transform-origin:left center}
body.v .scene .h,body:not(.v) .scene .v{display:none}
#subs{position:absolute;left:0;right:0;bottom:6%;text-align:center;color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;padding:0 4%}
#subs b{display:block;font-size:clamp(14px,3.2vmin,40px)}#subs i{display:block;font-style:normal;font-size:clamp(11px,2.2vmin,26px);opacity:.85}
#play{position:absolute;inset:0;margin:auto;width:120px;height:120px;border-radius:60px;border:0;background:#2563EB;color:#fff;font-size:44px;cursor:pointer}
#tag{position:absolute;top:2%;right:2%;color:#fff;background:#0008;padding:4px 10px;border-radius:8px;font-size:12px}
</style></head><body>
<div id="stage">${frames.map((a, i) => `<div class="scene" id="s${i}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${a}</svg></div>`).join('')}
<div id="subs"><b></b><i></i></div><div id="tag">Animatic nháp · không tiếng</div><button id="play" aria-label="Phát">▶</button></div>
<script>
const SCENES=${JSON.stringify(SCENES.map((s) => ({ vi: s.vi, en: s.en, anims: s.anims })))};
const DUR=3000, q=new URLSearchParams(location.search);
if(q.get('r')==='916')document.body.classList.add('v');
const subs=document.querySelector('#subs');
function run(){
  document.querySelector('#play').style.display='none';
  window.__start=performance.now();
  SCENES.forEach((s,i)=>{
    const el=document.querySelector('#s'+i), at=i*DUR;
    el.animate([{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.94},{opacity:i===SCENES.length-1?1:0}],{duration:DUR,delay:at,fill:i===SCENES.length-1?'forwards':'none'});
    el.querySelector(':scope>svg').animate([{transform:'translateX(-50%) scale(1)'},{transform:'translateX(-50%) scale(1.04)'}],{duration:DUR,delay:at,fill:'none'});
    for(const [sel,kf,o] of s.anims) el.querySelectorAll(sel).forEach(t=>t.animate(kf,{...o,delay:at+(o.delay||0)}));
    setTimeout(()=>{const last=i===SCENES.length-1;subs.querySelector('b').textContent=last?'':s.vi;subs.querySelector('i').textContent=last?'One tap to play':s.en;},at);
  });
  setTimeout(()=>{window.__done=true},SCENES.length*DUR+300);
}
document.querySelector('#play').onclick=run;
if(q.get('auto')!=='0')addEventListener('load',()=>setTimeout(run,200));
</script></body></html>
`;
fs.writeFileSync(path.join(OUT, 'animatic.html'), html);
console.log(`wrote ${SCENES.length} frames + animatic.html (${(html.length / 1024).toFixed(0)} kB) to docs/video/chip-animatic`);
module.exports = { SCENES };

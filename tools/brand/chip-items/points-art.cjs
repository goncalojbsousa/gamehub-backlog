/**
 * Vật phẩm điểm công sức, bản vẽ bằng mã (không vẽ tay, không sao chép từ nguồn khác).
 * Cùng tông với Chip: bảng màu cam, viền tím đêm 3.2, nét bo tròn, mắt lấp lánh, má hồng.
 * Chim sẻ lấy bảng màu con sẻ nhà của repo khanhlx08/sparrowsim3dbird (src/rendering/Palette.ts) chỉ để tham chiếu màu; dáng vẽ là của Chip.
 *
 *   node tools/brand/chip-items/points-art.cjs   → public/brand/chip-items/<id>-icon.svg (và <id>.svg giống hệt)
 *
 * Các món này đã nối vào catalog (src/lib/chip-items/catalog.ts). Bạn đồng hành mới có giai đoạn 1; giai đoạn 2 và 3 đã vẽ sẵn nhưng chưa nối vào trang.
 */
const fs = require('fs');
const path = require('path');

function artItems() {
  const N = '#1E1B4B', OR = '#F97316', SH = '#EA580C', CR = '#FFF7ED', GO = '#FBBF24', BL = '#FB7185', TE = '#0D9488', BR = '#7C2D12';
  const ol = `stroke="${N}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = (w = 2.4) => `stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const spark = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * .28} ${y - r * .28} ${x + r} ${y}Q${x + r * .28} ${y + r * .28} ${x} ${y + r}Q${x - r * .28} ${y + r * .28} ${x - r} ${y}Q${x - r * .28} ${y - r * .28} ${x} ${y - r}Z" fill="${GO}"/>`;
  const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="6" fill="${N}"/><circle cx="${x - 1.5}" cy="${y - 2.5}" r="1.7" fill="#fff"/>` + spark(x + 2, y + 4, 2);
  const svg = (inner, box = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inner}</svg>`;
  
  // 1. bag-ledger: teal satchel, cream ledger peeking out, gold clasp
  const bagInner = (
    `<rect class="z-body" x="22" y="48" width="56" height="40" rx="10" fill="${TE}" ${ol}/>` +
    `<rect class="z-pages" x="30" y="30" width="36" height="26" rx="4" fill="${CR}" ${ol}/>` +
    `<path d="M36 40H60M36 48H54" ${thin(2.2)}/>` +
    `<path class="z-pocket" d="M22 58Q50 68 78 58L78 62Q50 72 22 62Z" fill="#0F766E" ${thin(2)}/>` +
    `<circle class="z-buckle" cx="50" cy="66" r="4" fill="${GO}" ${thin(2)}/>`
  );
  const bag = svg(bagInner);
  // Layer for Chip: the same satchel, scaled and moved to sit on Chip's back (Chip box 6 0 196 206).
  const bagLayer = svg(`<g transform="translate(30 120) scale(0.9) translate(-22 -30)">${bagInner}</g>`, '6 0 196 206');

  // 2. home-piggy-bank: side view, coral body, curly tail, snout, coin slot with a gold coin
  const pig = svg(
    `<path d="M18 58Q6 52 10 62Q14 70 20 64" fill="none" ${thin(3)}/>` +
    `<rect class="z-body" x="32" y="78" width="11" height="16" rx="5" fill="${OR}" ${ol}/>` +
    `<rect class="z-body" x="54" y="78" width="11" height="16" rx="5" fill="${OR}" ${ol}/>` +
    `<ellipse class="z-body" cx="50" cy="62" rx="30" ry="22" fill="${OR}" ${ol}/>` +
    `<path class="z-body" d="M56 42L62 28L70 44Z" fill="${OR}" ${ol}/>` +
    `<ellipse class="z-body" cx="80" cy="60" rx="8" ry="10" fill="${OR}" ${ol}/>` +
    `<circle cx="83" cy="56" r="1.6" fill="${N}"/><circle cx="83" cy="63" r="1.6" fill="${N}"/>` +
    eye(68, 50) +
    `<circle cx="71" cy="58" r="2.6" fill="${BL}" opacity="0.9"/>` +
    `<path d="M32 74Q50 70 68 74Q66 84 50 84Q34 84 32 74Z" fill="${CR}" ${thin(2)}/>` +
    `<path d="M34 40H58" stroke="${N}" stroke-width="4" stroke-linecap="round"/>` +
    `<circle class="z-medal" cx="46" cy="22" r="8" fill="${GO}" ${thin(2.2)}/><path d="M42 22H50" ${thin(1.8)}/>`
  );
  
  // 3. home-exercise-mat: rolled teal mat with cream stripe, sparkle
  const mat = svg(
    `<rect class="z-band" x="14" y="54" width="72" height="24" rx="12" fill="${TE}" ${ol}/>` +
    `<rect class="z-stripes" x="14" y="60" width="72" height="5" fill="${CR}" opacity="0.9"/>` +
    `<path d="M14 66Q4 66 4 66" fill="none"/>` +
    `<ellipse class="z-accent" cx="86" cy="66" rx="6" ry="12" fill="${SH}" ${ol}/>` +
    `<ellipse cx="86" cy="66" rx="2.5" ry="6" fill="none" ${thin(1.8)}/>` +
    `<path d="M28 72H42M56 72H66" ${thin(2)}/>` +
    spark(40, 30, 9) + spark(66, 36, 6)
  );
  
  // 4. group-flag: night pole with gold knob, teal swallowtail flag with cream dot and sparkle
  const flag = svg(
    `<rect class="z-arm" x="22" y="14" width="6" height="76" rx="3" fill="${BR}" ${ol}/>` +
    `<circle class="z-tip" cx="25" cy="12" r="5" fill="${GO}" ${thin(2.2)}/>` +
    `<path class="z-flag" d="M28 20Q60 16 80 26Q70 36 80 46Q60 52 28 50Z" fill="${TE}" ${ol}/>` +
    spark(52, 34, 7) +
    `<circle cx="38" cy="30" r="2" fill="${CR}"/><circle cx="66" cy="44" r="2" fill="${CR}"/>` +
    `<ellipse cx="34" cy="92" rx="16" ry="4" fill="${BR}" opacity="0.25"/>`
  );
  
  // 5. pal-squirrel: side view like the bird, bushy tail arching over the back, cream chest, scarf at stage 3
  const squirrel = (st) => {
    const p = [];
    p.push(`<path class="z-body" d="M38 80Q4 78 8 46Q12 22 36 26Q26 40 34 56Q40 70 38 80Z" fill="${OR}" ${ol}/>`);
    if (st >= 2) p.push(`<path d="M8 46Q6 34 14 30Q16 40 18 44Z" fill="${CR}" ${thin(2)}/>`);
    p.push(`<ellipse class="z-body" cx="48" cy="74" rx="20" ry="22" fill="${OR}" ${ol}/>`);
    p.push(`<ellipse class="z-chest" cx="60" cy="80" rx="9" ry="13" fill="${CR}" ${thin(2.2)}/>`);
    p.push(`<path d="M44 94L42 100M56 94L56 100" stroke="${N}" stroke-width="3" stroke-linecap="round"/>`);
    p.push(`<path class="z-body" d="M50 28L54 14L62 26Z" fill="${OR}" ${ol}/>`);
    p.push(`<circle class="z-body" cx="60" cy="40" r="16" fill="${OR}" ${ol}/>`);
    // squirrel muzzle: tapered orange snout pointing forward, small dark nose, two small front teeth
    p.push(`<path class="z-body" d="M70 44Q80 43 82 47Q81 52 72 53Q70 48 70 44Z" fill="${OR}" ${ol}/>`);
    p.push(`<circle cx="81" cy="47" r="1.7" fill="${N}"/>`);
    p.push(`<path d="M74 53L74 57L77 57L77 53Z" fill="${CR}" ${thin(1.4)}/>`);
    p.push(eye(64, 36));
    p.push(`<circle cx="60" cy="50" r="3.5" fill="${BL}" opacity="0.8"/>`);
    if (st >= 3) p.push(`<path class="z-scarf" d="M46 56Q58 62 70 56L70 60Q58 66 46 60Z" fill="${TE}" ${thin(1.8)}/>`);
    return svg(p.join(""), "-4 -4 108 108");
  };
  
  const out = {
    'bag-ledger-icon.svg': bag,
  'bag-ledger.svg': bagLayer,
    'home-piggy-bank-icon.svg': pig,
    'home-exercise-mat-icon.svg': mat,
    'group-flag-icon.svg': flag,
    'pal-squirrel-icon.svg': squirrel(1),
    'pal-squirrel-s2-icon.svg': squirrel(2),
    'pal-squirrel-s3-icon.svg': squirrel(3),
  };
  
  return out;
}

function artSparrow() {
  const N = '#1E1B4B', OR = '#F97316', SH = '#EA580C', CR = '#FFF7ED', GO = '#FBBF24', BL = '#FB7185', TE = '#0D9488';
  const ol = `stroke="${N}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = (w) => `stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const spark = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * .28} ${y - r * .28} ${x + r} ${y}Q${x + r * .28} ${y + r * .28} ${x} ${y + r}Q${x - r * .28} ${y + r * .28} ${x - r} ${y}Q${x - r * .28} ${y - r * .28} ${x} ${y - r}Z" fill="${GO}"/>`;
  const ring = 'cx="80" cy="66" rx="16" ry="7" transform="rotate(-18 80 66)"';
  const bird = (st) => {
    const p = [];
    p.push(`<path d="M62 84L58 104M72 82L74 104" stroke="${N}" stroke-width="3" stroke-linecap="round"/>`);
    p.push(`<path d="M54 104H62M68 104H80" stroke="${N}" stroke-width="3" stroke-linecap="round"/>`);
    const tail = st >= 3 ? 'M46 72L-2 88L12 90L0 102L54 90Z' : 'M46 74L10 88L18 90L8 100L52 88Z';
    p.push(`<path class="z-accent" d="${tail}" fill="${SH}" ${ol}/>`);
    p.push(`<ellipse class="z-body" cx="62" cy="76" rx="34" ry="18" transform="rotate(-18 62 76)" fill="${OR}" ${ol}/>`);
    p.push(`<path class="z-chest" d="M70 62Q92 60 90 72Q88 90 64 92Q58 78 70 62Z" fill="${CR}" ${thin(2.4)}/>`);
    // scarf ring: outline, then teal band, drawn over the body, under the head
    p.push(`<ellipse ${ring} fill="none" stroke="${N}" stroke-width="12"/>`);
    p.push(`<ellipse class="s-scarf" ${ring} fill="none" stroke="${TE}" stroke-width="6.4"/>`);
    p.push(`<path class="z-scarf" d="M86 72Q89 84 93 74Z" fill="${TE}" ${ol}/>`);
    p.push(`<circle cx="74" cy="68" r="2" fill="${CR}"/><circle cx="84" cy="73" r="2" fill="${CR}"/><circle cx="90" cy="80" r="1.6" fill="${CR}"/>`);
    p.push(`<path class="z-accent" d="M44 74Q62 60 76 70Q66 86 44 82Z" fill="${SH}" ${ol}/>`);
    p.push(`<circle class="z-body" cx="86" cy="50" r="16" fill="${OR}" ${ol}/>`);
    if (st >= 2) p.push(`<path class="z-body" d="M76 38Q74 26 86 28Q84 34 82 38Z" fill="${OR}" ${ol}/>`);
    p.push(`<path d="M100 46L116 52L100 58Z" fill="${GO}" ${ol}/>`);
    p.push(`<ellipse cx="92" cy="46" rx="4.5" ry="6" fill="${N}"/><circle cx="90.5" cy="43.5" r="1.8" fill="#fff"/>`);
    p.push(spark(94, 50, 2.2));
    p.push(`<circle cx="92" cy="58" r="3.8" fill="${BL}" opacity="0.8"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 16 130 96">${p.join('')}</svg>`;
  };
  
  return { 'pal-sparrow-icon.svg': bird(1), 'pal-sparrow-s2-icon.svg': bird(2), 'pal-sparrow-s3-icon.svg': bird(3) };
}

function artBandana() {
  const NIGHT = '#1E1B4B', ol = `stroke="${NIGHT}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = (w = 2.2) => `stroke="${NIGHT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const C = { brown: '#7C2D12', shade: '#EA580C', cream: '#FFF7ED', gold: '#FBBF24', teal: '#0D9488' };
  const BOX = '0 0 100 100';
  // Chip's scarf: a band and a rounded knot-tail (replaces the flag-like triangle).
  const cloth = [
    `<path class="z-scarf" d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" fill="${C.teal}" ${ol}/>`,
    `<path class="z-scarf" d="M90 138Q100 166 110 138Z" fill="${C.teal}" ${ol}/>`,
    `<circle class="z-stripes" cx="70" cy="128" r="3" fill="${C.cream}"/>`,
    `<circle class="z-stripes" cx="130" cy="127" r="3" fill="${C.cream}"/>`,
    `<circle class="z-stripes" cx="100" cy="146" r="2.8" fill="${C.cream}"/>`,
  ];
  
  
  const layer = cloth.join('');
  return {
    'bandana-helper.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 0 196 206">${layer}</svg>`,
    'bandana-helper-icon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="50 112 100 70">${layer}</svg>`,
  };
}

const OUT = path.resolve(__dirname, '..', '..', '..', 'public', 'brand', 'chip-items');
const all = { ...artItems(), ...artSparrow(), ...artBandana() };
fs.mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(all)) fs.writeFileSync(path.join(OUT, name), content);
console.log('wrote', Object.keys(all).length, 'files');

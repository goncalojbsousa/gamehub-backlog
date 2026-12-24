// Dữ liệu mẫu cho ba trang phác (docs/nghiep-vu/129-buu-thiep-cua-chip.md, mục 2). Người chơi giả định:
// cấp 3 với 480 XP, 32% chặng Trái Đất, đã xong thử thách ngày ở 4 ngày khác nhau. Không phải mã app.
const ME = { level: 3, xp: 480, stage: 32, days: 4 };
const FLOOR = { 2: 100, 3: 400, 4: 1225 };
const CARDS = [
    { slug: 'ha-long-bay', name: 'Vịnh Hạ Long', where: 'Quảng Ninh và Hải Phòng, Việt Nam', on: ['days', 1] },
    { slug: 'hoi-an', name: 'Phố cổ Hội An', where: 'Đà Nẵng, Việt Nam', on: ['level', 2] },
    { slug: 'mu-cang-chai', name: 'Ruộng bậc thang Mù Cang Chải', where: 'Lào Cai, Việt Nam', on: ['earth', 25] },
    { slug: 'mekong-delta', name: 'Đồng bằng sông Cửu Long', where: 'Việt Nam', on: ['days', 3] },
    { slug: 'great-barrier-reef', name: 'Rạn san hô Great Barrier', where: 'Úc', on: ['level', 3] },
    { slug: 'phong-nha', name: 'Phong Nha – Kẻ Bàng', where: 'Quảng Trị, Việt Nam', on: ['earth', 50] },
    { slug: 'serengeti', name: 'Đồng cỏ Serengeti', where: 'Tanzania', on: ['days', 7] },
    { slug: 'dong-van', name: 'Cao nguyên đá Đồng Văn', where: 'Tuyên Quang, Việt Nam', on: ['earth', 75] },
    { slug: 'grand-canyon', name: 'Hẻm núi Grand Canyon', where: 'Hoa Kỳ', on: ['level', 4] },
    { slug: 'amazon', name: 'Rừng ngập Amazon', where: 'Brazil', on: ['days', 15] },
    { slug: 'vatnajokull', name: 'Sông băng Vatnajökull', where: 'Iceland', on: ['earth', 100] },
    { slug: 'wadden-sea', name: 'Biển Wadden', where: 'Hà Lan, Đức, Đan Mạch', on: ['moon', 100] },
];
const RANK = { 2: 'Mầm Xanh', 3: 'Người Tập Sự', 4: 'Người Khám Phá' };
/** Câu điều kiện, tiến độ và phần trăm; giống unlockProgress() của Garage. */
function rule(c) {
    const [kind, need] = c.on;
    if (kind === 'days') return { text: need === 1 ? 'Xong 1 thử thách ngày' : `Xong thử thách ngày ở ${need} ngày bất kỳ`, have: `${Math.min(ME.days, need)}/${need} ngày`, pct: (ME.days / need) * 100 };
    if (kind === 'level') return { text: `Lên cấp ${need} · ${RANK[need]}`, have: `${ME.xp.toLocaleString('vi-VN')}/${FLOOR[need].toLocaleString('vi-VN')} XP`, pct: (ME.xp / FLOOR[need]) * 100 };
    if (kind === 'earth') return { text: need === 100 ? 'Xong chặng Trái Đất' : `Đi được ${need}% chặng Trái Đất`, have: `${ME.stage}%/${need}%`, pct: (ME.stage / need) * 100 };
    return { text: 'Xong chặng Mặt Trăng', have: 'Sau chặng Trái Đất', pct: 0 };
}
const opened = (c) => rule(c).pct >= 100;
const bar = (pct) => `<span class="bar"><i style="width:${Math.min(100, Math.round(pct))}%"></i></span>`;
document.querySelector('#top').innerHTML = `
<header class="nav"><span class="logo"><b>9K</b>Game9K</span><span class="search">🔍 Tìm game</span><span class="xp">Cấp ${ME.level} · ${ME.xp} XP</span></header>
<nav class="tabs"><a>📱 Điện thoại của Chip</a><a class="on">🏡 Nhà của Chip</a><a>🔧 Garage</a><a>🚀 Trạm 9KShip</a><a>🌳 Họ nhà Cún</a></nav>`;
const on = document.querySelector('.tabs .on');
on.parentElement.scrollLeft = on.offsetLeft - 60;

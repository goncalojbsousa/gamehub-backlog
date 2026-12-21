/**
 * Kịch bản lồng tiếng có mốc thời gian, sinh từ lời thoại trong mã phim (cùng nguồn với .srt):
 *   node tools/brand/chip-film/voice-script.cjs   → docs/video/chip-phim-intro/long-tieng.md
 */
const fs = require('fs');
const path = require('path');
const core = require('./core.cjs');
const OUT = path.join(__dirname, '..', '..', '..', 'docs/video/chip-phim-intro/long-tieng.md');
const FILMS = [
    ['Intro logo 6 giây', require('./film-intro.cjs')],
    ['Phim 30 giây "Cùng Chip đóng 9KShip"', require('./film-30s.cjs')],
    ['Phim 90 giây "Chip giới thiệu Game9K"', require('./film-90s.cjs')],
    ['Phim 60 giây (rút từ 90 giây)', require('./film-cuts.cjs').film60],
];
const WHO = { chip: 'Chip', vo: 'Dẫn chuyện', all: 'Mọi người' };
const ts = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const words = (s) => s.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean).length;

let md = `# Kịch bản lồng tiếng phim Chip

Sinh tự động từ lời thoại trong mã phim (\`node tools/brand/chip-film/voice-script.cjs\`), khớp với phụ đề .srt ở [\`phu-de/\`](phu-de/). Mốc thời gian tính theo cả phim; mỗi câu phải đọc xong trong khung "Từ → Đến".

> **Hiện các video đã có giọng AI tạm** (Piper, tạo trên máy; tiếng Việt vais1000 CC BY 4.0, tiếng Anh ljspeech phạm vi công cộng; chủ dự án duyệt 21/12/2026). Kịch bản này dùng khi thu giọng người thật để thay.

## Hướng dẫn thu

- **Người đọc:** người thật có hợp đồng chuyển quyền (giọng Chip và giọng dẫn chuyện có thể là một người). Không dùng giọng máy tổng hợp gọi dịch vụ ngoài.
- **Tên:** đọc là "Chip" (/tʃɪp/, không dấu) ở cả tiếng Việt và tiếng Anh. "Game9K" đọc "Game chín K". "9KShip" đọc "chín K Ship", "9KCar" đọc "chín K Car".
- **Giọng Chip:** vui, ấm, tò mò, nói như bạn đồng hành; không hô hào, không giục. **Dẫn chuyện:** trung tính, chậm rãi. **Mọi người:** vài giọng người lớn và giọng trẻ em (người lớn giả giọng trẻ em), đếm "Ba, hai, một… bay nào!" theo số trên hình.
- **Tốc độ:** cột "chữ/giây" là tốc độ cần đạt; trên 4 chữ/giây (⚠) là nhanh. Câu kết thúc bằng dấu phẩy được tách hai dòng phụ đề cho dễ đọc trên điện thoại: đọc liền với dòng sau, tính chung khung thời gian của cả hai. Nếu vẫn gấp, báo để kéo dài cảnh.
- **Kỹ thuật:** WAV 48 kHz 24-bit, mono, phòng yên, mỗi câu một file đặt tên theo cột "#" (ví dụ \`30s-04-vi.wav\`), chừa 0,3 giây lặng hai đầu. Nhạc và tiếng động đã có sẵn trong phim, chỉ cần giọng.
- **Trong không gian** (phim 30s cảnh 8, phim 90s cảnh 11) vẫn được có lời dẫn: lời dẫn là ngoài cảnh, không phải tiếng trong chân không.

`;
for (const [title, film] of FILMS) {
    const tl = core.timeline(film);
    md += `## ${title}\n\n| # | Cảnh | Từ → Đến | Ai | Lời (VI) | chữ/giây | Lời (EN) |\n| --- | --- | --- | --- | --- | --- | --- |\n`;
    let n = 0;
    for (const s of tl) for (const l of s.lines || []) {
        n++;
        const a = s.start + l.t0, b = s.start + l.t1;
        const rate = words(l.vi) / (b - a);
        md += `| ${film.id}-${String(n).padStart(2, '0')} | ${s.id} | ${ts(a)} → ${ts(b)} | ${WHO[l.who]} | ${l.vi} | ${rate.toFixed(1)}${rate > 4 ? ' ⚠' : ''} | ${l.en} |\n`;
    }
    md += '\n';
}
fs.writeFileSync(OUT, md);
console.log('wrote', path.relative(process.cwd(), OUT));

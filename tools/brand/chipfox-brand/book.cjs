/**
 * Trang brand book tĩnh docs/brand/chipfox-brand/index.html (mở thẳng bằng trình duyệt,
 * mọi hình là SVG cùng thư mục và docs/brand/chip-fox/). Gọi từ make.cjs.
 */
const fs = require('fs');
const path = require('path');

const VOICE = [
    ['Chào', 'Chào bạn! Mình là Chíp. Mình chơi cùng bạn nhé?', "Hi! I'm Chip. Shall we play together?"],
    ['Chào', 'Bạn quay lại rồi! Hôm nay mình thử game gì đây?', "You're back! What shall we try today?"],
    ['Chào', 'Chào buổi sáng! Trời hôm nay có mây trôi đẹp lắm.', 'Good morning! The clouds look lovely today.'],
    ['Chào', 'Cả nhà đông đủ rồi! Mình bắt đầu thôi.', "The whole family's here! Let's begin."],
    ['Gợi ý', 'Bạn thích xếp hình? Game này chắc bạn sẽ mê đó.', 'You like puzzles? I think you will love this one.'],
    ['Gợi ý', 'Thử Ô ăn quan không? Chơi với ông bà là vui nhất.', 'Try Ô ăn quan? It is best played with grandparents.'],
    ['Gợi ý', 'Mình tìm được ba game hợp với bạn, chọn một nha.', 'I found three games for you. Pick one!'],
    ['Gợi ý', 'Muốn chơi cùng bạn bè? Chạm mình vào điện thoại bạn ấy là được.', "Want to play with a friend? Just tap me to their phone."],
    ['Chúc mừng', 'Hay quá! Bạn vừa góp một mảnh cho 9KShip.', 'Great! You just added a piece to the 9KShip.'],
    ['Chúc mừng', 'Cả nhóm làm được rồi! Cối xay gió đã quay.', 'Your group did it! The windmill is turning.'],
    ['Chúc mừng', 'Bạn qua màn khó rồi đó. Mình biết bạn làm được mà!', 'You beat a hard level. I knew you could!'],
    ['Chúc mừng', '9KShip sẵn sàng! Cảm ơn mọi người đã chung tay.', 'The 9KShip is ready! Thank you all for helping.'],
    ['An ủi', 'Màn này khó thật. Thử lại lúc nào bạn muốn nhé.', 'This level is tough. Try again whenever you like.'],
    ['An ủi', 'Thua một ván không sao. Mình vẫn học thêm được một mẹo.', 'Losing a round is fine. We still learned a trick.'],
    ['An ủi', 'Hôm nay chưa được thì mai thử tiếp, không vội đâu.', 'Not today? We can try tomorrow. No rush.'],
    ['An ủi', 'Bạn đã cố gắng rồi, vậy là giỏi lắm.', 'You gave it a real try. That is what counts.'],
    ['Nhắc nghỉ', 'Chơi khá lâu rồi đó. Mình đi uống nước, duỗi chân chút nhé?', "We've played a while. Water and a stretch?"],
    ['Nhắc nghỉ', 'Mắt cần nghỉ một lát. Nhìn ra xa xa xem nào.', 'Eyes need a rest. Look at something far away.'],
    ['Nhắc nghỉ', 'Khuya rồi, Chíp đi ngủ đây. Mai mình gặp lại nha!', "It's late. Chip is off to bed. See you tomorrow!"],
    ['Nhắc nghỉ', 'Tiến trình của bạn vẫn giữ nguyên. Nghỉ xong quay lại cũng được.', 'Your progress is saved. Come back after your break.'],
];

const POSES = [
    ['chip-chan-dung', 'Chân dung', 'Avatar, nút Hỏi Chíp'],
    ['chip-toan-than', 'Toàn thân', 'Giới thiệu, Hành trình'],
    ['chip-vay-tay', 'Vẫy tay', 'Lời chào, thông báo'],
    ['chip-chi-duong', 'Chỉ đường', 'Gợi ý, trang 404'],
    ['chip-vui-mung', 'Vui mừng', 'Xong chặng, huy hiệu'],
    ['chip-suy-nghi', 'Suy nghĩ', 'Đang tìm, câu đố'],
    ['chip-ngu', 'Ngủ', 'Nhắc nghỉ, giới hạn giờ'],
    ['chip-chang-1-trai-dat', 'Chặng 1', 'Đóng 9KShip trên Trái Đất'],
    ['chip-trong-9kship', 'Trong 9KShip', 'Ảnh chia sẻ "đã tới …"'],
];

module.exports = function book(OUT, PALETTE, rows) {
    const sw = PALETTE.map((p) => `<div class="sw"><i style="background:${p.hex}"></i><b>${p.name}</b><code>${p.hex}</code><span>${p.use}</span></div>`).join('');
    const ct = rows.map((r) => `<tr><td><span class="chip" style="background:${r.bg};color:${r.fg}">Chíp Aa</span></td><td><code>${r.fg}</code> trên <code>${r.bg}</code></td><td>${r.r.toFixed(2)} : 1</td><td class="${r.grade === 'Không đạt' ? 'bad' : 'ok'}">${r.grade}</td></tr>`).join('');
    const poses = POSES.map(([f, n, u]) => `<figure><img src="../chip-fox/${f}.svg" alt="${n}" width="150" height="150"><figcaption><b>${n}</b><br>${u}</figcaption></figure>`).join('');
    const voice = VOICE.map(([k, vi, en], i) => `<tr><td>${i + 1}</td><td>${k}</td><td>${vi}</td><td lang="en">${en}</td></tr>`).join('');
    const sizes = [16, 32, 64];
    const sizeRow = (bg, ink) => `<div class="sizes" style="background:${bg};color:${ink}">${sizes.map((s) => `<div><img src="bieu-tuong-nho.svg" width="${s}" height="${s}" alt=""><img src="${bg === '#fff' ? 'bieu-tuong-mat.svg' : 'bieu-tuong-mat-toi.svg'}" width="${s}" height="${s}" alt=""><img src="${bg === '#fff' ? 'logo-chipfox-sang.svg' : 'logo-chipfox-toi.svg'}" height="${s}" alt=""><span>${s} px</span></div>`).join('')}<div><img src="${bg === '#fff' ? 'bieu-tuong-mat.svg' : 'bieu-tuong-mat-toi.svg'}" width="512" height="512" alt="" class="big"><span>512 px (SVG, thu nhỏ để vừa trang)</span></div></div>`;
    const apps = [
        ['ung-dung-chia-se-1200x630.svg', 'Ảnh chia sẻ mạng xã hội 1200 × 630'],
        ['ung-dung-sticker.svg', 'Bộ sticker (cắt viền trắng)'],
        ['ung-dung-ao-thun.svg', 'Áo thun (in lụa 4 màu trên vải xanh đêm)'],
        ['ung-dung-the-nfc.svg', 'Thẻ NFC dán ốp lưng Ø 30 mm'],
        ['ung-dung-poster.svg', 'Poster sự kiện (khổ A)'],
    ].map(([f, n]) => `<figure class="app"><img src="${f}" alt="${n}"><figcaption>${n}</figcaption></figure>`).join('');

    const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ChipFox · Bộ nhận diện Chíp · Game9K</title>
<!-- Sinh bởi tools/brand/chipfox-brand/make.cjs. Trang tĩnh, mở thẳng file này trong trình duyệt. -->
<style>
:root{--night:#1E1B4B;--blue:#2563EB;--orange:#F97316;--gold:#FBBF24;--cream:#FFF7ED}
*{box-sizing:border-box}body{margin:0;font-family:"Be Vietnam Pro",Inter,system-ui,sans-serif;color:var(--night);background:#F7F5F2;line-height:1.5}
header{background:var(--night);color:#fff;padding:48px 6vw;display:flex;gap:40px;align-items:center;flex-wrap:wrap}
header img{height:120px}header p{max-width:640px;opacity:.85}
section{padding:40px 6vw;border-bottom:1px solid #1E1B4B1A;max-width:1440px;margin:auto}
h1{margin:0 0 6px;font-size:40px}h2{font-size:28px;margin:0 0 16px}h2 small{font-size:15px;font-weight:500;opacity:.7;margin-left:8px}
.row{display:flex;gap:24px;flex-wrap:wrap;align-items:center}.card{background:#fff;border-radius:20px;padding:24px;display:flex;align-items:center;justify-content:center}
.card.dark{background:#0B1026}.card img{max-width:100%}
.sw{display:flex;flex-direction:column;gap:2px;width:170px;font-size:14px}.sw i{height:84px;border-radius:16px;border:1px solid #0002}
table{border-collapse:collapse;width:100%;background:#fff;border-radius:16px;overflow:hidden;font-size:15px}td,th{padding:8px 12px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}
.chip{padding:4px 12px;border-radius:8px;font-weight:800}.ok{color:#15803D;font-weight:700}.bad{color:#B91C1C;font-weight:700}
figure{margin:0;text-align:center;font-size:14px}.poses{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:16px}.poses figure{background:#fff;border-radius:16px;padding:12px}
.sizes{display:flex;gap:28px;align-items:flex-end;padding:20px;border-radius:16px;margin-bottom:12px;flex-wrap:wrap}.sizes div{display:flex;gap:10px;align-items:center}.sizes span{font-size:13px;opacity:.8}.sizes .big{width:160px;height:160px}
.apps{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:20px}.app img{width:100%;border-radius:12px;background:#fff}
ul{margin:0;padding-left:20px}.two{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:800px){.two{grid-template-columns:1fr}}
.note{background:#FFF7ED;border-left:6px solid var(--orange);padding:12px 16px;border-radius:8px}
</style></head><body>
<header><img src="logo-chipfox-toi.svg" alt="ChipFox"><div><h1>Bộ nhận diện ChipFox</h1><p>Chíp (tên đầy đủ ChipFox) là chú cáo nhỏ ở Trái Đất, thuộc họ nhà Cún, người bạn đồng hành của người chơi Game9K: cùng chơi game nhỏ để đóng 9KShip, rồi bay tới Mặt Trăng và các hành tinh. Chủ dự án duyệt 19/12/2026: logo ghi ChipFox; lời thoại và giao diện tiếng Việt gọi Chíp.</p></div></header>

<section><h2>1. Logo và chữ <small>Baloo 2 ExtraBold (SIL OFL), chữ đã chuyển thành nét</small></h2>
<div class="row"><div class="card"><img src="logo-chipfox-sang.svg" alt="Logo ChipFox nền sáng" height="120"></div><div class="card dark"><img src="logo-chipfox-toi.svg" alt="Logo ChipFox nền tối" height="120"></div></div>
<div class="row" style="margin-top:20px"><div class="card"><img src="wordmark-chipfox-sang.svg" alt="ChipFox" height="90"></div><div class="card dark"><img src="wordmark-chipfox-toi.svg" alt="ChipFox" height="90"></div><div class="card"><img src="wordmark-chip-sang.svg" alt="Chíp" height="90"></div><div class="card dark"><img src="wordmark-chip-toi.svg" alt="Chíp" height="90"></div><div class="card" style="background:#E2E8F0"><img src="wordmark-chipfox-sticker.svg" alt="ChipFox sticker" height="90"></div></div>
<p>Dấu chấm chữ <b>i</b> là <b>ngôi sao chạm</b> vàng của Game9K. "Chip" màu xanh đêm (hoặc trắng trên nền tối), "Fox" màu cam. Logo và tên chính thức ghi <b>ChipFox</b> (đã duyệt). Wordmark <b>Chíp</b> <b>chỉ dùng trong giao diện, không dùng làm logo</b>.</p></section>

<section><h2>2. Biểu tượng mặt <small>avatar, sticker, thẻ NFC</small></h2>
<div class="row"><div class="card"><img src="bieu-tuong-mat.svg" width="200" alt="Biểu tượng mặt Chíp"></div><div class="card dark"><img src="bieu-tuong-mat-toi.svg" width="200" alt="Biểu tượng mặt Chíp nền tối"></div><div class="card"><img src="bieu-tuong-nho.svg" width="120" alt="Biểu tượng nhỏ"></div></div>
<p>Từ 48 px trở lên dùng bản đầy đủ (chân dung gốc trong khung tròn). Dưới 48 px dùng <b>bản nhỏ</b>: bỏ chấm lông mày, ánh sao trong mắt, má hồng, nét viền dày hơn.</p>
<h2 style="margin-top:28px">Kiểm tra cỡ 16 · 32 · 64 · 512 px</h2>${sizeRow('#fff', '#1E1B4B')}${sizeRow('#0B1026', '#fff')}
<p class="note">Kết quả: ở 16 px chỉ bản nhỏ còn đọc được (tai và mặt kem); bản đầy đủ và logo chữ thành vệt. 32 px: bản nhỏ rõ, bản đầy đủ nhận ra mặt nhưng mất ánh sao. 64 px trở lên: mọi bản rõ. Logo ngang ChipFox cần cao tối thiểu 32 px (chữ đọc được), khuyến nghị 48 px.</p></section>

<section><h2>3. Lockup với Game9K "Ngôi sao chạm"</h2>
<div class="row"><div class="card"><img src="lockup-khoang-an-toan.svg" alt="Khoảng an toàn" style="width:720px"></div><div class="card dark"><img src="lockup-game9k-toi.svg" alt="Lockup nền tối" style="width:560px"></div></div>
<ul style="margin-top:16px"><li><b>X</b> = ¼ chiều cao biểu tượng mặt. Khoảng an toàn quanh lockup = 1X; vạch ngăn cách mỗi logo 1X.</li><li>Logo Game9K cao bằng 0,54 lần biểu tượng mặt, canh giữa theo chiều dọc. Không đổi thứ tự, không bỏ vạch.</li><li><b>Cỡ nhỏ nhất:</b> lockup rộng 320 px trên màn hình (cao khoảng 73 px, biểu tượng mặt 48 px), 80 mm khi in. Nhỏ hơn thì dùng riêng logo Game9K.</li></ul></section>

<section><h2>4. Màu sắc <small>7 màu, cùng xanh Chíp và xanh đêm với Game9K</small></h2><div class="row">${sw}</div>
<h2 style="margin-top:28px">Tương phản chữ trên nền (WCAG 2.2)</h2><table><tr><th>Mẫu</th><th>Cặp màu</th><th>Tỉ lệ</th><th>Mức</th></tr>${ct}</table>
<p>Cam <code>#F97316</code>, vàng và san hô <b>không dùng làm chữ trên nền trắng</b>. Chữ cam trên nền sáng dùng <code>#C2410C</code>.</p></section>

<section><h2>5. Biểu cảm và tư thế <small>bộ có sẵn ở docs/brand/chip-fox</small></h2><div class="poses">${poses}</div></section>

<section><h2>6. Tỉ lệ khi đứng cạnh người chơi và phương tiện</h2><div class="card"><img src="ti-le.svg" alt="Tỉ lệ" style="width:900px"></div>
<ul style="margin-top:16px"><li>Chíp cao khoảng <b>một nửa</b> người lớn, ngang hông trẻ em 8–10 tuổi.</li><li>9KShip cao ít nhất 1,1 lần người lớn khi đứng trên chân đáp; Chíp ngồi vừa cửa sổ tròn.</li><li>9KCar (xe 6 bánh) và 9KPlow (xe ủi tuyết): Chíp ngồi ghế lái, đầu cao hơn thành xe.</li></ul></section>

<section><h2>7. Quy tắc dùng: nên và không nên</h2><div class="card"><img src="nen-va-khong-nen.svg" alt="Nên và không nên" style="width:100%"></div>
<div class="two" style="margin-top:20px"><div><h3>Nên</h3><ul><li>Dùng file SVG gốc, giữ tỉ lệ.</li><li>Đặt trên nền đơn sắc hoặc ảnh mờ, đủ tương phản.</li><li>Cho Chíp làm việc tốt: chơi cùng nhau, rủ người thân, giúp bạn, nghỉ ngơi, tò mò khoa học.</li><li>Giữ khăn xanh có ghim sao vàng, mắt có ánh sao, hai chấm lông mày, một đuôi đầu trắng.</li></ul></div>
<div><h3>Không nên</h3><ul><li>Kéo méo, xoay nghiêng logo, đổi màu lông hay khăn, thêm viền lạ.</li><li>Cho Chíp cầm tiền, bài, xúc xắc, hộp quà ngẫu nhiên, coin; nói "trúng thưởng".</li><li>Phép thuật, lửa ma, chuông, biểu tượng tôn giáo, người ngoài hành tinh, UFO.</li><li>Chíp xuất hiện lúc người chơi đang chơi game (luật P2, P7).</li><li>Làm Chíp giống nhân vật hãng khác: không mũ phi công, kính bay, đuôi lửa, ôm quả cầu.</li><li>Dùng Chíp làm favicon của cả trang (giữ huy hiệu 9K).</li></ul></div></div></section>

<section><h2>8. Giọng nói của Chíp</h2>
<div class="two"><div><ul><li><b>Tính cách:</b> tò mò, ấm áp, khéo tay, hài hước nhẹ, hay ngủ trưa.</li><li><b>Xưng hô:</b> Chíp xưng "mình", gọi người chơi là "bạn", gọi nhóm là "cả nhà", "cả nhóm".</li><li>Câu ngắn, tối đa 20 chữ. Rủ "mình cùng…", không ra lệnh "bạn phải…".</li></ul></div>
<div><ul><li><b>Không bao giờ</b> làm người chơi áy náy: không "bạn sắp mất chuỗi", không "mọi người đã chơi, còn bạn?", không đếm ngược ép nhận quà.</li><li>Không hứa phần thưởng may rủi. Không nói về tiền.</li><li>Khi trẻ em chơi lâu: nhắc nghỉ nhẹ nhàng, nói rõ tiến trình vẫn còn.</li></ul></div></div>
<table style="margin-top:16px"><tr><th>#</th><th>Tình huống</th><th>Tiếng Việt</th><th>English</th></tr>${voice}</table></section>

<section><h2>9. Ứng dụng mẫu</h2><div class="apps">${apps}</div>
<p><b>Favicon:</b> không khuyến nghị cho cả trang (huy hiệu 9K đã duyệt). Bản thử <img src="favicon-chip-thu.svg" width="32" height="32" alt="" style="vertical-align:middle"> chỉ hợp cho trang riêng của Chíp (vd. Điện thoại của Chíp) nếu chủ dự án muốn.</p></section>

<section><h2>10. 9KShip</h2><div class="row"><div class="card"><img src="9kship-dang-dong.svg" height="260" alt="Đang đóng"></div><div class="card"><img src="9kship.svg" height="260" alt="Sẵn sàng"></div><div class="card dark"><img src="9kship-bay.svg" height="260" alt="Đang bay"></div></div>
<p>Tàu vũ trụ dáng tên lửa tái sử dụng, thiết kế riêng của Game9K: thân kem tròn trịa, mũi cam, dải xanh Chíp có chữ "9K", cửa sổ tròn để Chíp nhìn ra, ba chân đáp để hạ cánh thẳng đứng và bay lại, ngôi sao vàng trên mũi. Bản nháp để dựng phim; bản chuẩn do phiên làm khung Chíp trong game chốt.</p></section>

<footer style="padding:24px 6vw;font-size:13px;opacity:.7">Nguồn vẽ: tools/brand/chipfox-brand/ (make.cjs, lib.cjs). Font: Baloo 2, Be Vietnam Pro (SIL OFL 1.1). Không dùng tài sản bên thứ ba.</footer>
</body></html>
`;
    fs.writeFileSync(path.join(OUT, 'index.html'), html);
    return { VOICE };
};
module.exports.VOICE = VOICE;

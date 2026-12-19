# 43 · Bộ khung Chíp cho game tự làm

Đưa linh vật Chíp (cáo, [41-linh-vat-cao-chip.md](41-linh-vat-cao-chip.md)) vào các game Game9K tự làm bằng **một bộ khung dùng chung**. Không vẽ riêng cho từng game.

Nguyên tắc đã chốt: **lúc chơi chỉ thấy game**. Chíp không che bàn chơi, không nói chen, không âm thanh, không phần thưởng.

## Chíp được xuất hiện khi nào

| Chỗ | Chíp làm gì | Điều kiện |
|---|---|---|
| Màn chờ (cover "Bắt đầu") | Hình vẫy tay ở đầu cover, lắc nhẹ 3 nhịp rồi đứng yên | Game bật `chip` |
| Lúc chơi | Bong bóng gợi ý nhỏ ở góc dưới trái, cao hơn mép dưới 48 px | Chỉ lượt đầu của mỗi lần mở trang, chỉ trong 10 giây đầu, tối đa 3 lần mở trang mỗi game. Chạm là tắt, và lần chạm đó không lọt xuống bàn chơi. Hết lượt thì tắt. Game nào đã có lời dẫn riêng thì không dùng bong bóng. |
| Màn kết thúc sẵn có | Hình Chíp và một câu, đặt **trong** cover của game, trước nút "Chơi lại" | Game bật `chip`. Không có lớp phủ mới. |

Không được dùng Chíp để giục chơi tiếp, doạ mất chuỗi, khoe phần thưởng hay làm người chơi áy náy. Câu chữ có test chặn từ cấm (xem phần Test).

### Câu ở màn kết thúc

Kỷ lục được so **trên máy này** (localStorage `g9kc_best_<game>[_<mức>]`). Con số này chỉ để Chíp chọn câu. Điểm gửi lên Game9K và cách tính điểm giữ nguyên.

| Tình huống | Dáng | Ví dụ câu |
|---|---|---|
| Lượt đầu có điểm | vui mừng | "Lượt đầu đã có điểm. Đây là mốc đầu tiên của bạn!" |
| Phá kỷ lục | vui mừng | "Kỷ lục mới của bạn! Lần trước tốt nhất là 1.240." |
| Thắng (game có thắng thua) | vui mừng | "Thắng rồi! Ván này bạn chơi chắc tay lắm." |
| Có điểm, chưa vượt kỷ lục | suy nghĩ | "Chơi hay đấy! Kỷ lục 1.240 vẫn chờ bạn khi nào muốn." |
| Thua, bỏ cuộc, 0 điểm, lượt không tính điểm | suy nghĩ | "Chưa được lần này cũng không sao, ván sau sẽ khác." |

- Ván thua (`won: false`) và điểm 0 không bao giờ được tính là kỷ lục.
- Game "càng nhỏ càng tốt" (thời gian) dùng `lower: true` và `format: clockText`.
- Kỷ lục tách theo mức (`chipKey`) để không đem mức Dễ so với mức Khó.
- Nối số 1→25 tự giữ kỷ lục trong lần mở trang và hiện tiêu đề "Kỷ lục mới!". Game này truyền `chipRecord`/`chipBest` để Chíp nói cùng giọng với tiêu đề, không cãi nhau.

## API

Tệp `public/g/chip-kit.js`. Thường **không gọi thẳng**: game khai báo trong `Round()` của `shell.js`, shell lo phần còn lại.

```js
Round({
    title, help, start,
    chip: {
        hint: T('Mẹo: giữ ô lớn nhất ở một góc.', 'Tip: keep your biggest tile in one corner.'), // bỏ trống: không bong bóng
        hintAt: 'top',      // tuỳ chọn, mặc định góc dưới
        hintLift: 20,       // tuỳ chọn, chừa thêm px
        lower: true,        // điểm càng nhỏ càng tốt
        format: clockText,  // cách viết con số trong câu của Chíp
        loading: false,     // tuỳ chọn: bỏ Chíp ở màn chờ
        result: false,      // tuỳ chọn: bỏ Chíp ở màn kết thúc
    },
});
round.end(score, { won: true, chipKey: 'l' + level, chipBest, chipRecord, chip: false /* chỉ lượt này */ });
```

Không có `chip` thì không có Chíp, và chip-kit.js cũng không được tải.

Game có màn riêng (không dùng `Round`) gọi qua `Chip()` của shell. Hàm này tải bộ khung khi cần và bỏ lệnh nếu màn đã đổi:

```js
Chip(function () { return cover === mine; }, 'result', { el: cover, score: score, won: reached, key: 'l' + level });
```

Các hàm của bộ khung:

| Hàm | Việc |
|---|---|
| `G9KChip.loading(el)` | Chíp vẫy tay ở đầu `el` |
| `G9KChip.hint(text, { at, lift, ms })` | Bong bóng gợi ý. Trả `false` nếu đã hiện đủ 3 lần hoặc còn dưới 1,5 giây |
| `G9KChip.result({ el, score, best, isRecord, won, lower, key, format })` | Đặt Chíp và câu vào `el`. Bỏ trống `best`/`isRecord` thì tự so với kỷ lục trên máy. Trả `{ pose, text }`. |
| `G9KChip.hide()` | Tắt bong bóng |

### Nối với SDK

`shell.js` vẫn gọi `G9K.roundStart()`/`G9K.roundEnd()` y như trước, mỗi lượt đúng một lần. Chíp chỉ chạy **sau** `roundEnd`. Giao thức `g9k:*`, điểm và cách tính điểm không đổi.

### Ngôn ngữ

Theo đúng cách của các game: `shell.js` đọc `<html lang>` của trang Game9K (cùng nguồn), hoặc cookie `language`, hoặc ngôn ngữ trình duyệt, rồi đặt `vi` hay `en`. Bộ khung đọc lại `document.documentElement.lang`: tiếng Việt là chính, ngoài ra có tiếng Anh. Đây là hai ngôn ngữ các game đang hỗ trợ.

## Hình Chíp: một nguồn duy nhất

```
tools/brand/chip-fox/make.cjs  →  docs/brand/chip-fox/chip-{vay-tay,vui-mung,suy-nghi,chan-dung}.svg
tools/brand/chip-fox/kit.cjs   →  khối ART trong public/g/chip-kit.js
```

Khi Chíp đổi nét: sửa `make.cjs`, chạy `node tools/brand/chip-fox/make.cjs`, rồi `node tools/brand/chip-fox/kit.cjs`. **Không sửa tay khối ART.** Test so khối ART với bản vẽ chuẩn (`kit.cjs --check`) và báo lỗi nếu lệch. Không game nào được giữ bản sao hình Chíp.

Bốn dáng: vẫy tay (màn chờ), vui mừng, suy nghĩ (màn kết thúc), chân dung (bong bóng).

## Ngân sách và hiệu năng

- **Ngân sách: dưới 30 kB gzip** (test chặn). Hiện 32 kB thô, **khoảng 6,7 kB gzip**, gồm cả bốn hình SVG.
- **Tải lười:** `shell.js` chỉ thêm `<script src="chip-kit.js" async>` sau `requestAnimationFrame` cộng 60 ms, tức sau khi game vẽ khung hình đầu. Tệp ở cùng thư mục với shell.js. Không gọi mạng ra ngoài, không phông chữ, không ảnh ngoài, không âm thanh.
- Lưu trên máy: `g9kc_hint_<game>`, `g9kc_plays_<game>`, `g9kc_best_<game>[_<mức>]`. Không gửi đi đâu.
- `prefers-reduced-motion`: tắt mọi hoạt ảnh của Chíp.
- Màn thấp (dưới 560 px) thì Chíp nhỏ lại. Màn rộng (từ 900x700) thì Chíp lớn hơn một chút.
- Chế độ tối/sáng: các game giữ một bảng màu tối cố định ở cả hai chế độ (`shell.css`). Bong bóng và lời thoại dùng biến màu của game (`--panel`, `--ink`). Chíp có quầng sáng kem phía sau để viền tím than không chìm vào nền tối. Ảnh sáng và tối vì vậy giống nhau, đúng ý shell.

### Đo trước và sau (bản thử 3 game)

Playwright, 390x844, CPU chậm x4, mạng 1,6 Mbps với độ trễ 150 ms, lấy trung vị 9 lần:

| Game | FCP trước → sau (ms) | load trước → sau (ms) | chip-kit về lúc (ms) |
|---|---|---|---|
| Tính nhẩm 60 giây | 392 → 404 | 476 → 493 | 869 |
| Ghép số 2048 | 408 → 396 | 529 → 533 | 906 |
| Lật thẻ trí nhớ | 396 → 396 | 485 → 493 | 869 |

FCP và load chênh trong mức nhiễu. Bộ khung về sau FCP khoảng 0,5 giây, khi người chơi còn đang đọc màn chờ. Máy chủ thử không nén nên dung lượng tải thêm đo được là 34 kB thô. Trên Vercel có gzip, phần thêm còn khoảng 6,7 kB.

## So với game top cùng thể loại

Ghi theo hiểu biết của nhóm về Poki và CrazyGames, chưa mở lại trang để đối chiếu. Cần kiểm tra lại khi chấm cổng giao diện.

- **2048, game lật thẻ, game tính nhẩm** trên Poki/CrazyGames: lúc chơi hầu như không có nhân vật. Nhân vật, nếu có, chỉ ở menu hoặc màn kết quả. Chíp làm giống vậy.
- **Màn kết quả** của họ thường có hiệu ứng lớn (sao, đồng xu, nút quảng cáo nhân đôi). Game9K giữ màn kết thúc gọn, thêm một câu riêng về kỷ lục của chính người chơi, không có phần thưởng may rủi hay nút "xem quảng cáo".
- **Gợi ý lần đầu**: game top thường có lớp phủ hướng dẫn che màn. Chíp dùng bong bóng ở góc, tự tắt sau 10 giây, nên nhẹ hơn.

Ảnh: [390 sáng](anh/43-chip-thu-390-sang.webp) · [390 tối](anh/43-chip-thu-390-toi.webp) · [1440 sáng](anh/43-chip-thu-1440-sang.webp) · [1440 tối](anh/43-chip-thu-1440-toi.webp). Mỗi hàng một game, các cột là màn chờ, gợi ý và kết thúc.

## Các game đã áp và chưa áp

Ảnh các game áp sau bản thử: [phần a](anh/43-chip-ap-390-a.webp) · [phần b](anh/43-chip-ap-390-b.webp).

| Game | Tệp | Màn chờ | Gợi ý | Kết thúc | Ghi chú |
|---|---|---|---|---|---|
| Tính nhẩm 60 giây | mental-math | ✅ | ✅ | ✅ | thử trước |
| Ghép số 2048 | merge-2048 | ✅ | ✅ | ✅ | thử trước |
| Lật thẻ trí nhớ | memory-match | ✅ | ✅ | ✅ | thử trước |
| Xếp 5 bi cùng màu | five-balls | ✅ | ✅ | ✅ | |
| Cờ caro | caro | ✅ | ✅ | ✅ | `won`, kỷ lục theo mức |
| Nối số 1→25 | number-order | ✅ | ✅ | ✅ | thời gian; đi theo kỷ lục riêng của game |
| Chạm nhanh | quick-tap | ✅ | — | ✅ | Hình hiện khắp bàn, đồng hồ ở trên: không có góc trống cho bong bóng |
| Xây tháp | tower-stack | ✅ | — | ✅ | Chạm chỗ nào cũng là thả khối, và game đã có dòng "Chạm để thả" |
| Ô ăn quan | o-an-quan | ✅ | — | ✅ | Bàn kín khung, game đã có dòng chỉ dẫn từng lượt; `won`, theo mức |
| Rắn săn mồi | snake | ✅ | — | ✅ | Lượt đầu đã có dòng chỉ cách vuốt giữa bàn |
| Sudoku 4 mức | sudoku | ✅ | — | ✅ | Lượt đầu đã có lời dẫn; thời gian, theo mức |
| Dò mìn | minesweeper | ✅ | — | ✅ | Lượt đầu đã có bài dạy từng bước; thời gian, theo mức |
| Mê cung Giáng Sinh | snow-maze | ✅ | — | ✅ | Chim cánh cụt là nhân vật chính: Chíp chỉ ở màn chờ và màn kết quả |
| Bắn sao trong vòng tròn | star-raid | ✅ | — | ✅ | Game hành động kín màn hình |
| Đấu pháo tuyết | snow-duel | ✅ | — | ✅ | Đã có hướng dẫn từng bước. Ván 2 người: Chíp không nói (không chọn phe). |
| Cờ vua 3D | co-vua-3d | ✅ | — | ✅ | Bàn 3D kín khung; `won`, theo mức |
| Gấp chuỗi | gap-chuoi | — | — | ✅ | Màn kết thúc riêng: Chíp đặt vào đó. Không có màn chờ. Đã có lời dẫn (coach) riêng. |
| Cờ vua Thang Đấu | co-vua-thang-dau | — | — | — | **Chưa áp.** Có 8 đối thủ biết nói, bong bóng lời thoại và màn kết thúc riêng. Thêm Chíp thì hai nhân vật nói cùng lúc. Nếu muốn, chỉ nên đặt Chíp ở đầu bảng thang đấu. |
| Xe ủi tuyết | snow-plow | — | — | — | **Chưa áp, làm sau.** Lúc làm bộ khung, một phiên khác đang sửa game này (nhánh `claude/xe-ui-tuyet-chip`, nay đã vào main), nên không đụng vào để tránh xung đột. Game không dùng `shell.js`: khi áp thì tải `chip-kit.js` và gọi `G9KChip` trực tiếp, trong một việc riêng. |

## Test

`tests/player/chip-kit.test.ts`:

- chip-kit.js dưới 30 kB gzip.
- Khối ART khớp bản vẽ chuẩn. Không game nào giữ bản sao hình.
- Không gọi mạng, không âm thanh: soát mã nguồn và chạy thật trong trang giả, nơi `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `Image`, `Audio` đều ném lỗi. Bộ khung được tải từ cùng thư mục với shell.js, và chỉ sau khung hình đầu.
- Bật Chíp, mỗi lượt vẫn có đúng một `round_start` và một `round_end`. Lần `end` thứ hai bị bỏ như trước. Chíp nằm trong cover và nút "Chơi lại" vẫn ở cuối.
- Mỗi game đã áp khai báo `chip` trong `Round()`, không tự gọi `G9K.round*`, và bật hay tắt bong bóng đúng như bảng trên. Gấp chuỗi giữ nguyên số lần gọi `roundStart`/`roundEnd`. Xe ủi tuyết và Cờ vua Thang Đấu không bị đụng.
- Bong bóng: chỉ lượt đầu, tối đa 3 lần mở trang, chạm là tắt, đến trễ quá 10 giây thì bỏ.
- Câu kết thúc: kỷ lục, thua, điểm 0, càng nhỏ càng tốt theo mức, tiếng Anh. Có danh sách từ cấm (giục, doạ mất, áy náy, phần thưởng, may rủi).

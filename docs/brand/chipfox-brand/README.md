# Bộ nhận diện ChipFox (Chip)

Ngày: 19/12/2026. Trạng thái: **đã duyệt 19/12/2026** (xem mục "Quyết định của chủ dự án" ngay dưới). Phụ thuộc bản vẽ Chip cáo ở PR #187 (`docs/brand/chip-fox/`, `tools/brand/chip-fox/make.cjs`).

- **Xem nhanh:** mở [`index.html`](index.html) trong trình duyệt (trang tĩnh, không cần mạng). Ảnh chụp sẵn: [`bang-nhan-dien-1.png`](bang-nhan-dien-1.png) (logo, biểu tượng, lockup, màu, biểu cảm) và [`bang-nhan-dien-2.png`](bang-nhan-dien-2.png) (tỉ lệ, quy tắc, giọng nói, ứng dụng, 9KShip).
- **Dựng lại:** `node tools/brand/chipfox-brand/make.cjs --png`. Mã vẽ ở [`tools/brand/chipfox-brand/`](../../../tools/brand/chipfox-brand/).

## Quyết định của chủ dự án (19/12/2026)

Chủ dự án trả lời nguyên văn: **"Duyệt cả 4"** (cho 4 đề xuất PM chuyển lại):

1. **Logo ChipFox: duyệt.**
2. **Logo ghi "ChipFox".** Lời thoại và giao diện tiếng Việt vẫn gọi "Chip". Wordmark chỉ có "Chip" giữ trong brand book, **chỉ dùng trong giao diện, không dùng làm logo**.
3. **Nhãn hiệu:** chủ dự án hoặc công ty sẽ nhờ đơn vị đại diện sở hữu công nghiệp tra cứu chính thức. Nếu không trùng thì nộp đơn "ChipFox" ở nhóm Nice **9** và **41**; nhóm **28** để khi có thú bông.
4. **Kịch bản 30 giây và 90 giây: duyệt.** Chưa làm bản đẹp; chờ chốt hình 9KShip, 9KCar và xe ủi tuyết từ phiên phương tiện (nhánh `claude/9kship-art`).

Tên tàu: **9KShip** (chủ dự án chốt từ trước).

**Luật tên linh vật (chủ dự án, 19/12/2026, sau lần duyệt trên):** tên linh vật là **"Chip"**, không dấu, viết y hệt ở mọi ngôn ngữ, không phiên âm (không viết có dấu, không チップ, 칩, Чип…). Thương hiệu **ChipFox** giữ nguyên. Mọi chữ trong bộ nhận diện, kịch bản và hình đã đổi theo.

## 0. Chip là ai

**Chip**, tên đầy đủ **ChipFox**, là chú cáo nhỏ sống ở Trái Đất, thuộc họ nhà Cún. Chip là người bạn của người chơi: trên web, trong điện thoại (chạm Chip giữa người thân và bạn bè bằng QR hoặc NFC), sau này có thể có thú bông. Ở chặng 1 của Hành trình Hệ Mặt Trời, người chơi cùng Chip chơi game nhỏ để đóng **9KShip**, rồi bay tới Mặt Trăng và các hành tinh.

Nét nhận diện, không được bỏ: lông cam, mặt và bụng màu kem, viền xanh đêm, **hai chấm lông mày**, **mắt có ánh sao vàng**, má hồng, **khăn xanh dương có ghim ngôi sao vàng**, **một đuôi đầu trắng**.

Tuyên ngôn (dùng ở video, poster, trang giới thiệu; không đặt ở trang chủ hay lúc chơi, luật P10):

> Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau. Chơi để hiểu thế giới, sống để thương nhau. Game9K chỉ đưa ra những gì thật tốt đẹp. Một chạm là chơi.

## 1. Logo và chữ

| File | Dùng khi |
| --- | --- |
| `logo-chipfox-sang.svg`, `logo-chipfox-toi.svg` | Logo chính: biểu tượng mặt + chữ ChipFox |
| `wordmark-chipfox-sang.svg`, `-toi.svg` | Chỉ chữ ChipFox (tiêu đề, áo, bao bì) |
| `wordmark-chip-sang.svg`, `-toi.svg` | Chữ "Chip": **chỉ dùng trong giao diện, không dùng làm logo** |
| `wordmark-chipfox-sticker.svg` | Chữ có viền trắng và viền xanh đêm, đặt được lên ảnh |
| `bieu-tuong-mat.svg`, `bieu-tuong-mat-toi.svg` | Biểu tượng mặt (avatar, sticker, thẻ NFC), từ 48 px trở lên |
| `bieu-tuong-nho.svg` | Biểu tượng mặt bản nhỏ trong ô vuông xanh, cho 16–47 px |

- **Font:** Baloo 2 ExtraBold, giấy phép **SIL Open Font License 1.1**. Chữ đã chuyển thành nét (`glyphs.json` tách bằng `glyphs.py`), nên không cần cài font khi dùng logo. Font không được commit; tải từ `github.com/google/fonts` (`ofl/baloo2`) khi cần tách lại.
- **Dấu chấm chữ i** là ngôi sao chạm vàng của Game9K, viền xanh đêm để vẫn thấy trên nền trắng.
- "Chip" màu xanh đêm (trắng trên nền tối), "Fox" màu cam: `#C2410C` trên nền sáng, `#F97316` trên nền tối.
- **Viết tên:** logo và văn bản chính thức ghi **ChipFox** (đã duyệt). Tên linh vật là **Chip**: không dấu, viết y hệt ở mọi ngôn ngữ, không phiên âm (luật 19/12/2026).

### Kiểm tra cỡ 16 · 32 · 64 · 512 px

Ảnh: [`kiem-tra-co-nho.png`](kiem-tra-co-nho.png) (nền sáng và nền tối).

| Cỡ | Biểu tượng nhỏ | Biểu tượng đầy đủ | Logo ngang ChipFox |
| --- | --- | --- | --- |
| 16 px | Đọc được: tai, mặt kem, mắt | Thành vệt, **không dùng** | Không đọc được, **không dùng** |
| 32 px | Rõ | Nhận ra mặt, mất ánh sao | Đọc được nhưng sát; tối thiểu |
| 64 px | Rõ | Rõ | Rõ |
| 512 px | Không cần (dùng bản đầy đủ) | Rõ, đủ chi tiết in ấn | Rõ |

**Cỡ nhỏ nhất:** biểu tượng nhỏ 16 px; biểu tượng đầy đủ 48 px; logo ngang cao 32 px (khuyến nghị 48 px), in 12 mm.

## 2. Lockup với Game9K "Ngôi sao chạm"

Files: `lockup-game9k-sang.svg`, `lockup-game9k-toi.svg`, bản vẽ khoảng an toàn `lockup-khoang-an-toan.svg`.

- Thứ tự: logo ChipFox, vạch ngăn, logo Game9K (huy hiệu A đã duyệt 18/12/2026, lấy nguyên từ `docs/brand/live/`).
- **X = ¼ chiều cao biểu tượng mặt.** Khoảng an toàn quanh lockup là 1X. Vạch ngăn cách mỗi logo 1X.
- Logo Game9K cao 0,54 lần biểu tượng mặt, canh giữa theo chiều dọc.
- **Cỡ nhỏ nhất:** rộng 320 px trên màn hình (cao khoảng 73 px, để biểu tượng mặt còn 48 px), 80 mm khi in. Nhỏ hơn thì chỉ dùng logo Game9K.
- Không đổi thứ tự, không bỏ vạch ngăn, không đặt hai logo chồng lên nhau.

## 3. Màu sắc

7 màu của Chip. Xanh Chip và xanh đêm trùng với Game9K, vàng sao trùng ngôi sao chạm.

| Tên | HEX | Dùng cho |
| --- | --- | --- |
| Cam Chip | `#F97316` | Lông, mảng lớn, chữ "Fox" trên nền tối |
| Cam chữ | `#C2410C` | Chữ cam trên nền sáng |
| Kem | `#FFF7ED` | Mặt, bụng, chóp đuôi, nền thẻ |
| Xanh Chip | `#2563EB` | Khăn, nút chính (= Game9K) |
| Vàng sao | `#FBBF24` | Ghim sao, ánh mắt, ngôi sao chạm |
| San hô | `#FB7185` | Má, miệng, lửa tàu; chỉ để trang trí |
| Xanh đêm | `#1E1B4B` | Viền, chữ, nền tối (= Game9K) |

Màu phụ cho cảnh: nâu hạt dẻ `#7C2D12` (chóp tai, bàn chân), nền vũ trụ `#0B1026`, nền sáng ấm `#F7F5F2`.

### Tương phản chữ trên nền (WCAG 2.2, tính bằng mã trong `make.cjs`, số liệu ở `tuong-phan.json`)

| Cặp | Tỉ lệ | Mức |
| --- | --- | --- |
| `#1E1B4B` trên `#FFFFFF` | 15.99 : 1 | AAA |
| `#1E1B4B` trên `#FFF7ED` | 15.06 : 1 | AAA |
| `#FFFFFF` trên `#1E1B4B` | 15.99 : 1 | AAA |
| `#FFFFFF` trên `#0B1026` | 18.81 : 1 | AAA |
| `#C2410C` trên `#FFFFFF` | 5.18 : 1 | AA |
| `#C2410C` trên `#FFF7ED` | 4.88 : 1 | AA |
| `#F97316` trên `#1E1B4B` | 5.70 : 1 | AA |
| `#F97316` trên `#0B1026` | 6.71 : 1 | AA |
| `#FBBF24` trên `#1E1B4B` | 9.58 : 1 | AAA |
| `#FBBF24` trên `#0B1026` | 11.27 : 1 | AAA |
| `#FFFFFF` trên `#2563EB` | 5.17 : 1 | AA |
| `#1E1B4B` trên `#FBBF24` | 9.58 : 1 | AAA |
| `#1E1B4B` trên `#F97316` | 5.70 : 1 | AA |
| `#F97316` trên `#FFFFFF` | 2.80 : 1 | Không đạt |
| `#FBBF24` trên `#FFFFFF` | 1.67 : 1 | Không đạt |
| `#FB7185` trên `#FFFFFF` | 2.69 : 1 | Không đạt |

**Luật:** cam `#F97316`, vàng và san hô không bao giờ làm màu chữ trên nền trắng hay kem. Chữ cam trên nền sáng dùng `#C2410C`.

## 4. Biểu cảm và tư thế

Dùng nguyên bộ có sẵn ở [`docs/brand/chip-fox/`](../chip-fox/) (PR #187): chân dung, toàn thân, vẫy tay, chỉ đường, vui mừng, suy nghĩ, ngủ, đóng tàu. Năm biểu cảm mặt: cười, vui, suy nghĩ, ngạc nhiên, ngủ. Bộ này không vẽ lại ở đây; khi PR #187 cập nhật hình, chạy lại `make.cjs` để mọi logo và ứng dụng đổi theo.

## 5. 9KShip (bản nháp để dựng phim)

`9kship-dang-dong.svg`, `9kship.svg`, `9kship-bay.svg`. Tàu vũ trụ dáng tên lửa **tái sử dụng**, thiết kế riêng của Game9K: thân kem tròn trịa, mũi cam, dải xanh Chip có chữ "9K" (Be Vietnam Pro Black, OFL), cửa sổ tròn để Chip nhìn ra, ba vây cam, ba chân đáp để hạ cánh thẳng đứng và bay lại, ngôi sao vàng trên mũi. Không lấy hình hay chi tiết từ tàu vũ trụ có thật của hãng nào (không thân thép trơn, không cánh lật, không tên lửa đẩy phụ).

Bản chuẩn của 9KShip, 9KCar (xe tự hành 6 bánh) và 9KPlow (xe ủi tuyết) do các phiên làm khung Chip trong game và game Xe ủi tuyết chốt; tài liệu này chỉ dùng tạm.

## 6. Quy tắc dùng

Ảnh: `nen-va-khong-nen.svg`. Tỉ lệ: `ti-le.svg`.

**Nên**
- Dùng file SVG gốc, giữ tỉ lệ.
- Đặt trên nền đơn sắc hoặc ảnh làm mờ, đủ tương phản.
- Cho Chip làm việc tốt: chơi cùng nhau, rủ người thân, giúp bạn, nghỉ ngơi, tò mò về khoa học.
- Giữ đủ các nét nhận diện ở mục 0.

**Không nên**
- Kéo méo, xoay nghiêng logo, đổi màu lông hay **màu khăn**, thêm viền hay bóng lạ.
- Cho Chip cầm tiền, bài, xúc xắc, hộp quà ngẫu nhiên, coin; nói "trúng thưởng", "quay số" (luật A1–A3).
- Phép thuật, lửa ma, chuông, biểu tượng tôn giáo, người ngoài hành tinh, UFO, chuyện kỳ bí (A6, A8).
- Đặt Chip trong lúc người chơi đang chơi game (P2, P7).
- Làm Chip giống nhân vật hãng khác: không mũ phi công và kính bay, không đuôi lửa, không ôm quả cầu, không thêm đuôi thứ hai.
- Làm "Chip hiếm" hay trang phục Chip nhận ngẫu nhiên (A2).
- Đưa Chip ra ngoài không gian mà không có tàu hoặc đồ bảo hộ.

**Tỉ lệ khi đứng cạnh nhau** (chiều cao, người lớn = 1,0)

| Nhân vật / phương tiện | Tỉ lệ |
| --- | --- |
| Người lớn | 1,0 |
| Trẻ em 8–10 tuổi | khoảng 0,72 |
| Chip đứng | khoảng 0,5 (ngang hông trẻ em) |
| 9KShip đứng trên chân đáp | ít nhất 1,1; Chip ngồi vừa cửa sổ tròn |
| 9KCar, 9KPlow (xe ủi tuyết) | Chip ngồi ghế lái, đầu cao hơn thành xe |

## 7. Giọng nói của Chip

- **Tính cách:** tò mò, hay hỏi "vì sao?", ấm áp, khéo tay, hài hước nhẹ, hay ngủ trưa.
- **Xưng hô:** Chip xưng "mình", gọi người chơi là "bạn", gọi nhóm là "cả nhà", "cả nhóm". Tiếng Anh: "I", "you".
- Câu ngắn, tối đa 20 chữ. Rủ "mình cùng…", không ra lệnh "bạn phải…".
- **Không làm người chơi áy náy.** Không nói "bạn sắp mất chuỗi", "mọi người đã chơi rồi, còn bạn?", "chỉ còn 2 phút để nhận quà". Không hứa phần thưởng may rủi, không nói về tiền.
- Nhắc nghỉ luôn kèm câu "tiến trình vẫn còn".

| # | Tình huống | Tiếng Việt | English |
| --- | --- | --- | --- |
| 1 | Chào | Chào bạn! Mình là Chip. Mình chơi cùng bạn nhé? | Hi! I'm Chip. Shall we play together? |
| 2 | Chào | Bạn quay lại rồi! Hôm nay mình thử game gì đây? | You're back! What shall we try today? |
| 3 | Chào | Chào buổi sáng! Trời hôm nay có mây trôi đẹp lắm. | Good morning! The clouds look lovely today. |
| 4 | Chào | Cả nhà đông đủ rồi! Mình bắt đầu thôi. | The whole family's here! Let's begin. |
| 5 | Gợi ý | Bạn thích xếp hình? Game này chắc bạn sẽ mê đó. | You like puzzles? I think you will love this one. |
| 6 | Gợi ý | Thử Ô ăn quan không? Chơi với ông bà là vui nhất. | Try Ô ăn quan? It is best played with grandparents. |
| 7 | Gợi ý | Mình tìm được ba game hợp với bạn, chọn một nha. | I found three games for you. Pick one! |
| 8 | Gợi ý | Muốn chơi cùng bạn bè? Chạm mình vào điện thoại bạn ấy là được. | Want to play with a friend? Just tap me to their phone. |
| 9 | Chúc mừng | Hay quá! Bạn vừa góp một mảnh cho 9KShip. | Great! You just added a piece to the 9KShip. |
| 10 | Chúc mừng | Cả nhóm làm được rồi! Cối xay gió đã quay. | Your group did it! The windmill is turning. |
| 11 | Chúc mừng | Bạn qua màn khó rồi đó. Mình biết bạn làm được mà! | You beat a hard level. I knew you could! |
| 12 | Chúc mừng | 9KShip sẵn sàng! Cảm ơn mọi người đã chung tay. | The 9KShip is ready! Thank you all for helping. |
| 13 | An ủi | Màn này khó thật. Thử lại lúc nào bạn muốn nhé. | This level is tough. Try again whenever you like. |
| 14 | An ủi | Thua một ván không sao. Mình vẫn học thêm được một mẹo. | Losing a round is fine. We still learned a trick. |
| 15 | An ủi | Hôm nay chưa được thì mai thử tiếp, không vội đâu. | Not today? We can try tomorrow. No rush. |
| 16 | An ủi | Bạn đã cố gắng rồi, vậy là giỏi lắm. | You gave it a real try. That is what counts. |
| 17 | Nhắc nghỉ | Chơi khá lâu rồi đó. Mình đi uống nước, duỗi chân chút nhé? | We've played a while. Water and a stretch? |
| 18 | Nhắc nghỉ | Mắt cần nghỉ một lát. Nhìn ra xa xa xem nào. | Eyes need a rest. Look at something far away. |
| 19 | Nhắc nghỉ | Khuya rồi, Chip đi ngủ đây. Mai mình gặp lại nha! | It's late. Chip is off to bed. See you tomorrow! |
| 20 | Nhắc nghỉ | Tiến trình của bạn vẫn giữ nguyên. Nghỉ xong quay lại cũng được. | Your progress is saved. Come back after your break. |

## 8. Ứng dụng mẫu (bản phác)

| File | Loại | Ghi chú |
| --- | --- | --- |
| `ung-dung-chia-se-1200x630.svg` (+ `.png`) | Ảnh chia sẻ mạng xã hội | Chữ lớn bên trái, Chip vẫy tay và 9KShip bên phải, logo Game9K + game9k.com/chip |
| `ung-dung-sticker.svg` | Sticker | Cắt viền trắng: vui mừng, vẫy tay, ngủ, mặt, chữ, tàu |
| `ung-dung-ao-thun.svg` | Áo thun | Vải xanh đêm, in Chip vui mừng + ChipFox + "Chơi để hiểu thế giới, sống để thương nhau" |
| `ung-dung-the-nfc.svg` | Thẻ NFC dán ốp lưng | Tròn Ø 30 mm, "Chạm để chơi cùng". Thẻ chỉ chứa **đường dẫn mời**, không chứa dữ liệu cá nhân; mặt sau in QR thay thế cho máy không có NFC |
| `ung-dung-poster.svg` | Poster sự kiện | "Chặng 1 · Cùng Chip đóng 9KShip", ghi rõ miễn phí, không giải thưởng tiền, không quay thưởng, ai làm đủ đều nhận huy hiệu |
| `favicon-chip-thu.svg` | Favicon (thử) | **Không khuyến nghị** cho cả trang: giữ huy hiệu 9K đã duyệt. Chỉ hợp cho trang riêng của Chip (vd. `/chip`) nếu chủ dự án muốn |

Chữ minh hoạ trong các bản phác (không phải logo) dùng Baloo 2 và Be Vietnam Pro (OFL). Khi in thật, chuyển chữ thành nét trong phần mềm thiết kế.

## 9. Kiểm tra trùng tên "ChipFox" (tra web ngày 19/12/2026)

PR #187 chưa tra tên, nên phiên này tra mới bằng tìm kiếm web công khai. **Đây không phải ý kiến pháp lý.**

| Tìm gì | Kết quả | Rủi ro |
| --- | --- | --- |
| "ChipFox", "Chipfox" (web, app, Steam, itch.io, GitHub) | Không thấy sản phẩm, game, app hay công ty nào đúng tên | Thấp |
| Nhãn hiệu "Chip Fox" (kết quả từ trademark.justia.com và trang tổng hợp) | Không thấy nhãn "CHIP FOX". Tên gần: CHIPSFX (Mỹ, 1989, mạch điện, đã bỏ), KIPFOX (Mỹ 2025, chỉ nhóm 25 quần áo) | Thấp |
| Nhân vật cáo tên "Chip" | Không thấy nhân vật cáo nổi tiếng nào tên Chip | Thấp |
| Nhân vật "Chip" nổi tiếng | **Chip 'n' Dale** của Disney (sóc chuột, có game riêng); Chip trong một game Sonic năm 2008 (không phải cáo); hải cẩu Chip của Sanrio; vài nhân vật sách thiếu nhi (không phải cáo) | **Trung bình nếu dùng "Chip/Chip" đứng một mình**; thấp khi đi kèm "Fox" và hình cáo |
| "Chip" (và cách viết có dấu) ở Việt Nam | Là tên ở nhà rất phổ biến, khó giữ độc quyền riêng chữ này | — |

**Chưa tra được** (mạng của phiên chặn hoặc trang cần JavaScript): USPTO tmsearch, EUIPO, WIPO Global Brand Database, Cục SHTT Việt Nam (iplib.noip.gov.vn, wipopublish), tên miền chipfox.com, Google Play và App Store tra trực tiếp.

**Việc của chủ dự án (đã quyết 19/12/2026):** nhờ đơn vị đại diện sở hữu công nghiệp tra cứu chính thức "ChipFox" (Cục SHTT Việt Nam, WIPO). Nếu không trùng, nộp đơn nhãn hiệu "ChipFox" (chữ kèm hình) ở nhóm Nice **9** và **41**; nhóm **28** khi có thú bông. **Kết quả tra web ở trên không phải tư vấn pháp lý.**

Khuyến nghị kèm theo:
- Logo và văn bản chính thức luôn ghi **ChipFox**; "Chip" chỉ dùng trong lời thoại và giao diện.
- Giữ Chip khác hẳn sóc chuột: không răng thỏ, không mũi đen tròn to, không bảng màu nâu đỏ của sóc.
- Kiểm tra và giữ tên miền (chipfox.com, chipfox.vn) và tên tài khoản mạng xã hội.

## 10. Việc còn mở

- Favicon: giữ huy hiệu 9K cho cả trang (khuyến nghị); dùng mặt Chip cho trang `/chip` hay không, chưa hỏi.
- Hình chuẩn phương tiện: chủ dự án đã duyệt 9KShip hướng B "Tên lửa Chip" (thêm đường hàn và 2 cánh nhỏ phía trước từ hướng A); phiên phương tiện (PR #195) làm bản chính thức. Khi #195 merge, đổi `ship()` trong `tools/brand/chipfox-brand/lib.cjs` sang `filmShip` của `tools/brand/9kship/ships.cjs` rồi chạy lại `make.cjs` và `film.cjs`.
- Tên: xe ủi tuyết là **9KPlow**; **ChipFox** chỉ là thương hiệu linh vật, không dùng làm tên phương tiện.
- Khi đưa logo lên trang: tên file trong `public/` phải tiếng Anh, chữ thường, nối gạch ngang (vd. `public/brand/chipfox/logo-mark.svg`).

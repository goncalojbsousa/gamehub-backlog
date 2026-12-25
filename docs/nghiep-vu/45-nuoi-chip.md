# 45 · Nuôi Chip (đã duyệt hướng đi)

Ngày: 19/12/2026. Trạng thái: **đã duyệt hướng đi** (mục 11 và 17, 19/12/2026). **Giai đoạn 1, đợt 1 đã làm** (mục 18): trang `/chip/home` và góc Chip trong thẻ trang chủ. Chưa có migration thật: bản nháp SQL ở mục 14.5 là cho giai đoạn 2.

Phần I (mục 1–11): nuôi Chip trên web. Phần II (mục 12–17): ba trụ mở rộng (đi cùng ngoài đời, Chip trong điện thoại, Chip có AI) và lộ trình bốn giai đoạn. **Mục 12.1 sửa mục 5.3; mục 16 thay mục 9.1 và 10.**

Nghiên cứu nền: [`docs/research/nuoi-thu-ao-chip.md`](../research/nuoi-thu-ao-chip.md). Bản phác: [`docs/brand/nuoi-chip/`](../brand/nuoi-chip/).

## 0. Chủ dự án yêu cầu

> "Linh vật chip cũng giống như một người chơi game nuôi thú ảo, cần nghiên cứu các open source code trên thế giới chất lượng về cách nuôi thú ảo cún Chip này."

**Nối vào, không làm lại.** Ba phần sau thuộc phiên khác, tài liệu này chỉ chỉ ra chỗ nối:

| Phần | Ở đâu | Nuôi Chip dùng gì |
| --- | --- | --- |
| Hình Chip (7 tư thế), tàu (PR #187 vẽ với tên cũ "Hạt Dẻ"; tên chốt là **9KShip**), Họ nhà Cún | PR #187, `docs/brand/chip-fox/`, `docs/nghiep-vu/41-linh-vat-cao-chip.md` | Ảnh SVG, bảng màu, tính cách, bộ phận tàu theo chặng |
| Hệ vật phẩm, trang Garage | nhánh `claude/vat-pham-chip` | Chip đeo phụ kiện đã nhận. Không tạo vật phẩm mới. |
| Bộ khung Chip trong game: màn chờ, gợi ý, màn kết quả | nhánh `claude/chip-kit` | Chỉ đưa ra một hàm `chipMood()` để màn kết quả chọn tư thế. Không thêm gì vào lúc chơi. |

## 1. Ý chính trong một câu

**Chơi game chính là chăm Chip.** XP và lượt chơi làm Chip vui, lớn lên và đóng tàu 9KShip. Ngoài game có vài việc nhỏ dưới 10 giây (cho ăn, vuốt ve, đưa đi ngủ, tắm tuyết, chơi đùa). Nhưng **không làm gì Chip cũng không sao**: Chip không đói dần, không buồn vì bạn, không chết, không bỏ đi.

Đây là mô hình Finch và Neko Atsume (thưởng khi có mặt, không phạt khi vắng), không phải mô hình Tamagotchi (bỏ bê thì chết). Lý do ở mục 6–8 của tài liệu nghiên cứu.

## 2. Vòng chăm sóc

```
Chơi game ──► XP, lượt chơi, kỷ lục ──► Chip vui, lớn, lắp thêm phần tàu
     ▲                                              │
     │                                              ▼
"▶ Chơi game cùng Chip"  ◄── Nhà của Chip: vài việc nhỏ, sổ tay, đồ của Chip
```

### 2.1 Từ game sang Chip (tự động, không cần bấm gì)

| Việc trong game | Chip phản ứng (ở góc Chip, trang Chip, màn kết quả) |
| --- | --- |
| Xong một lượt | Đóng tàu tiến thêm theo XP (đã có ở Hành trình). |
| Phá kỷ lục cá nhân | Tâm trạng **hào hứng**, sổ tay ghi "Bạn phá kỷ lục Rắn săn mồi". |
| Thử game mới | Tâm trạng **tò mò**. |
| Xong thử thách ngày | Chip vẫy tay, sổ tay ghi lại. |
| Lên cấp bậc (9 bậc) | Chip học một **trò mới** (mục 4). |
| Xong chặng Hành trình | Chip **lớn lên một bậc** khi tới mốc, nhận món lắp thêm cho tàu (tài liệu 41). |

### 2.2 Việc nhỏ ở Nhà của Chip (người chơi tự chọn)

| Việc | Thời lượng | Cách làm | Kết quả |
| --- | --- | --- | --- |
| 🌰 Cho ăn | ~5 giây | Chạm món (hạt dẻ, việt quất, táo) hoặc kéo vào miệng | Chip ăn, nói một câu, tâm trạng **no bụng** tới hết ngày. |
| 🤲 Vuốt ve | ~6 giây | Vuốt qua đầu 3–4 lần; có nút "Vuốt" cho ai khó vuốt | Tim bay lên, Chip cười. |
| 🌙 Đi ngủ | ~5 giây | Từ 21:00, hoặc khi Chip **buồn ngủ** | Chip cuộn đuôi ngủ, trang chuyển nền đêm. Sáng hôm sau chào lại. |
| ⛄ Tắm tuyết | ~8 giây | Chỉ trong mùa đông (12–2) | Chip lăn trong tuyết, lắc lông. Mùa khác đổi thành "tắm suối". |
| 🧶 Chơi đùa | ~8 giây | Ném bóng len, Chip chạy bắt | Chip vui. Không có điểm, không thắng thua. |
| 📸 Chụp ảnh | ~3 giây | Chụp Chip với đồ đang đeo | Ảnh chia sẻ, dùng lại `src/lib/share`. Đề xuất đi cùng: Bưu thiếp của Chip, [tài liệu 129](129-buu-thiep-cua-chip.md). |

Luật cho các việc nhỏ:

- **Không cộng XP, không huy hiệu theo số lần.** XP chỉ đến từ chơi game (luật P2: game đi trước). Nếu cho XP, việc vuốt ve sẽ thành việc phải làm.
- **Mỗi việc chỉ có tác dụng một lần mỗi ngày.** Bấm thêm thì Chip vẫn phản ứng dễ thương nhưng không đổi gì. Không có lý do để bấm mãi.
- **Đồ ăn không bao giờ hết, không mua, không nhận ngẫu nhiên.** Món mới mở theo mùa và theo chặng, ví dụ "bánh trôi" dịp Tết, "táo đỏ" ở chặng Sao Hỏa.
- Một huy hiệu duy nhất: "Bạn thân của Chip", khi đã chăm Chip trong **7 ngày bất kỳ**, không cần liền nhau.

## 3. Trạng thái của Chip

Chip có **một nhãn tâm trạng**, không có thanh "đói, bẩn, buồn" tụt dần về 0. Nhãn được **tính lại mỗi lần xem** từ giờ hiện tại và các sự kiện đã ghi. Không có tiến trình chạy ngầm, không có bộ đếm.

| Nhãn | Hình (PR #187) | Khi nào | Câu mẫu (≤ 20 chữ) |
| --- | --- | --- | --- |
| **vui** (mặc định) | `chip-toan-than` / `chip-vay-tay` | Không có gì đặc biệt | "Hôm nay mình chơi gì nhỉ?" |
| **hào hứng** | `chip-vui-mung` | Trong 24 giờ sau kỷ lục, lên cấp, xong chặng | "Bạn phá kỷ lục rồi! Mình nhảy cẫng lên luôn!" |
| **tò mò** | `chip-suy-nghi` | Vừa thử game mới, chặng mới, sự kiện thiên văn sắp tới | "Sao Hỏa đỏ vì sao nhỉ? Mình muốn biết quá." |
| **no bụng** | `chip-vui-mung` | Đã cho ăn hôm nay | "No căng rồi, cảm ơn bạn!" |
| **thèm hạt dẻ** | `chip-chi-duong` | Chưa cho ăn hôm nay **và** đang ở trang Nhà của Chip | "Hạt dẻ thơm quá, bạn cho mình một hạt nhé?" |
| **buồn ngủ** | `chip-ngu` | Từ 21:00 tới 06:00, **hoặc** đã chơi liền 45 phút, **hoặc** người dưới 18 sắp hết giờ | "Mình hơi buồn ngủ. Nghỉ chút rồi chơi tiếp nhé?" |
| **đang ngủ** | `chip-ngu` | Đã đưa đi ngủ; **hoặc** 2 ngày trở lên không vào; **hoặc** người dưới 18 hết giờ hôm nay | (Không nói. Có chữ "Chip đang ngủ, mai gặp nhé".) |

"Thèm hạt dẻ" là cách nói nhẹ cho "đói". Nhãn này **không bao giờ nặng thêm**: không có "rất đói", không gầy đi, không ốm, không đổi màu. Nó chỉ hiện khi người chơi **đang ở** trang Nhà của Chip, không lên trang chủ, không lên thông báo. Ở góc Chip trang chủ chỉ có các nhãn vui, hào hứng, tò mò, buồn ngủ, đang ngủ.

### 3.1 Cách chuyển trạng thái (hàm thuần, ưu tiên từ trên xuống)

```ts
// src/lib/chip/care.ts (dự kiến). Không thư viện; kiểu utility AI: luật đầu tiên đúng thì thắng.
function chipMood(input: {
  now: Date;                 // giờ Việt Nam
  lastSeenAt: string | null; // lần cuối mở Game9K (IndexedDB meta)
  sleptAt: string | null;    // lần cuối đưa Chip đi ngủ
  fedOn: string | null;      // ngày (YYYY-MM-DD) cho ăn gần nhất
  playedMsToday: number;     // từ LocalDay
  continuousPlayMs: number;  // từ PlayClock
  limit: 'ok' | 'warn' | 'hit'; // từ use-time-guard (người dưới 18)
  highlightAt: string | null;   // kỷ lục, lên cấp, xong chặng gần nhất
  newGameAt: string | null;
  onChipPage: boolean;
}): ChipMood
```

1. `limit === 'hit'` → **đang ngủ**.
2. Đã đưa đi ngủ và chưa qua 06:00 sáng hôm sau → **đang ngủ**.
3. `lastSeenAt` cách đây ≥ 2 ngày → **đang ngủ** khi vừa mở trang, rồi **thức dậy chào** (mục 3.2).
4. Từ 21:00 tới 06:00, hoặc `continuousPlayMs ≥ 45 phút`, hoặc `limit === 'warn'` → **buồn ngủ**.
5. `highlightAt` trong 24 giờ → **hào hứng**.
6. `newGameAt` trong 24 giờ → **tò mò**.
7. `fedOn` là hôm nay → **no bụng**.
8. `onChipPage` và chưa cho ăn hôm nay → **thèm hạt dẻ**.
9. Còn lại → **vui**.

Cách viết này học từ oneko (đứng yên thì mệt rồi ngủ) và eSheep (hành vi là bảng dữ liệu). Thêm nhãn là thêm một dòng, có test trong `tests/player/`.

### 3.2 Khi người chơi vắng mặt

| Vắng | Chip làm gì | Khi quay lại |
| --- | --- | --- |
| 1 ngày | Không gì cả | Như thường. |
| 2 ngày trở lên | Ngủ một giấc dài | Chip dụi mắt, vẫy tay: "A, bạn đây rồi! Mình vừa ngủ một giấc thật đã." Kèm **một món quà nhỏ Chip làm trong lúc ngủ**, ví dụ khăn mới hay hình vẽ tàu. |

- Quà lấy **theo thứ tự cố định** trong một danh sách, không ngẫu nhiên (luật A2). Vắng 3 ngày hay 30 ngày cũng chỉ một quà, để không có lý do cố tình bỏ đi.
- **Không bao giờ** nói "Chip nhớ bạn lắm", "Chip buồn vì bạn không vào", "Bạn bỏ Chip 5 ngày rồi". Sổ tay không ghi ngày vắng.

## 4. Lớn lên và kỹ năng (không bao giờ thoái lui)

Chip lớn theo **Hành trình 10 chặng** và học trò mới theo **9 cấp bậc**. Cả hai đã có sẵn: `JourneyStage.completedAt` và `levelForXp()` trong `src/lib/gamification/rules.ts`. Không thêm số liệu mới.

| Dáng | Khi | Khác gì | Trò học thêm |
| --- | --- | --- | --- |
| **Chip bé** | Chặng 1–2 | Đầu to, đuôi ngắn | Vẫy tay, đoán thời tiết |
| **Chip nhỏ** | Chặng 3–5 | Đuôi dài hơn, khăn có ghim sao | Lái tàu, nhảy trọng lực thấp (sau Mặt Trăng) |
| **Chip lớn** | Chặng 6–9 | Cao hơn, mang ống nhòm | Ngắm vành đai (Sao Thổ), đèn pha nghiêng (Sao Thiên Vương) |
| **Hoa tiêu** | Xong chặng 10 | Áo hoa tiêu, huy hiệu Mặt Trời | Dẫn đường cho người mới (chỉ là lời chào trên hồ sơ) |

| Cấp bậc (`level.title.*`) | Trò mới của Chip |
| --- | --- |
| 1 Hạt Giống | Vẫy tay |
| 2 Mầm Xanh | Nhảy tại chỗ |
| 3 Người Tập Sự | Lộn một vòng |
| 4 Người Khám Phá | Cầm bản đồ |
| 5 Người Giữ Vườn | Tưới cây trong vườn |
| 6 Người Thắp Đèn | Thắp đèn lồng (đêm) |
| 7 Người Dẫn Đường | Chỉ đường bằng sao |
| 8 Ngôi Sao Sáng | Vẽ chòm sao |
| 9 Người Gieo Ánh Sáng | Thả đèn trời cùng cả nhà |

- XP không bao giờ giảm (đã có), nên dáng và trò không bao giờ mất.
- Chip **không đọc HP** (`HP_IDLE_DECAY_PER_DAY`). HP là hệ riêng của các game suy luận; nối vào Chip sẽ biến vắng mặt thành hình phạt.
- Dáng mới cần vẽ thêm. Giai đoạn 1 dùng 7 tư thế của PR #187 cộng phụ kiện chồng lên (khăn, ống nhòm), chưa vẽ lại thân.

## 5. Nối với vật phẩm, Họ nhà Cún và nhóm Gia đình

### 5.1 Vật phẩm (nhánh `claude/vat-pham-chip`)

- Nhà của Chip có khối "Đồ của Chip", đọc kho vật phẩm của phiên kia, có link sang **Garage**. Chip đeo phụ kiện đã chọn ở cả góc Chip và trang Chip.
- Nuôi Chip **không tạo vật phẩm mới** và không có cửa hàng. Món ăn (mục 2.2) không phải vật phẩm: không lưu kho, không đếm.
- Quà khi quay lại (mục 3.2) là đồ trang trí nhỏ cho nhà Chip (tranh, khăn). Nếu phiên vật phẩm muốn gom vào một kho chung thì gom bên đó.

### 5.2 Họ nhà Cún (PR #187)

- **Khách tới chơi theo lịch cố định**, ví dụ một người trong Họ nhà Cún ghé nhà Chip dịp Tết, Mùa Giáng Sinh, sinh nhật Game9K. Lịch công bố trước, ai cũng gặp, không ngẫu nhiên, không "khách hiếm".
- Sổ tay ghi "Hôm nay bác … tới chơi". Gia phả xem ở trang của PR #187, Nuôi Chip chỉ đặt link.

### 5.3 Nhóm Gia đình: một Chip chung hay mỗi người một Chip

| | **A. Một Chip chung cho cả nhà** (khuyến nghị cho nhóm `FAMILY`) | **B. Mỗi người một Chip** |
| --- | --- | --- |
| Hợp với | Bố mẹ chơi cùng con, đúng tinh thần "chung tay chăm sóc" | Người chơi một mình, nhóm bạn |
| Chip lớn theo | Hành trình **của nhóm** (tàu nhóm, `JourneyStage.groupId`) | Hành trình cá nhân |
| Việc nhỏ | Ai cũng làm được. Sổ tay ghi "Bố cho ăn, Minh chơi đùa". **Không ghi giờ**, không xếp ai chăm nhiều hơn (luật "không ai thấy giờ chơi của người khác"). | Như mục 2 |
| Cần DB mới? | Không (mục 7) | Không |

Đề xuất mặc định:

- **Nhóm Gia đình** có một Chip chung. Người không ở nhóm gia đình nào có Chip riêng.
- **Nhóm bạn** không có Chip chung, vì đã có hành tinh nhóm.
- Người ở nhóm gia đình vẫn có Chip riêng ở hồ sơ, nhưng trang Nhà của Chip mở Chip chung trước.
- Nút chuyển "Một Chip chung / Mỗi người một Chip" trong bản phác 2 là **giai đoạn 3** và cần một cột DB (mục 7.3).

## 6. Nơi Chip hiện, nơi Chip không hiện

| Nơi | Hiện gì | Ghi chú bố cục |
| --- | --- | --- |
| **Trang chủ: góc Chip** | Thẻ nhỏ: ảnh Chip, một câu, nhãn tâm trạng, % đóng tàu, nút "Cho ăn" và "Nhà của Chip" | Điện thoại: **sau hàng game đầu tiên**, không bao giờ trên cùng (P2). Máy tính: cột phụ, trên thẻ thử thách ngày. Có thể gộp với thẻ Hành trình của PR #187 thành một thẻ. |
| **Trang "Nhà của Chip"** (`/chip/home`, đã duyệt 19/12/2026) | Vườn nhà Chip, việc nhỏ, lớn lên, gia đình, sổ tay, đồ của Chip, nút "▶ Chơi game cùng Chip" | Bố cục cột chính + cột phụ 24rem theo skill `game9k-screen-space`. Nút chơi game ở màn đầu điện thoại. |
| **Hồ sơ** | Ảnh Chip đúng dáng hiện tại, trò đã học | Một ô nhỏ. Hồ sơ riêng tư mặc định (A7). |
| **Màn kết quả của chip-kit** | Chỉ đổi tư thế theo `chipMood()`: hào hứng khi phá kỷ lục, buồn ngủ khi đã chơi lâu | Thuộc phiên chip-kit. Nuôi Chip không thêm nút hay việc nhỏ vào đây. |
| **Lúc đang chơi game** (`/play/*`, khung game, toàn màn hình) | **Không hiện gì** | "Lúc chơi chỉ thấy game." |
| Thông báo đẩy, email, popup | **Không có** | Mục 7 của luật cứng. |

## 7. Luật cứng

1. **Chip không bao giờ chết, ốm, gầy đi, bẩn, bỏ nhà đi hay giận.** Không có trạng thái xấu dần theo thời gian.
2. **Không làm người chơi áy náy.** Cấm các câu kiểu "Chip buồn vì bạn không vào", "Chip nhớ bạn", "Chip đói lắm rồi", "Đừng bỏ Chip". Kiểm bằng danh sách cụm từ cấm trong test chữ (như `tools/i18n/check-page-copy.mjs`).
3. **Vắng vài ngày thì Chip chỉ ngủ.** Quay lại được chào vui và nhận một quà nhỏ theo thứ tự cố định.
4. **Không có thông báo đẩy về Chip.** Không "Chip đói", không "Chip đang chờ bạn". Lời nhắc 19:00 hiện có vẫn chỉ nói mục tiêu nhỏ và phần thưởng (`src/lib/push/rules.ts`). Nếu muốn có mặt Chip trên lời nhắc đó thì chỉ là ảnh, không phải lời Chip than.
5. **Không bán gì bằng tiền thật.** Không đồ ăn, không vật phẩm, không tăng tốc lớn. Không hộp quà ngẫu nhiên, không gacha, không tỉ lệ rơi, không "món hiếm" (luật A2, A5).
6. **Không đếm ngược ép quay lại.** Không "còn 3 giờ để cho Chip ăn". Không chuỗi ngày chăm Chip: huy hiệu "Bạn thân" tính 7 ngày bất kỳ.
7. **Tôn trọng giới hạn giờ chơi của người dưới 18** (Nghị định 147/2024: 60 phút mỗi game, 180 phút mỗi ngày, đã có ở `use-time-guard.ts`):
   - Khi hết giờ, Chip **đi ngủ** và việc nhỏ cũng nghỉ: "Hôm nay mình chơi đủ rồi. Chip đi ngủ đây, mai gặp nhé!"
   - Khi còn 10 phút, Chip **buồn ngủ** và nhắc nghỉ ở màn kết quả.
   - Người dưới 18 không có việc nhỏ từ 22:00 tới 06:00, giống luật thông báo.
8. **Chip nhắc nghỉ, không nhắc chơi.** Chip được nói "nghỉ chút nhé", không được nói "chơi thêm lượt nữa đi". Nút "▶ Chơi game cùng Chip" là lời mời người chơi tự bấm, không tự chạy game.
9. **Ẩn được Chip.** Góc Chip có nút "Ẩn" (lưu trên máy). Ẩn rồi thì trang chủ chỉ còn game. Không hỏi lại.
10. **Không thưởng cho hành vi hại sức khoẻ** (học Pokémon Sleep). Không có gì đặc biệt khi chăm Chip lúc nửa đêm hay chơi thật lâu.
11. **Dữ liệu:** không gửi gì ra ngoài. Không đưa tâm trạng Chip hay việc nhỏ cho Clarity hoặc mô hình AI. Sổ tay gia đình chỉ thành viên gia đình thấy.
12. Luật nội dung file 02 vẫn giữ: Chip là cáo đỏ Trái Đất thật, không phép thuật, không lửa ma, không chuyện kỳ bí (A8).

## 8. Mô hình dữ liệu

### 8.1 Trên máy: IndexedDB và outbox hiện có

- **Không thêm object store, không tăng `DB_VERSION`.** Dùng store `meta` sẵn có, khoá `chipCare:<playerId>`:

```ts
interface ChipCareMeta {
  lastSeenAt: string;              // ISO, cập nhật khi mở trang
  sleptAt: string | null;          // lần cuối đưa đi ngủ
  doneOn: Partial<Record<CareAction, string>>; // việc nhỏ → ngày VN đã làm
  careDays: string[];              // tối đa 7 ngày khác nhau (huy hiệu "Bạn thân")
  giftIndex: number;               // quà tiếp theo trong danh sách cố định
  hidden?: boolean;                // đã bấm "Ẩn Chip"
}
type CareAction = 'feed' | 'pet' | 'sleep' | 'snow' | 'play' | 'photo';
```

- Mỗi việc nhỏ ghi **một sự kiện `track`** vào outbox, cùng một giao dịch IndexedDB với `meta`, như cách `recordEvent` làm cho lượt chơi: `{ kind: 'track', name: 'chip_care', props: { action: 'feed', food: 'chestnut' } }`. Tên và props đã hợp với `syncEventSchema` (`^[a-z][a-z0-9_]{1,39}$`, props ≤ 1.500 ký tự). Máy chủ nhận vào bảng `TrackEvent` sẵn có.
- Tâm trạng **không lưu**: luôn tính bằng `chipMood()` từ `meta`, `LocalDay`, `PlayClock`, `use-time-guard` và `ProgressSnapshot`.
- Dáng và trò lấy từ `ProgressSnapshot.level` và Hành trình đã có.

### 8.2 Trên máy chủ: không cần bảng mới cho giai đoạn 1–2

| Cần | Lấy từ |
| --- | --- |
| Việc nhỏ của từng người | `TrackEvent` với `name = 'chip_care'`, đã có chỉ mục `idx_track_event_name_day`, `idx_track_event_player_time` |
| Chip chung của gia đình: "Hôm nay Bố cho ăn" | Đọc `TrackEvent` hôm nay của các thành viên `FriendGroupMember` trong nhóm `kind = 'FAMILY'`. Chỉ trả về **tên việc và biệt danh**, không trả giờ. |
| Chip lớn theo nhóm | `JourneyStage` có `groupId` (đã có) |
| Cấp bậc | `PlayerProgress` / `levelForXp` (đã có) |
| Huy hiệu "Bạn thân của Chip" | Đếm ngày khác nhau có `chip_care` trong `TrackEvent`. Thêm một trường vào `ProgressSnapshot.stats`, giống `christmas2026Days`. |

→ **PR này không có migration, không có SQL.** Không đụng Supabase.

### 8.3 Chỉ khi chủ dự án duyệt giai đoạn 3

Nút "Mỗi người một Chip" trong nhóm gia đình và **đặt tên riêng cho Chip** cần lưu một lựa chọn trên máy chủ. Bản nháp, **chưa tạo file migration, chưa chạy**:

```sql
-- prisma/migrations/<timestamp>_nuoi_chip/migration.sql (bản nháp, giai đoạn 3)
ALTER TABLE "FriendGroup"
  ADD COLUMN "chipMode" VARCHAR(6) NOT NULL DEFAULT 'SHARED'
    CHECK ("chipMode" IN ('SHARED', 'EACH'));
ALTER TABLE "Player"
  ADD COLUMN "chipName" VARCHAR(24);
```

Nếu được duyệt thì:

1. Gom vào **một** migration.
2. Viết `tools/db-test/nuoi_chip.test.sql`, kiểm `CHECK` và giá trị mặc định.
3. Chạy `npm run test:db` trên PGlite.
4. Phiên PM xin duyệt rồi mới áp lên Supabase.
5. Tên riêng do trẻ em đặt phải qua bộ lọc từ (như `talk-filter.ts`) và không hiện công khai.

## 9. Chi phí và cách đo

### 9.1 Theo giai đoạn

Một "ngày công" ở đây là một phiên Claude làm cả mã, test, 12 ngôn ngữ, chụp màn hình và PR.

| Giai đoạn | Gồm | Ngày công | JS thêm (gzip) | SQL |
| --- | --- | --- | --- | --- |
| **0 (PR này)** | Nghiên cứu, đề xuất, 3 bản phác | — | 0 | Không |
| **1. Chip nhỏ** | `src/lib/chip/care.ts` (`chipMood`, `ChipCareMeta`, ghi outbox) + test; góc Chip trang chủ; trang Nhà của Chip với 3 việc nhỏ (cho ăn, vuốt ve, đi ngủ); chào lại sau vắng; nút Ẩn; nối giới hạn giờ; câu chữ 12 ngôn ngữ | 4–5 | Góc Chip ≤ 3 KB (tâm trạng tính trên máy, ảnh SVG 5–7 KB tải cùng thẻ); trang Nhà ≤ 15 KB | Không |
| **2. Chip của nhà mình** | Chip chung cho nhóm Gia đình (API đọc `TrackEvent`); sổ tay; quà khi quay lại; đồ của Chip (nối Garage); ô Chip trên hồ sơ; huy hiệu "Bạn thân"; `chipMood()` cho màn kết quả chip-kit | 3–4 | ≤ 5 KB | Không |
| **3. Tuỳ chọn** | Tắm tuyết, chơi đùa, chụp ảnh; khách Họ nhà Cún theo lịch; vẽ thêm dáng Chip nhỏ, Chip lớn, Hoa tiêu; xét Rive (tải lười, ~0,4 MB WASM, chỉ ở trang Nhà); nút "Mỗi người một Chip", tên riêng | 5–8 (chưa tính vẽ) | Rive: chỉ trang Nhà, tải khi bấm | Có (mục 8.3), chờ duyệt |

### 9.2 Đo thành công lành mạnh

**Không đo bằng thời gian dính màn hình.** Không có mục tiêu "phút ở trang Nhà của Chip".

| Chỉ số | Mục tiêu | Vì sao |
| --- | --- | --- |
| Tỉ lệ bấm vào game từ trang chủ | **Không giảm** so với trước (rào chắn P2) | Góc Chip không được lấy chỗ của game. |
| Lượt chơi mỗi người mỗi tuần | Tăng hoặc giữ | Chip phải dẫn về game. |
| Tỉ lệ quay lại sau ≥ 3 ngày vắng, rồi chơi ít nhất một lượt | Tăng | Lời chào không áp lực có tác dụng. |
| Thời gian trung vị ở trang Nhà mỗi ngày | **≤ 1 phút** (trần, không phải đích) | Vượt 2 phút thì bớt việc nhỏ đi. |
| Người dưới 18 chạm giới hạn ngày | **Không tăng** | Chip không kéo trẻ chơi lâu hơn. |
| Tỉ lệ bấm "Ẩn Chip" | Theo dõi; > 15% thì xem lại | Người chơi không thích thì phải biết. |
| Góp ý của phụ huynh trong nhóm Gia đình (`Feedback`) | Không có phàn nàn về áp lực hay áy náy | Đo bằng câu chữ, không bằng số. |

Đo bằng `TrackEvent` và số liệu lượt chơi đã có. Không dùng Clarity cho trẻ em (A7).

## 10. Khuyến nghị: làm nhỏ

**Làm giai đoạn 1 ("Chip nhỏ") sau khi PR #187 được duyệt. Đo 2 tuần rồi mới quyết giai đoạn 2. Giai đoạn 3 để sau.**

Lý do:

- **Nên làm**, vì Chip đã có hình, tính cách và câu chuyện (PR #187). "Nuôi" là cách tự nhiên để người chơi thấy XP của mình thành một thứ dễ thương. Lại gần như không cần hạ tầng mới: không bảng, không migration, không thư viện.
- **Nên làm nhỏ**, vì:
  - Game9K là cổng game (P1, P2). Một hệ nuôi thú lớn dễ biến thành "app thứ hai" chen vào việc chọn game.
  - Rủi ro lớn nhất là quan hệ một chiều với nhân vật, đúng thứ Radesky (2022) cảnh báo ở app trẻ em. Bản nhỏ dễ kiểm câu chữ hơn.
  - Ba việc nhỏ và một góc trang chủ đủ để đo xem người chơi có thích không.
- **Chưa nên làm hết ngay**, vì:
  - Dáng lớn lên cần vẽ thêm.
  - Gia đình cần phần vật phẩm và chip-kit ổn định trước.
  - Rive tốn 0,4–1 MB WASM, chỉ đáng khi bản nhỏ chứng minh được giá trị.

## 11. Quyết định của chủ dự án (19/12/2026)

> Chủ dự án (nguyên văn): "ok cả 6. Trang Nhà của Chip đặt ở /chip/nha: nên nhưng sửa tất cả các link đều phải tiếng English cho đồng bộ SEO quốc tế."

| # | Câu hỏi | Quyết định |
| --- | --- | --- |
| 1 | Làm nhỏ giai đoạn 1 sau khi duyệt hình Chip ở PR #187? | **Đồng ý.** |
| 2 | Nhóm Gia đình mặc định một Chip chung? | **Đồng ý.** Xem lưu ý dưới bảng về chỗ nối với "mỗi điện thoại một Chip" (mục 12.1). |
| 3 | Việc nhỏ (cho ăn, vuốt ve…) không cộng XP? | **Đồng ý: không cộng XP.** |
| 4 | Nhãn "thèm hạt dẻ" thay cho "đói", chỉ hiện trong trang Nhà của Chip? | **Đồng ý.** |
| 5 | Đường dẫn trang Nhà của Chip? | **`/chip/home`.** Chủ dự án chọn trang riêng (không phải thẻ trong `/chip`), và mọi đường dẫn phải là tiếng Anh (skill `game9k-english-urls`). |
| 6 | Gộp góc Chip với thẻ Hành trình "Cùng Chip đóng tàu" (PR #187) thành một thẻ trên trang chủ? | **Đồng ý: một thẻ.** |

**Đường dẫn trong đề xuất (theo `game9k-english-urls`).** Chưa có đường dẫn nào được tạo trong app, nên không cần chuyển hướng 301.

| Bản đầu của đề xuất | Dùng |
| --- | --- |
| `/chip/nha` | `/chip/home` |
| `/c/<mã>` (mở bằng QR Chạm Chip) | `/chip/meet/<code>` |
| (link trong thẻ NFC, thú bông) | `/chip/tag/<code>` |
| `/e/<mã sự kiện>` (QR in ở sự kiện) | `/chip/event/<code>` |
| API | `/api/chip/care`, `/api/chip/meet`, `/api/chip/tag` |

Tên sự kiện outbox (`chip_care`, `chip_meet`, `chip_event`), khoá IndexedDB và tên thư mục `docs/` không phải URL, nên giữ nguyên.

**Lưu ý về quyết định 2.** Sau đó chủ dự án nói thêm "NFC của điện thoại các thành viên trong gia đình, bạn bè, cũng là đại diện cho một cuốn chip". Đề xuất ghép hai ý như sau, **chờ chủ dự án xác nhận** (mục 17, câu 2):

- Cả nhà có **một Chip chung**: lớn lên theo Hành trình của nhóm Gia đình, sống trong vườn chung, lái tàu chung.
- Mỗi điện thoại hiện **"Chip của <tên>"**, là cách Chip chung đi theo từng người: phụ kiện riêng, dùng để Chạm Chip.
- Lớn lên, vườn, tàu và sổ tay vẫn là chung.


---

# Phần II · Chip là người bạn: ba trụ mở rộng (bổ sung 19/12/2026)

> Chủ dự án (nguyên văn): "Nuôi thú ảo cún chip cũng giống như là thú Pokemon Go, nhưng có điểm khác là cún cũng có thể được coi là một con cún vật lý ở ngoài đời thường, có tương tác nữa. Và cún trên trang web cũng có thể sở hữu trí tuệ nhân tạo AI. Vì vậy phiên bản nó mới đặc biệt và có câu chuyện cốt lõi để mọi người chơi game nhưng mà vẫn nhớ đến cún, vẫn tương tác với cún như một người bạn."
>
> Quyết định trụ 2 (nguyên văn): "(a) thú bông Chip có chip NFC hoặc mã QR: OK. Phiên bản phần mềm thì có thể là NFC của điện thoại của các thành viên trong gia đình, bạn bè, cũng là đại diện cho một cuốn chip. Còn phiên bản thú bông vật lý thật thì sẽ ra đời sau."

Nghiên cứu cho phần này: `docs/research/nuoi-thu-ao-chip.md`, mục 12–14. Vẫn chỉ là tài liệu và bản phác, chưa làm tính năng.

## 12. Câu chuyện cốt lõi

> **Chip là chú cáo nhỏ của Họ nhà Cún, sống ở Trái Đất.** Mỗi người chơi mang theo một Chip trong điện thoại của mình. Bạn chơi game, Chip lớn lên, cả nhà cùng góp sức đóng con tàu và bay qua 10 chặng của Hệ Mặt Trời. Ngoài đời, khi bạn gặp bà, gặp bạn thân, hai bạn chạm điện thoại để hai chú Chip chào nhau. Chip không giữ bạn lại màn hình: chơi đủ thì Chip ngáp, bảo bạn đi uống nước, ra sân vận động, gọi cho người thân. Nhớ Chip là nhớ những người mình thương.
>
> *Chơi để hiểu thế giới, sống để thương nhau.*

Bốn sợi nối:

| Sợi | Nối với |
| --- | --- |
| **Hành trình 10 chặng** | Chip lớn theo chặng (mục 4). Chặng mới thì Chip học kỹ năng mới và tàu lắp thêm một món. |
| **Con tàu 9KShip** (tên chủ dự án đã chốt) | Chip lái tàu. Phụ kiện tàu thuộc hệ vật phẩm. |
| **Họ nhà Cún** | Mỗi người trong nhà có một Chip riêng, có thể chọn một **vai** trong Họ nhà Cún (ví dụ Chip của bà là "bà Cún") khi PR #187 chốt gia phả. Chạm điện thoại là "họ hàng gặp nhau". |
| **Người thật** | Chip nhắc nghỉ, vận động, gặp người thân. Mọi phần thưởng "ngoài đời" đều cố định và chỉ đến từ việc **gặp nhau thật**: không GPS, không may rủi. |

### 12.1 Một Chip chung, mỗi điện thoại một "Chip của tôi" (đã duyệt 19/12/2026)

Đã duyệt (mục 11, câu 2): **nhóm Gia đình dùng chung một Chip.** Ý sau của chủ dự án là mỗi điện thoại cũng đại diện cho một Chip. Đề xuất ghép hai ý:

- **Chip chung của nhà:** lớn lên theo Hành trình nhóm, sống trong vườn chung, lái tàu chung. Việc nhỏ của ai cũng chăm cho Chip này. Sổ tay ghi "Bố cho Chip ăn, Minh chơi đùa với Chip".
- **"Chip của <tên>" trên mỗi điện thoại:** là Chip chung đi theo từng người, đeo phụ kiện người đó chọn (từ hệ vật phẩm). Có thể mang một **vai** trong Họ nhà Cún khi PR #187 chốt gia phả. Đây là thứ dùng để Chạm Chip (mục 14).
- **Người không ở nhóm Gia đình nào:** có Chip riêng như mục 2–4.
- **Nhóm bạn:** mỗi người giữ "Chip của tôi", chung hành tinh nhóm như hiện có.
- Cột `FriendGroup.chipMode` trong bản nháp mục 8.3 **không cần nữa**. Chỉ còn `Player.chipName` nếu cho đặt tên.

## 13. Trụ 1 · Chip đi cùng ngoài đời, nhưng không cần GPS

Học **cách làm** của game theo vị trí: ra ngoài, thấy thú ảo trong thế giới thật, gặp người khác. Không chép tên, hình hay cơ chế của Pokémon GO (thương hiệu Nintendo, Niantic và The Pokémon Company): không bắt thú, không bóng, không trạm, không bản đồ thú.

### 13.1 Luật cứng

1. **Không đọc, không lưu vị trí GPS**, kể cả một lần. Không dùng Geolocation API. Không dùng bản đồ vị trí người chơi (MapLibre chỉ được dùng cho bản đồ thiên văn hay bản đồ minh hoạ, không vị trí thật).
2. **Không hiện vị trí người chơi cho ai**, kể cả người nhà.
3. **Không dẫn người chơi tới địa điểm nào.** Không "Chip ở công viên X", không điểm hẹn.
4. **Không có gì cần đi bộ ngoài đường**, nhất là buổi tối. Không thưởng theo số bước hay quãng đường.
5. **AR không chụp, không lưu ảnh** trên máy chủ. Camera do hệ điều hành mở (Quick Look, Scene Viewer), trang web không nhận khung hình.
6. Người dưới 18 vẫn tính giờ chơi như mọi trang Chip (mục 7, luật 7).

### 13.2 Ba cách an toàn

| Cách | Người chơi làm gì | Kỹ thuật | Dữ liệu |
| --- | --- | --- | --- |
| **A. "Chip ở phòng bạn" (AR tại chỗ)** | Ở trang Nhà của Chip, bấm "Xem Chip ở đây". Chip 3D đứng trên bàn, sàn nhà, vẫy tay, làm trò đã học. Có thể chụp ảnh bằng chức năng sẵn của máy, ảnh lưu trong máy người chơi. | `@google/model-viewer` (Apache-2.0), tải lười khi bấm (~143–289 KB + mô hình ~1 MB). iPhone: Quick Look (file USDZ). Android: Scene Viewer hoặc WebXR. | Không. Trang không đụng camera. |
| **B. "Chip ở sự kiện" (mã QR in)** | Ở sự kiện có người lớn tổ chức (trường học, ngày hội, quầy Game9K), quét áp phích có mã QR, nhận một sticker cố định "Đã gặp Chip ở <tên sự kiện>". | Link thường `https://game9k.com/chip/event/<code>`, mở bằng camera có sẵn của máy. Tuỳ chọn: MindAR (MIT) để Chip hiện lên áp phích; thư viện gần như ngừng, chỉ dùng nếu thật cần. | Một `TrackEvent` `chip_event`. Không vị trí. Mã sự kiện do Game9K tạo, có hạn. |
| **C. "Cùng Chip ngắm trời"** | Vào giờ của Hẹn giờ thiên văn (đã có), Chip nhắc nhẹ trong trang "ra cửa sổ nhìn Mặt Trăng" và nhận huy hiệu "Tôi đã ở đó" như hiện nay. | Dùng `src/lib/astro` và AstroPresence sẵn có. | Như hiện có. Không vị trí. |

Không đề xuất AR theo vị trí (AR.js chế độ GPS), bản đồ thú ảo hay điểm hẹn ngoài đường.

## 14. Trụ 2 · Chip trong điện thoại: "Chạm Chip"

### 14.1 Kiểm chứng kỹ thuật (nguồn ở nghiên cứu mục 14.1)

| PM nói | Kết quả |
| --- | --- |
| Web NFC chỉ có trên Chrome Android, Safari iPhone không có | **Đúng.** Chrome Android 89+ (cả Samsung Internet). Không có trên iPhone, Firefox hay máy tính. Còn là thử nghiệm. |
| Chạm hai điện thoại trực tiếp (Android Beam) đã bỏ, web không làm được | **Đúng.** Gỡ hẳn ở Android 14. Web NFC chỉ đọc và ghi **thẻ**. |
| iPhone đọc được thẻ NFC dán sẵn chứa URL ngay ngoài trình duyệt | **Đúng**, từ iPhone XS, máy hiện thông báo để mở link. Không ghi được từ web. |

Thêm một điểm làm cách QR mạnh hơn: **camera có sẵn của iPhone và Android, và cả Zalo, đọc QR và mở link luôn.** Nếu QR chứa link `https://game9k.com/chip/meet/<code>` thì người quét **không cần mở Game9K trước**, không cần thư viện quét trong trang. Nút "Quét" trong trang chỉ là phần thêm: dùng `BarcodeDetector` có sẵn trên Chrome Android; máy khác thì nhắc "mở camera của máy".

### 14.2 Cách chạy được trên mọi máy

| Cách | Chạy trên | Vai trò |
| --- | --- | --- |
| **Mã QR "Chip của tôi"** trên màn hình (cách chính) | Mọi điện thoại có camera | Người A mở mã, người B quét. |
| **Gõ mã 8 ký tự** | Mọi máy, cả máy tính | Khi camera hỏng hay ở xa nhau qua điện thoại. Dùng bảng chữ của mã mời nhóm (không 0/O/1/I/L). |
| **Thẻ NFC dán ốp lưng** (tuỳ chọn) | Ghi: chỉ Chrome Android. Đọc: iPhone XS+ và Android có NFC | Ai có thẻ thì chạm thay cho quét. Thẻ NTAG213 (~0,1–0,5 USD), chứa link Chip riêng không hết hạn, thu hồi được. |

### 14.3 Luồng

```
A mở "Chip của tôi" ─► máy chủ tạo mã CHIPMEET 8 ký tự, sống 5 phút, dùng 1 lần
        │                 (A đồng ý bằng việc tự mở mã)
        ▼
B quét QR bằng camera / Zalo / nút Quét, hoặc gõ mã ─► mở https://game9k.com/chip/meet/<code>
        │
        ├─ mã hết hạn hoặc đã dùng ─► "Mã này hết hạn rồi, nhờ bạn mở mã mới nhé" + lối vào game
        ├─ B là khách hoặc không chung nhóm với A ─► chỉ thấy "một Chip của Game9K" (không tên A)
        │        + "Muốn làm bạn? Nhờ người kia gửi lời mời nhóm" (luồng mời nhóm hiện có)
        └─ A và B chung một nhóm (Gia đình hoặc bạn) ─► "Chào Chip của <biệt danh A>?" [Để sau] [Chào nhau]
                 └─ B bấm "Chào nhau" (B đồng ý) ─► máy chủ đánh dấu mã đã dùng,
                    ghi TrackEvent chip_meet cho cả A và B ─► hai Chip chào nhau trên hai máy
                    (máy A đang mở mã thì hỏi lại mỗi 3 giây, tối đa 5 phút)
```

- **Kết bạn với người mới không đi qua Chạm Chip.** Phải đi qua **mã mời nhóm có sẵn** (`FriendGroupInvite`, mã 8 ký tự, chỉ lưu hash, hết hạn 24 giờ), và người nhận phải bấm vào nhóm. Chạm Chip chỉ cho người **đã cùng nhóm** chào nhau. Vì vậy người lạ quét được mã cũng không thấy tên, không kết nối được.
- **Dùng lại:**
  - sinh QR bằng `src/components/qr-code.tsx` (`qrcode-generator`, MIT, đã có);
  - mã ngắn bằng `ShareLink` có `expiresAt` (`src/lib/share/server.ts`);
  - bảng chữ và cách chuẩn hoá mã lấy từ `src/lib/friends/rules.ts`;
  - kiểm thành viên nhóm bằng `FriendGroupMember`.

### 14.4 Luật an toàn

1. **QR chỉ chứa mã ngắn**, không tên, không mã người chơi, không email. Mã hết hạn sau **5 phút** (CHECK ở máy chủ cho tối đa 10), **dùng một lần**.
2. **Cả hai bên phải đồng ý:** A tự mở mã, B bấm "Chào nhau". Không tự chào khi quét.
3. **Người dưới 18 chỉ chạm Chip với người trong nhóm Gia đình của mình**, hoặc trong nhóm bạn khi phụ huynh trong nhóm Gia đình đã bật "cho phép chơi cùng nhóm bạn" (**mặc định tắt**, đã duyệt). Phải kiểm luật vào nhóm bạn hiện có cho người dưới 18; nếu chưa có cổng này thì thêm khi làm.
4. **Không lưu vị trí, không lưu giờ gặp cho người khác xem.** Sổ tay chỉ ghi "Chip của Minh đã gặp Chip của Bà", không ghi giờ, không ghi nơi.
5. **Phần thưởng cố định, không ngẫu nhiên:** sticker "Gặp Chip của <vai>". Mỗi cặp người nhận một lần, ai gặp cũng có. Không có sticker hiếm, không có bảng xếp hạng số lần gặp.
6. **Giới hạn:** 20 lần mở mã mỗi ngày mỗi người, để mã không thành công cụ dò tìm.
7. **Thẻ NFC:** không chứa gì ngoài link. Chủ thẻ thu hồi được ("Thẻ này mất rồi") và tạo thẻ mới. Người lạ chạm thẻ chỉ thấy trang chung của Chip.

### 14.5 Dữ liệu

- Lần gặp: `TrackEvent` `chip_meet`, **do máy chủ viết** cho cả hai người. Không cần bảng mới.
- Mã ngắn: mở rộng `ShareLink` có sẵn bằng hai loại mới, `CHIPMEET` (QR 5 phút, dùng một lần) và `CHIPTAG` (thẻ NFC, không hết hạn, xoá dòng là thu hồi), cùng kênh `nfc`. **Cần một migration.**
- **Bản nháp SQL đã chạy thử trên PGlite** (84 migration hiện có cộng bản nháp, mọi test cũ và test mới đều qua). Bản nháp nằm ở [`45-nuoi-chip-sql-nhap/`](45-nuoi-chip-sql-nhap/):
  - `cham_chip.migration.sql`: thêm `CHIPMEET`, `CHIPTAG`, kênh `nfc`, CHECK hạn ≤ 10 phút và dùng ≤ 1 lần;
  - `cham_chip.test.sql`.

  Hai file **không** nằm trong `prisma/migrations/`, nên không ai áp nhầm. Khi được duyệt thì chuyển vào đúng chỗ, gom chung với các thay đổi khác của giai đoạn 2 thành một migration, chạy `npm run test:db`. Phiên PM xin duyệt rồi mới áp Supabase.
- Bản phác: [`docs/brand/nuoi-chip/4-cham-chip-390.png`](../brand/nuoi-chip/4-cham-chip-390.png), cả trang `4-cham-chip-390-ca-trang.png`, máy tính `4-cham-chip-1440.png`.

### 14.6 Thú bông Chip ("ra đời sau")

| Mức | Là gì | Chi phí ước lượng | Độ khó | Quyền riêng tư | Luật đồ chơi |
| --- | --- | --- | --- | --- | --- |
| **(a) Thú bông + thẻ NFC + QR** (chủ dự án đã OK, làm sau) | Thẻ NTAG213 khâu trong bụng, QR in trên nhãn vải. Chạm hoặc quét thì mở trang Chip bông, nhận **một phụ kiện cố định** ("khăn Chip bông"). Một thú bông kích hoạt cho một tài khoản, phụ huynh bấm kích hoạt. | Thẻ 0,1–0,5 USD. Thú bông: chờ báo giá xưởng; thêm chi phí thử nghiệm hợp quy. | Thấp (không mạch, không pin) | **Rất thấp:** không micro, không camera, không pin, thẻ chỉ chứa link | QCVN 3:2019/BKHCN (công bố hợp quy). Bán ra EU thì theo (EU) 2025/2509. |
| (b) Thú bông có loa hoặc đèn, chạy pin, theo kịch bản, không micro | Bấm tay thì Chip nói câu soạn sẵn hay sáng đèn | Thêm mạch (ví dụ ESP32 với ESP-IDF Apache-2.0), loa, pin; giá chờ báo | Vừa | Thấp nếu không kết nối mạng | QCVN 3:2019 cộng an toàn pin và điện. Có Bluetooth hay Wi-Fi thì thêm quy định vô tuyến (EU RED an ninh mạng từ 08/2025). |
| (c) Robot hay đồ chơi thông minh có micro, nối mạng | Nghe và trò chuyện | Cao | Cao | **Rất cao:** micro trong phòng trẻ. CloudPets lộ 2,2 triệu đoạn ghi âm; Đức cấm My Friend Cayla như thiết bị nghe lén. | Luật 91/2025/QH15 (dữ liệu trẻ từ 7 tuổi cần trẻ và cha mẹ đồng ý), COPPA, GDPR-K, RED, Toy Regulation 2025/2509 |

**Khuyến nghị: chỉ mức (a)**, và chỉ sau khi Chạm Chip trên điện thoại chạy ổn: thú bông dùng đúng loại link `CHIPTAG`. Mức (c) không làm, vì trái tinh thần "không thu dữ liệu trẻ em".

## 15. Trụ 3 · Chip có AI, trò chuyện như một người bạn

**Nối vào "Hỏi Chip" đã có (tài liệu 39), không làm hệ mới.** Hỏi Chip đã có sẵn những thứ cần:

- cổng tuổi ở máy chủ (`aiAllowedFor`, `src/lib/search/ai-gate.ts`);
- câu soạn sẵn chạy trên máy cho trẻ em và khách (`src/lib/chip/talk.ts`);
- lớp AI cho người lớn (`talk-ai.ts`) với bộ lọc vào và ra (`talk-filter.ts`);
- máy chủ không lưu lời hỏi đáp;
- công tắc tắt cho phụ huynh ở `/family`.

Trụ 3 chỉ **mở rộng chủ đề** từ "hỏi về game" sang "trò chuyện với Chip", và thêm trí nhớ ngắn cho người lớn.

### 15.1 Ai nói chuyện với Chip bằng gì

| Ai | Cách trò chuyện | Gửi ra ngoài? | Trí nhớ |
| --- | --- | --- | --- |
| Trẻ em dưới 18, khách, tài khoản chưa khai năm sinh | **Bấm câu chọn sẵn**, Chip trả lời bằng kịch bản ngay trên máy. Có thêm chủ đề "Hôm nay của mình": chọn "vui / mệt / buồn", Chip đáp bằng câu soạn sẵn và gợi ý nghỉ, vận động, kể với bố mẹ. | **Không** | Không. Chỉ tâm trạng Chip của mục 3. |
| Người lớn (đăng nhập, khai năm sinh từ 18 tuổi), khi bật `CHIP_TALK=ai` | Câu chọn sẵn cộng ô gõ chữ (200 ký tự). Máy chủ xét tuổi **mỗi lượt**. | Chỉ câu hỏi đã qua bộ lọc vào, cùng một tóm tắt ngắn do người lớn tự cho phép. Không tên, email, mã người chơi. | Tùy chọn, mặc định **tắt**: tóm tắt cuộn ~200 token cộng tối đa 8 điều "Chip nhớ giúp bạn" (ví dụ "mình thích game giải đố"). Lưu trên máy (IndexedDB). Nút "Chip quên hết". |

Mô hình AI chạy trên máy (WebLLM, transformers.js) **không dùng**:

- tải 0,4–1,6 GB;
- cần WebGPU, mà nhiều máy Android tầm trung và trình duyệt Zalo/Facebook chưa có;
- mô hình nhỏ nói tiếng Việt kém (nghiên cứu mục 12.2).

Kịch bản soạn sẵn an toàn hơn cho trẻ: phụ huynh xem trước được mọi câu (đã có ở `/family`).

### 15.2 Nguyên tắc bạn đồng hành AI (ghi vào prompt, bộ lọc ra và test)

1. **Chip luôn nói thật mình là nhân vật AI của Game9K.** Câu đầu mỗi phiên và cứ 3 giờ nhắc lại (theo SB 243 và luật New York). Không giả làm sinh vật sống, không nói "mình là cún thật", không nói mình có cảm xúc thật.
   - Đây là chỗ **khác** câu chuyện nuôi Chip: trong vườn, Chip "đói", "buồn ngủ" là vai diễn của nhân vật hoạt hình. Khi trò chuyện bằng AI, Chip nói rõ "mình là nhân vật AI".
   - Câu "Chip là ai?" đang ghi "robot hành tinh" phải sửa thành "chú cáo hoa tiêu, một nhân vật AI của Game9K" khi PR #187 được duyệt.
2. **Không yêu đương, không gợi cảm**, kể cả khi người lớn yêu cầu. Bộ lọc ra đã chặn "i love you", "nhớ cậu lắm"; thêm các cụm "người yêu", "hẹn hò", "em yêu".
3. **Không khuyến khích phụ thuộc cảm xúc.** Chip không nói "chỉ có mình hiểu bạn", "đừng đi". Khi người dùng nói chuyện buồn hay cô đơn, Chip gợi ý **gọi một người thân, rủ bạn chơi cùng** (nút "▶ Chơi cùng bạn" có sẵn), ra ngoài đi bộ.
4. **Có quy trình khi gặp dấu hiệu tự hại.** Bộ lọc vào nhận các cụm về tự hại, tự tử, bị bạo hành. Khi gặp: dừng AI, hiện câu soạn sẵn kèm số hỗ trợ.
   - Tổng đài 111 (bảo vệ trẻ em, miễn phí).
   - Cho người lớn, số đường dây cần **xác minh trước khi làm**.
   - Công bố quy trình ở `/about` và trang phụ huynh.
5. **Không thu thập chuyện riêng tư.** Giữ bộ lọc vào (tên, trường, địa chỉ, SĐT, ảnh). Trí nhớ chỉ chứa điều người dùng **tự bấm** "nhớ giúp mình", không tự rút từ hội thoại.
6. **Xoá được.**
   - "Chip quên hết" xoá tóm tắt và các điều đã nhớ trên máy, ngay lập tức.
   - Máy chủ không lưu nội dung (như hiện nay), nên không có gì để xoá ở đó.
   - Đăng xuất trên máy dùng chung thì xoá luôn.
7. **Giới hạn lượt:** 20 lượt AI mỗi ngày mỗi người lớn, cộng giới hạn theo IP đã có (20 lượt / 10 phút). Hết lượt thì Chip nói "Hôm nay mình nói nhiều rồi, mai nói tiếp nhé" và gợi ý chơi game hoặc gọi người thân. Không bán thêm lượt.
8. **Không thông báo đẩy** kiểu "Chip nhớ bạn", "Chip có chuyện muốn kể". Chip chỉ nói khi người dùng mở.
9. **Không dùng hội thoại để huấn luyện hay quảng cáo.** Chọn nhà cung cấp AI có chế độ không lưu, không huấn luyện (ghi trong chính sách quyền riêng tư).
10. **Kiểm tuổi:** chủ dự án quyết (19/12/2026) **tạm giữ năm sinh tự khai**, kiểm chặt hơn để sau. Khi làm bước chặt hơn, ví dụ: tài khoản đã khai năm sinh ít nhất 7 ngày và không có vai "con" trong nhóm Gia đình.

### 15.3 Chi phí và rủi ro

- **Chi phí làm:** 3–4 ngày công: mở rộng chủ đề kịch bản, trí nhớ trên máy, giới hạn lượt ngày, quy trình tự hại, test câu chữ 12 ngôn ngữ.
- **Chi phí chạy:** theo số lượt AI. Với 20 lượt mỗi người lớn mỗi ngày và câu trả lời ≤ 280 ký tự thì nhỏ. Cần chủ dự án xem bảng giá Groq/Claude hiện tại.
- **Rủi ro chính:**
  - người lớn giả tuổi để trẻ dùng;
  - AI trả lời sai về sức khoẻ hay tâm lý;
  - người dùng gắn bó quá mức.

  Giảm bằng các nguyên tắc 1–10 và chỉ số "lượt AI trung vị mỗi người lớn mỗi ngày". Nếu số này tăng đều qua nhiều tuần thì xem lại, không coi đó là thành công.

## 16. Lộ trình bốn giai đoạn (thay mục 9.1 và 10)

"Ngày công" như mục 9.1. Mỗi giai đoạn chỉ bắt đầu khi giai đoạn trước đã đo được ít nhất 2 tuần, và các chỉ số lành mạnh ở mục 9.2 không xấu đi.

| Giai đoạn | Gồm | Ngày công | Chi phí khác | SQL | Rủi ro chính | Chủ dự án cần quyết |
| --- | --- | --- | --- | --- | --- | --- |
| **1 · Chip trên web** (làm ngay được) | Mục 2–8:<br>• `chipMood`, góc Chip trang chủ, trang Nhà của Chip với 3 việc nhỏ, chào lại sau vắng, nút Ẩn, nối giới hạn giờ (cũ 1).<br>• Vườn chung của nhà, sổ tay, nối Garage, ô Chip trên hồ sơ, `chipMood()` cho màn kết quả chip-kit (cũ 2).<br>• Chip nhắc nghỉ, uống nước, vận động khi đã chơi lâu, bằng câu soạn sẵn. | 7–9 (làm hai đợt 4–5 và 3–4) | Không | **Không** | Góc Chip chen kệ game (rào chắn: tỉ lệ bấm vào game không giảm). Câu chữ gây áy náy (test cụm từ cấm). | Duyệt hình Chip (PR #187). Đã duyệt: `/chip/home`, gộp thẻ trang chủ, không cộng XP (mục 11). |
| **2 · Chip trong điện thoại** | Mục 14: "Chip của tôi" có QR và mã gõ, trang `/chip/meet/<code>`, chào nhau trong nhóm, sticker cố định, nút Quét (`BarcodeDetector` trên Chrome Android), ghi thẻ NFC trên Chrome Android, cổng người dưới 18. | 5–7 | Thẻ NFC nếu Game9K tặng ở sự kiện (0,1–0,5 USD một thẻ) | **Có**, một migration (`ShareLink` thêm `CHIPMEET`, `CHIPTAG`, kênh `nfc`). Bản nháp đã qua PGlite. | Người lạ dùng mã để dò người khác (chặn: mã không có tên, chỉ người cùng nhóm thấy nhau). Trẻ kết nối ngoài gia đình (chặn: cổng phụ huynh). | Có làm thẻ NFC hay chỉ QR. Cho người dưới 18 chạm Chip với nhóm bạn khi phụ huynh bật? Duyệt SQL. |
| **3 · Chip có AI cho người lớn** | Mục 15: mở rộng Hỏi Chip sang trò chuyện, trí nhớ trên máy (mặc định tắt), "Chip quên hết", 20 lượt mỗi ngày, quy trình tự hại, nhắc "mình là AI" đầu phiên và mỗi 3 giờ. Trẻ em: thêm chủ đề kịch bản "Hôm nay của mình". | 3–4 | Phí API Groq/Claude theo lượt (nhỏ với 20 lượt mỗi người lớn mỗi ngày; xem bảng giá hiện tại) | Không | Giả tuổi, AI nói sai về tâm lý, gắn bó quá mức | Cách kiểm tuổi chắc hơn năm sinh tự khai. Số đường dây hỗ trợ cho người lớn. Nhà cung cấp AI không lưu dữ liệu. |
| **4 · AR "Chip ở phòng bạn"** | Mục 13: model-viewer tải lười trên trang Nhà, Chip 3D làm trò đã học; QR sự kiện có sticker; nhắc "Cùng Chip ngắm trời" theo Hẹn giờ thiên văn. | 4–6 | **Dựng mô hình 3D Chip** (GLB + USDZ, có hoạt hình vẫy tay, nhảy): chờ báo giá. Bản 2D SVG hiện có không dùng cho AR được. | Không (sticker sự kiện đi qua `TrackEvent`) | Nặng trang (chặn: chỉ tải khi bấm). Rủi ro an toàn ngoài đời gần như không có vì không GPS. | Có thuê dựng 3D không. Có làm quầy QR ở trường, sự kiện không. |
| *Sau · Thú bông Chip mức (a)* | Mục 14.6 | 1–2 (trang kích hoạt dùng lại `CHIPTAG`) | Xưởng may, thẻ NTAG213, công bố hợp quy QCVN 3:2019 | Không thêm | Chất lượng và an toàn đồ chơi, kênh bán (không bán gói kèm vật phẩm ngẫu nhiên) | Khi nào làm, bán hay tặng, giá |

### 16.1 Khuyến nghị cuối (thay mục 10)

**Làm, nhưng làm nhỏ và lần lượt.**

- **Giai đoạn 1 nên làm ngay** sau khi duyệt hình Chip. Rẻ, không SQL, nối được mọi trụ sau.
- **Giai đoạn 2 đáng làm thứ hai.** Nó biến "nhớ Chip" thành "gặp người thân", đúng tinh thần "sống để thương nhau". Cách QR chạy trên mọi máy, và hầu hết hạ tầng đã có (mã mời, QR, ShareLink).
- **Giai đoạn 3 chỉ cho người lớn.** Đây là trụ rủi ro nhất: các vụ Character.AI và Replika, Common Sense Media khuyên không cho người dưới 18. Hỏi Chip đã có nền móng tốt, nên phần thêm nhỏ.
- **Giai đoạn 4 để cuối.** Cần mô hình 3D, và giá trị chỉ là "dễ thương" chứ không đổi cách chơi.
- **Thú bông mức (a)** khi giai đoạn 2 đã chạy ổn.

## 17. Quyết định của chủ dự án cho phần II (19/12/2026)

> Chủ dự án (nguyên văn): "Đồng ý tất cả" (cho mục 17, theo đề xuất phiên PM gửi kèm).

| # | Câu hỏi | Quyết định |
| --- | --- | --- |
| 1 | Câu chuyện cốt lõi, tên tàu | **Giữ như mục 12. Tên tàu 9KShip.** |
| 2 | Ghép "một Chip chung" với "mỗi điện thoại một Chip" | **Đồng ý phương án ghép (mục 12.1):** cả nhà nuôi chung một Chip (lớn lên, vườn, tàu, sổ tay). Mỗi điện thoại hiện "Chip của <tên>" với phụ kiện riêng, dùng để Chạm Chip. |
| 3 | GPS và bản đồ | **Không dùng GPS, không bản đồ.** |
| 4 | Phạm vi Chạm Chip, thẻ NFC | **Chỉ giữa người cùng nhóm. Làm QR trước. Thẻ NFC dán ốp lưng để sau.** (Bản nháp SQL vẫn giữ loại `CHIPTAG`. Khi gom migration giai đoạn 2 có thể bỏ ra, để thêm lúc làm NFC.) |
| 5 | Người dưới 18 | **Mặc định chỉ Chạm Chip trong nhóm Gia đình. Chạm trong nhóm bạn cần phụ huynh bật cho phép; mặc định tắt.** |
| 6 | Kiểm tuổi người lớn, trí nhớ AI | **Tạm giữ năm sinh tự khai; kiểm tuổi chặt hơn để sau. Trí nhớ AI mặc định tắt.** |
| 7 | Thuê dựng mô hình 3D Chip | **Quyết khi tới giai đoạn 4 (AR).** |
| 8 | Pháp lý (Luật 91/2025/QH15, NĐ 356/2025 thay NĐ 13/2023) | **Phiên PM giao một phiên riêng cập nhật.** Tài liệu này không sửa phần đó. |

**Bước tiếp theo:** giai đoạn 1 ("Chip trên web", mục 16) giao sau khi PR #187 (hình Chip) được duyệt.

## 18. Giai đoạn 1, đợt 1: đã làm (19/12/2026)

PR #187 (hình Chip) đã merge, nên phiên này làm **đợt 1 của giai đoạn 1** ("Chip nhỏ"). **Không có SQL, không có migration**: mọi thứ nằm trên máy (IndexedDB) và outbox `track` có sẵn.

| Phần | Tệp | Ghi chú |
| --- | --- | --- |
| Lõi luật (thuần, có test) | `src/lib/chip/care.ts` | `chipMood` (7 nhãn theo thứ tự mục 3.1), `applyCare` (một lần mỗi ngày Việt Nam), `visit` (vắng ≥ 2 ngày → chào lại + **một** quà theo danh sách cố định), `limitState` (người dưới 18), `growthFor`, `tricksKnown`, `careEvent`. |
| Lưu trên máy | `src/lib/chip/use-chip-care.ts` | Store `meta`, khoá `chipCare:<playerId>`. Việc nhỏ được tính ghi một `track` `chip_care` vào outbox, **không cộng XP**. Không có IndexedDB thì giữ trong bộ nhớ. |
| Trang `/chip/home` | `src/app/chip/home/` | Vườn có Chip và 9KShip (ban đêm đổi nền), nhãn tâm trạng, một câu, 3 việc nhỏ (cho ăn 3 món, vuốt ve 4 lần vuốt hoặc nút "Vuốt", đi ngủ khi Chip buồn ngủ), nút "▶ Chơi game cùng Chip" (`/play/random`), Chip lớn lên theo chặng, 9 trò theo cấp bậc, quà Chip làm, "Bạn thân của Chip" (7 ngày bất kỳ), nút ẩn/hiện Chip trên trang chủ, lời hứa "không bao giờ đói lả, ốm hay bỏ đi". |
| Thẻ trang chủ (quyết định 6) | `src/components/journey/hub/home-card.tsx` | Góc Chip nằm **trong** thẻ Hành trình: điện thoại thành một hàng dưới, máy tính thành cột phải. Chip ở đây không bao giờ "thèm hạt dẻ". Nút ✕ ẩn Chip trên máy đó; thẻ trở lại như cũ. |
| Chữ | `src/app/chip/home/copy.ts` + `copy-locales/` (10 ngôn ngữ), `tools/i18n/batches/nuoi-chip.json` (SEO và thẻ trang chủ, 12 ngôn ngữ) | `node --import tsx tools/i18n/check-page-copy.mjs chip/home`: khớp. |
| Ảnh Chip | `public/brand/chip-fox/chip-{wave,cheer,think,point,sleep}.svg`, `ship-9kship.svg` | Chép từ bộ hình PR #187, tên tiếng Anh. Mỗi ảnh 2–6 kB. |
| SEO | `src/lib/seo/pages.ts`, `sitemap.ts` | `chipHome` → `/chip/home`. |
| Test | `tests/player/nuoi-chip.test.ts` (12 test), `tests/player/english-urls.test.ts` (thêm từ), `tests/mobile/helpers.mjs` (thêm `/chip/home`) | Có test chặn câu gây áy náy, giục chơi hay bán hàng, và câu dài quá 20 chữ. |
| Ngân sách JS | `tools/perf/budget.mjs` | `/chip/home` 163,0 / 175 kB. Trang chủ 184,1 / 190 kB, không đổi vì thẻ tải sau trang. |

Đã chạy: `tsc`, `lint`, `test:player` (706/706), `test:db`, `next build`, `perf:budget`, `test:mobile` (116/116, có `/chip/home`).

| 390×844 | 1440×900 |
| --- | --- |
| ![Nhà của Chip ban đêm, Chip buồn ngủ](anh/45-chip-home-390.webp) | ![Nhà của Chip trên máy tính](anh/45-chip-home-1440.webp) |
| ![Chọn món cho Chip ăn](anh/45-chip-feed-390.webp) | ![Thẻ trang chủ có góc Chip](anh/45-home-card-1440.webp) |
| ![Chip chào lại sau 7 ngày, tặng khăn](anh/45-chip-welcome-390.webp) | ![Thẻ trang chủ trên điện thoại](anh/45-home-card-390.webp) |

Ảnh chụp trên bản build chạy ở máy, các API cần database được giả lập (Hành trình chặng 1, 12%). Ảnh ban đêm là vì lúc chụp đã sau 21:00 giờ Việt Nam.

### 18.1 Chưa làm ở đợt 1 (cập nhật: phần lớn đã làm ở đợt 2, mục 19; nút Hỏi Chip đã thành hình cáo ở PR #198; thẻ trang chủ cho người mới vẫn chưa làm)

- **Vườn chung và một Chip chung cho nhóm Gia đình** (quyết định 2): cần API đọc `TrackEvent` `chip_care` của các thành viên, và sổ tay "Bố cho Chip ăn".
- **Sổ tay của Chip**, **đồ của Chip** (nối hệ vật phẩm/Garage khi nhánh đó vào main), **ô Chip trên hồ sơ**.
- **Huy hiệu "Bạn thân của Chip" trên máy chủ.** Đợt 1 chỉ đếm trên máy, chưa thành huy hiệu thật.
- **`chipMood()` cho màn kết quả của chip-kit**: hàm đã sẵn, chờ nhánh chip-kit.
- **Đổi nút Hỏi Chip sang hình cáo** (`src/components/chat/mascot.tsx` vẫn là robot), theo bước 3 của tài liệu 41. Phần này thuộc phiên linh vật.
- **Thẻ trang chủ cho người mới chưa có XP:** thẻ Hành trình chỉ hiện khi đã có XP, nên góc Chip cũng vậy. Người mới vào `/chip/home` từ `/chip` hay link chia sẻ.

## 19. Giai đoạn 1, đợt 2: đã làm (19/12/2026)

Làm trên nhánh `claude/chip-care-2`, sau khi PR #188 (đợt 1) và #192 (Garage) đã vào main. **Không có SQL, không có migration.** Mọi thứ đọc từ bảng có sẵn (`TrackEvent`, `FriendGroup`, `FriendGroupMember`) và từ IndexedDB trên máy.

| Phần | Tệp | Ghi chú |
| --- | --- | --- |
| **Vườn chung và sổ tay** (quyết định 2) | `src/lib/chip/garden.ts` (hàm thuần), `garden-server.ts`, `src/app/api/chip/garden/route.ts`, `src/lib/chip/use-garden.ts` | `GET /api/chip/garden`, có xác thực người chơi. Trả về nhóm Gia đình đầu tiên của người chơi, biệt danh các thành viên đang chia sẻ, và sổ tay 7 ngày từ `TrackEvent` `chip_care`. Sổ tay **chỉ ghi ngày, không ghi giờ**; mỗi người, mỗi việc, mỗi ngày một dòng; thành viên đã tắt chia sẻ thì bị bỏ ra; không xếp hạng, không đếm ai chăm nhiều hơn. |
| **Một Chip chung lớn theo nhóm** | `src/app/chip/home/chip-home.tsx` | Ở trong nhóm Gia đình thì phần "Chip lớn lên" dùng Hành trình **của nhóm** (`/api/journey/group/<id>`). Không có nhóm thì dùng Hành trình riêng. Tâm trạng và việc nhỏ vẫn tính trên từng máy; sổ tay gom lại cho cả nhà. |
| **Đồ của Chip** (nối Garage) | `src/app/chip/home/chip-home-extras.tsx` | Đọc đồ đang đeo từ Garage trên máy (`chipLoadout:<player>`), lọc lại bằng `cleanLoadout` theo đồ đã có, vẽ Chip bằng các lớp SVG giống Garage, kèm "Đã có x/38 món" và nút "Mở Garage". Không mua, không ngẫu nhiên, giữ đúng luật của tài liệu 44. Phần này tải sau trang. |
| **Ô Chip trên hồ sơ** | `src/components/chip/profile-chip.tsx`, `src/app/user/[username]/profile.tsx` | **Chỉ chủ hồ sơ thấy, trên máy của chính họ**: Chip theo tâm trạng, dáng (bé, nhỏ, lớn, hoa tiêu), số trò đã học, link Nhà của Chip. Người xem hồ sơ của người khác không thấy gì về Chip của người đó. |
| **Huy hiệu "Bạn thân của Chip"** | `src/lib/player/badges.ts`, `store.ts` (`chipCareDaysOf`), `badges-panel.tsx` | Đếm số ngày Việt Nam **khác nhau** có `chip_care` trên máy chủ. Mốc 7 ngày, rồi 30 ngày, không cần liền nhau. Không cộng XP. |
| **Cầu `g9kc_mood` cho chip-kit** | `src/lib/chip/care.ts` (`MOOD_BRIDGE_KEY`, `moodBridgeValue`), `use-chip-care.ts`, `public/g/chip-kit.js` | Trang ghi `{m: tâm trạng, at: thời điểm}` vào localStorage. Màn kết thúc của game tự làm đọc giá trị này: nếu Chip **buồn ngủ hoặc đang ngủ** và giá trị được ghi trong 3 giờ gần nhất, thêm một câu "Mình hơi buồn ngủ rồi, mình nghỉ chút nhé?". Chỉ nhắc nghỉ, không bao giờ giục chơi. |
| Chữ | `src/app/chip/home/copy*.ts` (15 khoá mới × 12 ngôn ngữ), `tools/i18n/batches/nuoi-chip-2.json`, `nuoi-chip-3.json` | Tên linh vật viết "Chip" ở mọi ngôn ngữ. |
| Test | `tests/player/nuoi-chip.test.ts` (+3), `tests/player/chip-kit.test.ts` (+1), `english-urls.test.ts` (từ `garden`) | |

Đã chạy:

| Bước | Kết quả |
| --- | --- |
| `tsc`, `lint` | qua |
| `test:player` | 740/740 |
| `test:db` | qua (84 migration) |
| `next build` | thành công |
| `perf:budget` | `/` 184,4; `/chip` 171,7/175; `/chip/home` 166,0/175 kB |
| `test:mobile` | 119/119 |

| 1440×900 (cả trang) | 390×844 |
| --- | --- |
| ![Nhà của Chip có vườn chung và sổ tay](anh/45-dot2-chip-home-1440.webp) | ![Chưa có nhóm Gia đình](anh/45-dot2-no-family-390.webp) |

Cả trang trên điện thoại: `anh/45-dot2-chip-home-390-full.webp`. Hành trình nhóm và sổ tay trong ảnh là dữ liệu giả lập, vì máy chạy thử không có database. **Ô Chip trên hồ sơ chưa chụp được**: trang `/user/<tên>` cần database lúc dựng trang.

## Phụ lục: bản phác

Tất cả là HTML tĩnh trong `docs/brand/nuoi-chip/`, dùng SVG Chip chép từ PR #187 vào `docs/brand/nuoi-chip/chip/`. Chụp lại bằng `node docs/brand/nuoi-chip/chup.cjs` (Playwright, không gọi mạng).

| Màn | 390×844 | 1440×900 |
| --- | --- | --- |
| 1. Góc Chip trên trang chủ | `1-goc-chip-trang-chu-390.png` (cả trang: `-390-ca-trang.png`) | `1-goc-chip-trang-chu-1440.png` |
| 2. Nhà của Chip | `2-nha-cua-chip-390.png` (cả trang: `-390-ca-trang.png`) | `2-nha-cua-chip-1440.png` |
| 3. Cho ăn, vuốt ve, chào lại, hết giờ | `3-cho-an-vuot-ve-390.png` (đủ 4 khung: `-390-ca-trang.png`) | `3-cho-an-vuot-ve-1440.png` |
| 4. Chạm Chip (QR, xác nhận, hai Chip chào nhau) | `4-cham-chip-390.png` (cả trang: `-390-ca-trang.png`) | `4-cham-chip-1440.png` |

Mã QR trong bản phác 4 (`qr-mau.svg`) là mẫu, sinh bằng `qrcode-generator` có sẵn trong dự án.

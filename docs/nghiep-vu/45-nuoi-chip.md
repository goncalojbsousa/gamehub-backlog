# 45 · Nuôi Chíp (đề xuất, chờ duyệt)

Ngày: 19/12/2026. Trạng thái: **đề xuất**. PR này chỉ có tài liệu và bản phác. Chưa có route, chưa có mã app, chưa có SQL.

Nghiên cứu nền: [`docs/research/nuoi-thu-ao-chip.md`](../research/nuoi-thu-ao-chip.md). Bản phác: [`docs/brand/nuoi-chip/`](../brand/nuoi-chip/).

## 0. Chủ dự án yêu cầu

> "Linh vật chip cũng giống như một người chơi game nuôi thú ảo, cần nghiên cứu các open source code trên thế giới chất lượng về cách nuôi thú ảo cún Chip này."

**Nối vào, không làm lại.** Ba phần sau thuộc phiên khác, tài liệu này chỉ chỉ ra chỗ nối:

| Phần | Ở đâu | Nuôi Chíp dùng gì |
| --- | --- | --- |
| Hình Chíp (7 tư thế), tàu Hạt Dẻ, Họ nhà Cún | PR #187, `docs/brand/chip-fox/`, `docs/nghiep-vu/41-linh-vat-cao-chip.md` | Ảnh SVG, bảng màu, tính cách, bộ phận tàu theo chặng |
| Hệ vật phẩm, trang Garage | nhánh `claude/vat-pham-chip` | Chíp đeo phụ kiện đã nhận. Không tạo vật phẩm mới. |
| Bộ khung Chíp trong game: màn chờ, gợi ý, màn kết quả | nhánh `claude/chip-kit` | Chỉ đưa ra một hàm `chipMood()` để màn kết quả chọn tư thế. Không thêm gì vào lúc chơi. |

## 1. Ý chính trong một câu

**Chơi game chính là chăm Chíp.** XP và lượt chơi làm Chíp vui, lớn lên và đóng tàu Hạt Dẻ. Ngoài game có vài việc nhỏ dưới 10 giây (cho ăn, vuốt ve, đưa đi ngủ, tắm tuyết, chơi đùa). Nhưng **không làm gì Chíp cũng không sao**: Chíp không đói dần, không buồn vì bạn, không chết, không bỏ đi.

Đây là mô hình Finch và Neko Atsume (thưởng khi có mặt, không phạt khi vắng), không phải mô hình Tamagotchi (bỏ bê thì chết). Lý do ở mục 6–8 của tài liệu nghiên cứu.

## 2. Vòng chăm sóc

```
Chơi game ──► XP, lượt chơi, kỷ lục ──► Chíp vui, lớn, lắp thêm phần tàu
     ▲                                              │
     │                                              ▼
"▶ Chơi game cùng Chíp"  ◄── Nhà của Chíp: vài việc nhỏ, sổ tay, đồ của Chíp
```

### 2.1 Từ game sang Chíp (tự động, không cần bấm gì)

| Việc trong game | Chíp phản ứng (ở góc Chíp, trang Chíp, màn kết quả) |
| --- | --- |
| Xong một lượt | Đóng tàu tiến thêm theo XP (đã có ở Hành trình). |
| Phá kỷ lục cá nhân | Tâm trạng **hào hứng**, sổ tay ghi "Bạn phá kỷ lục Rắn săn mồi". |
| Thử game mới | Tâm trạng **tò mò**. |
| Xong thử thách ngày | Chíp vẫy tay, sổ tay ghi lại. |
| Lên cấp bậc (9 bậc) | Chíp học một **trò mới** (mục 4). |
| Xong chặng Hành trình | Chíp **lớn lên một bậc** khi tới mốc, nhận món lắp thêm cho tàu (tài liệu 41). |

### 2.2 Việc nhỏ ở Nhà của Chíp (người chơi tự chọn)

| Việc | Thời lượng | Cách làm | Kết quả |
| --- | --- | --- | --- |
| 🌰 Cho ăn | ~5 giây | Chạm món (hạt dẻ, việt quất, táo) hoặc kéo vào miệng | Chíp ăn, nói một câu, tâm trạng **no bụng** tới hết ngày. |
| 🤲 Vuốt ve | ~6 giây | Vuốt qua đầu 3–4 lần; có nút "Vuốt" cho ai khó vuốt | Tim bay lên, Chíp cười. |
| 🌙 Đi ngủ | ~5 giây | Từ 21:00, hoặc khi Chíp **buồn ngủ** | Chíp cuộn đuôi ngủ, trang chuyển nền đêm. Sáng hôm sau chào lại. |
| ⛄ Tắm tuyết | ~8 giây | Chỉ trong mùa đông (12–2) | Chíp lăn trong tuyết, lắc lông. Mùa khác đổi thành "tắm suối". |
| 🧶 Chơi đùa | ~8 giây | Ném bóng len, Chíp chạy bắt | Chíp vui. Không có điểm, không thắng thua. |
| 📸 Chụp ảnh | ~3 giây | Chụp Chíp với đồ đang đeo | Ảnh chia sẻ, dùng lại `src/lib/share`. |

Luật cho các việc nhỏ:

- **Không cộng XP, không huy hiệu theo số lần.** XP chỉ đến từ chơi game (luật P2: game đi trước). Nếu cho XP, việc vuốt ve sẽ thành việc phải làm.
- **Mỗi việc chỉ có tác dụng một lần mỗi ngày.** Bấm thêm thì Chíp vẫn phản ứng dễ thương nhưng không đổi gì. Không có lý do để bấm mãi.
- **Đồ ăn không bao giờ hết, không mua, không nhận ngẫu nhiên.** Món mới mở theo mùa và theo chặng, ví dụ "bánh trôi" dịp Tết, "táo đỏ" ở chặng Sao Hỏa.
- Một huy hiệu duy nhất: "Bạn thân của Chíp", khi đã chăm Chíp trong **7 ngày bất kỳ**, không cần liền nhau.

## 3. Trạng thái của Chíp

Chíp có **một nhãn tâm trạng**, không có thanh "đói, bẩn, buồn" tụt dần về 0. Nhãn được **tính lại mỗi lần xem** từ giờ hiện tại và các sự kiện đã ghi. Không có tiến trình chạy ngầm, không có bộ đếm.

| Nhãn | Hình (PR #187) | Khi nào | Câu mẫu (≤ 20 chữ) |
| --- | --- | --- | --- |
| **vui** (mặc định) | `chip-toan-than` / `chip-vay-tay` | Không có gì đặc biệt | "Hôm nay mình chơi gì nhỉ?" |
| **hào hứng** | `chip-vui-mung` | Trong 24 giờ sau kỷ lục, lên cấp, xong chặng | "Bạn phá kỷ lục rồi! Mình nhảy cẫng lên luôn!" |
| **tò mò** | `chip-suy-nghi` | Vừa thử game mới, chặng mới, sự kiện thiên văn sắp tới | "Sao Hỏa đỏ vì sao nhỉ? Mình muốn biết quá." |
| **no bụng** | `chip-vui-mung` | Đã cho ăn hôm nay | "No căng rồi, cảm ơn bạn!" |
| **thèm hạt dẻ** | `chip-chi-duong` | Chưa cho ăn hôm nay **và** đang ở trang Nhà của Chíp | "Hạt dẻ thơm quá, bạn cho mình một hạt nhé?" |
| **buồn ngủ** | `chip-ngu` | Từ 21:00 tới 06:00, **hoặc** đã chơi liền 45 phút, **hoặc** người dưới 18 sắp hết giờ | "Mình hơi buồn ngủ. Nghỉ chút rồi chơi tiếp nhé?" |
| **đang ngủ** | `chip-ngu` | Đã đưa đi ngủ; **hoặc** 2 ngày trở lên không vào; **hoặc** người dưới 18 hết giờ hôm nay | (Không nói. Có chữ "Chíp đang ngủ, mai gặp nhé".) |

"Thèm hạt dẻ" là cách nói nhẹ cho "đói". Nhãn này **không bao giờ nặng thêm**: không có "rất đói", không gầy đi, không ốm, không đổi màu. Nó chỉ hiện khi người chơi **đang ở** trang Nhà của Chíp, không lên trang chủ, không lên thông báo. Ở góc Chíp trang chủ chỉ có các nhãn vui, hào hứng, tò mò, buồn ngủ, đang ngủ.

### 3.1 Cách chuyển trạng thái (hàm thuần, ưu tiên từ trên xuống)

```ts
// src/lib/chip/care.ts (dự kiến). Không thư viện; kiểu utility AI: luật đầu tiên đúng thì thắng.
function chipMood(input: {
  now: Date;                 // giờ Việt Nam
  lastSeenAt: string | null; // lần cuối mở Game9K (IndexedDB meta)
  sleptAt: string | null;    // lần cuối đưa Chíp đi ngủ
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

| Vắng | Chíp làm gì | Khi quay lại |
| --- | --- | --- |
| 1 ngày | Không gì cả | Như thường. |
| 2 ngày trở lên | Ngủ một giấc dài | Chíp dụi mắt, vẫy tay: "A, bạn đây rồi! Mình vừa ngủ một giấc thật đã." Kèm **một món quà nhỏ Chíp làm trong lúc ngủ**, ví dụ khăn mới hay hình vẽ tàu. |

- Quà lấy **theo thứ tự cố định** trong một danh sách, không ngẫu nhiên (luật A2). Vắng 3 ngày hay 30 ngày cũng chỉ một quà, để không có lý do cố tình bỏ đi.
- **Không bao giờ** nói "Chíp nhớ bạn lắm", "Chíp buồn vì bạn không vào", "Bạn bỏ Chíp 5 ngày rồi". Sổ tay không ghi ngày vắng.

## 4. Lớn lên và kỹ năng (không bao giờ thoái lui)

Chíp lớn theo **Hành trình 10 chặng** và học trò mới theo **9 cấp bậc**. Cả hai đã có sẵn: `JourneyStage.completedAt` và `levelForXp()` trong `src/lib/gamification/rules.ts`. Không thêm số liệu mới.

| Dáng | Khi | Khác gì | Trò học thêm |
| --- | --- | --- | --- |
| **Chíp bé** | Chặng 1–2 | Đầu to, đuôi ngắn | Vẫy tay, đoán thời tiết |
| **Chíp nhỏ** | Chặng 3–5 | Đuôi dài hơn, khăn có ghim sao | Lái tàu, nhảy trọng lực thấp (sau Mặt Trăng) |
| **Chíp lớn** | Chặng 6–9 | Cao hơn, mang ống nhòm | Ngắm vành đai (Sao Thổ), đèn pha nghiêng (Sao Thiên Vương) |
| **Hoa tiêu** | Xong chặng 10 | Áo hoa tiêu, huy hiệu Mặt Trời | Dẫn đường cho người mới (chỉ là lời chào trên hồ sơ) |

| Cấp bậc (`level.title.*`) | Trò mới của Chíp |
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
- Chíp **không đọc HP** (`HP_IDLE_DECAY_PER_DAY`). HP là hệ riêng của các game suy luận; nối vào Chíp sẽ biến vắng mặt thành hình phạt.
- Dáng mới cần vẽ thêm. Giai đoạn 1 dùng 7 tư thế của PR #187 cộng phụ kiện chồng lên (khăn, ống nhòm), chưa vẽ lại thân.

## 5. Nối với vật phẩm, Họ nhà Cún và nhóm Gia đình

### 5.1 Vật phẩm (nhánh `claude/vat-pham-chip`)

- Nhà của Chíp có khối "Đồ của Chíp", đọc kho vật phẩm của phiên kia, có link sang **Garage**. Chíp đeo phụ kiện đã chọn ở cả góc Chíp và trang Chíp.
- Nuôi Chíp **không tạo vật phẩm mới** và không có cửa hàng. Món ăn (mục 2.2) không phải vật phẩm: không lưu kho, không đếm.
- Quà khi quay lại (mục 3.2) là đồ trang trí nhỏ cho nhà Chíp (tranh, khăn). Nếu phiên vật phẩm muốn gom vào một kho chung thì gom bên đó.

### 5.2 Họ nhà Cún (PR #187)

- **Khách tới chơi theo lịch cố định**, ví dụ một người trong Họ nhà Cún ghé nhà Chíp dịp Tết, Mùa Giáng Sinh, sinh nhật Game9K. Lịch công bố trước, ai cũng gặp, không ngẫu nhiên, không "khách hiếm".
- Sổ tay ghi "Hôm nay bác … tới chơi". Gia phả xem ở trang của PR #187, Nuôi Chíp chỉ đặt link.

### 5.3 Nhóm Gia đình: một Chíp chung hay mỗi người một Chíp

| | **A. Một Chíp chung cho cả nhà** (khuyến nghị cho nhóm `FAMILY`) | **B. Mỗi người một Chíp** |
| --- | --- | --- |
| Hợp với | Bố mẹ chơi cùng con, đúng tinh thần "chung tay chăm sóc" | Người chơi một mình, nhóm bạn |
| Chíp lớn theo | Hành trình **của nhóm** (tàu nhóm, `JourneyStage.groupId`) | Hành trình cá nhân |
| Việc nhỏ | Ai cũng làm được. Sổ tay ghi "Bố cho ăn, Minh chơi đùa". **Không ghi giờ**, không xếp ai chăm nhiều hơn (luật "không ai thấy giờ chơi của người khác"). | Như mục 2 |
| Cần DB mới? | Không (mục 7) | Không |

Đề xuất mặc định:

- **Nhóm Gia đình** có một Chíp chung. Người không ở nhóm gia đình nào có Chíp riêng.
- **Nhóm bạn** không có Chíp chung, vì đã có hành tinh nhóm.
- Người ở nhóm gia đình vẫn có Chíp riêng ở hồ sơ, nhưng trang Nhà của Chíp mở Chíp chung trước.
- Nút chuyển "Một Chíp chung / Mỗi người một Chíp" trong bản phác 2 là **giai đoạn 3** và cần một cột DB (mục 7.3).

## 6. Nơi Chíp hiện, nơi Chíp không hiện

| Nơi | Hiện gì | Ghi chú bố cục |
| --- | --- | --- |
| **Trang chủ: góc Chíp** | Thẻ nhỏ: ảnh Chíp, một câu, nhãn tâm trạng, % đóng tàu, nút "Cho ăn" và "Nhà của Chíp" | Điện thoại: **sau hàng game đầu tiên**, không bao giờ trên cùng (P2). Máy tính: cột phụ, trên thẻ thử thách ngày. Có thể gộp với thẻ Hành trình của PR #187 thành một thẻ. |
| **Trang "Nhà của Chíp"** (`/chip/nha`, hoặc một thẻ trong `/chip` đang có) | Vườn nhà Chíp, việc nhỏ, lớn lên, gia đình, sổ tay, đồ của Chíp, nút "▶ Chơi game cùng Chíp" | Bố cục cột chính + cột phụ 24rem theo skill `game9k-screen-space`. Nút chơi game ở màn đầu điện thoại. |
| **Hồ sơ** | Ảnh Chíp đúng dáng hiện tại, trò đã học | Một ô nhỏ. Hồ sơ riêng tư mặc định (A7). |
| **Màn kết quả của chip-kit** | Chỉ đổi tư thế theo `chipMood()`: hào hứng khi phá kỷ lục, buồn ngủ khi đã chơi lâu | Thuộc phiên chip-kit. Nuôi Chíp không thêm nút hay việc nhỏ vào đây. |
| **Lúc đang chơi game** (`/play/*`, khung game, toàn màn hình) | **Không hiện gì** | "Lúc chơi chỉ thấy game." |
| Thông báo đẩy, email, popup | **Không có** | Mục 7 của luật cứng. |

## 7. Luật cứng

1. **Chíp không bao giờ chết, ốm, gầy đi, bẩn, bỏ nhà đi hay giận.** Không có trạng thái xấu dần theo thời gian.
2. **Không làm người chơi áy náy.** Cấm các câu kiểu "Chíp buồn vì bạn không vào", "Chíp nhớ bạn", "Chíp đói lắm rồi", "Đừng bỏ Chíp". Kiểm bằng danh sách cụm từ cấm trong test chữ (như `tools/i18n/check-page-copy.mjs`).
3. **Vắng vài ngày thì Chíp chỉ ngủ.** Quay lại được chào vui và nhận một quà nhỏ theo thứ tự cố định.
4. **Không có thông báo đẩy về Chíp.** Không "Chíp đói", không "Chíp đang chờ bạn". Lời nhắc 19:00 hiện có vẫn chỉ nói mục tiêu nhỏ và phần thưởng (`src/lib/push/rules.ts`). Nếu muốn có mặt Chíp trên lời nhắc đó thì chỉ là ảnh, không phải lời Chíp than.
5. **Không bán gì bằng tiền thật.** Không đồ ăn, không vật phẩm, không tăng tốc lớn. Không hộp quà ngẫu nhiên, không gacha, không tỉ lệ rơi, không "món hiếm" (luật A2, A5).
6. **Không đếm ngược ép quay lại.** Không "còn 3 giờ để cho Chíp ăn". Không chuỗi ngày chăm Chíp: huy hiệu "Bạn thân" tính 7 ngày bất kỳ.
7. **Tôn trọng giới hạn giờ chơi của người dưới 18** (Nghị định 147/2024: 60 phút mỗi game, 180 phút mỗi ngày, đã có ở `use-time-guard.ts`):
   - Khi hết giờ, Chíp **đi ngủ** và việc nhỏ cũng nghỉ: "Hôm nay mình chơi đủ rồi. Chíp đi ngủ đây, mai gặp nhé!"
   - Khi còn 10 phút, Chíp **buồn ngủ** và nhắc nghỉ ở màn kết quả.
   - Người dưới 18 không có việc nhỏ từ 22:00 tới 06:00, giống luật thông báo.
8. **Chíp nhắc nghỉ, không nhắc chơi.** Chíp được nói "nghỉ chút nhé", không được nói "chơi thêm lượt nữa đi". Nút "▶ Chơi game cùng Chíp" là lời mời người chơi tự bấm, không tự chạy game.
9. **Ẩn được Chíp.** Góc Chíp có nút "Ẩn" (lưu trên máy). Ẩn rồi thì trang chủ chỉ còn game. Không hỏi lại.
10. **Không thưởng cho hành vi hại sức khoẻ** (học Pokémon Sleep). Không có gì đặc biệt khi chăm Chíp lúc nửa đêm hay chơi thật lâu.
11. **Dữ liệu:** không gửi gì ra ngoài. Không đưa tâm trạng Chíp hay việc nhỏ cho Clarity hoặc mô hình AI. Sổ tay gia đình chỉ thành viên gia đình thấy.
12. Luật nội dung file 02 vẫn giữ: Chíp là cáo đỏ Trái Đất thật, không phép thuật, không lửa ma, không chuyện kỳ bí (A8).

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
  hidden?: boolean;                // đã bấm "Ẩn Chíp"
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
| Chíp chung của gia đình: "Hôm nay Bố cho ăn" | Đọc `TrackEvent` hôm nay của các thành viên `FriendGroupMember` trong nhóm `kind = 'FAMILY'`. Chỉ trả về **tên việc và biệt danh**, không trả giờ. |
| Chíp lớn theo nhóm | `JourneyStage` có `groupId` (đã có) |
| Cấp bậc | `PlayerProgress` / `levelForXp` (đã có) |
| Huy hiệu "Bạn thân của Chíp" | Đếm ngày khác nhau có `chip_care` trong `TrackEvent`. Thêm một trường vào `ProgressSnapshot.stats`, giống `christmas2026Days`. |

→ **PR này không có migration, không có SQL.** Không đụng Supabase.

### 8.3 Chỉ khi chủ dự án duyệt giai đoạn 3

Nút "Mỗi người một Chíp" trong nhóm gia đình và **đặt tên riêng cho Chíp** cần lưu một lựa chọn trên máy chủ. Bản nháp, **chưa tạo file migration, chưa chạy**:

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
| **1. Chíp nhỏ** | `src/lib/chip/care.ts` (`chipMood`, `ChipCareMeta`, ghi outbox) + test; góc Chíp trang chủ; trang Nhà của Chíp với 3 việc nhỏ (cho ăn, vuốt ve, đi ngủ); chào lại sau vắng; nút Ẩn; nối giới hạn giờ; câu chữ 12 ngôn ngữ | 4–5 | Góc Chíp ≤ 3 KB (tâm trạng tính trên máy, ảnh SVG 5–7 KB tải cùng thẻ); trang Nhà ≤ 15 KB | Không |
| **2. Chíp của nhà mình** | Chíp chung cho nhóm Gia đình (API đọc `TrackEvent`); sổ tay; quà khi quay lại; đồ của Chíp (nối Garage); ô Chíp trên hồ sơ; huy hiệu "Bạn thân"; `chipMood()` cho màn kết quả chip-kit | 3–4 | ≤ 5 KB | Không |
| **3. Tuỳ chọn** | Tắm tuyết, chơi đùa, chụp ảnh; khách Họ nhà Cún theo lịch; vẽ thêm dáng Chíp nhỏ, Chíp lớn, Hoa tiêu; xét Rive (tải lười, ~0,4 MB WASM, chỉ ở trang Nhà); nút "Mỗi người một Chíp", tên riêng | 5–8 (chưa tính vẽ) | Rive: chỉ trang Nhà, tải khi bấm | Có (mục 8.3), chờ duyệt |

### 9.2 Đo thành công lành mạnh

**Không đo bằng thời gian dính màn hình.** Không có mục tiêu "phút ở trang Nhà của Chíp".

| Chỉ số | Mục tiêu | Vì sao |
| --- | --- | --- |
| Tỉ lệ bấm vào game từ trang chủ | **Không giảm** so với trước (rào chắn P2) | Góc Chíp không được lấy chỗ của game. |
| Lượt chơi mỗi người mỗi tuần | Tăng hoặc giữ | Chíp phải dẫn về game. |
| Tỉ lệ quay lại sau ≥ 3 ngày vắng, rồi chơi ít nhất một lượt | Tăng | Lời chào không áp lực có tác dụng. |
| Thời gian trung vị ở trang Nhà mỗi ngày | **≤ 1 phút** (trần, không phải đích) | Vượt 2 phút thì bớt việc nhỏ đi. |
| Người dưới 18 chạm giới hạn ngày | **Không tăng** | Chíp không kéo trẻ chơi lâu hơn. |
| Tỉ lệ bấm "Ẩn Chíp" | Theo dõi; > 15% thì xem lại | Người chơi không thích thì phải biết. |
| Góp ý của phụ huynh trong nhóm Gia đình (`Feedback`) | Không có phàn nàn về áp lực hay áy náy | Đo bằng câu chữ, không bằng số. |

Đo bằng `TrackEvent` và số liệu lượt chơi đã có. Không dùng Clarity cho trẻ em (A7).

## 10. Khuyến nghị: làm nhỏ

**Làm giai đoạn 1 ("Chíp nhỏ") sau khi PR #187 được duyệt. Đo 2 tuần rồi mới quyết giai đoạn 2. Giai đoạn 3 để sau.**

Lý do:

- **Nên làm**, vì Chíp đã có hình, tính cách và câu chuyện (PR #187). "Nuôi" là cách tự nhiên để người chơi thấy XP của mình thành một thứ dễ thương. Lại gần như không cần hạ tầng mới: không bảng, không migration, không thư viện.
- **Nên làm nhỏ**, vì:
  - Game9K là cổng game (P1, P2). Một hệ nuôi thú lớn dễ biến thành "app thứ hai" chen vào việc chọn game.
  - Rủi ro lớn nhất là quan hệ một chiều với nhân vật, đúng thứ Radesky (2022) cảnh báo ở app trẻ em. Bản nhỏ dễ kiểm câu chữ hơn.
  - Ba việc nhỏ và một góc trang chủ đủ để đo xem người chơi có thích không.
- **Chưa nên làm hết ngay**, vì:
  - Dáng lớn lên cần vẽ thêm.
  - Gia đình cần phần vật phẩm và chip-kit ổn định trước.
  - Rive tốn 0,4–1 MB WASM, chỉ đáng khi bản nhỏ chứng minh được giá trị.

## 11. Chủ dự án cần quyết

1. **Làm nhỏ giai đoạn 1** sau khi duyệt hình Chíp ở PR #187? (khuyến nghị: có)
2. Nhóm Gia đình mặc định **một Chíp chung**? (khuyến nghị: có)
3. Việc nhỏ (cho ăn, vuốt ve…) **không cộng XP**? (khuyến nghị: không cộng)
4. Dùng nhãn "thèm hạt dẻ" thay cho "đói", và chỉ hiện trong trang Nhà của Chíp? (khuyến nghị: có)
5. Trang ở `/chip/nha` hay thành một thẻ trong `/chip` (Điện thoại của Chíp) đang có? (khuyến nghị: thẻ trong `/chip`, để một chỗ cho Chíp)
6. Gộp góc Chíp với thẻ Hành trình "Cùng Chíp đóng tàu Hạt Dẻ" của PR #187 thành **một thẻ** trên trang chủ? (khuyến nghị: gộp, để trang chủ không thêm khối)

## Phụ lục: bản phác

Tất cả là HTML tĩnh trong `docs/brand/nuoi-chip/`, dùng SVG Chíp chép từ PR #187 vào `docs/brand/nuoi-chip/chip/`. Chụp lại bằng `node docs/brand/nuoi-chip/chup.cjs` (Playwright, không gọi mạng).

| Màn | 390×844 | 1440×900 |
| --- | --- | --- |
| 1. Góc Chíp trên trang chủ | `1-goc-chip-trang-chu-390.png` (cả trang: `-390-ca-trang.png`) | `1-goc-chip-trang-chu-1440.png` |
| 2. Nhà của Chíp | `2-nha-cua-chip-390.png` (cả trang: `-390-ca-trang.png`) | `2-nha-cua-chip-1440.png` |
| 3. Cho ăn, vuốt ve, chào lại, hết giờ | `3-cho-an-vuot-ve-390.png` (đủ 4 khung: `-390-ca-trang.png`) | `3-cho-an-vuot-ve-1440.png` |

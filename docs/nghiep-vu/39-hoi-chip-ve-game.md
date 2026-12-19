# 39 · Hỏi Chip về game

Ngày viết: 19/12/2026. Chủ dự án duyệt phương án 19/12/2026 (bản thiết kế: `docs/research/danh-gia-coworking-partner.md`, mục 5b và việc 1–6). Đây là bản thử (MVP), **không có migration**.

## 1. Ý tưởng

Người chơi hỏi **Chip** (chú cáo hoa tiêu, trợ lý của Game9K) về một game: chơi sao, mẹo màn đầu, game dạy gì, game nào giống, chơi bao lâu thì nghỉ.

**Nguyên tắc lõi: chỉ người với Chip, không bao giờ người với người.** Không phòng chat, không tin nhắn riêng, không hiện tên hay tin của người khác.

| 390×844 | 1440×900 |
| --- | --- |
| ![Tấm Hỏi Chip trên điện thoại](anh/39-hoi-chip-390.webp) | ![Tấm Hỏi Chip trên máy tính](anh/39-hoi-chip-1440.webp) |

Ảnh chụp tấm mở từ khung chat (thẻ "Hỏi Chip về <game vừa chơi>"), khách chưa đăng nhập. Trang `/game/[slug]` cần IGDB nên máy chạy thử không mở được; nút ở đó mở đúng tấm này.

## 2. Chỗ đặt

| Chỗ | Cách mở | Ghi chú |
| --- | --- | --- |
| Trang game `/game/[slug]` | Nút **"Hỏi Chip"** cạnh nút Chơi, ở đầu trang | Game có trong kho: trả lời từ dữ liệu kho. Game chỉ có trên IGDB: đoán loại từ thể loại IGDB (Racing → đua xe…), gợi ý game cùng loại trong kho |
| Khung chat Chip | Thẻ **"Hỏi Chip về <game vừa chơi>"** ngay dưới dòng "Tin nhắn của Chip" | Game vừa chơi lấy từ `localStorage` của trình duyệt (`game9k.recentlyPlayed.v1`). Chưa chơi game nào: "Hỏi Chip về chơi game" với câu hỏi chung |
| `/play/*` (đang chơi) | **Không bao giờ** | Khung chat và nút Chip vốn đã ẩn ở `/play/*`; trang chơi không import gì của Hỏi Chip (có test) |

Tấm là một bảng nổi: trên điện thoại là tấm từ dưới lên, dưới thanh trên cùng; trên máy tính là bảng 26rem ở góc phải dưới. Mã tấm và câu chữ chỉ tải khi bấm (dynamic import).

## 3. Luồng theo nhóm tuổi

Tuổi được xét **ở máy chủ** (`/api/chip/talk`): đọc phiên đăng nhập, đọc `birthYear` trong database, rồi gọi `aiAllowedFor` (`src/lib/search/ai-gate.ts`). Trình duyệt không gửi được "tôi là người lớn": route không đọc trường nào như vậy (có test).

| Ai | Hỏi bằng | Trả lời bằng | Gửi ra ngoài? |
| --- | --- | --- | --- |
| Trẻ em (dưới 18), khách, tài khoản chưa khai năm sinh (mặc định cho mọi người) | **Chỉ bấm câu hỏi chọn sẵn.** Không có ô gõ chữ | Câu soạn sẵn ghép theo luật từ dữ liệu có sẵn, ngay trong trình duyệt | **Không** |
| Người lớn (đăng nhập, đã khai năm sinh, từ 18 tuổi), khi `CHIP_TALK=ai` và có khoá AI | Câu chọn sẵn **cộng ô gõ chữ** (tối đa 200 ký tự) | Lớp AI sẵn có (Groq hoặc Claude), qua lọc vào và lọc ra. Lỗi bất kỳ: câu soạn sẵn | Chỉ câu hỏi, ngôn ngữ, tên game, danh sách game được phép gợi ý. Không tên, email, mã người chơi |
| Người lớn nhưng không có khoá AI, hoặc `CHIP_TALK=rules` | Như trẻ em | Như trẻ em | Không |

```
Bấm "Hỏi Chip" ─► tải tấm ─► GET /api/chip/talk (máy chủ xét tuổi, đọc kho)
   ├─ canType = false ─► chỉ nút câu hỏi ─► answerFor() trong trình duyệt (không mạng ngoài)
   └─ canType = true (người lớn + CHIP_TALK=ai + có khoá)
          └─ gõ chữ ─► POST /api/chip/talk ─► máy chủ xét tuổi lần nữa
                 ├─ lọc vào: tên, trường, địa chỉ, SĐT, email, ảnh, link, chủ đề cấm ─► câu từ chối soạn sẵn
                 ├─ giới hạn 20 lượt AI / 10 phút / IP (chung với trình tìm game)
                 ├─ AI trả JSON {reply ≤ 280, mood, gameIds}
                 └─ lọc ra: A1–A8, SĐT/email/link, xin thông tin, giục chơi, "mình là người", câu tình cảm
                        ─► không đạt ─► câu soạn sẵn
```

## 4. Câu hỏi và cách trả lời

Mã: `src/lib/chip/talk.ts` (`answerFor`, thuần, chạy trong trình duyệt). Dữ liệu do máy chủ gửi (`talk-facts.ts`): loại game (kệ), kỹ năng, mô tả ngắn, tối đa 3 game tương tự. Câu chữ: `src/components/chip-talk/copy.ts` (vi, en) và `copy-locales/` (10 ngôn ngữ còn lại).

| Câu (vi) | Có ở | Cách trả lời | Mặt Chip |
| --- | --- | --- | --- |
| Game này chơi sao? | Game | Câu theo loại game (13 kệ + "loại khác"). Thêm mô tả của game nếu mô tả cùng ngôn ngữ (game nhà làm: tiếng Việt; game ngoài: tiếng Anh). Game chơi được ở Game9K: "Bấm Chơi để thử ngay" | vui |
| Có game nào giống? | Game | Tối đa 3 game cùng kệ trong **kho tuyển chọn**, giống nhất trước (`bySimilarity`, như "Chơi tiếp" ở trang chơi), không game ẩn, không vượt tuổi của game; khách và trẻ em tối đa 12+. Mỗi game là một thẻ bấm sang `/play/…` | vui |
| Mẹo qua màn đầu? | Game | Mẹo theo loại game | nghĩ |
| Game này dạy mình điều gì? | Game | Kỹ năng của game (`OWN_GAME_SKILLS` cho game nhà làm, `CATEGORY_SKILLS` theo kệ) | ngạc nhiên |
| Chơi bao lâu thì nghỉ? | Game, chung | Trẻ em/khách: nghỉ mắt 5 phút mỗi 30 phút; dưới 18 tối đa 60 phút mỗi game, 180 phút mỗi ngày (NĐ 147, `age.ts`); mệt là nghỉ. Người lớn: nghỉ 5 phút mỗi 30–45 phút, mệt thì dừng | ngủ |
| Chip là ai? | Game, chung | "Mình là Chip, một chú cáo hoạt hình, trợ lý của Game9K. Mình không phải người…" | vui |
| Chơi game học được gì? | Chung | Câu chung về kỹ năng | ngạc nhiên |
| Chơi an toàn thế nào? | Chung | Không chia sẻ tên, trường, địa chỉ, SĐT, ảnh; ở Game9K chỉ nói chuyện với Chip; thấy lạ thì kể người lớn | nghĩ |

Không bịa game: game chỉ đến từ kho, do máy chủ chọn. Với AI, `gameIds` chỉ được lấy trong danh sách máy chủ đưa; id khác bị bỏ.

## 5. Chip có cảm xúc

- `Mascot` (`src/components/chat/mascot.tsx`) nhận thêm `mood`: `vui`, `nghi`, `ngac-nhien`, `ngu`. Mỗi mood chỉ đổi đường SVG của mắt và miệng. Không có mood thì Chip như cũ.
- Câu soạn sẵn ghi mood trong luật (bảng trên); AI chọn mood trong danh sách cố định (schema), không nhận chữ tự do.
- **Đọc to**: nút "Đọc to: tắt/bật" trong tấm, **mặc định tắt**, nhớ trên máy (`g9k:chip-voice`). Dùng `speechSynthesis` với giọng có sẵn trong máy (không tải file, không gửi đi). Miệng mở ở mỗi sự kiện `boundary` (từng từ) và khép sau 140 ms. Máy không có `speechSynthesis` thì không hiện nút.
- Tự vẽ trên SVG Chip đang có. Ý tưởng "thẻ cảm xúc → nét mặt" và "nhép miệng khi nói" lấy từ bản đánh giá CoworkingPartner; repo đó không có file giấy phép nên **không chép mã hay tài nguyên** nào, không dùng Inochi2D, VRM hay Miko.

## 6. Bộ lọc

Mã: `src/lib/chip/talk-filter.ts`, dùng chung cho máy chủ và test.

| Chiều | Chặn | Khi chặn |
| --- | --- | --- |
| Vào (chỉ người lớn gõ) | Email; số điện thoại (VN, có dấu cách/chấm/gạch, hoặc 9+ chữ số); "tên mình là…", "my name is"; trường ("trường tiểu học/THCS/THPT…", "học lớp 5A"); địa chỉ ("địa chỉ", "số nhà", "nhà mình ở", "phường…", "I live at"); ảnh ("ảnh của mình", "selfie"); link; chủ đề cấm A1–A8 | Không gửi AI. Chip trả câu soạn sẵn ("Bạn đừng gửi tên, trường…", "Game9K không có chuyện đó…") |
| Ra (câu AI) | A1–A8 (cờ bạc, hộp quà may rủi, crypto/NFT, máu me, người lớn, tôn giáo, người ngoài hành tinh và chuyện kỳ bí); email, SĐT, link; xin thông tin ("bạn tên gì", "bạn học trường nào"); giục chơi ("chơi thêm đi", "đừng bỏ đi", "one more game"); đóng vai người hay gắn bó ("mình là người thật", "nhớ cậu lắm", "i love you"); dài quá 280 ký tự | Bỏ câu AI, hiện câu soạn sẵn |

Prompt (`src/lib/chip/talk-ai.ts`) cũng cấm đúng những điều trên, bắt Chip nói rõ mình là trợ lý AI của Game9K, vẽ thành chú cáo, không phải người, chỉ nói chuyện game và học qua chơi, khuyên nghỉ 30–45 phút.

Mọi câu soạn sẵn ở cả 12 ngôn ngữ được test: không từ cấm, không câu giục chơi hay câu tình cảm, câu "Chip là ai?" có "Chip" và "Game9K".

## 7. Lưu trữ và quyền riêng tư

- **Máy chủ không lưu gì**: không lưu câu hỏi, câu trả lời, không ghi log nội dung. Phản hồi luôn `private, no-store`.
- Lời hỏi đáp chỉ trong `sessionStorage` (`g9k:chip-talk:<game>`, tối đa 24 tin), đóng tab là mất.
- Chính sách quyền riêng tư (vi: `src/components/legal/privacy-vi.tsx`, en: `privacy.tsx`) thêm một đoạn về Hỏi Chip.

## 8. Phụ huynh (`/family`)

Mục "Hỏi Chip về game" ở cuối trang `/family` (tải sau trang, không làm nặng lần tải đầu):

- giải thích Chip nói gì và ai được gõ chữ;
- **Xem trước mọi câu hỏi và câu trả lời** soạn sẵn: câu theo từng loại game (chơi sao, mẹo), câu chung (kỹ năng, game giống, nghỉ cho trẻ em và người lớn, an toàn, Chip là ai). Vì trẻ chỉ bấm được đúng những câu này, phụ huynh xem được hết mà không cần lưu nhật ký chat;
- công tắc **"Tắt Hỏi Chip trên máy này"** (`localStorage` `g9k:chip-talk-off`): tắt thì nút ở trang game và thẻ trong khung chat biến mất trên trình duyệt đó.

## 9. Biến môi trường

| Biến | Giá trị | Ý nghĩa |
| --- | --- | --- |
| `CHIP_TALK` | `off` | Ẩn hẳn Hỏi Chip (nút, thẻ trong chat; API trả `mode: off`) |
| | `rules` (**mặc định khi không đặt**) | Mọi người chỉ có câu chọn sẵn |
| | `ai` | Thêm ô gõ chữ cho người lớn đã khai năm sinh, khi có khoá AI |
| `GROQ_API_KEY` / `ANTHROPIC_API_KEY` | (đã có) | Dùng lại khoá của trình tìm game. **Không thêm khoá mới** |
| `FINDER_AI` | `off` / `groq` / `claude` | Đã có: `off` tắt mọi gọi AI, kể cả Hỏi Chip |
| `FINDER_MODEL`, `FINDER_TIMEOUT_MS` | (đã có) | Dùng chung |

Không đổi cài đặt Vercel. Muốn bật ô gõ cho người lớn thì chủ dự án đặt `CHIP_TALK=ai` khi sẵn sàng.

Lớp gọi AI được tách ra `src/lib/ai/provider.ts` (dùng chung cho `ai-reader.ts` và Hỏi Chip), giới hạn lượt tách ra `src/lib/ai/limit.ts` (một ngân sách chung 20 lượt/10 phút/IP). Trình tìm game giữ nguyên hành vi.

## 10. Cách đo

Ghi qua sự kiện `track` có sẵn (bảng `TrackEvent`). **Không cần migration.** Không ghi nội dung người chơi gõ.

| Sự kiện | props | Đo |
| --- | --- | --- |
| `chip_talk_open` | `source` (`game` / `chat`), `game` (id trong kho hoặc rỗng), `kind` | Số lần mở tấm, mở từ đâu |
| `chip_talk_question` | `q` (`how`, `like`, `tip`, `learn`, `break`, `safe`, `who`), `game`, `kind` | Câu hỏi nào hữu ích |
| `chip_talk_typed` | `game` | Số lần người lớn gõ tự do (không ghi chữ) |
| `chip_talk_pick` | `gameSlug`, `from` | Bấm sang game gợi ý |

```sql
SELECT day,
       count(*) FILTER (WHERE name = 'chip_talk_open')     AS opened,
       count(*) FILTER (WHERE name = 'chip_talk_question') AS questions,
       count(*) FILTER (WHERE name = 'chip_talk_typed')    AS typed,
       count(*) FILTER (WHERE name = 'chip_talk_pick')     AS picked
FROM public."TrackEvent"
WHERE name LIKE 'chip_talk_%'
GROUP BY day ORDER BY day DESC;

-- Câu hỏi nào được bấm nhiều nhất
SELECT props->>'q' AS q, count(*) FROM public."TrackEvent"
WHERE name = 'chip_talk_question' GROUP BY 1 ORDER BY 2 DESC;
```

**Mục tiêu sau 2 tuần:** ≥ 1,5 câu hỏi mỗi lần mở; tỉ lệ bấm sang game gợi ý (pick / số lần hỏi "like") ≥ 25%. Câu nào dưới 5% lượt bấm thì thay câu khác.

## 11. Kiểm thử

- `tests/player/chip-talk.test.ts`: luật trả lời; câu "Chơi bao lâu thì nghỉ?" khuyên nghỉ và nêu giới hạn tuổi; mọi câu soạn sẵn 12 ngôn ngữ không có từ cấm; bộ lọc vào và ra; cổng tuổi ở máy chủ (route đọc `birthYear` từ database, không đọc tuổi từ trình duyệt, không lưu, `no-store`); khách, trẻ em, `rules`, không khoá thì **không gọi AI** (đếm số lần gọi bằng hàm giả); game gợi ý chỉ từ kho, không ẩn, đúng tuổi; tấm tải lười và không có ở `/play`.
- `tests/mobile/chip-talk.test.mjs` (iPhone SE, iPhone 13, Galaxy A55): nút ≥ 44px, chữ ≥ 14px, không cuộn ngang, khách không có ô gõ, câu trả lời hiện ngay, mặt "ngủ" khi hỏi nghỉ; người lớn (giả lập GET trả `canType`): ô nhập 16px, tiêu đề và ô nhập không bị bàn phím che, và khi gửi thì máy chủ thật vẫn từ chối (khách, không có `CHIP_TALK=ai`), Chip trả câu soạn sẵn; công tắc phụ huynh ở `/family` ẩn thẻ trong chat.

## 12. Giai đoạn 2 (chưa làm)

- **Phụ huynh cho con dưới 18 gõ chữ**: cột cờ đồng ý trên thành viên nhóm gia đình (cần **một migration**), API bật/tắt cho phụ huynh, prompt chặt hơn cho trẻ, test PGlite. Công tắc tắt Hỏi Chip theo tài khoản con (thay cho công tắc theo máy) làm cùng lúc.
- Chip gợi ý nghỉ khi người dưới 18 gần hết giờ theo `age.ts` (cần đọc giờ đã chơi trong tấm).
- "Khoa học trong game" cho game nhà làm (câu Chip viết tay như `chip-lines.ts`).
- Hỏi lại khi câu gõ của người lớn chưa rõ: nút chọn sẵn kèm "Bỏ qua", rồi gợi ý game trong kho, **dùng lại `src/lib/search/clarify.ts`** (gợi ý của phiên cha 19/12/2026, rút từ đánh giá bản xuankhanh1612/CoworkingPartner). Chưa làm vì câu soạn sẵn không bao giờ mơ hồ, còn ô gõ chỉ mở khi `CHIP_TALK=ai`; sau mỗi câu trả lời, các nút câu hỏi vẫn luôn hiện để hỏi tiếp.
- Nếu số liệu tốt: Chip 3D bằng three.js của hành tinh (chỉ khi có số liệu người chơi thích).

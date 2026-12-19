# 38 · Hỏi lại cho rõ: trình tìm game biết hỏi lại

Ngày viết: 19/12/2026. Áp dụng cho trình tìm game ở `/search`. Chat Chíp vẫn dùng chip "Hỏi thêm" như cũ (xem mục 7).

## 1. Ý tưởng

Khi game thủ gõ một câu còn mơ hồ ("chơi gì", "chán quá, chơi gì giờ", "game nhẹ nhàng"), trình tìm game **hỏi lại tối đa 1–2 câu ngắn có nút chọn sẵn** thay vì đoán mò một danh sách. Người chơi chạm là chọn, hoặc bấm **"Bỏ qua, gợi ý luôn"** để xem game ngay.

Đi kèm là một dải nhỏ **"Mình hiểu là: …"**. Đây là phiên bản gọn của một "đồ thị niềm tin": những ý đã biết hiện thành chip (bấm × để bỏ), những ý còn thiếu hiện thành chip viền đứt sau chữ **"Chưa rõ:"** (Chơi cùng · Tâm trạng · Thời gian).

| 390×844 | 1440×900 | Bỏ qua (390×844) |
| --- | --- | --- |
| ![Thẻ hỏi lại trên điện thoại](anh/38-hoi-lai-390.webp) | ![Thẻ hỏi lại trên máy tính](anh/38-hoi-lai-1440.webp) | ![Sau khi bỏ qua](anh/38-bo-qua-390.webp) |

## 2. Nguồn cảm hứng và giấy phép

Lấy cảm hứng từ ý tưởng của app Google AI Studio "Proactive Co-Creator" (repo `khanhlegood3/ProactiveCoCreator`). Ba ý tưởng mượn: AI chủ động hỏi lại thay vì đoán, giữ một bản ghi những gì đã biết / còn thiếu về ý người dùng, và cho người dùng xem lại và sửa trước khi tạo kết quả.

**Không chép mã, câu chữ hay thiết kế.** Các file trong repo đó có dòng SPDX Apache-2.0 nhưng repo **không có file LICENSE**. Theo luật dự án (file 05 mục 3: chỉ nhận mã có giấy phép rõ ràng; repo thiếu file giấy phép thì không chuyển mã), toàn bộ phần này được viết mới bằng stack hiện có (Next.js 15, React 19, Tailwind v4), không thêm thư viện.

## 3. Phần đã bỏ và lý do

| Bỏ | Lý do |
| --- | --- |
| Bảng điều khiển crypto, Solana, USDC/USDT, token | Luật A3: không crypto, NFT, token |
| Bảng "game portal ops": số liệu "verified" bịa, đường thanh toán, gem, hộp/rương loot, ký quỹ giải đấu | Luật A1, A2 (không cờ bạc, không hộp quà ngẫu nhiên), A5, và không bịa số liệu |
| Gemini, `@google/genai`, khoá API mới | Dự án đã có lớp AI tuỳ chọn (`ai-reader.ts`: Groq hoặc Claude, `FINDER_AI=off` để tắt). Không thêm nhà cung cấp, không đổi cài đặt Vercel |
| AI quyết định hỏi gì, AI tạo kết quả | Ở Game9K việc hỏi lại là **luật thuần**, chạy không cần AI. Game vẫn do `finder.ts` chọn từ kho tuyển chọn, AI không được đặt tên game |
| Hộp thoại "xem lại bản tóm tắt" trước khi tạo | Với việc tìm game, dải "Mình hiểu là" đã là bản tóm tắt sửa được ngay. Thêm một bước xác nhận sẽ làm chậm "một chạm là chơi" (P3) |

## 4. Luồng

1. Game thủ gõ câu, bấm Tìm. Máy chủ đọc câu bằng `readQuestion` (`ask.ts`) như trước.
2. `clarify()` (`src/lib/search/clarify.ts`, hàm thuần) nhìn các giá trị đã biết và quyết định có hỏi không.
3. Có hỏi: hiện câu của người chơi, dải "Mình hiểu là" / "Chưa rõ", rồi 1–2 thẻ hỏi. Không hiện danh sách đoán mò, không hiện thẻ "không tìm thấy". Hàng "Game chơi ngay" vẫn ở dưới, nên người chơi không bị chặn.
4. Chạm một đáp án: trang mở `/search?term=<câu cũ>, <đáp án>&via=ask`. Đáp án là đúng cụm chữ của chip `finder.say.*` nên bộ đọc hiểu lại được ở cả 12 ngôn ngữ. Đường link chia sẻ được, mở lại ra đúng kết quả.
5. "Bỏ qua, gợi ý luôn": `&skip=1`. Có ý nào đã biết thì gợi ý theo ý đó. Chưa biết gì ("chơi gì") thì trả game nổi bật trong kho theo thứ tự tuyển chọn, kèm câu "Chưa rõ ý nên đây là game nổi bật trong kho." và các chip "Hỏi thêm".
6. Bỏ một ý (×) thì ý đó quay về "Chưa rõ", và thẻ hỏi có thể hiện lại. Đây là cách **sửa**.

Câu hỏi và đáp án:

| Thẻ | Câu (vi) | Đáp án |
| --- | --- | --- |
| Chơi cùng ai | "Bạn chơi một mình hay cùng ai?" | Một mình · Hai người một máy · Cho bé chơi |
| Tâm trạng | "Hôm nay muốn nhẹ nhàng hay kịch tính?" | Thư giãn nhẹ nhàng · Kịch tính, tốc độ |
| Thời gian | "Bạn có bao lâu?" | Chỉ có 5 phút · Chơi cả buổi tối |

"Một mình" là giá trị mới `company.solo`. Bộ đọc cũng hiểu khi gõ thẳng ("chơi một mình", "game 1 người", "single player"). Nó không lọc game, vì hầu hết game chơi một mình được. Câu chỉ có "một mình" vẫn ra game theo thứ tự tuyển chọn.

## 5. Khi nào hỏi lại, khi nào không

**Hỏi** khi câu chưa có ý cụ thể và mới biết dưới 2 trong 3 ý (chơi cùng ai, tâm trạng, thời gian). Thứ tự hỏi là chơi cùng ai → tâm trạng → thời gian, vì hai người và trẻ em là luật cứng, lọc mạnh nhất.

| Câu | Hỏi |
| --- | --- |
| "chơi gì", "có game gì hay không", "chán quá, chơi gì giờ" | 2 thẻ: chơi cùng ai, tâm trạng |
| "game nhẹ nhàng", "có 5 phút" | 1 thẻ: chơi cùng ai |
| "game 2 người", "game cho bé" | 1 thẻ: tâm trạng |

**Không hỏi** khi:

- đã biết từ 2 ý trở lên ("5 phút, nhẹ nhàng");
- câu nêu thể loại ("đua xe"), kỹ năng ("rèn trí nhớ"), lộ trình ("lộ trình học tiếng Anh"), tên game hay chủ đề ("candy crush", "game mèo");
- trang đang hiện Lộ trình (Game Plan) hoặc câu thuộc nhóm kỳ bí bị chặn (A8);
- người chơi đã bấm "Bỏ qua".

**Giới hạn cứng:**

- **Không quá 2 câu cho cả lượt tìm.** Số thẻ được tính từ số ý đã biết (`ENOUGH − đã biết`, tối đa `MAX_CARDS = 2`), nên trả lời từng thẻ không bao giờ đẻ ra câu thứ ba. Có test.
- **Không chặn người chơi:** luôn có "Bỏ qua, gợi ý luôn" (nút chính) và "Hỏi câu khác". Không bắt buộc, không đếm ngược, không câu doạ.
- **Riêng tư:** chỉ hỏi về cách chơi. Không xin tên, email hay tuổi chính xác. Trẻ em dùng giới hạn tuổi mặc định của trình tìm game (7 tuổi, game không giới hạn tuổi) như trước. Câu hỏi lại không gửi gì sang AI; trang `/search` vẫn chỉ dùng bộ đọc từ khoá.

## 6. Cách đo

Ghi qua sự kiện `track` có sẵn (bảng `TrackEvent`, `app_private.ingest_events`). **Không cần migration.** Không ghi câu người chơi gõ, chỉ ghi tên ý.

| Sự kiện | props | Dùng để đo |
| --- | --- | --- |
| `finder_ask_shown` | `facets` ("company,mood"), `known` (số ý đã biết) | Mẫu số: số lần hiện thẻ |
| `finder_ask_pick` | `facet`, `value` | **Tỉ lệ bấm thẻ hỏi lại** = pick / shown |
| `finder_ask_skip` | `facets` | Tỉ lệ bỏ qua. Cao quá thì câu hỏi đang làm phiền |
| `finder_pick` | `gameSlug`, `position`, `via` (`direct` / `ask` / `skip`) | **Tỉ lệ bấm vào chơi sau gợi ý**, so ba nhóm `via` |

Truy vấn gợi ý (theo ngày):

```sql
SELECT day,
       count(*) FILTER (WHERE name = 'finder_ask_shown') AS shown,
       count(*) FILTER (WHERE name = 'finder_ask_pick')  AS picked,
       count(*) FILTER (WHERE name = 'finder_ask_skip')  AS skipped,
       count(*) FILTER (WHERE name = 'finder_pick' AND props->>'via' = 'ask')    AS play_after_ask,
       count(*) FILTER (WHERE name = 'finder_pick' AND props->>'via' = 'direct') AS play_direct
FROM public."TrackEvent"
WHERE name LIKE 'finder_%'
GROUP BY day ORDER BY day DESC;
```

**Mục tiêu sau 2 tuần:** tỉ lệ bấm thẻ ≥ 40%, tỉ lệ bỏ qua ≤ 30%, và tỉ lệ bấm vào chơi của nhóm `ask` không thấp hơn nhóm `direct`. Nếu bỏ qua vượt 50% thì giảm còn 1 thẻ cho câu trống, hoặc tắt hẳn.

## 7. Phần chưa làm và lý do

- **Chat Chíp:** đã có chip "Hỏi thêm" (`nextValues`) dưới mỗi câu trả lời, gần giống thẻ hỏi lại. Chưa đổi để giữ phạm vi nhỏ. Bước tiếp theo nếu số liệu tốt là dùng chung `clarify()` để chọn chip và thêm một dòng câu hỏi.
- **Trợ lý điền brief khi studio nộp game (`/studio/submit`): chưa làm, sau khi cân nhắc.** Lý do:
  - Form đã có những gì trợ lý định làm: 4 cam kết QA là ô tick **bắt buộc** (không tick thì không gửi được), `GameScan` tự kiểm link khi dán, khung "Cần chuẩn bị" bên cạnh, và đội Game9K duyệt QA từng game, có trả lại kèm mã luật.
  - "Độ dài phiên" chưa có trường nào. Muốn hỏi thì phải thêm cột và migration, vượt phạm vi việc này.
  - Độ tuổi và hướng màn hình là ô chọn có sẵn giá trị mặc định ("Mọi lứa tuổi", "Cả hai"). Hỏi lại cái studio đã thấy trên màn hình là thêm một bước cho studio nộp nhiều game.
  - Nếu làm sau: một khối "Xem lại trước khi gửi" ngay trên nút Gửi, theo luật thuần. Chỉ nhắc khi độ tuổi hay hướng màn hình vẫn là mặc định chưa đụng tới, hoặc mô tả quá ngắn; chạm để đổi, không chặn nút gửi.

## 8. Mã và test

- Luật hỏi lại: `src/lib/search/clarify.ts`. Test: `tests/player/clarify.test.ts` (hỏi khi nào, không quá 2 câu, bỏ qua luôn thắng, đáp án đọc lại được ở 12 ngôn ngữ, không gọi mạng hay AI).
- Bộ đọc: `src/lib/search/ask.ts`, thêm `company.solo`; cụm chữ của chip giờ cũng áp cách viết tắt (Spanish "e") và dấu gạch nối tách từ ("Что-то").
- Trình tìm game: `answerRead(..., { anyway: true })` cho trường hợp bỏ qua khi chưa biết gì.
- Giao diện: `src/components/search/finder-answer.tsx`, `src/app/search/page.tsx`, `search.tsx`.
- Chữ 12 ngôn ngữ: `tools/i18n/batches/finder-clarify.json`.
- Test điện thoại: thêm `/search?term=chơi gì` vào `tests/mobile/helpers.mjs`.

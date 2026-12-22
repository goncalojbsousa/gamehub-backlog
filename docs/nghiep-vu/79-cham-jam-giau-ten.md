# 79 · Chấm jam giấu tên: "So hai bài"

Lập ngày 22/12/2026. **Chủ dự án duyệt 22/12/2026**; cùng ngày duyệt ảnh và chốt: tên chỉ hiện khi giám khảo đã so xong tất cả các cặp của mình. Ý lấy từ phần "Compare" của Odysseus: so hai mô hình cạnh nhau mà không biết tên. Cần xong trước đợt chấm Hội làm game Giáng Sinh (19–22/01/2027, công bố 23/01/2027).

Luật jam chung: [tài liệu 70](70-game-jam-tet-2027.md). Ở đây chỉ ghi phần chấm giấu tên.

## 1. Ban tổ chức chọn cách chấm

Trang admin, tab "Studio", khối của từng hội, mục "Cách chấm của ban giám khảo":

| Cách | Giám khảo làm gì |
| --- | --- |
| **Chấm từng bài** (mặc định, như cũ) | Cho mỗi bài hai điểm 0–100 |
| **So hai bài, giấu tên** | So từng cặp "Bài A" / "Bài B" |
| **Cả hai** | Làm cả hai; mỗi cách tính một nửa |

- Khi có so cặp, chọn thêm **mỗi giám khảo so mỗi bài mấy lần** (1–10, mặc định 3).
- Hai hội hiện có vẫn ở "Chấm từng bài" cho tới khi ban tổ chức đổi. Nên đổi trước khi giám khảo bắt đầu.
- Đổi cách chấm sau khi đã "Tính điểm" thì phải tính lại mới công bố được. Công bố rồi thì khoá.

**Khối lượng việc:** số cặp của một giám khảo ≈ số bài × số lần ÷ 2.

| Số bài | 2 lần | 3 lần |
| --- | --- | --- |
| 10 | 10 cặp | 15 cặp |
| 20 | 20 cặp | 30 cặp |
| 40 | 40 cặp | 60 cặp |

Hội đủ 40 bài mà chỉ có 4 ngày chấm thì nên để 2 lần.

## 2. Giám khảo thấy gì

Ở `/jams/<slug>/judging`:

1. Hai bài cạnh nhau trên laptop; trên điện thoại có hai nút để chuyển qua lại. Mỗi lúc chỉ chạy một game. Có nút toàn màn hình.
2. Với từng tiêu chí trong `JUDGE_CRITERIA` (`src/lib/jams/rules.ts`), chọn Bài A, Ngang nhau hoặc Bài B:
   - **Cảm nhận chung** (`judgeScore`): đẹp, phút đầu dễ hiểu, tinh thần thương nhau;
   - **Chủ đề** (`themeScore`): chủ đề là một phần của cách chơi.
3. Phải mở cả hai bài mới gửi được. Gửi xong thì khoá, và chỉ hiện "Bạn đã chọn" với Bài A, Bài B cùng nút "Cặp tiếp theo".
   **So xong tất cả các cặp mới hiện tên**: danh sách các cặp đã so, kèm tên game và studio.
4. "Tôi có quan hệ với Bài A/B": bài đó không quay lại. "Có bài không mở được, đổi cặp khác": cặp đó không quay lại.
5. "Studio tôi có quan hệ": danh sách chỉ có tên studio, không nói bài nào của ai, để khai tránh mà không lộ bài.
6. Danh sách có tên (chấm từng bài khi chọn "Cả hai", hoặc kiểm chứng kiến thức) chỉ mở khi giám khảo đó đã so xong các cặp. Vì vậy nên kiểm chứng xong hết rồi hãy chuyển hội sang so cặp. Người chỉ kiểm chứng, không chấm điểm, thì không bị chặn.

Không có tiền thưởng, không đếm ngược, không chấm đỏ.

## 3. Công thức

Với **mỗi tiêu chí**, mỗi lần một bài được so: được chọn = 1, ngang nhau = ½, không được chọn = 0.

`Điểm của bài = 100 × (số lần được chọn + ½ × số lần ngang nhau) ÷ số lần được so`

Ví dụ: so 4 lần, được chọn 2 lần, ngang nhau 1 lần: 100 × 2,5 ÷ 4 = **62,5**.

- Gộp mọi lần so của mọi giám khảo.
- **Cả hai cách:** (điểm so cặp + trung bình điểm chấm từng bài) ÷ 2. Bài chỉ có một cách thì lấy cách đó, nên mọi giám khảo cần làm đủ cả hai phần, nếu không các bài không cùng một thang.
- Hai điểm này vào đúng chỗ cũ của công thức §7 tài liệu 70: 25% giám khảo, 15% chủ đề, 60% số liệu người chơi.

**Vì sao không dùng Bradley–Terry:** mô hình đó tính cả độ mạnh của đối thủ nhưng khó giải thích, và cần nhiều lần so. Cách đếm này ai cũng tính lại được bằng tay. Điểm yếu: bài gặp toàn đối thủ mạnh thì hơi thiệt. Mỗi bài được so số lần gần bằng nhau và đối thủ chọn ngẫu nhiên nên thiệt ít đi, nhưng không hết khi số lần so thấp.

## 4. Chọn cặp

`app_private.jam_next_pair` chọn theo thứ tự: bài mà giám khảo này so ít nhất, rồi cặp mà ít giám khảo khác đã nhận nhất, rồi ngẫu nhiên. Bài nào là A, bài nào là B cũng ngẫu nhiên.

- **Đủ số lần:** mỗi giám khảo gặp mỗi bài ít nhất số lần đã chọn; hội ít bài thì gặp mọi bài khác. Một bài có thể hơn một chút khi tổng bị lẻ. Đổi cặp nhiều lần thì có thể thiếu.
- **Không lặp cặp** với cùng giám khảo: khoá duy nhất trong database.
- **Không bao giờ là bài của studio mình**, bài đã khai tránh, bài chưa đạt QA hay trượt kiểm chứng: kiểm cả khi chọn cặp và khi ghi (trigger `jam_pair_guard`), áp dụng cho cả admin.
- Khai tránh, hoặc vào studio, **sau** khi đã so: bỏ cả cặp, để bài còn lại không được lợi hay chịu thiệt. Bài rời hội cũng vậy.

## 5. Giấu tên tới đâu

Khi giám khảo còn cặp chưa so, máy chủ không gửi về tên game, thành viên, ảnh, link hay mã bài của cặp nào, kể cả cặp đã trả lời; chỉ có mã cặp. Tên studio chỉ có trong danh sách khai quan hệ, không gắn với game. Khung game mở qua `/api/jams/<slug>/pairs/<id>/play?side=A`, máy chủ chuyển tiếp tới game.

Những chỗ **không giấu được**:

- **Bên trong game:** màn hình đầu có thể ghi tên game hay logo studio. Có thể nhắc studio bỏ logo ở bản dự thi.
- **Có cặp mới sau khi đã xong:** thêm bài đạt QA hay tăng số lần so thì giám khảo có thêm cặp, trong khi đã biết tên các bài cũ. Tên lại được giấu cho tới khi so xong, nhưng không làm quên được. Nên chốt bài và số lần so trước khi chấm.
- **Trang hội công khai** hiện tên bài từ ngày chơi, và admin thấy mọi tên ở trang quản trị.
- Người mở công cụ lập trình của trình duyệt vẫn thấy địa chỉ game đang chạy.

## 6. Kỹ thuật

- Migration `prisma/migrations/20270122130000_jam_pairwise_judging/migration.sql`. **Chưa áp lên Supabase.** Phải áp **trước** khi gộp mã, vì trang giám khảo và khối hội ở trang admin đọc cột mới.
  - `GameJam`: thêm `judgingMode`, `pairRounds`, `judgingSetById`, `judgingSetAt`.
  - Bảng `JamPair`, RLS bật, không cấp quyền cho `anon`, `authenticated`.
  - Thay thân bốn hàm cũ: `game_jam_guard`, `jam_score_guard`, `jam_compute`, `jam_publish`. Hội "Chấm từng bài" tính ra điểm như trước.
- `src/lib/jams/pairs.ts`; API `POST /api/jams/<slug>/pairs`, `PATCH /api/jams/<slug>/pairs/<id>`, `PATCH /api/admin/jams/<slug>`; giao diện `judging/pair-board.tsx`.
- Test: `tools/db-test/jam_pairwise.test.sql` (luật, chọn cặp, công thức), `tests/player/jam-voting-judging.test.ts` (không trả tên khi còn cặp, khoá, studio của mình).
- Ảnh: `docs/screenshots/jam-pairwise/` (bài dự và studio trong ảnh là bịa, game chạy trong khung là game của Game9K).

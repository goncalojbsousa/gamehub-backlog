# 115 · Chống gian lận điểm: bảng xếp hạng và Thách bạn

Trạng thái: ngưỡng ở mục 5 đã duyệt 24/12/2026; phần còn lại chờ chủ dự án duyệt. Migration `prisma/migrations/20270128090000_score_integrity` **chưa áp** lên Supabase.

Nguyên tắc: hệ thống chỉ cần biết **điểm có hợp lý không** và **mỗi người một dòng**. Không cần tên thật, email hay ảnh. Mọi luật dưới đây chỉ đọc `PlayEvent` đã có. Không lưu IP, không lấy dấu vân tay trình duyệt, không dùng dịch vụ bên thứ ba.

## 1. Đã có gì, còn hở chỗ nào

| Phần | Đã có | Còn hở (trước tài liệu này) |
| --- | --- | --- |
| Điểm vô lý | `GameScoreLimit`: phân vị 99,9 tính mỗi đêm. Điểm vượt ngưỡng nhận `flags & 2`, không lên kỷ lục, bảng hay link thách đấu | Game dưới 1000 mẫu thì chưa có ngưỡng. Không xét thời gian chơi. Không cần `ROUND_START`. Lượt có giờ sai hoặc cũ hơn 30 ngày được tính vào bảng **hôm nay** |
| Số lượt gửi | Mỗi người 1 lần đồng bộ mỗi 500 ms, tối đa 100 sự kiện một lần. XP có trần mỗi ngày | Không giới hạn số lượt có điểm. `POST /api/share` không có giới hạn nào |
| Một người một dòng | Bảng gộp theo người chơi. Mỗi tài khoản chỉ có một người chơi chính (chỉ mục `Player_one_linked_per_user`). Khách đăng nhập thì được gộp vào tài khoản | Không hở với tài khoản. Khách thì xem mục 4 |
| Link thách đấu | Chỉ nhận điểm máy chủ đã thấy trong một lượt không bị cờ | Phụ thuộc vào các luật điểm ở trên |

## 2. Luật mới

Điểm bị cờ vẫn được nhận và giữ trong `PlayEvent`, và máy của người chơi vẫn giữ kỷ lục của họ. Điểm đó không lên bảng công khai, không tính vào thách đấu, không tạo được link thách đấu. Máy chủ trả lời y như mọi điểm khác, **không có thông báo nào**.

| Cờ (kèm `2`) | Luật | XP kỷ lục, thử thách ngày |
| --- | --- | --- |
| `16` | Điểm quá cao so với thời gian chơi (mục 2.1) | Không tính |
| `32` | Từ lượt có điểm thứ 31 trong 60 giây, cùng người, cùng game | Không tính |
| `8` | Game tự làm (`g9k-…`) gửi `ROUND_END` mà không có `ROUND_START` nào trước đó | Vẫn tính |
| `1` | Không biết lượt chơi lúc nào: giờ ở tương lai, hoặc cũ hơn 30 ngày | Vẫn tính |

Hai dòng cuối có thể do mạng hoặc đồng hồ, nên chỉ mất chỗ trên bảng.

### 2.1 Trần điểm mỗi giây

Mỗi đêm `compute_score_limits` tính cho từng game, từ 90 ngày gần nhất. Mỗi mẫu là mức tốt nhất trong ngày của một người chơi. Kết quả nằm ở bảng `GamePaceLimit`. Một điểm chỉ bị cờ khi **đủ cả ba** điều kiện:

1. Game đã có ít nhất 100 mẫu.
2. Điểm mỗi giây hơn **10 lần** mức của phân vị 99.
3. Điểm cao hơn điểm của 99% người chơi. Nhờ vậy ván ngắn có điểm bình thường không bao giờ bị cờ.

Game tính điểm thấp là tốt (Sudoku, Dò mìn) không có luật này, vì điểm chính là thời gian.

Thời lượng lượt do máy chủ tính từ `ROUND_START` tới `ROUND_END`, ghi ở cột mới `PlayEvent.roundMs`. Không dùng `durationMs`, vì bảng Game Jam cộng cột đó thành thời gian chơi.

### 2.2 Giới hạn link chia sẻ

Mỗi người tạo tối đa 30 link mới trong 10 phút. Quá mức thì máy chủ trả 429. Máy của người chơi giữ link và tự gửi lại sau, nên không mất link nào. Link đã lưu vẫn trả lời bình thường.

## 3. Tránh phạt nhầm người chơi giỏi

- **Chơi khi mất mạng rồi gửi một loạt:** giới hạn tính theo giờ chơi, không theo giờ gửi.
- **Mạng chập chờn, `ROUND_START` tới sau `ROUND_END`:** khi nó tới, máy chủ xét lại lượt đó và đưa điểm lên bảng, tính cả vào thách đấu.
- **Chơi tiếp từ bản lưu (`G9K.load`):** lượt chỉ bắt đầu lại ở lần mở này. Trước khi kết luận quá nhanh, máy chủ cộng cả thời gian chơi (`PLAY_TIME`) từ lượt có điểm trước.
- **Mở hai tab cùng game:** thời lượng lấy theo lượt bắt đầu sớm hơn, nên không bị ngắn đi.
- **Một người gian lận không kéo được trần:** mỗi người chỉ góp một mẫu mỗi ngày.

## 4. Chưa chặn được

- **Người biết lập trình** có thể gửi giả cả `ROUND_START`, giờ chơi và điểm vừa phải. Muốn chặn phải chạy lại ván trên máy chủ. Luật ở đây chặn điểm vô lý, không chứng minh ai là người thật.
- **Khách xoá dữ liệu trình duyệt** thành người chơi mới, nên có thể có thêm một dòng ẩn danh. Chặn việc này cần dấu vân tay hoặc IP, trái nguyên tắc ở đầu tài liệu.
- **Thẻ khoe điểm (`RESULT`)** chưa kiểm tra điểm với máy chủ. Thẻ này không lên bảng và không phải thách đấu.
- **Game của studio** không bắt buộc có `ROUND_START`, vì có game tự gửi tin nhắn mà không dùng `g9k.js`. Thiếu `ROUND_START` thì cũng không tính được điểm mỗi giây.
- **Game mới** chưa đủ 100 mẫu thì chưa có trần. Trần học từ các lượt gửi sau khi áp migration.

## 5. Nới ngưỡng 99,9% (chủ dự án duyệt 24/12/2026)

Ngưỡng cũ là đúng phân vị 99,9, nên khi game có từ 1000 mẫu, kỷ lục thật của người giỏi nhất cũng bị ẩn. Ngưỡng mới:

- Game điểm cao là tốt: chỉ cờ khi điểm **hơn 2 lần** phân vị 99,9.
- Game tính giờ: chỉ cờ khi thời gian **dưới một nửa** phân vị 0,1.
- Phân vị bằng 0 hoặc âm thì game đó không có ngưỡng.

`GameScoreLimit.limitScore` chứa sẵn ngưỡng đã nới, nên lúc nhận điểm và lúc đọc bảng luôn dùng chung một số. Ngưỡng mới có hiệu lực từ lần chạy job đêm đầu tiên sau khi áp migration. Điểm đã bị cờ trước đó không được xét lại.

## 6. Kiểm thử

- `tests/player/score-integrity.test.ts`: từng luật, trên Postgres tạm đã chạy mọi migration.
- `tools/db-test/score_integrity.test.sql`: job đêm và cách tính thời lượng.
- `tools/db-test/implausible_scores.test.sql`: ngưỡng mới ở mục 5, cả hai chiều điểm.

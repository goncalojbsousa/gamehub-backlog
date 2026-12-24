# 115. Nhãn "Ai làm game này": người làm hay có dùng AI

Ngày: 24/12/2026. Trạng thái: chờ chủ dự án duyệt câu chữ, SQL và PR.

Game thủ và cha mẹ biết hình ảnh, âm thanh, chữ, giọng đọc và mã của một game do người làm, có AI hỗ trợ hay do AI tạo. Nhãn chỉ kể lại lời khai. Nó không phải điểm số, không đổi thứ hạng, không ẩn game.

Nhãn đứng cạnh nhãn "Đã kiểm chứng kiến thức" ([tài liệu 76](76-nhan-kiem-chung-kien-thuc.md)) nhưng khác loại: nhãn kia chỉ tiến sĩ thật ký mới có; nhãn này là lời khai của người làm game, được Game9K xem lại.

## 1. Mức khai báo

Năm phần, mỗi phần một mức:

| Phần | Được chọn |
|---|---|
| Hình ảnh | 3 mức |
| Âm thanh và nhạc | 3 mức, hoặc "Game không có phần này" |
| Chữ và lời thoại | 3 mức, hoặc "Game không có phần này" |
| Giọng đọc | 3 mức, hoặc "Game không có phần này" |
| Mã | 3 mức |

| Mức | Khi nào chọn |
|---|---|
| **Người làm** | Người vẽ, thu, viết. Không dùng AI tạo nội dung cho phần này |
| **Người làm, có AI hỗ trợ** | Người làm phần chính; AI gợi ý, sửa lỗi, tạo vài chi tiết |
| **AI tạo, người chọn và sửa** | AI tạo phần chính; người ra đề, chọn, sửa. Giọng tổng hợp thuộc mức này |

"Game không có phần này" được thêm vào vì nhiều game không có giọng đọc. Thiếu lựa chọn này, studio phải khai sai. Trang game không nhắc tới phần game không có.

## 2. Ai khai, ai xác nhận

```
Studio nộp game (/studio/submit) hoặc gửi bản mới (/studio/games/<game>/builds)
  → khai đủ 5 phần
  → đội kiểm tra thấy lời khai trong tab Studio, cạnh tờ khai quyền
  → game lên kệ: trang game ghi "Đã khai báo, Game9K đang xem lại"
  → admin bấm "Xác nhận" ở tab "Duyệt game": trang game hiện từng mức
```

- **Admin không sửa lời khai của studio.** Thấy chưa đúng thì trao đổi ở luồng Phản hồi; studio khai lại khi gửi bản mới. Admin bỏ xác nhận được bất cứ lúc nào.
- **Bản mới khai khác bản cũ** thì lời khai mới thay vào và chờ xác nhận lại. Khai giống thì giữ xác nhận. Quay về bản trước thì lời khai của bản đó quay về theo.
- Nếu lời khai đổi trong lúc admin đang xem, nút "Xác nhận" báo "Lời khai vừa đổi" và không ghi gì.
- Game có lời khai chờ xác nhận xếp lên đầu danh sách "Duyệt game", ngay sau game hết hạn chạy thử.
- Mỗi lần xác nhận hay bỏ xác nhận đều ghi vào nhật ký admin (`CURATION_MADE_BY`).

**Xác nhận nghĩa là gì:** Game9K đã đọc lời khai và không thấy điều gì trái với game. Không ai nhìn sản phẩm mà biết chắc phần nào do AI làm, nên trang game luôn ghi "Theo lời khai của studio."

**Tờ khai quyền không hỏi hai lần.** Trước đây form có câu "Dùng AI để làm game: không / một phần / phần lớn". Câu đó được bỏ; máy tính ra từ 5 câu trả lời (quá nửa số phần là "AI tạo" thì là "phần lớn"). Ô ghi công cụ AI vẫn còn và bắt buộc khi có dùng AI, vì điều khoản studio mục 4 yêu cầu. Ô này chỉ đội Game9K và chủ studio đọc.

## 3. Hiển thị

Một dòng chữ nhỏ ở `/play/<game>`, dưới khung game, ngay sau nhãn của tiến sĩ:

> **Ai làm game này:** Người làm: hình ảnh, chữ và lời thoại · Người làm, có AI hỗ trợ: mã · AI tạo, người chọn và sửa: giọng đọc · Theo lời khai của studio.

| Tình huống | Dòng chữ |
|---|---|
| Đã xác nhận | Từng mức như trên; phần còn thiếu ghi "Chưa khai báo: …" |
| Đã khai, chưa xác nhận | "Đã khai báo, Game9K đang xem lại" |
| Chưa khai | "Chưa khai báo" |
| Không đọc được database | Không có dòng nào (không ghi "Chưa khai báo" khi chưa biết) |

- Mọi mức cùng một màu chữ. Không biểu tượng cảnh báo, không phần trăm, không "điểm người thật".
- Không nằm trong khung game. Khi chơi toàn màn hình chỉ có game.
- Dựng trên máy chủ, đủ 12 ngôn ngữ, không thêm JavaScript cho trang game.
- Trang game được lưu đệm: sau khi admin xác nhận hay bỏ xác nhận, dòng chữ có thể mất tới khoảng 12 phút mới đổi, như các thay đổi khác ở "Duyệt game".

Đề bài ghi trang `/game/[slug]`. Trang đó đã bỏ ngày 23/12/2026 ([luật 01](../quy-tac/01-san-pham.md)), nên nhãn nằm ở `/play/<game>`, trang giới thiệu của mọi game hiện nay.

## 4. Game Game9K tự làm

Game9K khai theo cùng thang, ở tab "Duyệt game", và được khai từng phần: phần nào chưa chắc thì để "Chưa khai báo". Trang game ghi "Theo lời khai của Game9K."

Migration chỉ ghi sẵn **một** điều có nguồn trong kho mã:

| Game | Phần | Mức | Nguồn |
|---|---|---|---|
| Chip Tìm Đồ Tiếng Anh (`g9k-english-hunt`) | Giọng đọc | AI tạo, người chọn và sửa | Giọng tổng hợp Piper `en_GB-cori-medium`, CC BY 4.0 ([tài liệu 111b](111b-nguon-tim-do-tieng-anh.md)) |

Dòng này cũng chờ admin xác nhận. Các game tự làm khác hiện "Chưa khai báo" cho tới khi chủ dự án khai. Nhiều game trong số đó được viết cùng công cụ AI, nên phần mã, chữ và hình cần khai đúng như vậy.

Game trong kho tuyển chọn không do studio nộp thì không có ai khai thay: luôn là "Chưa khai báo".

## 5. Dữ liệu (migration `20270128090000_made_by_label`)

| Bảng | Cột mới | Ý nghĩa |
|---|---|---|
| `GameSubmission` | `madeBy` JSONB | Lời khai kèm bài nộp, đủ 5 phần; trống ở bài cũ |
| `GameBuild` | `madeBy` JSONB | Lời khai kèm bản mới, đủ 5 phần, không đổi sau khi gửi |
| `GameCuration` | `madeBy` JSONB | Lời khai của bản đang chạy, được thiếu phần |
| `GameCuration` | `madeByConfirmedAt` | Lúc admin xác nhận; trống là chưa |

- Khoá: `art`, `audio`, `text`, `voice`, `code`. Giá trị: `HUMAN`, `ASSISTED`, `AI`, `NONE`.
- Hàm `app_private.made_by_ok` kiểm hình dạng JSON trong 3 ràng buộc CHECK. Hàm canh `game_build_guard` viết lại, giữ mọi luật cũ, thêm `madeBy`.
- Không có dữ liệu cá nhân.

**Thứ tự khi phát hành: áp migration TRƯỚC khi gộp và triển khai mã.** Migration chỉ thêm cột cho phép trống nên mã đang chạy không bị ảnh hưởng. Nếu mã lên trước, tab "Duyệt game", hàng chờ của studio, việc nộp game và gửi bản mới sẽ lỗi vì thiếu cột; trang game vẫn chạy và chỉ thiếu dòng nhãn.

## 6. API

| Phương thức, đường dẫn | Việc | Ai |
|---|---|---|
| `POST /api/studio/submissions`, `PUT /api/studio/submissions/[id]` | Thêm `madeBy`, bắt buộc | Thành viên studio |
| `POST /api/studio/games/[slug]/builds` | Thêm `madeBy`, bắt buộc; `aiNote` khi có dùng AI | Thành viên studio |
| `PUT /api/admin/curation/[slug]/made-by` | `{madeBy, confirmed}`: xác nhận lời khai của studio, hoặc khai cho game Game9K | ADMIN |

Mã: luật ở `src/lib/made-by/rules.ts`, chữ ở `src/components/made-by/`. Test: `tests/player/made-by.test.ts`, `tools/db-test/made_by_label.test.sql`.

Ảnh màn hình: [`docs/design/screens/made-by-label/`](../design/screens/made-by-label/).

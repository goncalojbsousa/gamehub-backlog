# 117 · Wiki Game9K (giai đoạn 1)

Ngày: 24/12/2026. Trạng thái: chủ dự án đã duyệt làm giai đoạn 1. Phần nền tảng nằm trên nhánh `claude/wiki-foundation`, **chờ chủ dự án duyệt ảnh và gộp**.

## 1. Mục đích

Người chơi gặp một điều lạ trong game thì có chỗ tra ngay: từ này nghĩa là gì, Mặt Trăng cách ta bao xa, game này chơi thế nào. Wiki và [Bài Viết từ Chip](94-tin-cua-chip.md) chia việc rõ ràng:

| | Bài Viết từ Chip (`/news`) | Wiki (`/wiki`) |
| --- | --- | --- |
| Kiểu nội dung | Bài có ngày đăng, giọng kể của Chip | Trang tra cứu, không cũ đi |
| Khi có thay đổi | Viết bài mới | Sửa trang cũ, đổi `updated` |
| Dẫn sang nhau | | Wiki dẫn sang bài của Chip bằng `newsSlugs`, không viết trùng |

## 2. Trang chủ là một thư viện

Chủ dự án, 24/12/2026: "áp dụng vào game 9K theo dạng kệ sách tủ học khoa thư viện và chip". Sáu nhóm ban đầu tách thành tám khoa, mỗi khoa đúng một danh mục trong địa chỉ:

| Khoa | Địa chỉ | Màu gáy sách |
| --- | --- | --- |
| Khoa Trò chơi | `/wiki/games` | Xanh dương |
| Khoa Vũ trụ | `/wiki/space` | Chàm |
| Khoa Sự sống | `/wiki/life` | Xanh lá |
| Khoa Hoá học | `/wiki/chemistry` | Tím |
| Thế giới Game9K | `/wiki/world` | Cam |
| Sự kiện | `/wiki/events` | Đỏ |
| Studio | `/wiki/studios` | Xanh két |
| Từ điển | `/wiki/glossary` | Nâu |

- **Mỗi trang là một cuốn sách:** gáy có tên sách và số phút đọc (số từ của `body` chia 200, ít nhất 1 phút).
- **Kệ "Mới lên kệ"** xếp theo `updated`. **Kệ "Chip chọn hôm nay"** có ba cuốn, mỗi cuốn một khoa, chọn theo ngày Việt Nam ở máy chủ, ai cũng thấy giống nhau.
- **Trang chủ** bày tối đa 10 cuốn mỗi khoa. Bấm "Xem cả tủ sách" để thấy đủ, kèm tóm tắt từng trang.
- **Điện thoại:** mỗi khoa một hàng sách cuộn ngang trong khung của nó. **Laptop:** hai tủ cạnh nhau, mỗi tủ hai kệ.
- **Chip là thủ thư:** chào ở đầu trang, và có thẻ "Chip giải thích" trong bài (mục 7).

Kệ và sách vẽ bằng HTML, CSS dựng sẵn ở máy chủ, viết mới hoàn toàn. Ý tưởng kệ sách lấy từ repo `khanhlx6/9K-Highlights` (bản fork của `Nutlope/gloss`). Hai repo đó **không có giấy phép**, nên không lấy mã, CSS, hình hay nội dung nào.

Bản tiếng Anh thêm `/en` ở đầu. Địa chỉ viết bằng tiếng Anh và không đổi về sau ([tài liệu 46](46-duong-dan-tieng-anh.md)).

## 3. Ai viết

**Giai đoạn 1 (đang làm):** đội Game9K viết, AI soạn nháp, người duyệt qua PR. Trên trang chưa có nút sửa.

**Giai đoạn 2 (chưa làm, cần chủ dự án duyệt riêng):**

- Studio sửa trang của game mình.
- Người lớn đã đăng nhập gửi đề xuất sửa; đội Game9K duyệt rồi mới hiện.
- Mỗi trang có bảng lịch sử: ai sửa, sửa gì, ngày nào.

Giai đoạn 2 cần database. Giai đoạn 1 không có migration, không đụng Supabase.

## 4. Luật nội dung

Luật gốc: [02 · Nội dung an toàn](../quy-tac/02-noi-dung-an-toan.md). Riêng wiki:

- **Tự viết.** Không chép Wikipedia hay nguồn CC BY-SA, GPL, phi thương mại. Có thể dùng chúng để tìm nguồn gốc; `sources` ghi nguồn gốc.
- **Số liệu khoa học** lấy từ NASA, JPL, ESA, sách giáo khoa đại học, bài báo khoa học hoặc cơ quan chính phủ. Trang `space`, `life`, `chemistry` có ít nhất một nguồn.
- Chỉ nói về loài và tế bào có thật. Viết "khối tế bào lạ". Không máu me.
- Mùa Giáng Sinh: thông điệp "thương yêu nhau", mời mọi người (A6).
- Không nêu tên cổng game khác. Chỉ tả việc đang có; việc chưa có ghi "Sắp ra mắt".
- **Không điền `reviewedBy`** và không viết "Đã kiểm chứng kiến thức": chỉ tiến sĩ thật mới cấp được (P7).
- Câu ngắn, trẻ 10 tuổi đọc hiểu được.

`tests/player/wiki.test.ts` chặn phần lớn các lỗi trên.

## 5. Cách thêm một trang

1. Tạo tệp `src/data/wiki/<danh mục>/<slug>.ts`. Tên tệp là địa chỉ. Mẫu: `src/data/wiki/space/moon.ts`.
2. Tệp viết `export default { … } satisfies WikiPage`. Các trường nằm ở `src/lib/wiki/types.ts`; **không đổi tên trường**, muốn thêm thì chỉ thêm trường không bắt buộc.
3. Viết cả `vi` và `en`. Thiếu `en` thì `/en/...` hiện bản tiếng Việt kèm một dòng báo, và không vào kết quả tìm kiếm.
4. Chạy `npm run test:player`. Lệnh này tự gom trang vào danh sách (`tools/wiki/list.cjs`), không cần khai báo ở đâu khác.

| Trường | Ghi chú |
| --- | --- |
| `summary` | Một câu, 40 đến 160 ký tự |
| `body` | Markdown: `##`, `###`, đoạn văn, danh sách (lồng một cấp), bảng, `>`, **đậm**, *nghiêng*, liên kết. Không HTML, không ảnh |
| Liên kết trong bài | Trang của mình viết `/wiki/space/moon`, không ghi ngôn ngữ. Trang ngoài viết đủ `https://` |
| `gameIds` | `id` trong `src/data/own-games.ts` (ví dụ `g9k-xe-ui-tuyet`), không phải tên trên địa chỉ |
| `related` | `danh-mục/slug` của trang **đã có**. Trang đang nằm ở nhánh khác thì chờ gộp rồi mới thêm |

## 6. Hộp thông tin

Trang game tự lấy từ kho: Thể loại, Tuổi, Kỹ năng, Studio (bản tiếng Anh: Genre, Age, Skills, Studio). Dòng viết tay trong `infobox` đứng sau; **trùng nhãn thì dòng viết tay thắng**.

- **Độ dài lượt:** kho chưa có số liệu này, nên ai viết trang thì tự ghi vào `infobox` nếu biết chắc.
- **"Ai làm game này"** ([tài liệu 115](115-nhan-nguoi-lam-hay-ai.md)): trang game tự hiện lời khai giống ở `/play/...`. Lời khai đang chờ xem lại thì ghi "Đã khai báo, Game9K đang xem lại". Game chưa khai thì hộp thông tin không có dòng này. **Không viết tay dòng này trong `infobox`**, test sẽ chặn.

## 7. Cách trang chạy

- Trang tiếng Việt và tiếng Anh dựng sẵn khi deploy. Mười ngôn ngữ còn lại đọc bản tiếng Anh, dựng ở lượt xem đầu, canonical trỏ về `/en`.
- Markdown chuyển thành HTML ở máy chủ bằng mã tự viết (`src/lib/wiki/markdown.ts`), không thêm thư viện. Trình duyệt chỉ tải thêm ô tìm kiếm và thẻ "Chip giải thích"; danh sách tìm (`/api/wiki/vi`, `/api/wiki/en`) tải khi người đọc bấm vào ô.
- **"Chip giải thích":** lúc dựng trang, máy chủ tìm trong bài những từ trùng tên một trang `glossary` cùng ngôn ngữ và gạch chân **lần đầu** từ đó xuất hiện. Tiêu đề, liên kết và đầu bảng để nguyên. Chạm vào thì hiện `summary` của trang từ điển kèm link: trên điện thoại là tấm trượt từ dưới lên, trên laptop là thẻ nhỏ cạnh chữ. Không dùng AI, không gọi mạng; người viết không phải đánh dấu gì. Từ có tên khác thì ghi vào `infobox` của trang từ điển, nhãn đúng là `Cách gọi khác` (bản tiếng Anh: `Also called`), các tên cách nhau bằng `, `. Chỉ ghi tên thật riêng: từ thường gặp như "hành động" sẽ bị gạch chân sai chỗ. Nếu chính **tên trang** cũng là từ thường ngày (ví dụ "Loop", "Reflex" trong tiếng Anh) thì thêm `commonTitle: ['en']`: bài khác không tự gạch chân tên đó nữa, còn các cách gọi khác vẫn được gạch chân.
- "Từ trong ngày" chọn theo ngày Việt Nam ở máy chủ, ai cũng thấy cùng một từ. Trang dựng lại mỗi giờ.
- "Trang ngẫu nhiên" là `/wiki/random`, máy chủ chuyển hướng 307.
- Lối vào: chân trang, và nút "Đọc trên Wiki" ở trang chơi `/play/...` của game có trang wiki. Nút này nằm dưới khung game, không đè lên game và không hiện khi toàn màn hình. Trang `/game/[slug]` đã bỏ từ 23/12/2026.

## 8. Trang mẫu

Phiên nội dung được thay bằng bản đầy đủ: `games/time-train`, `studios/game9k`, `space/moon`, `life/photosynthesis`, `chemistry/water-molecule`, `world/chip`, `glossary/gravity`, `events/christmas-2026`.

**Mức đọc nguồn:** bốn trang NASA của `space/moon` đã mở đọc. Nguồn của `life/photosynthesis`, `chemistry/water-molecule` và `glossary/gravity` mới đọc qua **trích đoạn kết quả tìm kiếm**, vì mạng của phiên chặn openstax.org và usgs.gov. Chưa tiến sĩ nào xác nhận.

## 9. Ảnh

Ảnh thư viện và thẻ "Chip giải thích" chụp từ bản dựng thử ngày 24/12/2026 gom trang của mọi nhánh nội dung (159 trang), để thấy tủ khi đầy sách.

| | Laptop 1440 | Điện thoại 390 |
| --- | --- | --- |
| Thư viện | ![Thư viện Wiki trên laptop](anh/wiki/library-1440.webp) | [Ảnh cả trang](anh/wiki/library-390.webp) |
| Chip giải thích | ![Thẻ cạnh chữ](anh/wiki/chip-explains-1440.webp) | ![Tấm trượt từ dưới lên](anh/wiki/chip-explains-390.webp) |
| Trang game | ![Trang game trên laptop](anh/wiki/game-1440x900.webp) | [Ảnh cả trang](anh/wiki/game-390.webp) |

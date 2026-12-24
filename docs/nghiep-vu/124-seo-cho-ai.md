# 124 · Để AI tìm kiếm hiểu và dẫn link Game9K

Chủ dự án duyệt 24/12/2026. Mục đích: ChatGPT, Perplexity, Google AI… đọc được Game9K là gì, có game nào, và dẫn đúng link.

## 1. `/llms.txt` và `/en/llms.txt`

Tệp Markdown theo [llmstxt.org](https://llmstxt.org): tiêu đề `# Game9K`, một đoạn tóm tắt, rồi các mục có link.

| Mục | Lấy từ |
| --- | --- |
| Bắt đầu | tên và mô tả SEO của từng trang (`src/lib/seo/pages.ts`) |
| Danh mục game | `PLAYCOMBO_CATEGORIES` có ít nhất một game, và các môn của Game giáo dục |
| Game do Game9K tự làm | `own-games.ts`, tiếng Anh ở `own-games-en.ts` |
| Wiki | các danh mục đã có trang |
| Bài Viết từ Chip | mọi bài đã đăng |
| Về Game9K | giới thiệu, phụ huynh, bảo mật, điều khoản, bản quyền, studio, báo chí |

- Không có danh sách gõ tay: thêm game, bài hay danh mục Wiki thì tệp tự có. Chỉ đoạn tóm tắt là chữ riêng, ở `src/lib/seo/llms.ts`.
- Game lấy từ `indexableGames()`, cùng danh sách với sitemap, nên game bị ẩn, đã gỡ hoặc ngoài tuyển chọn không vào. Game xúc xắc (`HOME_EXCLUDED`) bị lọc thêm. Game rời kệ thì bài hướng dẫn của nó cũng rời tệp.
- Dựng lại nhiều nhất 5 phút một lần (nhịp đọc danh sách game studio). Quản trị viên ẩn game thì tệp đổi ở lần dựng lại kế tiếp.
- Chỉ có tiếng Việt và tiếng Anh, là hai ngôn ngữ của bài viết và Wiki. `/ja/llms.txt`… trả 404.
- Chưa làm `/llms-full.txt`: sitemap và các danh mục đã dẫn tới mọi trang.

## 2. JSON-LD trên trang game

Địa chỉ trang game là `/play/<slug>`. (`/game/<slug>` là trang IGDB cũ, nay chuyển về `/games`.)

Trang đã có `VideoGame` và `BreadcrumbList` từ trước. Lần này sửa ở `src/lib/catalog/jsonld.ts`:

- **Tên** theo ngôn ngữ của trang, giống tiêu đề người chơi thấy. Tên tiếng Việt đi kèm ở `alternateName`.
- **Người làm** ghi rõ tên: Game9K cho game tự làm, tên studio cho game studio nộp. Trước đây chỉ có mã trỏ tới dữ liệu không nằm trên trang game. Game khác để trống.
- **Mô tả** bỏ câu nào nhắc tên cổng game khác (`src/lib/seo/other-portals.ts`).

Tuổi (`typicalAgeRange`) lấy từ `minAge()`: số cao hơn giữa mức sàn trong mã và `GameCuration.ageRating`. Game cho mọi lứa tuổi thì không ghi. Không có `aggregateRating` hay `review`.

Ảnh bìa của game bên ngoài vẫn nằm trên máy chủ của nơi phát hành, nên **địa chỉ ảnh** còn chứa tên miền đó.

## 3. Kiểm tra

- `tests/player/ai-search.test.ts`: dạng tệp, đủ game và bài, không lọt game bị ẩn hay xúc xắc, không tên cổng khác, đúng bộ luật câu chữ, JSON-LD của từng game.
- `robots.txt` không đổi và không chặn riêng bot AI nào: mọi bot theo cùng một luật.

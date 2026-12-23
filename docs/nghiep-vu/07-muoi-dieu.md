# 10 điều làm nên Game9K

Ngày: 16/12/2026. **Danh sách sửa 23/12/2026** (chủ dự án duyệt): bám những điều Game9K làm tốt hơn các cổng game lớn. Chủ dự án yêu cầu: mọi tính năng phải bám 10 điều Game9K làm tốt hơn cổng game hàng đầu như Poki, và nói rõ để **game thủ**, **phụ huynh** và **nhà đầu tư** tin được.

**Quy tắc:** trang công khai chỉ nói điều sản phẩm làm được hôm nay. Tính năng mới phải ghi nó phục vụ điều số mấy. Tính năng bị gỡ thì sửa câu tương ứng. Trang công khai không nêu tên cổng game khác.

## 10 điều (từ 23/12/2026)

Chữ trên trang nằm ở khoá `about.reason1Title` … `about.reason10Text` trong `src/constants/i18n/*.ts`, 12 ngôn ngữ.

| # | Điều | Bằng chứng trong sản phẩm |
|---|---|---|
| 1 | Game khoa học vui, công khai nguồn | 13 game trong `src/data/own-games.ts`: `g9k-pond-drop`, `g9k-leaf-cell`, `g9k-molecule-lab`, `g9k-nerve-path`, `g9k-heart-beat`, `g9k-rice-field`, `g9k-pea-garden`, `g9k-meal-journey`, `g9k-carbon-chain`, `g9k-immune-team`, `g9k-organ-tank`, `g9k-cell-patrol`, `g9k-chip-runner`. `g9k-river-detective` là câu đố suy luận nên không đếm. Nguồn: tài liệu 74b, 81b–86b, 87 (mục 5), 88b–91b, 93b trong repo công khai |
| 2 | Tiến sĩ ký mới có nhãn, công khai cả lỗi sai | `showsLabel` trong `src/lib/expert/knowledge-rules.ts`, nhãn ghi lĩnh vực của người ký: `src/lib/expert/knowledge-checked.ts` ([tài liệu 76](76-nhan-kiem-chung-kien-thuc.md)). Số câu phải sửa: 9 trên 13 game (tài liệu 74b, 81b–86b, 87, 88b). Ngày 23/12/2026 `/games?shelf=fact-checked` trên game9k.com chuyển về `/play`, tức chưa game nào có nhãn |
| 3 | Chip dẫn đường | Chip có mặt trong cả 13 game ở `public/g/`; hướng dẫn chơi ở `/news` (`src/data/news/`, [tài liệu 94](94-tin-cua-chip.md)) |
| 4 | Tiếng Việt, mở là chơi | `src/constants/i18n/` (12 ngôn ngữ); chơi không cần tài khoản. Tài liệu ghi bài trong chương trình cho 8 game: 81–88 |
| 5 | Cả nhà cùng chơi | Nhóm gia đình ([tài liệu 06](06-nhom-gia-dinh.md)); `/api/family/gifts`, `src/components/home/family-inbox.tsx`; không có chat |
| 6 | Cha mẹ yên tâm | `GAME_LIMIT_MS`, `DAY_LIMIT_MS` trong `src/lib/player/age.ts`; `isProfilePublic` mặc định tắt; `src/data/age-ratings.ts` |
| 7 | Chia sẻ theo thói quen người Việt | `src/components/share/share-sheet.tsx` (Zalo đứng đầu, mã QR), `src/components/play/result-card.tsx`, khoá `challenge.rematch` |
| 8 | Chỉ giải trí lành mạnh | `REMOVED_CATEGORIES`, `REMOVED_GAME_IDS`; studio không chọn được thể loại này; test chặn tên cờ bạc |
| 9 | Chọn lọc và nói rõ vì sao | [Luật chọn](09-tuyen-chon-game.md); `PUBLISHED_GAMES` trong `src/lib/press/game-count.ts`; bấm điểm: `src/components/play/quality-badge.tsx` |
| 10 | Studio mọi nước, giữ bản quyền | `/studio/submit`, ô quốc gia trong `src/lib/studio/declaration.ts`; không độc quyền: `src/components/legal/studio-terms.ts`; số liệu: `src/lib/studio/stats.ts`, `/studio/insights` |

### Chỗ khác bản chữ chốt đầu, vì chưa đúng với sản phẩm

Chủ dự án duyệt các chỗ sửa này ngày 23/12/2026.

- **Điều 1:** trang ghi "hơn 12 game" theo lời chủ dự án khi duyệt; số đếm hiện tại là 13 (Chip Khám Phá Cơ Thể vừa gộp). Bỏ "có nguồn cho từng câu": chỉ một số game hiện nguồn ngay trong game, và tài liệu nguồn còn câu "Chưa tra" hoặc "Chưa có nguồn".
- **Điều 2:** bỏ "Tiến sĩ kiểm" ở tiêu đề vì chưa tiến sĩ nào kiểm. Bỏ "tự rà từng câu": phần rà do AI làm, thường chỉ các câu chính, và chưa làm cho 4 game (tài liệu 89, 90, 91, 93). Bỏ "đúng chuyên môn" vì code không chặn tiến sĩ khác ngành, chỉ hiện lĩnh vực của người ký. Tên nhãn lấy theo khoá `kc.badge.title` ở từng ngôn ngữ (tiếng Anh: "Fact-checked").
- **Điều 3:** thêm lại Bài Viết từ Chip ngày 23/12/2026, sau khi PR #333 gộp. Trang ghi "viết hướng dẫn chơi", chưa ghi "từng game": lúc này mới 2 trên 13 game khoa học có bài đã đăng (Chip Ghép Phân Tử, Chip Và Đội Bạch Cầu), 10 bài còn `draft: true`, Chip Khám Phá Cơ Thể chưa có bài. Đủ 13 bài đã đăng thì đổi thành "từng game" được. Tên lấy theo khoá `nav.chip.news`.
- **Điều 4:** "nhiều game khoa học bám chương trình học", không nói chung mọi kiến thức.

Nhãn ở điều 2 tự tắt khi đổi bản với game nhà làm và game studio; game ở trang ngoài thì ADMIN phải bấm "Bản mới, cần xác nhận lại" (tài liệu 76, mục 4).

### Danh sách cũ (16/12/2026) đi đâu

| Điều cũ | Nay |
|---|---|
| 1. Chỉ giải trí lành mạnh | Điều 8 |
| 2. Game được chọn lọc | Điều 9 |
| 3. Thấy mình tiến bộ | Không còn trong danh sách; tính năng vẫn chạy |
| 4. Chơi cùng nhóm bạn | Thách đấu vào điều 7, "không có chat" vào điều 5 |
| 5. Cha mẹ yên tâm | Điều 6 |
| 6. Cả nhà cùng chơi, 7. Gửi game cho con | Gộp vào điều 5 |
| 8. Mở là chơi | Điều 4 |
| 9. Tự làm game, gửi game | Phần studio thành điều 10; tự làm game (`/playground`) không còn trong danh sách, tính năng vẫn chạy |
| 10. Nói thật, làm rõ | Cách chấm điểm và "không số người dùng ảo" vào điều 9 |

Tài liệu viết trước 23/12/2026 ghi "điều số mấy" là theo số cũ.

## Ai đọc trang nào

- Game thủ: trang chủ, `/about`.
- Phụ huynh: `/parents` (link ở chân trang và cuối trang chủ). Trang nói cả phần chưa làm được: chơi không đăng nhập thì không bị chặn giờ, game của đối tác có thể có quảng cáo riêng.
- Nhà đầu tư, đối tác: `/about#investors`. Tách phần đang chạy và phần đang chuẩn bị, không đăng số ước đoán, không chào bán chứng khoán.

## Nhãn tuổi

`src/data/age-ratings.ts` đặt mức sàn theo tên, mô tả và thể loại: mọi game bắn súng từ 12+, 33 game bắn người thật, máu me hoặc hẹn hò 16+. Admin chỉ nâng được, không hạ được dưới mức sàn. Tuổi tính theo phía an toàn (coi như chưa tới sinh nhật). Trang chủ, gợi ý và kế hoạch chơi không đưa game 16+ ra; thử thách hằng ngày chỉ chọn game cho mọi lứa tuổi. Game 16+ vẫn tìm được trong danh mục, có nhãn trên thẻ. Đây là đánh giá ban đầu, chưa ai chơi thử từng game.

Đã gỡ thêm *Stand Modes and Cases 3D*: game mở hòm ăn may rồi mua bán vật phẩm, thực chất là mô phỏng cờ bạc.

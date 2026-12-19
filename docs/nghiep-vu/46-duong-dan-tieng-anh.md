# 46 · Mọi đường dẫn bằng tiếng Anh

Chủ dự án yêu cầu ngày 19/12/2026: "sửa tất cả các link đều phải tiếng English cho đồng bộ SEO quốc tế : viết thành Skill". Quy tắc nằm ở skill `game9k-english-urls` (`.claude/skills/game9k-english-urls/SKILL.md`). Tài liệu này ghi lại lần áp skill cho toàn bộ site: kiểm kê, bảng cũ → mới, phần còn chờ.

Nguyên tắc chung:

- **Đường dẫn** luôn là tiếng Anh. **Chữ trên trang** vẫn theo ngôn ngữ người chơi ("Đêm Giáng Sinh", "Ô ăn quan", "Cờ caro").
- **Không đổi khoá lưu trữ:**
  - id game (`GameCuration.gameSlug`, điểm, kỷ lục, `localStorage`);
  - `EventSponsor.eventSlug = 'mua-giang-sinh'`;
  - id chủ đề hành tinh (`kim`, `tet`…).

  Khi id hiện ra trên URL, thêm một tên công khai tiếng Anh ánh xạ sang id cũ.
- **Không viết SQL nào.** Mọi thay đổi chỉ nằm ở route, tên file và bảng ánh xạ trong mã.
- **Mọi đường dẫn cũ đều chuyển hướng vĩnh viễn** trong `redirects()` của `next.config.mjs`. Next trả `308`, giữ nguyên query string, và giữ phương thức `POST` cho API. Giữ ít nhất 12 tháng.

## 1. Kiểm kê (19/12/2026)

| Loại | Đã xem | Không đạt |
|---|---|---|
| Route trang trong `src/app` | toàn bộ thư mục | `/events/mua-giang-sinh` |
| Route API | toàn bộ thư mục | `/api/story/tet`; `/api/three-body/*`, vì từ cấm theo luật nội dung; 33 API cũ viết camelCase (`getLogs`, `banUser`…) |
| Slug công khai `/play/<id>` của game tự làm | 19 game | 14 id tiếng Việt chưa có tên tiếng Anh (3 game đã có tên từ 16/12) |
| Slug sự kiện `/events/<slug>` | `christmas-2026`, `lunar-new-year-2027` | không |
| Slug hành tinh `/journey/<planet>` | id thiên thể tiếng Anh | không |
| File `public/g/*.html`, `*.js` | 52 file | 15 file: cờ vua 3D, cờ vua thang đấu, gấp chuỗi, ô ăn quan, caro |
| Ảnh bìa `public/g/covers` | 60 file | 15 file của 5 game trên |
| Ảnh hành tinh `public/planets` | 72 file | 40 file: ngũ hành, 12 con giáp, `noel`, `tet`, `trungthu`, `ty_ran` (có gạch dưới) |
| Khoá query | `term`, `category`, `shelf`, `sort`, `page`, `room`, `plan`, `from`… | không |
| Anchor | `#badges`, `#game-plan`, `#report-rounds`… | không |
| Sitemap, canonical, hreflang | `SITEMAP_PAGES`, `pageMeta` | `/events/mua-giang-sinh` |
| Thông báo đẩy | `url: '/daily'` | không |
| Ảnh chia sẻ `/s/<code>` | dùng `SEASON_PATH` | đi theo `/events/christmas-season` |

**Ngoại lệ có ghi lý do** (danh sách `EXCEPTIONS` trong `tests/player/english-urls.test.ts`):

- tên thương hiệu: `chip`, `9kship`, `9kcar`, `g9k`;
- link ngắn: `c`, `s`;
- route nội bộ `/games/v/…`;
- tên viết tắt: `og`, `sw`, `fx`, `bg`, `3d`, `exo`;
- 33 API camelCase cũ. Đây là API nội bộ: người chơi không thấy, không chia sẻ, `/api/` không được lập chỉ mục. Đổi tên phải sửa mọi chỗ gọi cùng lúc, nên để cho một lượt sau.

## 2. Bảng cũ → mới (đã làm trong PR này)

### Route và API

| Cũ | Mới | Ghi chú |
|---|---|---|
| `/events/mua-giang-sinh` | `/events/christmas-season` | Sự kiện đang chạy, link đã được chia sẻ. Redirect 308. Nhà tài trợ vẫn lưu dưới khoá `mua-giang-sinh` (`SEASON_SLUG`). |
| `/api/story/tet` | `/api/story/lunar-new-year` | Redirect 308. |
| `/api/three-body/run`, `/light`, `/week` | `/api/orbit-lab/run`, `/light`, `/week` | Redirect `/api/three-body/:path*` sang `/api/orbit-lab/:path*`. 308 giữ `POST`. |
| `src/components/three-body/` | `src/components/orbit-lab/` | Thư mục mã, không phải URL. Đổi để tên cấm không còn trong cây mã. |
| `src/lib/astro/three-body.ts`, `three-body-server.ts` | `orbit-sim.ts`, `orbit-lab-server.ts` | Như trên. |
| `tools/i18n/three-body-copy.mjs` | `tools/i18n/orbit-lab-copy.mjs` | Như trên. |

### Địa chỉ game tự làm (id lưu trữ giữ nguyên)

| Id (cũ, vẫn là khoá DB) | `/play/` mới |
|---|---|
| `g9k-xe-ui-tuyet` | `/play/g9k-snow-plow` |
| `g9k-dau-phao-tuyet` | `/play/g9k-snow-duel` |
| `g9k-me-cung-giang-sinh` | `/play/g9k-snow-maze` |
| `g9k-xay-thap` | `/play/g9k-tower-stack` |
| `g9k-ban-sao` | `/play/g9k-star-raid` |
| `g9k-o-an-quan` | `/play/g9k-mandarin-square-capturing` |
| `g9k-co-caro` | `/play/g9k-gomoku` |
| `g9k-co-vua-3d` | `/play/g9k-chess-3d` |
| `g9k-co-vua-thang-dau` | `/play/g9k-chess-ladder` |
| `g9k-xep-bi` | `/play/g9k-five-balls` |
| `g9k-ran-san-moi` | `/play/g9k-snake` |
| `g9k-do-min` | `/play/g9k-minesweeper` |
| `g9k-noi-so` | `/play/g9k-number-order` |
| `g9k-gap-chuoi` | `/play/g9k-chain-fold` |

Cặp id → slug nằm ở hai nơi, có test giữ khớp:

- `OWN_GAME_SLUGS` trong `next.config.mjs`: redirect `/play/<id>` sang `/play/<slug>`, và rewrite ngược lại;
- `PUBLIC_SLUGS` trong `src/data/own-games.ts`: dùng cho `playPath()` và `idFromSlug()`.

Các link `/play/${id}` viết tay trong trang người chơi đổi sang `playPath(id)`: tìm game, chat, hộp quà gia đình, sự kiện, thách đấu, chương truyện, hồ sơ, tổng kết, kỹ năng, launchpad và `/random`. `COOP_PATH` đổi thành `/play/g9k-snow-plow?room=new`. Trang quản trị vẫn mở `/play/<id>`, và redirect sẽ đưa sang địa chỉ mới.

### Ảnh hành tinh (`public/planets/<tên>-600.webp`, `-1200.webp`)

| Cũ | Mới | Cũ | Mới |
|---|---|---|---|
| `kim` | `element-metal` | `ty` | `zodiac-rat` |
| `thuy` | `element-water` | `suu` | `zodiac-ox` |
| `hoa` | `element-fire` | `dan` | `zodiac-tiger` |
| `tho` | `element-earth` | `mao` | `zodiac-cat` |
| `moc` | `element-wood` | `thin` | `zodiac-dragon` |
| `noel` | `christmas` | `ty_ran` | `zodiac-snake` |
| `tet` | `lunar-new-year` | `ngo` | `zodiac-horse` |
| `trungthu` | `mid-autumn` | `mui` | `zodiac-goat` |
| | | `than` | `zodiac-monkey` |
| | | `dau` | `zodiac-rooster` |
| | | `tuat` | `zodiac-dog` |
| | | `hoi` | `zodiac-pig` |

Bảng ánh xạ nằm ở `src/lib/planet/image-names.json`. Ba nơi đọc bảng này:

- `planetImage()` trong `src/lib/planet/themes.ts`;
- `tools/planets/shoot.mjs`, khi chụp lại ảnh;
- `next.config.mjs`, để tạo redirect cho từng file cũ.

Id chủ đề (`kim`, `tet`…) giữ nguyên, vì nhóm và cảnh 3D đang lưu theo id này.

## 3. Phần còn chờ: file game trong `public/g/`

Ba nhánh đang sửa các file này: `claude/chip-kit`, PR #187 và PR #189. Chờ chúng merge vào main rồi mới chạy:

```bash
node tools/urls/rename-own-game-files.mjs --dry-run   # xem trước
node tools/urls/rename-own-game-files.mjs
npm run test:player && npm run build
```

Script làm bốn việc:

1. `git mv` 30 file;
2. sửa mọi chỗ nhắc tên file: `own-games.ts`, các `<script src>` trong file game, `importScripts`, `new Worker`, test và tài liệu;
3. thêm redirect `/g/<cũ>` sang `/g/<mới>` cho từng file vào `MOVED`;
4. xoá danh sách `PENDING_GAME_FILES` trong test.

Đã chạy thử trên một worktree tạm: 696/696 test player qua.

| Cũ | Mới |
|---|---|
| `caro.html`, `caro.js`, bìa `caro.*` | `gomoku.*` |
| `co-vua-3d.html`, `.js`, bìa | `chess-3d.*` |
| `co-vua-core.js` | `chess-core.js` |
| `co-vua-thang-dau.html`, `.js`, bìa | `chess-ladder.*` |
| `co-vua-thang-dau-3d.js` | `chess-ladder-3d.js` |
| `co-vua-thang-dau-doi-thu.js` | `chess-ladder-opponents.js` |
| `co-vua-thang-dau-worker.js` | `chess-ladder-worker.js` |
| `gap-chuoi.html`, `.js`, bìa | `chain-fold.*` |
| `gap-chuoi-core.js` | `chain-fold-core.js` |
| `o-an-quan.html`, `.js`, bìa | `mandarin-square-capturing.*` |

Điểm và kỷ lục không bị ảnh hưởng:

- `g9k.js` không đọc tên file;
- khoá `localStorage` (ví dụ `g9k-co-vua-thang-dau`) và id điểm là id game, không phải tên file;
- iframe lấy `url` từ `own-games.ts`, và script sửa luôn `url` này.

**Việc phải làm thêm trước khi chạy script (PM nhắc ngày 19/12):** `chip-kit.js` (PR #191) đặt khoá `localStorage` `g9kc_*` theo `location.pathname`. Vì vậy:

- đọc lại mọi khoá `localStorage` và IndexedDB của từng game sẽ đổi tên;
- khoá nào phụ thuộc tên file hoặc tên trang thì thêm bước chuyển dữ liệu một lần: đọc khoá cũ, ghi sang khoá mới, rồi đánh dấu đã chuyển. Như vậy người chơi không mất kỷ lục, số lần gợi ý hay cài đặt;
- viết test cho bước chuyển dữ liệu này.

Script hiện chưa làm bước này, vì lúc viết script `chip-kit.js` chưa có trên main. Kỷ lục trên máy chủ (`GameCuration.gameSlug`) không đổi.

Đổi tên xong, `public/g/snow-plow.js` (nhánh #189) còn `COOP_PLAY_PATH = '/play/g9k-xe-ui-tuyet'`. Link này vẫn chạy nhờ redirect, nhưng nên sửa thành `/play/g9k-snow-plow` trong cùng lượt.

## 4. Chặn hồi quy

`tests/player/english-urls.test.ts` kiểm tra mọi đoạn route trong `src/app` và mọi tên file trong `public/` (trừ `public/g/vendor`):

- chỉ gồm `[a-z0-9.-]`;
- mỗi từ phải nằm trong danh sách `APPROVED` hoặc `EXCEPTIONS` có lý do;
- không chứa từ cấm theo `docs/quy-tac/` (danh sách `BANNED` trong test): tên truyện bị cấm, cờ bạc, tôn giáo, người ngoài hành tinh.

Test cũng kiểm tra:

- địa chỉ `/play/` của mọi game tự làm, sitemap, trang sự kiện, nhà tài trợ và ảnh hành tinh;
- mọi đường dẫn cũ có redirect vĩnh viễn, và thư mục cũ đã biến mất.

Khi thêm route mới có từ chưa có trong danh sách, thêm từ đó vào `APPROVED` nếu là tiếng Anh. Nếu không phải tiếng Anh, đổi tên route.

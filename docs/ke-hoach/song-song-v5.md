# Kế hoạch tổng thể v5 và chia việc song song

Lập ngày 16/12/2026. Người điều phối (PM): phiên Claude chính, nhánh `claude/inspiring-clarke-b2ar3q`.

Căn cứ:
- Thiết kế v5 đã được chủ dự án duyệt hướng: [docs/design/v5/README.md](../design/v5/README.md), 18 màn N1–N11, T1–T2, X1–X5. **Đề xuất mặc định của từng màn là đặc tả để code**, trừ khi chủ dự án đổi.
- Doc 10 (cốt truyện 9K), Doc 11 (nhu cầu game thủ), Doc 13 (mạng lưới tiến sĩ, sẽ viết lại theo hướng mới).
- Hướng mới nhất của chủ dự án: đang chơi thì chỉ có game; tiến sĩ chỉ **xác nhận game** và **định hướng cho game**, không làm lớp học tập bên ngoài. Tài liệu MentorStar PRD/SOW là mẫu quy trình (đề bài có mã, cổng duyệt, điều kiện loại ngay, ngưỡng mở rộng).
- Luật cứng: không game bài, cờ bạc, đỏ đen; không NFT, không tiền mã hoá; không quảng cáo hay quà vật chất trong phần thưởng nhóm.

## 1. Mục tiêu

| Đợt | Hạn | Nội dung |
|---|---|---|
| A | 31/12/2026 | Nhóm bạn thành hành tinh: toạ độ, cấp, XP chung tuần, chuỗi nhóm, lên cấp, thẻ sau lượt chơi (N2, N3, N4, N6, N7, N8) |
| B | 15/01/2027 | Bản đồ vũ trụ 9K, ghé thăm, thả tim (N9, N10); cài đặt hành tinh (N11); trang nhóm desktop (N5); mạch truyện và lễ Tết nhóm (T1, T2); trang chủ (N1) |
| C | 31/01/2027 | Tiến sĩ xác nhận và định hướng game (X1–X5); game Xe ủi tuyết 3D vào kho game nhà làm |

Đã xong trước kế hoạch này: hành tinh 3D Pocket World trên trang nhóm, ảnh HD 2D cho máy yếu (commit 476e061); phần nền dữ liệu hành tinh (migration `20261219090000_group_planet`, chưa áp Supabase).

## 2. Phần nền dùng chung (PM làm trước, đã có trên nhánh PM)

1. **Cột hành tinh trên `FriendGroup`** (migration `20261219090000_group_planet`, test `tools/db-test/group_planet.test.sql`):
   - `planetTheme` (NULL = chọn từ id nhóm bằng `groupPlanetTheme()` trong `src/lib/planet/themes.ts`)
   - `planetLevel` (1–99), `planetXp` (≥ 0)
   - `posX`, `posY`, `posZ`: cả ba hoặc không có; trong khối −99…99; tâm bán kính dưới 9 dành cho hành tinh của Game9K; không hai nhóm cùng một điểm
   - `posChangedAt`: lần đổi toạ độ duy nhất trong 24 giờ đầu
   - `onMap`: chỉ nhóm bạn bè, mặc định tắt; nhóm gia đình không bao giờ lên bản đồ
2. **Hành tinh 3D và ảnh 2D**: `src/features/pocket-world/**`, `src/components/planet/**`, `src/lib/planet/themes.ts`, `public/planets/*.webp`, `tools/planets/shoot.mjs`.
3. **Vùng đánh dấu** để các nhánh không sửa chồng lên nhau:
   - 12 file `src/constants/i18n/*.ts`: mỗi luồng thêm khoá ngay dưới dòng `// ── Sx … ──` của mình.
   - `prisma/schema.prisma`: mỗi luồng thêm model ngay dưới dòng `// ── Sx … ──` cuối file. Sửa model có sẵn thì chỉ thêm dòng, không đổi thứ tự.

## 3. Các luồng việc và cái nào chạy song song

```
Đợt 1 (song song ngay):  S1 Hành tinh nhóm   S2 Vũ trụ 9K   S3 Mạch truyện   S4 Tiến sĩ xác nhận   S6 Xe ủi tuyết
                               │                  │               │                  │
Đợt 2 (sau khi gộp):           └──────────────────┴───────────────┴──── S5 Trang chủ N1 ┘
Đợt cuối (PM):            gộp nhánh → chạy toàn bộ test → áp migration Supabase mỗi tính năng 1 lần → báo cáo
```

| Luồng | Màn | Chạy song song? | Phụ thuộc |
|---|---|---|---|
| S1 Hành tinh nhóm | N2, N3, N4, N6, N7, N8, N11, N5 | Có | Chỉ phần nền |
| S2 Vũ trụ 9K | N9, N10 | Có | Phần nền (đọc `posX/Y/Z`, `onMap`, `planetLevel`) |
| S3 Mạch truyện | T1, T2 | Có | Phần nền (đọc `planetLevel`) |
| S4 Tiến sĩ xác nhận game | X1–X5 | Có | Không |
| S6 Game Xe ủi tuyết | Kho game nhà làm | Có | Không |
| S5 Trang chủ N1 | N1 | **Không**, đợt 2 | Cần S1 (dải nhóm) và S4 (`isExpertVerified`) đã gộp |

Lý do chia như vậy: mỗi luồng có thư mục, bảng dữ liệu và khoá dịch riêng; chỗ gặp nhau duy nhất là các cột hành tinh, và các cột đó PM đã làm trước. Trang chủ là nơi nhiều luồng cùng hiện ra, nên để sau.

## 4. Quyền sở hữu file (mỗi file chỉ một luồng sửa)

| Luồng | Được sửa | Tiền tố migration | Nhánh |
|---|---|---|---|
| S1 | `src/app/friends/**` (trừ `[id]/story/**`), `src/app/family/**`, `src/app/api/friends/**`, `src/lib/friends/**`, `src/lib/planet/progress.ts`, `src/lib/planet/coords.ts`, `src/components/group/**`, phần nhóm trong `src/app/daily/**`, `docs/nghiep-vu/14-*.md` | `202612200…` | `claude/g9k-s1-hanh-tinh-nhom` |
| S2 | `src/app/universe/**`, `src/app/api/universe/**`, `src/lib/universe/**`, `src/components/universe/**`, `docs/nghiep-vu/15-*.md` | `202612210…` | `claude/g9k-s2-vu-tru-9k` |
| S3 | `src/app/friends/[id]/story/**`, `src/app/api/story/**`, `src/lib/story/**`, `src/components/story/**`, `src/data/story/**`, `docs/nghiep-vu/16-*.md` | `202612220…` | `claude/g9k-s3-mach-truyen` |
| S4 | `src/app/admin/expert/**`, `src/app/api/admin/expert/**`, `src/app/expert/**`, `src/lib/expert/**`, `src/components/expert/**`, `docs/nghiep-vu/12-*.md`, `docs/nghiep-vu/13-*.md`, `docs/nghiep-vu/17-*.md`; thêm 1 tab vào `src/app/admin/page.tsx`; thêm huy hiệu vào trang game (chỉ 1 dòng import + 1 thẻ) | `202612230…` | `claude/g9k-s4-tien-si-xac-nhan` |
| S6 | `public/g/snow-plow*`, `public/g/vendor/three-r128*`, `public/g/covers/snow-plow*`, `src/data/own-games.ts` (thêm 1 mục), `docs/nghiep-vu/18-*.md` | `202612240…` | `claude/g9k-s6-xe-ui-tuyet` |

Ai cũng được: thêm file test mới `tests/player/<luồng>-*.test.ts`, `tools/db-test/<luồng>_*.test.sql`; thêm khoá dịch dưới vùng đánh dấu của mình; thêm route mới vào `tools/perf/budget.mjs`.

Cần sửa file của luồng khác thì **không sửa**, ghi vào mục "Việc cần PM nối" trong tài liệu nghiệp vụ của luồng, PM nối lúc gộp (thường chỉ là 1 đường link hoặc 1 thẻ).

## 5. Hợp đồng giữa các luồng

- **Cấp và XP hành tinh**: S1 tính và ghi `FriendGroup.planetLevel`, `planetXp` (công thức N4: mục tiêu tuần = 250 XP × số người đã chơi tuần trước, ít nhất 500; mỗi người góp tối đa 60 XP/ngày; XP tính cho mọi nhóm, tối đa 5 nhóm). Luồng khác chỉ đọc hai cột này.
- **Toạ độ**: S1 cấp toạ độ khi hành tinh ra đời (`src/lib/planet/coords.ts`, ngẫu nhiên, không trùng, ngoài tâm). Nhóm cũ chưa có toạ độ thì cấp khi mở trang nhóm lần đầu. S2 chỉ đọc.
- **Hiện trên bản đồ**: S1 làm nút bật/tắt `onMap` trong cài đặt (N11). S2 chỉ hiện nhóm `onMap = true`, không hiện tên hay email thành viên.
- **Chương truyện**: S3 mở chương theo `planetLevel`; S3 xuất component `<StoryEntry groupId>` để PM gắn vào trang nhóm.
- **Xác nhận của tiến sĩ**: S4 xuất `src/lib/expert/verified.ts` với `isExpertVerified(gameSlug): Promise<boolean>` và `expertVerifiedSlugs(): Promise<string[]>` (chỉ đọc, có cache). S5 dùng cho hàng "Mới ra mắt · Tiến sĩ xác nhận".
- **Game nhà làm**: S6 theo mẫu `src/data/own-games.ts` + `public/g/g9k.js`, GameCuration qua migration như `20261217090000_own_games`.

## 6. Luật chung cho mọi luồng

1. Viết tài liệu nghiệp vụ trước (`docs/nghiep-vu/<số>-<tên>.md`: luồng màn, API, dữ liệu, quyền, ca lỗi), rồi mới code, rồi test.
2. Database theo `CLAUDE.md`: một tính năng một migration; chạy `npm run test:db` (PGlite). **Phiên con không áp lên Supabase**; PM áp một lần ở đợt cuối.
3. Trước khi đẩy: `npx tsc --noEmit`, `npm run lint`, `npm run test:db`, `npm run test:player`, `npm run build`, `npm run perf:budget`; trang có giao diện thì chạy `npm run test:mobile` và chụp màn hình theo skill `game9k-screen-check`.
4. Theo các skill trong `.claude/skills/`: `game9k-fast-load`, `game9k-mobile-check`, `game9k-player-delight`, `game9k-screen-check`.
5. Chữ trên giao diện bằng tiếng Việt, đủ 12 ngôn ngữ (`Catalogue` bắt buộc đủ khoá).
6. Không tạo PR, không gộp nhánh, chỉ đẩy lên nhánh của mình. Commit kết thúc bằng dòng `Co-Authored-By` và `Claude-Session` như phiên PM.
7. Không đưa tên mô hình vào commit; không lộ email hay dữ liệu người dùng.

## 7. Đợt cuối (PM)

1. Gộp lần lượt S4 → S6 → S1 → S2 → S3 vào nhánh PM, gỡ xung đột, nối các "Việc cần PM nối".
2. Làm S5 (trang chủ N1) hoặc giao phiên con sau khi gộp.
3. Chạy đủ CI cục bộ.
4. Áp từng migration lên Supabase một lần (`apply_migration`), ghi `_prisma_migrations` kèm SHA-256. Nếu chưa được duyệt sau 1 phút thì xếp hàng chờ, trình chủ dự án một lượt.
5. Báo cáo chủ dự án; hỏi gộp vào `main` bằng một câu riêng.

## 8. Việc chủ dự án cần làm (không chặn tiến độ)

- Trên Vercel: đặt `GROQ_API_KEY`, `CRON_SECRET`, khoá VAPID, `AUTH_ZALO_*`.
- Xem lại các "Đề xuất (đặc tả)" trong thiết kế v5; đổi chỗ nào thì báo, PM chuyển cho luồng tương ứng.

## 9. Đợt 2 (giao 16/12/2026, sau khi gộp S1, S2, S3, S4, S6)

Đợt 1 đã gộp đủ vào nhánh PM; 6 migration chờ áp Supabase: `20261219090000_group_planet`, `20261220090000_s1_planet_progress`, `20261221090000_universe_hearts`, `20261222090000_story`, `20261223090000_expert_verification`, `20261224090000_own_game_snow_plow`.

| Luồng | Việc | Được sửa | Tiền tố migration | Nhánh |
|---|---|---|---|---|
| S5 Trang chủ N1 | Dải "Nhóm của bạn" (≤ 80px, chỉ khi đã đăng nhập và có nhóm), hàng "Mới ra mắt · Tiến sĩ xác nhận" sau hàng sự kiện, dấu `ExpertMark` trên thẻ game | `src/app/page.tsx`, `src/app/home.tsx`, `src/components/home/**`, `src/components/game-card.tsx`, `src/lib/shelves/**`, `docs/nghiep-vu/19-*.md` | `202612250…` | `claude/g9k-s5-trang-chu` |
| S7 Nối còn lại | Studio xem đề bài, quyết định thử nghiệm mềm, ghi chú "Cần sửa"; tab admin xem báo cáo hành tinh; huy hiệu nhóm và huy hiệu Tết trên hồ sơ/thành tích; câu số game đã xác nhận trên /parents | `src/app/studio/**`, `src/lib/studio/**`, `src/app/admin/planets/**`, `src/app/api/admin/planets/**`, `src/components/admin/admin-dashboard.tsx` (1 mục tab), `src/app/gamification/**`, `src/app/user/**`, trang /parents, `docs/nghiep-vu/20-*.md` | `202612260…` | `claude/g9k-s7-noi-con-lai` |

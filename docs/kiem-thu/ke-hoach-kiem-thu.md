# Kế hoạch kiểm thử toàn bộ Game9K

Bản kế hoạch để viết **test case kỹ thuật** (máy chạy tự động) và **test case người dùng** (kịch bản theo vai, người thật hoặc Playwright chạy) cho mọi chức năng của dự án. Lập ngày 17/12/2026, dựa trên mã nguồn ở nhánh `claude/inspiring-clarke-b2ar3q`.

## 1. Mục tiêu

1. Mỗi chức năng có ít nhất một test chứng minh nó chạy đúng và một test chứng minh nó từ chối đúng (sai quyền, sai dữ liệu).
2. Mỗi vai người dùng đi hết được các hành trình chính trên điện thoại và máy tính mà không gặp ngõ cụt.
3. Các luật sản phẩm trong [`docs/quy-tac/`](../quy-tac/README.md) được canh bằng test: không game bài hay cờ bạc, không xổ số, sự kiện không có giải thưởng, không phí, không đặt cược, dưới 18 tuổi có giới hạn giờ.
4. Mọi test chạy được trên máy và trong CI, không cần Supabase thật.

## 2. Hiện trạng

| Lớp | Lệnh | Quy mô hiện tại | CI |
|---|---|---|---|
| Kiểu dữ liệu, lint | `npx tsc --noEmit`, `npm run lint` | toàn bộ mã | có (`test.yml`) |
| Logic thuần | `npm run test:player` | 61 file, 407 ca, chủ yếu `src/lib` và `src/data` | có |
| Database | `npm run test:db` | 38 file SQL trên PGlite, chạy lại cả 68 migration | có |
| Điện thoại | `npm run test:mobile` | 70 ca bố cục trên 390 px (cuộn ngang, bàn phím, toàn màn hình, nhóm) | có (`mobile.yml`) |
| Chơi chung P2P | `tests/coop/*.test.mjs` | 2 file (Xe ủi tuyết) | chưa |
| Tốc độ | `npm run perf:budget` | ngân sách JS mỗi trang | chưa |
| Game còn sống | `npm run check:games` | kiểm link game ngoài | chưa |

**Lỗ hổng chính**

- **API gần như chưa có test gọi thật.** 164 hàm xử lý trong 142 file `route.ts`, chỉ 4 file test đọc mã API (đọc văn bản, không gọi hàm). Chưa có ma trận quyền: khách, người chơi, chủ nhóm, phó nhóm, studio, tiến sĩ, admin.
- **Chưa có test hành trình người dùng đã đăng nhập** (tạo nhóm, mời, nộp game, QA, launchpad, quản trị). Test điện thoại hiện chỉ kiểm bố cục.
- **Chưa đo độ phủ** (coverage), nên không biết phần nào của `src/lib` chưa có test.
- Chưa có test truy cập (accessibility) tự động, chưa có kiểm đủ khoá cho 13 ngôn ngữ ở mọi trang.
- Chưa có bộ kịch bản cho người kiểm thử thật.

## 3. Các lớp kiểm thử và công cụ

| # | Lớp | Kiểm cái gì | Công cụ | Đặt ở |
|---|---|---|---|---|
| L1 | Tĩnh | kiểu, lint, import cấm vào client | tsc, ESLint, `client-bundle.test.ts` | có sẵn |
| L2 | Đơn vị | hàm thuần trong `src/lib`, `src/data`, `src/features` | `node:test` | `tests/player/` |
| L3 | Database | ràng buộc, RLS, hàm SQL, trigger, migration chạy lại được | PGlite | `tools/db-test/` |
| L4 | API | gọi thẳng `GET/POST/...` của `route.ts` với phiên giả và DB thật cục bộ | `node:test` + PGlite socket | `tests/api/` (mới) |
| L5 | Hành trình | luồng người dùng trên trình duyệt thật, theo vai | Playwright | `tests/e2e/` (mới) |
| L6 | Điện thoại, giao diện | bố cục 390 px và 1440 px, ảnh chụp so sánh | Playwright | `tests/mobile/` (mở rộng) |
| L7 | Tốc độ | ngân sách JS, thời gian tải trang chính | `perf:budget` | có sẵn, thêm vào CI |
| L8 | Bảo mật | quyền từng API, truy cập chéo dữ liệu (IDOR), đầu vào xấu, XSS trong chữ người dùng | L4 + L5 | `tests/api/bao-mat/` |
| L9 | Người dùng thật (UAT) | kịch bản theo vai trên máy thật | checklist markdown | `docs/kiem-thu/nguoi-dung/` |

### Nền cần dựng trước (Đợt 0)

1. **DB cho test API:** chạy PGlite qua `@electric-sql/pglite-socket` để Prisma kết nối như Postgres thường; nạp đủ migration rồi dữ liệu mẫu. Trong CI có thể dùng service container Postgres thay thế.
2. **Đăng nhập giả không đụng mã production:** NextAuth đang dùng `strategy: "jwt"`, nên test tự ký cookie phiên bằng `encode` của `@auth/core/jwt` với `AUTH_SECRET` riêng cho test. Không thêm provider đăng nhập giả vào ứng dụng.
3. **Dữ liệu mẫu theo vai** (`tests/fixtures/seed.ts`): khách, người chơi 25 tuổi, người chơi 15 tuổi, chủ nhóm, phó nhóm, thành viên, chủ studio, thành viên studio, tiến sĩ, admin, người bị khoá.
4. **Độ phủ:** `node --test --experimental-test-coverage` cho L2 và L4, xuất báo cáo vào CI.
5. **CI:** thêm `perf:budget`, `tests/api`, `tests/e2e` (bản rút gọn) vào `test.yml`.

## 4. Vai người dùng

| Mã | Vai | Ghi chú |
|---|---|---|
| V0 | Khách chưa đăng nhập | danh tính trong IndexedDB, tiến độ lưu máy |
| V1 | Người chơi đã đăng nhập (≥18) | Google, Discord, Zalo, Steam, email |
| V2 | Người chơi dưới 18 | giới hạn giờ, hồ sơ riêng tư |
| V3 | Chủ nhóm (OWNER) | nhóm bạn hoặc gia đình |
| V4 | Phó nhóm (DEPUTY) | quyền giới hạn |
| V5 | Thành viên nhóm | |
| V6 | Chủ studio / thành viên studio | nộp game, launchpad |
| V7 | Tiến sĩ (expert) | chỉ xác nhận game |
| V8 | Admin | duyệt, tuyển chọn, khoá người dùng |
| V9 | Hệ thống | cron hằng đêm, đẩy thông báo 19:00 |

## 5. Danh sách chức năng cần phủ

Mức ưu tiên: **P0** là hỏng thì mất dữ liệu, lộ dữ liệu hoặc vi phạm luật. **P1** là luồng chính của người chơi. **P2** là phần còn lại.

| Mô-đun | Trang | API | Test hiện có | Thiếu | Ưu tiên |
|---|---|---|---|---|---|
| A. Danh tính, đăng nhập, tuổi | `/auth/*`, `/user/settings`, `/me/time` | `auth/*`, `player/register·link·sync·me·birth-year·time`, `user/*` | identity, link, age, zalo | API register/link/sync, ban/unban, giới hạn giờ dưới 18 qua API | P0 |
| B. Kho game và chơi | `/`, `/game/[slug]`, `/play`, `/play/[id]`, `/games/v/...`, `/playground/*` | `game/*`, `arcade`, `quality`, `shelves`, `play/[id]/rank`, `play/random` | catalog, listing, shelves, playSession, controls, s12 | API trạng thái game, xếp hạng, chơi ngẫu nhiên, tải chậm | P1 |
| C. Tìm game | `/search` | `finder` | search, finder, s13 | API finder, câu tự nhiên nhiều ngôn ngữ | P1 |
| D. Thử thách ngày, chuỗi, tổng kết | `/daily`, `/me/*` | `daily`, `player/recap·skills·plans·pins`, `admin/daily-challenge` | recap, skills, plans | API, chuỗi qua nửa đêm giờ VN | P1 |
| E. Chia sẻ, thách đấu | `/s/[code]`, `/c/[code]` | `share`, `share/[code]/visit`, `challenge/*` | share_challenge.sql | API, mã sai, tự nhận thách đấu của mình | P1 |
| F. Đánh giá, báo cáo, bản quyền | `/copyright` | `review/*`, `report/*`, `copyright` | review-prompt, copyright | API đủ CRUD, sửa đánh giá của người khác | P0 |
| G. Nhóm bạn, gia đình | `/friends`, `/friends/[id]`, `/family/*` | `friends/*` (14 file), `family/*` | friends, family_groups.sql, s8 | ma trận quyền OWNER/DEPUTY/thành viên/người ngoài, mời, rời, chuyển chủ | P0 |
| H. Hành tinh nhóm, Hành trình, Vũ trụ, Mạch truyện | `/friends/[id]/journey/*`, `/journey/*`, `/universe/*`, `/friends/[id]/story/*` | `journey/*`, `friends/[id]/planet*`, `universe/*`, `story/*` | j2, j3, j4, s1, s2, s3, journey, group-planet-menus | API, khoá mở menu theo tiến độ, toạ độ JPL so với số liệu chuẩn | P1 |
| H2. Hẹn giờ thiên văn (đang làm) | trang hệ Mặt Trời nhóm | `astro/*` | phiên con tự viết | kiểm luật "hẹn giờ, không xổ số": không giải thưởng, không may rủi | P0 |
| I. XP, huy hiệu | `/gamification`, `/gamification/group-badges` | `gamification/*` | gamification-xp | API, chống cộng XP hai lần, điểm bất thường | P1 |
| J. Sự kiện mùa | `/events`, `/events/[slug]` | `events/[slug]` | events, ban-tuyet-noel, tet_2027.sql | sự kiện không có giải, không phí | P1 |
| K. Studio | `/studio/*` | `studio/*` (13 file) | studio, studio-members, p0 | ma trận quyền, nộp, rút, tin nhắn, mã mời hết hạn | P0 |
| L. Launchpad | `/launchpad/*`, `/studio/launchpad` | `launchpad/*`, `admin/launchpad/*` | launchpad, p0-launchpad-gates | API ủng hộ, cổng D1/D7, EXPAND cần ≥300 lượt | P0 |
| M. Tiến sĩ | `/expert`, `/admin/expert` | `admin/expert/*` (9 file) | s4-expert | API, tiến sĩ không sửa được gì ngoài xác nhận | P0 |
| N. Quản trị | `/admin/*` | `admin/*` (còn lại) | curation, growth | mọi API admin từ chối người không phải admin | P0 |
| O. Thông báo đẩy, cron | | `push`, `cron/daily-push`, `cron/nightly` | push, nightly.sql | cron từ chối khi thiếu `CRON_SECRET` | P0 |
| P. Trang tĩnh, pháp lý, SEO | `/about`, `/terms`, `/privacy`, `/parents`, `/roadmap`, `/api/docs` | `docs/openapi.json` | jsonld | mọi trang trả 200, có thẻ meta, sitemap | P2 |
| Q. Đa ngôn ngữ | mọi trang | | một phần | đủ khoá ở 13 ngôn ngữ, không lộ khoá thô, chữ Ả Rập hiển thị phải sang trái | P2 |
| R. Luật nội dung (xuyên suốt) | | | content-filter, removed-games | quét toàn kho và mọi chữ hiển thị tìm từ cấm | P0 |
| S. Trang thử nghiệm | `/test-security` | `admin/testSecurity` | | trang này không mở được ở production | P0 |

## 6. Mẫu test case

### 6.1 Kỹ thuật: viết thẳng trong mã, mã ca nằm trong tên test

Quy ước mã: `KT-<mô-đun>-<số>`. Ví dụ `KT-G-014`.

```ts
test('KT-G-014 phó nhóm không xoá được thành viên khác (403)', async () => {
  const res = await callRoute(DELETE_member, { as: 'deputy', params: { id: groupId, userId: memberId } });
  assert.equal(res.status, 403);
  assert.equal(await countMembers(groupId), 3);
});
```

Mỗi hàm API có tối thiểu 4 ca:

1. Đúng vai, dữ liệu đúng → thành công, DB đổi đúng.
2. Không đăng nhập → 401.
3. Sai vai, hoặc đúng vai nhưng dữ liệu của người khác → 403 hoặc 404, DB không đổi.
4. Dữ liệu sai (zod) → 400, có thông báo lỗi rõ ràng, DB không đổi.

Thêm ca biên khi có: trùng lặp, hết hạn, giới hạn số lượng, múi giờ VN, gửi hai lần liền.

### 6.2 Người dùng: markdown theo mô-đun

Quy ước mã: `ND-<mô-đun>-<số>`. Mỗi mô-đun một file `docs/kiem-thu/nguoi-dung/<mô-đun>.md`. Ca nào đã có bản Playwright thì ghi đường dẫn file đó.

```md
### ND-G-003 Mời bạn vào nhóm bằng mã QR
- Vai: V3 chủ nhóm, V1 người được mời (2 điện thoại)
- Thiết bị: iPhone Safari + Android Zalo
- Tiền điều kiện: nhóm có 2 thành viên
- Bước:
  1. Chủ nhóm mở /friends/[id], bấm Mời, hiện mã QR
  2. Người được mời quét mã QR bằng Zalo
  3. Đăng nhập, bấm Tham gia
- Kết quả mong đợi: vào đúng nhóm, chủ nhóm thấy 3 thành viên trong 5 giây, có email sau tên
- Mức: P0 · Tự động: tests/e2e/nhom-moi.spec.ts
```

## 7. Hành trình người dùng chính (L5, tự động bằng Playwright)

Mỗi hành trình chạy ở 390×844 và 1440×900.

| Mã | Hành trình | Vai |
|---|---|---|
| HT-1 | Khách vào trang chủ, chơi một game, nhận thẻ kết quả, chia sẻ | V0 |
| HT-2 | Khách chơi 3 lượt, được mời lưu tiến độ, đăng nhập, tiến độ được giữ | V0 → V1 |
| HT-3 | Tìm game bằng câu tự nhiên, mở trang game, chơi toàn màn hình, thoát | V1 |
| HT-4 | Thử thách ngày, chuỗi ngày tăng, xem tổng kết tuần | V1 |
| HT-5 | Tạo nhóm, mời bằng mã, phân phó nhóm, thành viên rời nhóm | V3, V4, V5 |
| HT-6 | Nhóm đi Hành trình Hệ Mặt Trời: mở khoá chặng, xem 2D/3D, bật trục XYZ | V3, V5 |
| HT-7 | Người dưới 18 chơi tới giới hạn giờ thì bị nhắc nghỉ, không vượt được | V2 |
| HT-8 | Studio nhận mã mời, nộp game, nhận yêu cầu sửa kèm mã luật, nộp lại, được duyệt | V6, V8 |
| HT-9 | Game vào launchpad, người chơi ủng hộ, admin quyết định theo cổng D1/D7 | V1, V6, V8 |
| HT-10 | Tiến sĩ xác nhận game; admin tuyển chọn lên kệ | V7, V8 |
| HT-11 | Báo cáo game xấu, admin xử lý; khoá người dùng thì người đó không đăng nhập được | V1, V8 |
| HT-12 | Hẹn giờ thiên văn: nhóm thấy lịch sự kiện, có mặt đúng giờ thì nhận huy hiệu "Tôi đã ở đó" | V3, V5 |

## 8. Lộ trình

| Đợt | Việc | Kết quả |
|---|---|---|
| 0. Nền | PGlite socket cho Prisma, ký cookie phiên, seed theo vai, hàm `callRoute`, độ phủ, thêm bước CI | chạy được 1 test API mẫu trên máy và CI |
| 1. Bảo mật P0 | test tự liệt kê mọi `route.ts` và kiểm từng hàm từ chối khách; ma trận quyền cho G, K, L, M, N, O, S; IDOR cho nhóm, studio, đánh giá | không API nào lọt quyền |
| 2. API P0–P1 | 4 ca tối thiểu cho mỗi hàm của A, D, E, F, G, H, I, K, L | khoảng 650 ca (164 hàm × 4) |
| 3. Hành trình | HT-1 đến HT-12 bằng Playwright, chạy hằng đêm | 12 hành trình × 2 khổ màn hình |
| 4. Phần còn lại | B, C, J, P, Q; quét luật nội dung toàn kho; truy cập (axe-core) cho 20 trang chính | độ phủ `src/lib` ≥ 80% dòng |
| 5. Người dùng thật | viết `docs/kiem-thu/nguoi-dung/*.md` (khoảng 120 ca ND); một vòng kiểm trên iPhone, Android, Zalo, laptop; ghi lỗi | biên bản kiểm thử, danh sách lỗi theo P0/P1/P2 |

Đợt 1 và 2 có thể chia cho nhiều phiên làm song song theo mô-đun, vì mỗi mô-đun nằm trong file test riêng. Phải xong Đợt 0 trước, vì mọi phiên dùng chung nền đó.

## 9. Điều kiện coi là "đã test đủ"

- 164/164 hàm API có đủ 4 ca tối thiểu; test liệt kê route báo đỏ khi có API mới chưa có test.
- 61/61 trang trả 200 (hoặc chuyển hướng đúng) ở cả hai khổ màn hình, không có cuộn ngang.
- 12/12 hành trình HT xanh trong CI.
- Độ phủ `src/lib` ≥ 80% dòng.
- Không còn lỗi P0 mở sau vòng kiểm bằng người thật.
- Mọi luật trong `docs/quy-tac/` có ít nhất một test canh.

## 10. Cần chủ dự án quyết định

1. **Cách đăng nhập trong test:** ký cookie JWT trong test (đề xuất; không đổi mã production), hay thêm provider đăng nhập giả chỉ bật ở môi trường test.
2. **Postgres trong CI:** PGlite socket (nhẹ, giống lúc chạy trên máy), hay service container Postgres (giống Supabase hơn).
3. **E2E có chạy trên Vercel Preview không:** cần biến môi trường và tài khoản test riêng trên Supabase.
4. **Người kiểm thử thật cho Đợt 5:** ai, bao nhiêu người, những thiết bị nào.

# Kiến trúc dữ liệu Giai đoạn 1 · UUID ẩn danh, IndexedDB và đồng bộ khi đăng nhập

Ngày: 15/12/2026. Phạm vi: các màn Giai đoạn 1 đã duyệt trong `docs/design/duyet-thiet-ke-v2.md` (A, B, C trừ C4, cùng D1 và D3).

Quyết định của chủ dự án:

- Database máy chủ là Supabase, project `dqvyocmurgutmcksexts` (Postgres 17, Singapore).
- Dữ liệu trên máy người chơi lưu bằng IndexedDB.
- Luôn tạo một UUID ẩn danh làm khoá chính cho toàn bộ tiến trình. Khi game thủ đăng nhập, tiến trình được đồng bộ vào tài khoản, theo mẫu của repo `khanhlegood3/ai-doctor-admin`.

Migration: `prisma/migrations/20261215120000_phase1_player_progress`. Kiểm thử: `npm run test:db`.

---

## 1. Học gì từ ai-doctor-admin

Tài liệu nguồn là `docs/UID_RULE_AUDIT.md`, `public/device-identity.js` và `src/lib/anonDB.js` của repo đó.

| Quy tắc ở ai-doctor-admin | Áp dụng cho Game9K |
|---|---|
| Tạo guest UID ngay lần mở app đầu tiên, không đợi người dùng bấm nút | Giữ nguyên. UUID được tạo khi trang Game9K đầu tiên tải xong, kể cả trang mở từ link Zalo. |
| Đọc và tạo guest trong **một** transaction IndexedDB (React StrictMode hay nhiều tab cùng lúc cũng không sinh hai UID) | Giữ nguyên. Store `identity`, khoá `guest`. |
| UID là “một browser profile trên một origin”, không phải phần cứng. Không dùng IP, user-agent hay kích thước màn hình | Giữ nguyên. Không fingerprint. |
| Tài khoản mới liên kết thì **giữ nguyên** guest UID | Giữ nguyên. `link_player` biến guest thành player chính của tài khoản. |
| Tài khoản đã có thì trả về UID đã liên kết; không tự gộp hai người | **Khác.** Chủ dự án muốn tiến trình chơi khách đi theo tài khoản, nên guest trên máy này được **gộp** vào player chính (`merge_player`). Điều kiện: chỉ gộp guest chưa thuộc ai và chứng minh được bằng device secret. |
| Đăng xuất: tái dùng guest đang chờ; chỉ tạo UID mới nếu guest cũ đã được liên kết | Giữ nguyên. |
| Không tự sinh UID tạm khi IndexedDB lỗi | Sửa nhẹ: tạo UID **tạm trong bộ nhớ**, đánh dấu `ephemeral`, **không bao giờ đăng ký lên máy chủ**. Người chơi vẫn chơi được, thẻ kết quả vẫn tính ngay trên máy, và thấy lời nhắc “Trình duyệt đang chặn lưu dữ liệu”. Tiến trình của phiên đó **không được lưu** (không gửi bù khi đăng nhập), để không sinh danh tính mồ côi. |
| Web Locks cho thao tác danh tính; tab khác đổi danh tính thì tải lại | Giữ nguyên, thêm `BroadcastChannel('game9k-identity')`. |
| Secret thiết bị: server lưu `hash(secret)`, ai giữ secret mới được ghi vào UUID đó | Giữ nguyên cho guest. Khi đã liên kết, secret hết hiệu lực; quyền ghi chuyển sang phiên đăng nhập (NextAuth). |
| Outbox IndexedDB, gửi lại khi `online`, server idempotent, không báo “đã lưu” giả | Giữ nguyên. Mỗi sự kiện có `clientEventId` (UUIDv7) là khoá idempotent. |

## 2. Vì sao không dùng thẳng Supabase Auth hay Data API

- Game9K đang chạy NextAuth (Google, Discord, Steam, email) và Prisma trên chính Supabase Postgres này. Bảng `auth.users` đang trống.
- Supabase Auth có đăng nhập ẩn danh (`signInAnonymously`) và `linkIdentity`, nhưng không có Zalo. Phiên của nó cũng nằm trong localStorage, không phải UUID trong IndexedDB như yêu cầu.
- **Chọn:** Supabase làm Postgres. Mọi đọc ghi đi qua API Next.js và Prisma, với role chủ bảng `postgres`. Data API (PostgREST) **không dùng**: mọi bảng bật RLS và không có policy nào.

### Lỗ hổng bảo mật đang có

Advisor của Supabase báo 21 bảng `public` (`User`, `Account`, `Review`…) **chưa bật RLS**. Ai có anon key đều đọc hoặc sửa được mọi dòng qua Data API.

Migration `20261215120100_enable_rls_existing_tables` bật RLS cho cả 21 bảng. App không bị ảnh hưởng vì Prisma kết nối bằng role chủ bảng, và RLS không áp cho chủ bảng khi không bật FORCE.

## 3. Danh tính

### 3.1 Ba trạng thái của Player

| `status` | `userId` | `secretHash` | Ý nghĩa |
|---|---|---|---|
| `GUEST` | null | có | Khách. Quyền ghi bằng `X-Player-Id` + `X-Player-Secret`. |
| `LINKED` | có | null | Player chính của một tài khoản. Mỗi tài khoản đúng **một** (unique index một phần). Quyền ghi bằng phiên đăng nhập. |
| `MERGED` | có | null | Guest đã gộp vào `mergedIntoId`. Giữ lại để truy vết; không nhận ghi mới. |

### 3.2 Trên máy: IndexedDB `game9k`, phiên bản 1

| Store | Khoá | Nội dung |
|---|---|---|
| `identity` | `'guest'` | `{ playerId, secret, createdAt, registeredAt?, linked: false }`. Guest hiện tại trên trình duyệt này. |
| `identity` | `'account'` | `{ playerId, userId, linkedAt }`. Player chính của tài khoản đang đăng nhập trên máy này (cache). |
| `outbox` | `clientEventId` | Sự kiện chờ gửi: `{ clientEventId, playerId, kind: 'play'\|'track', body, occurredAt, attempts, lastError? }`. Index `by_player`. |
| `gameStats` | `[playerId, gameSlug]` | Bản sao tiến trình từng game, để vẽ màn ngay khi offline. |
| `days` | `[playerId, day]` | Phút chơi, số lượt và thử thách theo ngày (B3, D3, B5). |
| `recent` | `playerId` | Danh sách game chơi gần đây (thay `localStorage['game9k.recentlyPlayed.v1']`). |
| `plans` | `[playerId, termKey]` | Lộ trình luyện tập (thay `localStorage['g9k:plan:v1:*']`). |
| `shares` | `code` | Link chia sẻ và link thách đấu mình đã tạo (C1, C2). |
| `meta` | `key` | `schemaVersion`, `lastPullAt`, `migratedLocalStorage`, `savePromptShownAt`, `roundsAsGuest`… |

Lần đầu mở bản mới, dữ liệu localStorage cũ (danh sách gần đây, lộ trình, đếm chia sẻ) được chép một lần vào các store trên, gắn `playerId` của guest. Bản localStorage giữ nguyên, không xoá, để có thể quay lui.

### 3.3 Vòng đời

```text
Lần đầu vào trang             → tạo guest G1 (IndexedDB, 1 transaction) → POST /api/player/register
Chơi, chia sẻ                  → sự kiện vào outbox với playerId = G1 → POST /api/player/sync
Đăng nhập tài khoản MỚI        → POST /api/player/link → G1 thành LINKED, UUID giữ nguyên
Đăng xuất                      → G1 đã liên kết → tạo guest G2
Đăng nhập lại tài khoản cũ     → G2 được GỘP vào G1 → máy dùng G1
Máy khác: khách G3 → đăng nhập → G3 gộp vào G1; tiến trình hai máy hợp làm một
```

Đây là chuỗi kiểm thử chính trong `tools/db-test/phase1_player.test.sql`, viết theo kiểu chuỗi UID1/UID2/UID3 của ai-doctor-admin.

### 3.4 Luồng đăng nhập (D1) chi tiết

1. NextAuth hoàn tất OAuth (Zalo, Google…) và tạo phiên.
2. Trang `/auth/auth-success` gọi `withIdentityLock()`:
   1. Đẩy outbox của guest lần cuối, bằng secret, để không còn sự kiện treo.
   2. `POST /api/player/link` với `{ playerId, secret }`.
   3. Server kiểm tra phiên, `sha256(secret) = Player.secretHash`, rồi gọi `app_private.link_player(playerId, userId)` trong một transaction. Hàm trả về `effectivePlayerId`.
   4. Client ghi `identity.account = { playerId: effectivePlayerId }`. Nếu UUID đổi do gộp, gắn lại `playerId` cho các dòng local của guest trong **cùng một transaction** IndexedDB, rồi xoá `identity.guest`.
   5. `GET /api/player/me` để lấy bản số liệu chuẩn từ server (tiến trình hai máy đã hợp lại), rồi ghi đè `gameStats`/`days`.
   6. Phát sự kiện qua `BroadcastChannel`; các tab khác tải lại.
3. Nếu bước 2.3 lỗi mạng: không xoá guest, không đổi danh tính. Lần mở trang sau thử lại (`meta.pendingLink = true`).
4. Nếu server trả `player_owned_by_other_user` (guest đã thuộc tài khoản khác, ví dụ máy dùng chung): tạo guest mới. Tiến trình của guest cũ ở lại với tài khoản kia.

### 3.5 Đăng xuất

1. Đẩy outbox của tài khoản bằng phiên còn hiệu lực.
2. Nếu outbox rỗng: xoá cache local của player tài khoản trên máy này (máy dùng chung không lộ kỷ lục). Nếu chưa rỗng: giữ lại, ẩn khỏi giao diện, gửi tiếp ở lần đăng nhập sau.
3. Dùng guest đang chờ, hoặc tạo guest mới.

### 3.6 Quy tắc gộp (`app_private.merge_player`)

| Dữ liệu | Cách gộp |
|---|---|
| `PlayEvent`, `TrackEvent` | Chuyển `playerId` sang player chính; `originPlayerId` giữ nguyên để truy vết. |
| `PlayerGameStat` | Cộng số lượt và thời gian. Kỷ lục lấy cái tốt hơn theo `GameCuration.scoreOrder` (game tính giờ thì thấp hơn là tốt hơn). Lần chơi đầu lấy sớm nhất, lần cuối lấy muộn nhất. Yêu thích gộp bằng OR. Ghim lấy theo tài khoản. |
| `PlayerGameDay`, `PlayerDay` | Cộng theo ngày (giới hạn 60/180 phút ở D3 tính trên tổng). Thử thách lấy lần xong sớm nhất. |
| XP | Chuyển sổ sang player chính. Không thu hồi phần vượt trần ngày. Phần thưởng “một lần mỗi game” bị nhận ở cả hai bên thì thêm một dòng âm `MERGE_DEDUP` (sổ chỉ ghi thêm, không xoá). |
| Chuỗi ngày | Tính lại từ hợp các ngày hoạt động (§4.3). |
| Link chia sẻ của guest | Chuyển sang tài khoản. |
| Giới thiệu | Người mời và người được mời hoá ra là một → `REJECTED_SELF`. Tài khoản đã có từ trước lần bấm link → `REJECTED_EXISTING`. Phần thưởng trang trí đã trao thì không thu hồi. |
| Nhóm bạn | Hợp thành viên (guest thường không có vì nhóm cần đăng nhập). |
| Điểm kỹ năng | Xoá của guest; job đêm tính lại. |

Hàm idempotent: gộp lại lần nữa vào cùng tài khoản thì không đổi gì. Hai máy đăng nhập cùng lúc được xếp hàng bằng `pg_advisory_xact_lock` theo `userId`.

## 4. Đồng bộ

### 4.1 Gửi (push)

`POST /api/player/sync`, tối đa 100 sự kiện một lần.

```json
{
  "playerId": "…",
  "events": [
    { "clientEventId": "0193…", "kind": "play", "type": "ROUND_END", "gameSlug": "tetrix",
      "score": 1200, "durationMs": 95000, "occurredAt": "2026-12-15T09:12:03.120Z" },
    { "clientEventId": "0193…", "kind": "track", "name": "share_click",
      "props": { "channel": "zalo", "surface": "A4" }, "occurredAt": "…" }
  ]
}
```

- **Xác thực:** khách dùng header `X-Player-Id` + `X-Player-Secret`. Người đã đăng nhập dùng phiên, và `playerId` phải là player chính của phiên đó.
- **Idempotent:** `clientEventId` là unique. Gửi lại thì bỏ qua dòng trùng và vẫn trả `accepted`.
- **Giờ máy:** nếu `occurredAt` lệch quá 5 phút về tương lai hoặc cũ hơn 30 ngày, dùng giờ nhận và bật cờ `flags & 1`. Mỗi lô gửi kèm `sentAt` là giờ máy lúc gửi; máy chủ so với giờ của mình, lệch quá 2 phút thì dời mọi sự kiện trong lô đúng bằng độ lệch đó (`src/lib/player/skew.ts`, chủ dự án duyệt 23/12/2026). Nhờ vậy lùi giờ máy không đưa lượt chơi hôm nay sang hôm qua để lách giới hạn dưới 18, còn máy đúng giờ gửi muộn tới 30 ngày vẫn giữ đúng ngày chơi. Chưa chặn được: lùi giờ khi mất mạng rồi chỉnh lại đúng trước khi gửi.
- **Ngày:** `day` là ngày theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), do server tính.
- **Kiểm tra hợp lý:**
  - `PLAY_TIME` mỗi khúc tối đa 5 phút.
  - Tổng một ngày tối đa 24 giờ.
  - Điểm hơn 2 lần phân vị 99,9 của game (game tính giờ: dưới một nửa phân vị 0,1) thì bật cờ `flags & 2`: vẫn lưu, nhưng không lên bảng thách đấu và không tính thưởng.
    - Ngưỡng nằm ở bảng `GameScoreLimit`, job đêm tính lại từ 90 ngày gần nhất. Mỗi mẫu là điểm tốt nhất trong ngày của một người chơi.
    - Game có dưới 1000 mẫu thì chưa có ngưỡng, nên chưa chặn điểm nào. Trước 24/12/2026 ngưỡng là đúng phân vị; chủ dự án duyệt nới ra để không ẩn kỷ lục thật (tài liệu 115).
    - Điểm bị cờ không lên kỷ lục, không cộng XP kỷ lục, không hoàn thành thử thách điểm. Lượt chơi vẫn được đếm và vẫn cộng XP lượt.
  - Thêm ba luật chống gian lận: điểm quá cao so với thời gian chơi, lượt không có `ROUND_START`, quá 30 lượt có điểm một phút. Xem [tài liệu 115](115-chong-gian-lan-diem.md).
- **Projection:** cùng transaction, cập nhật `PlayerGameStat`, `PlayerGameDay`, `PlayerDay`, XP, rồi `recompute_progress`.
- **Trả về:** `{ accepted: [ids], rejected: [{id, reason}], progress: {...} }`. Client xoá khỏi outbox các id đã accepted hoặc rejected-vĩnh-viễn, giữ lại id lỗi tạm thời và gửi lại theo backoff 2ⁿ giây, tối đa 10 phút.

### 4.2 Nhận (pull)

`GET /api/player/me` trả về tiến trình chuẩn: XP, cấp độ, chuỗi ngày, stats theo game, 35 ngày gần nhất và thử thách hôm nay. Gọi khi đăng nhập xong, khi mở `/me/*`, và mỗi 10 phút nếu tab đang mở. Số do server tính luôn thắng số local; outbox chưa gửi được cộng thêm lên giao diện như “đang chờ đồng bộ”.

### 4.3 Chuỗi ngày (B3)

- Một ngày được tính khi có ít nhất một lượt chơi xong hoặc xong thử thách ngày.
- Bỏ một ngày: được tự bù bằng **một ngày nghỉ mỗi tuần ISO**. Ngày nghỉ không cộng vào số ngày, không bán bằng tiền, gói Plus cũng không có.
- Chuỗi còn sống nếu hôm qua có chơi, hoặc hôm qua là ngày nghỉ còn dùng được của tuần.
- Cài đặt ở `app_private.recompute_progress`, có kiểm thử trong `phase1_player.test.sql`.

## 5. Bảng mới (tóm tắt)

| Bảng | Dùng cho |
|---|---|
| `Player` | Danh tính (mục 3). |
| `PlayEvent` | Sự kiện chơi gốc, chỉ ghi thêm. |
| `TrackEvent` | Phễu chia sẻ, lời nhắc, hệ số K. Không phải quảng cáo theo dõi. |
| `PlayerGameStat`, `PlayerGameDay`, `PlayerDay`, `PlayerProgress` | Projection, dựng lại được từ `PlayEvent` và sổ XP. |
| `PlayerSkillSnapshot` | Điểm 6 kỹ năng theo tuần (B2). |
| `GameCuration`, `GameQualitySnapshot` | Kệ, nhãn tuổi, kỹ năng, chiều điểm, điểm Q (A2, A5, E3). |
| `DailyChallenge` | Thử thách mỗi ngày (B3). |
| `ShareLink`, `Referral`, `ChallengeAttempt` | Chia sẻ, giới thiệu, thách đấu (C1, C2). |
| `FriendGroup`, `FriendGroupMember`, `FriendGroupInvite` | Nhóm bạn (C3), thay Góc gia đình. |
| `User.birthYear` | Năm sinh, cho giới hạn giờ dưới 18 tuổi (D3). |
| `XpLedgerEntry.playerId` | Sổ XP chuyển sang player. `userId` vẫn giữ cho dòng cũ. |

Bảng cũ được giữ nguyên, chưa xoá: `GamificationProfile` (HP bỏ, số liệu đã chép sang `PlayerProgress`) và các bảng `Family*` (chuyển dần sang Nhóm bạn).

## 6. Quyền riêng tư

- Khách **không có dữ liệu cá nhân nào** trên server: chỉ UUID ngẫu nhiên, hash của secret và tiến trình chơi. Không lưu IP vào bảng tiến trình.
- **Thay đổi so với hiến chương:** cam kết số 2 “Zero-Tracking” trong `docs/north-star-charter.md` từng giữ tiến trình Game Plan chỉ trên máy. Yêu cầu mới “lưu giữ toàn bộ tiến trình” đưa chúng lên server. Hiến chương cần sửa câu này. Trang Quyền riêng tư (F3) phải nói rõ những gì được lưu.
- Xoá dữ liệu: “Xoá tiến trình trên máy này và trên máy chủ” ở D4. Lệnh này xoá `Player`; mọi bảng con xoá theo nhờ `ON DELETE CASCADE`.
- Guest không hoạt động 400 ngày và không có tiến trình đáng kể: job hằng tuần xoá.
- `TrackEvent` giữ 13 tháng, sau đó gộp thành số tổng hợp.
- Người dưới 18 tuổi: không quảng cáo cá nhân hoá, hồ sơ luôn riêng tư. Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 yêu cầu đồng ý của cả trẻ và cha mẹ ở một số độ tuổi; mục này đã nằm trong danh sách hỏi luật sư.

## 7. Việc vận hành trên Supabase

- Áp migration theo thứ tự thư mục `prisma/migrations`.
- Ba migration đã chạy trên Supabase nhưng **chưa có dòng** trong `_prisma_migrations`: `20251213120000_add_playcombo_source`, `20261213200000_add_are_reviews_public`, `20261214000000_add_gamification_family`. Cần đánh dấu đã chạy (`prisma migrate resolve --applied …`, hoặc thêm dòng với checksum SHA-256 của file), nếu không `prisma migrate deploy` sẽ cố chạy lại.
- Sau khi áp: chạy Advisors (security, performance) và xác nhận không còn cảnh báo `rls_disabled`.

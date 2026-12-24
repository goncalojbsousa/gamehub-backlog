# 138 · Connector Game9K cho Claude: chỉ đọc XP và Chip của người chơi

Ngày: 24/12/2026. **Đã có mã và migration `20270201090000_mcp_connector`; migration chưa áp lên Supabase.** Tên tệp giữ từ bản đầu, khi việc này còn là một API REST. Các mục 1 tới 14 là bản thiết kế; chỗ nào bản làm thật khác thì [mục 16](#16-bản-đã-làm-và-chỗ-khác-thiết-kế) thắng.

**Đã quyết (chủ dự án, 24/12/2026, phiên điều phối chuyển lời)**

- Làm đường **chỉ đọc**, người chơi tự đồng ý, không có đường ghi XP từ ngoài.
- Nguyên văn: "mở connector Game9K cho mọi người chơi từ 18 tuổi". Tức là mọi tài khoản Game9K từ 18 tuổi, không chỉ chủ dự án.

- Nguyên văn, cùng ngày: "Duyệt làm connector". Địa chỉ `/api/mcp`, kết nối sống 180 ngày, 200 lần đọc mỗi ngày, chưa làm ảnh PNG của Chip.
- **Chưa mở cho người chơi khác** khi luật sư chưa đọc điều khoản và quyền riêng tư (mục 11). Trong lúc chờ, chỉ tài khoản admin nối được; người khác thấy "Sắp mở".

**Chờ duyệt:** migration ở `prisma/migrations/20270201090000_mcp_connector/migration.sql`.

**Ý chính:** app ngoài là một widget màn hình chính của Claude trên Android, tên "Gom XP Game9K". Widget của Claude đọc dữ liệu riêng của người dùng qua **connector**, nên Game9K cần một **máy chủ MCP từ xa, chỉ đọc**. Người chơi thêm connector vào Claude, đăng nhập Game9K, bấm đồng ý. Từ đó Claude và widget đọc được XP hôm nay, cấp bậc và đồ Chip đang mặc. Ngắt lúc nào cũng được, một chạm.

## 1. Mục tiêu và ngoài phạm vi

**Mục tiêu**

- Widget hiện đúng số thật: thử thách ngày đã xong chưa, đã nhận bao nhiêu lượt XP trong trần của từng loại.
- Người chơi biết rõ Claude đọc gì và tự ngắt được.
- Không gửi tên, email, ảnh, năm sinh, tên người dùng hay mã người chơi.

**Không làm**

| Không làm | Vì sao |
| --- | --- |
| **Công cụ ghi XP, hay bất kỳ công cụ ghi nào** | XP chỉ do máy chủ Game9K tính từ hoạt động trên Game9K. Mở đường ghi là mở đường gian lận |
| **Đưa gì vào game** | Không đụng `public/g/`, `g9k.js` hay khung game |
| **Đổi luật vật phẩm** | Luật ở [tài liệu 44](44-he-vat-pham-chip.md) mục 2 giữ nguyên: đồ Chip chỉ để trang trí, không bán, không đổi, không may rủi |
| Lịch sử chơi, tên game đã chơi, giờ chơi, chuỗi ngày, điểm, nhóm, gia đình, bản lưu | Widget không cần. Giờ chơi và lịch sử chơi còn có thể là dữ liệu nhạy cảm ([tài liệu 47](47-luat-du-lieu-ca-nhan-2026.md), K8) |
| Huy hiệu | Widget không hiện. Thêm sau được, khi đó người chơi phải đồng ý lại |
| API REST công khai | Không ai cần lúc này, mở thêm chỉ thêm chỗ phải canh (mục 6.5) |

**Đổi so với hướng ban đầu:** trước đó đã chốt "không MCP cho dữ liệu người chơi". Lời mới của chủ dự án thay phần này, với ba giới hạn: chỉ đọc, chỉ dữ liệu của chính người đăng nhập, chỉ từ 18 tuổi.

## 2. Đang có gì trong mã

| Phần | Hiện trạng | Ảnh hưởng |
| --- | --- | --- |
| XP từng loại | Sổ `XpLedgerEntry`. Hàm `ingest_events` ghi: thử game mới 5 XP (5 lần mỗi ngày), xong ván 2 XP (20 lần), phá kỷ lục 5 XP (5 lần), thử thách ngày 20 XP (1 lần). Khớp `XP_RULES` | Đếm dòng của hôm nay theo loại. Đã có chỉ mục `idx_xp_ledger_player_event_day` |
| "Hôm nay" | Cột `utcDay` mang **ngày Việt Nam** với bốn loại trên, nhưng mang ngày UTC với sự kiện cũ (đánh giá, đổi trạng thái game) | Chỉ cộng bốn loại trên, không cộng cả ngày |
| Thử thách ngày | `PlayerDay.challengeDoneAt` | Dùng lại `progressSnapshot()` |
| Cấp bậc | 9 bậc, `levelProgress()` trong `src/lib/gamification/rules.ts`; tên bậc đủ 12 ngôn ngữ | Dùng lại |
| Đồ Chip đang mặc | Nằm trong IndexedDB của máy. Mỗi lần đổi, máy gửi sự kiện `chip_loadout` vào `TrackEvent`. **Chưa có mã nào đọc nó ở máy chủ** | Phải viết phần đọc (mục 6.4) |
| Màu Chip | Trên `main` có bốn lớp sơn (`paint-*`). Tô 16 màu theo vùng ở PR #450 (tài liệu 139), chưa gộp | Bản đầu trả lớp sơn; màu tô thêm sau |
| Máy chủ OAuth | **Chưa có.** Auth.js giúp người chơi đăng nhập *vào* Game9K, không cấp token cho bên ngoài | Phần việc lớn nhất |
| Trang của tôi | Có `/me/skills`, `/me/time`… nhưng không có trang `/me` | Đặt ở `/me/connections`, dẫn từ Cài đặt |

Hai điều cần nói thẳng:

- **XP không chỉ đến từ lượt chơi.** Mốc chuỗi ngày, viết đánh giá và đổi trạng thái game cũng có XP. Tổng XP vì thế có thể tăng nhiều hơn bốn ô trên widget.
- **XP không chống gian lận tuyệt đối** ([tài liệu 115](115-chong-gian-lan-diem.md) mục 4). Connector không được dùng để đổi XP lấy tiền hay quà, đúng luật A2 và A3.

## 3. Claude yêu cầu gì

Đọc ngày 24/12/2026. Số trong ngoặc là nguồn ở mục 15.

| Yêu cầu | Chi tiết |
| --- | --- |
| Đường kết nối | Streamable HTTP, HTTPS cổng 443. Claude gọi từ máy chủ của Anthropic, **không phải từ điện thoại người dùng** [1][3] |
| Phiên bản xác thực | Tài liệu của Claude nêu bản 2025-03-26, 2025-06-18 và 2025-11-25 [1] |
| Khi chưa đăng nhập | Trả `401` kèm `WWW-Authenticate: Bearer resource_metadata="…"`. Trả `200` thì Claude bỏ qua tiêu đề này [2] |
| Khai báo tài nguyên | Theo RFC 9728. Trường `resource` phải trùng đúng địa chỉ người dùng nhập, kể cả phần đường dẫn. Claude dùng mục đầu tiên trong `authorization_servers` [2] |
| PKCE | Bắt buộc, `S256`. Metadata phải có `"code_challenge_methods_supported": ["S256"]` [2] |
| Địa chỉ quay về | Đúng `https://claude.ai/api/mcp/auth_callback` cho web, máy tính và điện thoại [2] |
| Nhận diện client | Claude chọn **CIMD** (client id là một địa chỉ web) khi metadata có cả `client_id_metadata_document_supported: true` và `none` trong `token_endpoint_auth_methods_supported`. Không có thì chuyển sang đăng ký động (DCR). Người dùng cũng tự nhập client id được [2][3] |
| Token | Cần refresh token để người dùng không phải đăng nhập lại. Client công khai thì xoay vòng refresh token. Refresh hỏng trả `invalid_grant`. Endpoint token nhận dạng form, trả lời trong 10 giây; refresh trong 30 giây [2] |
| Tham số `resource` | Claude gửi, theo RFC 8707 [4] |
| Công cụ | Mỗi công cụ có `title` và `readOnlyHint: true`; tên tối đa 64 ký tự [5] |
| Gói | Free (một connector tự thêm), Pro, Max, Ultra; Team và Enterprise do chủ tổ chức thêm [3] |
| Tuổi dùng Claude | Từ 18, hoặc cao hơn nếu luật nơi ở đòi hỏi [7] |

**Phía widget** (theo hướng dẫn làm widget Android của Claude, bản đang dùng trong phiên này):

- Một widget dùng được **một** connector, gọi theo **tên người dùng đặt** và tên công cụ. Vì vậy trang hướng dẫn phải ghi rõ: đặt tên đúng là `Game9K`.
- Mã widget gọi `connector.call("get_xp_today", {…})`. Lệnh `watchTool` là của trang artifact trên web, không phải của widget. Công cụ của Game9K dùng được cho cả hai.
- Mỗi lần tải tối đa 8 lệnh gọi, mỗi lệnh 15 giây và 256 KB. Vì vậy một công cụ phải trả đủ cả bốn ô.

**Chưa kiểm chứng được:**

- Địa chỉ CIMD của claude.ai (tài liệu chỉ ghi địa chỉ của Claude Code). Phải lấy từ lần nối thử đầu tiên.
- Connector tự thêm có dùng được trong ứng dụng Android và trong widget không. Tài liệu không nói rõ. **Đây là rủi ro lớn nhất, phải thử trước khi làm giao diện** (mục 13).
- Đặc tả MCP gốc không mở được từ môi trường làm việc này. Theo kết quả tìm kiếm, bản mới 2026-07-28 bỏ phiên làm việc và không khuyến khích DCR nữa; cần đọc lại bản gốc khi viết mã.

## 4. Luồng đồng ý

### 4.1 Nối lần đầu

1. Người chơi thêm connector trong Claude, địa chỉ `https://game9k.com/api/mcp`, rồi bấm kết nối.
2. Claude mở trang `https://game9k.com/oauth/authorize?…` trong trình duyệt.
3. Người chơi đăng nhập Game9K nếu chưa.
4. **Màn đồng ý** hiện:
   - ai đọc: "Claude, của Anthropic", và tài khoản Game9K đang dùng;
   - hai mục, mỗi mục một ô, **không ô nào chọn sẵn**;
   - những thứ không gửi: tên, email, tuổi, game đã chơi, giờ chơi;
   - "Dữ liệu được gửi tới Anthropic, ở ngoài Việt Nam, và theo điều khoản của tài khoản Claude của bạn";
   - thời hạn, và cách ngắt.
5. Bấm **"Đồng ý"** thì quay lại Claude. Bấm "Không" thì Claude nhận `access_denied`.
6. Claude đổi mã lấy token ở phía máy chủ. Người chơi không phải gõ hay chép mã nào.

Mã OAuth sống **60 giây**, dùng một lần, gắn với đúng client, địa chỉ quay về và PKCE. Phần này thay cho mã liên kết 8 ký tự ở bản đầu: Claude chỉ hỗ trợ OAuth cho việc đăng nhập từng người, và không phải gõ mã thì cũng khó bị lừa đọc mã.

### 4.2 Xem và ngắt

Trang `/me/connections`:

- mỗi kết nối một thẻ: Claude, mục được đọc, ngày nối, ngày hết hạn, lần đọc gần nhất;
- số lần đọc mỗi ngày trong 7 ngày qua, tính chung cho tài khoản;
- nút **"Ngắt"**: một chạm, có hiệu lực ngay ở lần đọc kế tiếp;
- nút "Gia hạn", hiện khi còn dưới 30 ngày.

Mỗi tài khoản có tối đa **5 kết nối** sống cùng lúc, ví dụ hai tài khoản Claude. Nối thêm thì kết nối cũ nhất bị ngắt. Kết nối hết hạn sau **180 ngày**, hoặc sau **30 ngày không dùng**. Không thông báo đẩy để nhắc.

Gỡ connector trong Claude chưa chắc báo cho Game9K, nên trang hướng dẫn ghi: muốn chắc chắn thì ngắt ở cả hai nơi. Ngắt chỉ chặn các lần đọc sau; thứ đã hiện trong cuộc trò chuyện hay trên widget thì xoá ở phía Claude.

## 5. Ai được nối

| Người chơi | Nối được không |
| --- | --- |
| Khách chưa đăng nhập | Không. Trang mời đăng nhập |
| Có tài khoản, chưa khai năm sinh | Không. Trang mở ô khai năm sinh sẵn có |
| Dưới 18 | **Không** |
| Từ 18 | Được |
| Tài khoản bị khoá | Không, và kết nối đang có ngừng ngay |

- Tuổi theo `isMinor()` hiện có, tính về phía an toàn: người sinh năm 2008 vẫn tính là dưới 18 tới hết năm 2026.
- Tuổi được kiểm ở màn đồng ý, lúc đổi mã, lúc làm mới token và **ở mỗi lần đọc**.
- Người dưới 18 thấy: "Kết nối với Claude dành cho người từ 18 tuổi. XP và Chip của bạn vẫn ở đây." Claude chỉ nhận `access_denied`, không nhận lý do.
- Phương án "ba mẹ duyệt cho con" **không làm**: người dùng Claude cũng phải từ 18, và cách đồng ý hợp lệ của cha mẹ còn chờ luật sư (tài liệu 47, K1).

**Cần biết:** nối được nghĩa là người đó khai từ 18 tuổi với Game9K. Năm sinh vẫn là tự khai, chưa xác minh (K2).

## 6. Máy chủ MCP

### 6.1 Đặt ở đâu

| | `https://game9k.com/api/mcp` (**đề xuất**) | `https://mcp.game9k.com` |
| --- | --- | --- |
| Được | Không đụng DNS. Dùng chung mã, database, bản deploy. Middleware ngôn ngữ đã bỏ qua `/api` | Tách riêng, dễ chặn riêng ở tường lửa, địa chỉ ngắn |
| Mất | Lỗi hay quá tải có thể ảnh hưởng trang chính | Thêm DNS và cấu hình Vercel (phải hỏi chủ dự án). Phải chặn để tên miền con không mở ra cả trang web |
| Đổi về sau | Đổi địa chỉ thì **mọi người phải nối lại**, vì token gắn với địa chỉ này | Như bên trái |

Chọn `/api/mcp`. Lượng gọi nhỏ, và mục 9 có cách tắt khẩn cấp không cần tách tên miền.

### 6.2 Các đường dẫn

| Đường dẫn | Việc |
| --- | --- |
| `POST /api/mcp` | Máy chủ MCP. Không trạng thái, không mở luồng SSE; `GET` trả 405 |
| `GET /.well-known/oauth-protected-resource/api/mcp` | Khai báo tài nguyên (RFC 9728) |
| `GET /.well-known/oauth-authorization-server` | Khai báo máy chủ OAuth (RFC 8414) |
| `/oauth/authorize` | Màn đồng ý, đủ 12 ngôn ngữ, `noindex` |
| `POST /api/oauth/token` | Đổi mã, làm mới token |
| `POST /api/oauth/revoke` | Claude tự ngắt (RFC 7009) |
| `GET`, `PATCH`, `DELETE /api/player/connections` | Người chơi xem, gia hạn, ngắt |
| `GET`, `PATCH /api/admin/connector` | Admin xem số liệu gộp, bật, tắt |
| `/connect/claude` | Trang hướng dẫn công khai (mục 10) |

Việc phải để ý trong mã hiện có:

- **Middleware ngôn ngữ sẽ chặn nhầm.** `isLocalizablePath()` trả `true` cho `/.well-known/oauth-authorization-server` và `/.well-known/oauth-protected-resource/api/mcp` (đã chạy thử), tức là hai địa chỉ này bị coi là trang có bản ngôn ngữ và ra 404. Phải cho `/.well-known/` đi qua nguyên vẹn, kèm test.
- `safeReturnPath()` cắt đường quay về dài hơn 512 ký tự. Địa chỉ `/oauth/authorize?…` dễ dài hơn, nên đăng nhập xong sẽ rơi về trang chủ. Cần giữ yêu cầu trong một cookie có chữ ký, sống 10 phút, và chỉ quay về `/oauth/authorize`.
- `tests/player/english-urls.test.ts` cần thêm các từ `mcp`, `token`, `revoke`, `connect`, `connections`, `connector`, `claude` nếu chưa có.
- Dùng SDK chính thức `@modelcontextprotocol/server` (2.6.0, Apache-2.0, Node 20 trở lên). Chỉ nằm ở máy chủ, không vào gói tải của trình duyệt.

### 6.3 Client nào được nối

- Chỉ nhận client trong **danh sách admin duyệt**, lúc đầu chỉ có Claude. Client id lạ bị từ chối ngay, máy chủ **không tải địa chỉ lạ nào về**, nên không bị lợi dụng để gọi vào mạng trong.
- Quảng bá CIMD, vì đó là cách Claude chọn trước. Địa chỉ CIMD của Claude và địa chỉ quay về được ghi cứng trong danh sách.
- **Không mở đăng ký động (DCR):** nó cho bất kỳ ai tạo client và để lại rác trong database.
- Đường lui, nếu CIMD trục trặc: một client id cố định, không secret, ghi trong trang hướng dẫn để người dùng nhập ở mục "Your own OAuth client".
- Địa chỉ quay về so **đúng từng ký tự**. Claude Code dùng địa chỉ `localhost`, nên **chưa hỗ trợ** ở bản đầu.

### 6.4 Công cụ

Ba công cụ, đều `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`. Mô tả viết bằng tiếng Anh cho Claude đọc. Mỗi công cụ có `outputSchema`, trả cả `structuredContent` lẫn cùng nội dung đó dạng chữ JSON.

| Công cụ | Scope | Mô tả cho Claude |
| --- | --- | --- |
| `get_xp_today` | `xp:read` | "Today's XP progress of the signed-in Game9K player: whether the daily challenge is done, and how many XP awards of each kind were earned out of the daily cap. The day is the calendar day in Vietnam (UTC+7). Call this once to fill an XP widget." |
| `get_level` | `xp:read` | "Total XP and level (1 to 9) of the signed-in Game9K player." |
| `get_chip_outfit` | `chip:read` | "What the player's fox mascot Chip is wearing on Game9K, as item ids. No image." |

`tools/list` chỉ hiện công cụ người chơi đã cho phép. Tham số duy nhất là `lang`, một trong 12 mã ngôn ngữ, mặc định `vi`; chỉ có ở `get_level`, vì hai công cụ kia không trả chữ hiển thị. Không công cụ nào nhận mã người chơi: **luôn là người sở hữu token**.

**`get_xp_today`**

```json
{
  "day": "2026-12-24",
  "timeZone": "Asia/Ho_Chi_Minh",
  "resetsAt": "2026-12-24T17:00:00Z",
  "asOf": "2026-12-24T09:30:00Z",
  "dailyChallenge": { "done": true, "xp": 20 },
  "newGame": { "xpEach": 5, "earned": 2, "cap": 5 },
  "personalBest": { "xpEach": 5, "earned": 1, "cap": 5 },
  "roundFinished": { "xpEach": 2, "earned": 9, "cap": 20 },
  "xpFromThese": 53
}
```

- `earned` là số lần **đã được cộng XP**, không phải số ván đã chơi. Quá trần thì đứng ở trần.
- Gộp hai người chơi (khách đăng nhập) có thể làm số dòng vượt trần, nên phải cắt ở `cap`.
- `xpFromThese` chỉ cộng bốn loại này. Mức cao nhất mỗi ngày là 20 + 25 + 25 + 40 = 110 XP.
- Người chơi khi mất mạng chưa gửi lượt lên thì số chưa tính tới. `asOf` cho biết lúc đọc.

**`get_level`**

```json
{
  "totalXp": 1480,
  "level": 4,
  "maxLevel": 9,
  "title": "Người Khám Phá",
  "levelXp": 1225,
  "nextLevelXp": 2500,
  "percent": 20
}
```

Ở cấp 9, `nextLevelXp` là `null` và `percent` là 100.

**`get_chip_outfit`**

```json
{
  "outfit": {
    "vehicle": "9kship",
    "head": "beanie",
    "face": null,
    "neck": "scarf-blue",
    "back": null,
    "paint": "paint-classic",
    "decal": "decal-star"
  }
}
```

- Lấy sự kiện `chip_loadout` mới nhất, rồi **luôn** đi qua `cleanLoadout(raw, owned)`, với `owned` tính từ số liệu máy chủ. Món chưa có bị bỏ (tài liệu 44 mục 4.4). Chưa có sự kiện nào thì trả bộ mặc định.
- `owned` cần số chặng Hành trình. `syncPlayerJourney()` hiện nay **vừa đọc vừa ghi**; ở đây phải dùng đường chỉ đọc (`playerJourneyXp()` cộng `viewJourney()`).
- **Màu tô:** sau khi PR #450 gộp thì thêm khoá `colors`. Màu nằm trong `PlayerGameSave`, mà test của tài liệu 100 chỉ cho `src/lib/saves/` đọc bảng này. Vì vậy hàm đọc riêng mục `chip-paint` phải nằm trong chính thư mục đó, trả mã màu đã qua `cleanPaint`. Không mở bản lưu của game nào.
- Không trả ảnh. Widget không vẽ được SVG từ địa chỉ web, chỉ nhận JPEG và PNG. Muốn hiện hình Chip thì cần làm thêm ảnh PNG (câu hỏi 2, mục 14).

### 6.5 Có cần API REST không

Chưa. Ba công cụ gọi chung một thư viện máy chủ, `src/lib/connector/read.ts`. Khi có app thật sự cần REST thì thêm một lớp mỏng `/api/external/v1/` trên thư viện đó, dùng cùng token, đồng ý và giới hạn. Phiên bản khi ấy nằm trong đường dẫn.

Với MCP: thêm khoá mới vào kết quả thì không cần đổi gì. Xoá, đổi nghĩa một khoá thì tạo công cụ tên mới và giữ công cụ cũ ít nhất 6 tháng, vì widget đã đặt trên máy gọi theo tên.

**OpenAPI:** MCP không mô tả bằng OpenAPI. Trong `src/lib/swagger.json` (nguồn của `/api/docs/openapi.json`) chỉ sửa câu "no API keys and no bearer tokens" thành đúng với API của trang web, và thêm một dòng dẫn tới `/connect/claude`.

### 6.6 Lỗi

| Trường hợp | Trả lời |
| --- | --- |
| Không có token, token sai, hết hạn, đã ngắt, tài khoản bị khoá, không đủ tuổi | HTTP 401 kèm `WWW-Authenticate`. **Cùng một câu trả lời** cho mọi lý do |
| Gọi công cụ chưa được cho phép | HTTP 403, `insufficient_scope` |
| Quá giới hạn | Kết quả công cụ với `isError: true`: "Too many reads. Try again in N seconds." |
| Connector đang tắt | HTTP 503 kèm `Retry-After`. Không dùng 401, để Claude không bắt mọi người đăng nhập lại |
| Database lỗi | HTTP 503. Lỗi thì từ chối, không cho qua |

## 7. Giới hạn tần suất và CORS

| Đối tượng | Mức đề xuất |
| --- | --- |
| Đọc, mỗi **tài khoản Game9K** (gộp mọi kết nối) | 10 lần mỗi phút, 200 lần mỗi ngày |
| Kết nối sống, mỗi tài khoản | 5 |
| `/api/mcp`, `/api/oauth/*` chưa có token hợp lệ | Chặn ở tường lửa Vercel |

- Widget tải mỗi 30 phút là 48 lần mỗi ngày, nên 200 đủ cho hai máy và vài lần hỏi trong Claude.
- **Không giới hạn theo IP ở `/api/mcp`:** mọi người dùng Claude đi chung dải IP của Anthropic [6], chặn một IP là chặn tất cả. Khi đặt luật tường lửa cho phần chưa đăng nhập cũng phải tính điều này.
- Không dùng `checkRateLimit()`: hàm đó đếm theo IP, lưu IP và cho qua khi database lỗi.
- **CORS:** không mở. Claude gọi từ máy chủ. Yêu cầu có `Origin` lạ bị từ chối. Mọi câu trả lời có `Cache-Control: no-store`. `/api/mcp` không đọc cookie phiên.

## 8. Bảo mật và quyền riêng tư

- **Token** là chuỗi ngẫu nhiên 32 byte, tiền tố `g9k_at_` và `g9k_rt_`, không phải JWT. Database chỉ giữ SHA-256.
- **Access token sống 1 giờ. Refresh token sống 30 ngày và đổi mỗi lần dùng.** Dùng lại refresh token cũ quá 60 giây sau khi đổi thì ngắt cả kết nối, vì đó là dấu hiệu bị lộ. Trong 60 giây đầu thì cho phép, phòng khi câu trả lời bị mất giữa đường.
- Token **chỉ dùng cho `https://game9k.com/api/mcp`**. Tham số `resource` khác địa chỉ này thì từ chối. Token này không mở được API nào khác của Game9K, và cookie phiên không mở được `/api/mcp`.
- **Màn đồng ý:** nút đồng ý là một `POST` cùng tên miền, kiểm `Origin` và mã chống giả mạo. Trang không cho nhúng khung (`X-Frame-Options: DENY`, đã có).
- **Không ghi** mã, token, `state` hay câu hỏi của người dùng vào log.
- **Nhật ký đồng ý:** ai, client nào, mục nào, lúc nào, phiên bản câu chữ, lúc gia hạn và lúc ngắt (tài liệu 47, K7).
- **Nhật ký truy cập:** số lần đọc mỗi ngày của tài khoản và giờ đọc gần nhất, giữ 90 ngày. Không IP, không user agent, không nội dung. Người chơi xem được.
- **Không theo dõi trước khi đồng ý:** mở `/oauth/authorize` hay `/connect/claude` không ghi dòng nào về người xem. Dòng đầu tiên có khi bấm "Đồng ý".
- **Xoá tài khoản** thì mọi thứ trên mất theo.

| Rủi ro | Cách chặn | Còn lại |
| --- | --- | --- |
| Lộ access token | Sống 1 giờ, chỉ đọc được ba công cụ | Người giữ token thấy XP và Chip, không thấy danh tính |
| Lộ refresh token | Đổi mỗi lần dùng; dùng lại thì ngắt kết nối | Kẻ xấu dùng trước người thật thì đọc được tới lần làm mới sau |
| Lộ database | Chỉ có hàm băm của chuỗi 256 bit | Không dò ngược được |
| Trang giả mạo Claude | Danh sách client và địa chỉ quay về cố định | Không |
| Người chơi bị dụ nối tài khoản của mình vào Claude của người khác | Màn đồng ý chỉ mở khi có yêu cầu từ Claude; ghi rõ "chỉ bấm khi chính bạn vừa bấm Kết nối trong Claude" | Người vẫn bấm thì lộ XP và Chip; ngắt được ở `/me/connections` |
| Đọc dày để biết lúc nào đang chơi | Giới hạn mỗi ngày; không trả tên game hay giờ chơi | Số lượt tăng cho thấy có chơi. Màn đồng ý phải nói rõ |
| Chữ do người khác viết lừa Claude | Kết quả chỉ có số, mã món và tên bậc của Game9K. Không có chữ do người dùng gõ | Không |
| Máy dùng chung | Màn đồng ý hiện tài khoản nào đang đăng nhập và nút đổi tài khoản | Trẻ dùng máy của ba mẹ đang mở sẵn thì chỉ nối được tài khoản của ba mẹ |
| Dữ liệu ra nước ngoài | Nói rõ khi xin đồng ý | Cần luật sư (mục 11) |

## 9. Tắt khẩn cấp

Ba nấc, từ nhẹ tới nặng. Không nấc nào cần deploy lại, vì số lần deploy mỗi ngày có hạn.

1. **Tạm dừng:** admin bấm "Tạm dừng connector" ở trang admin. Máy chủ đặt `active = false` cho client. Có hiệu lực ngay ở yêu cầu kế tiếp: không nối mới, không đọc, không làm mới token. Bật lại thì mọi người dùng tiếp, trừ người có refresh token đã hết hạn trong lúc dừng.
2. **Ngắt tất cả:** xoá mọi token, đánh dấu mọi kết nối là `ADMIN`. Dùng khi nghi lộ token. Mọi người phải nối lại. Có hộp hỏi lại.
3. **Chặn ở tường lửa Vercel** cho `/api/mcp`, `/api/oauth/*`, `/oauth/*`. Dùng khi trang admin hoặc database không vào được.

Trang `/connect/claude` hiện "Connector đang tạm dừng" khi ở nấc 1 hoặc 2. Mỗi lần bật, tắt ghi vào nhật ký admin (`AdminLog`). Trước khi mở phải diễn tập cả ba nấc một lần.

Số cần canh, đều là số gộp: kết nối mới mỗi ngày, lượt đọc, lỗi 401 và 503, số lần refresh token bị dùng lại.

## 10. Trang hướng dẫn công khai

`/connect/claude`, đủ 12 ngôn ngữ, có trong sitemap. Dẫn tới từ Cài đặt, `/me/connections` và chân trang mục trợ giúp. Không đặt ở trang chủ, không hiện khi đang chơi (P2). Không nêu tên cổng game nào khác. Không dùng logo Claude khi chưa có phép; chỉ viết chữ "Claude".

**Nội dung nháp (tiếng Việt)**

> # Xem XP Game9K trong Claude
>
> Hỏi Claude "Hôm nay mình còn nhận được bao nhiêu XP?", hoặc đặt widget XP trên màn hình chính điện thoại Android. Claude chỉ **đọc**, không cộng hay trừ được XP.
>
> **Bạn cần:** tài khoản Game9K đã khai năm sinh, từ 18 tuổi, và một tài khoản Claude.
>
> **Cách nối**
> 1. Trên máy tính, mở `claude.ai/customize/connectors`.
> 2. Bấm **Add**, rồi **Add custom connector**.
> 3. Dán địa chỉ `https://game9k.com/api/mcp`, bấm **Continue**.
> 4. Đặt tên đúng là **Game9K**, để widget tìm thấy. Bấm **Add**.
> 5. Bấm kết nối, đăng nhập Game9K, chọn mục cho Claude đọc, bấm **Đồng ý**.
>
> Nếu bạn dùng Claude của công ty (gói Team, Enterprise), quản trị viên phải thêm connector trước.
>
> **Claude thấy gì:** XP hôm nay, tổng XP, cấp bậc, đồ Chip đang mặc. **Không thấy:** tên, email, tuổi, bạn chơi game nào, chơi bao lâu.
>
> **Ngắt:** vào Game9K → Cài đặt → Kết nối → **Ngắt**. Nên gỡ cả connector trong Claude.
>
> Claude là sản phẩm của Anthropic. Game9K không thuộc Anthropic và không được Anthropic bảo trợ.

Nút của Claude có thể đổi chữ. Người viết trang phải làm lại từng bước với tài khoản thật rồi mới đăng, và kiểm lại mỗi quý. Phần widget chỉ đăng sau khi thử được trên điện thoại thật; widget cần Android 12 trở lên và gói trả phí của Claude (theo phiên điều phối, chưa tự kiểm chứng).

## 11. Điều khoản và quyền riêng tư

> **Bản nháp chờ luật sư.** Không đăng, không mở connector cho người chơi khi chưa có người có chuyên môn đọc lại.

**Thêm vào Chính sách quyền riêng tư, mục "Kết nối với Claude"**

> Khi bạn tự nối tài khoản Game9K với Claude, Game9K gửi cho Claude những mục bạn đã chọn: XP hôm nay theo từng loại, tổng XP và cấp bậc; đồ Chip đang mặc. Chúng tôi không gửi tên, email, ảnh, năm sinh, tên người dùng, game đã chơi hay thời gian chơi. Vì kết nối chỉ dành cho người từ 18 tuổi, việc nối được cho thấy bạn đã khai từ 18 tuổi.
>
> Mỗi lần Claude hoặc widget của bạn hỏi, dữ liệu được gửi tới máy chủ của Anthropic, ở ngoài Việt Nam. Từ đó, Anthropic xử lý dữ liệu theo điều khoản và chính sách riêng của họ, kể cả lựa chọn của bạn về việc dùng dữ liệu để huấn luyện mô hình.
>
> Chúng tôi lưu: bạn đồng ý mục nào, lúc nào; số lần đọc mỗi ngày (90 ngày); lúc bạn ngắt. Chúng tôi không lưu câu hỏi của bạn với Claude và không nhận được nội dung đó.
>
> Bạn ngắt được bất cứ lúc nào ở Cài đặt → Kết nối. Ngắt có hiệu lực ngay. Dữ liệu đã nằm trong Claude thì bạn xoá ở Claude.

**Thêm vào Điều khoản, mục "Connector"**

> 1. Connector miễn phí, chỉ đọc, dành cho người từ 18 tuổi, cho tài khoản của chính bạn.
> 2. Không dùng connector để lấy dữ liệu hàng loạt, để vượt giới hạn, hay để đọc tài khoản của người khác.
> 3. Không đổi XP, cấp bậc hay đồ của Chip thành tiền, quà, cá cược, crypto hay NFT.
> 4. Số trên widget có thể chậm hơn trên Game9K. Số trên Game9K là số đúng.
> 5. Chúng tôi có thể tạm dừng hoặc ngừng connector, nhất là khi có sự cố an toàn.

**Câu cho luật sư** (nối vào danh sách ở tài liệu 47, mục 5)

1. Người chơi tự bấm gửi dữ liệu của mình sang tài khoản Claude của chính họ: Game9K có phải lập hồ sơ chuyển dữ liệu ra nước ngoài (K3) không, và Anthropic đóng vai gì?
2. "Số lượt được cộng XP hôm nay" có phải là dữ liệu theo dõi hành vi (K8) không? Nếu có, câu trên màn đồng ý đã đủ chưa?
3. Năm sinh tự khai có đủ để chặn người dưới 18 không (K2)?
4. Giữ nhật ký đồng ý bao lâu? Bản nháp để 24 tháng sau khi ngắt. Xoá tài khoản thì xoá luôn hay giữ bằng chứng ẩn danh?

## 12. SQL nháp

**Đây là bản nháp trong tài liệu, không phải migration.** Khi làm thật thì gộp thành một migration, theo `CLAUDE.md`. RLS bật, không policy, thu mọi quyền của `anon` và `authenticated`: Game9K chỉ đọc ghi qua máy chủ, như bảng `Passkey`. Mọi khoá ngoại có chỉ mục.

```sql
-- Client được phép nối, do admin duyệt. Lúc đầu chỉ có Claude. "active" = false là công tắc tắt khẩn cấp.
CREATE TABLE "ConnectorClient" (
    "id"           UUID         NOT NULL DEFAULT gen_random_uuid(),
    "clientId"     VARCHAR(200) NOT NULL,
    "name"         VARCHAR(40)  NOT NULL,
    "redirectUris" TEXT[]       NOT NULL,
    "active"       BOOLEAN      NOT NULL DEFAULT false,
    "createdAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "ConnectorClient_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ConnectorClient_redirect_check" CHECK (cardinality("redirectUris") > 0)
);
CREATE UNIQUE INDEX "ConnectorClient_clientId_key" ON "ConnectorClient"("clientId");

-- Mã OAuth sống 60 giây. Đổi mã là xoá dòng, nên không bao giờ dùng được hai lần.
CREATE TABLE "ConnectorCode" (
    "codeHash"       CHAR(64)     NOT NULL,
    "clientRowId"    UUID         NOT NULL,
    "playerId"       UUID         NOT NULL,
    "redirectUri"    VARCHAR(300) NOT NULL,
    "codeChallenge"  CHAR(43)     NOT NULL,
    "scopes"         TEXT[]       NOT NULL,
    "consentVersion" VARCHAR(20)  NOT NULL,
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "expiresAt"      TIMESTAMPTZ  NOT NULL,
    CONSTRAINT "ConnectorCode_pkey" PRIMARY KEY ("codeHash"),
    CONSTRAINT "ConnectorCode_client_fkey" FOREIGN KEY ("clientRowId") REFERENCES "ConnectorClient"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorCode_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorCode_hash_check" CHECK ("codeHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ConnectorCode_challenge_check" CHECK ("codeChallenge" ~ '^[A-Za-z0-9_-]{43}$'),
    CONSTRAINT "ConnectorCode_scopes_check" CHECK (cardinality("scopes") > 0 AND "scopes" <@ ARRAY['xp:read', 'chip:read']),
    CONSTRAINT "ConnectorCode_expiry_check" CHECK ("expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + interval '60 seconds')
);
CREATE INDEX "idx_connector_code_client" ON "ConnectorCode"("clientRowId");
CREATE INDEX "idx_connector_code_player" ON "ConnectorCode"("playerId");

-- Kết nối, đồng thời là nhật ký đồng ý. Ngắt thì xoá token, giữ dòng này.
CREATE TABLE "ConnectorGrant" (
    "id"             UUID        NOT NULL DEFAULT gen_random_uuid(),
    "clientRowId"    UUID        NOT NULL,
    "playerId"       UUID        NOT NULL,
    "scopes"         TEXT[]      NOT NULL,
    "consentVersion" VARCHAR(20) NOT NULL,
    "consentedAt"    TIMESTAMPTZ NOT NULL,
    "renewedAt"      TIMESTAMPTZ,
    "expiresAt"      TIMESTAMPTZ NOT NULL,
    "lastReadAt"     TIMESTAMPTZ,
    "revokedAt"      TIMESTAMPTZ,
    "revokedBy"      VARCHAR(8),
    CONSTRAINT "ConnectorGrant_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ConnectorGrant_client_fkey" FOREIGN KEY ("clientRowId") REFERENCES "ConnectorClient"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorGrant_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorGrant_scopes_check" CHECK (cardinality("scopes") > 0 AND "scopes" <@ ARRAY['xp:read', 'chip:read']),
    CONSTRAINT "ConnectorGrant_revoked_check" CHECK (("revokedAt" IS NULL) = ("revokedBy" IS NULL)),
    CONSTRAINT "ConnectorGrant_revokedBy_check" CHECK ("revokedBy" IN ('PLAYER', 'CLIENT', 'ADMIN', 'LIMIT', 'REUSE', 'EXPIRED'))
);
CREATE INDEX "idx_connector_grant_client" ON "ConnectorGrant"("clientRowId");
CREATE INDEX "idx_connector_grant_player" ON "ConnectorGrant"("playerId", "consentedAt" DESC);
CREATE INDEX "idx_connector_grant_revoked" ON "ConnectorGrant"("revokedAt") WHERE "revokedAt" IS NOT NULL;

-- Access token (1 giờ) và refresh token (30 ngày, đổi mỗi lần dùng). Chỉ giữ SHA-256.
CREATE TABLE "ConnectorToken" (
    "tokenHash" CHAR(64)    NOT NULL,
    "grantId"   UUID        NOT NULL,
    "kind"      VARCHAR(7)  NOT NULL,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "rotatedAt" TIMESTAMPTZ,
    CONSTRAINT "ConnectorToken_pkey" PRIMARY KEY ("tokenHash"),
    CONSTRAINT "ConnectorToken_grant_fkey" FOREIGN KEY ("grantId") REFERENCES "ConnectorGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConnectorToken_hash_check" CHECK ("tokenHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ConnectorToken_kind_check" CHECK ("kind" IN ('ACCESS', 'REFRESH')),
    CONSTRAINT "ConnectorToken_rotated_check" CHECK ("rotatedAt" IS NULL OR "kind" = 'REFRESH')
);
CREATE INDEX "idx_connector_token_grant" ON "ConnectorToken"("grantId");
CREATE INDEX "idx_connector_token_expires" ON "ConnectorToken"("expiresAt");

-- Nhật ký truy cập theo ngày (giờ Việt Nam), kiêm bộ đếm giới hạn của tài khoản. Không IP, không nội dung.
CREATE TABLE "ConnectorReadDay" (
    "playerId"    UUID        NOT NULL,
    "day"         DATE        NOT NULL,
    "reads"       INTEGER     NOT NULL DEFAULT 1,
    "minuteStart" TIMESTAMPTZ NOT NULL,
    "minuteReads" SMALLINT    NOT NULL DEFAULT 1,
    CONSTRAINT "ConnectorReadDay_pkey" PRIMARY KEY ("playerId", "day"),
    CONSTRAINT "ConnectorReadDay_player_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_connector_read_day" ON "ConnectorReadDay"("day");

-- Đồ Chip đang mặc: tìm thẳng sự kiện mới nhất, không lướt qua mọi sự kiện khác của người chơi.
CREATE INDEX "idx_track_event_chip_loadout" ON "TrackEvent"("playerId", "occurredAt" DESC) WHERE "name" = 'chip_loadout';

-- Ai được nối: không bị khoá, đã khai năm sinh, từ 18 tuổi. Cùng luật với isMinor() trong src/lib/player/age.ts.
CREATE FUNCTION app_private.connector_player_ok(p_player UUID, p_now TIMESTAMPTZ)
RETURNS BOOLEAN LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT EXISTS (
        SELECT 1 FROM public."Player" p JOIN public."User" u ON u."id" = p."userId"
         WHERE p."id" = p_player AND p."status" = 'LINKED' AND NOT u."isBanned"
           AND extract(year FROM p_now AT TIME ZONE 'Asia/Ho_Chi_Minh') - u."birthYear" > 18)
$$;

CREATE FUNCTION app_private.revoke_connector_grant(p_grant UUID, p_by TEXT, p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    UPDATE public."ConnectorGrant" SET "revokedAt" = p_now, "revokedBy" = p_by WHERE "id" = p_grant AND "revokedAt" IS NULL;
    DELETE FROM public."ConnectorToken" WHERE "grantId" = p_grant;
END $$;

CREATE FUNCTION app_private.issue_connector_tokens(p_grant UUID, p_access TEXT, p_refresh TEXT, p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE sql SET search_path = '' AS $$
    INSERT INTO public."ConnectorToken" ("tokenHash", "grantId", "kind", "expiresAt")
    VALUES (p_access, p_grant, 'ACCESS', p_now + interval '1 hour'), (p_refresh, p_grant, 'REFRESH', p_now + interval '30 days')
$$;

-- Đổi mã lấy token, một transaction. NULL: invalid_grant (không nói vì sao).
-- p_challenge do máy chủ tính từ code_verifier. Mã đã đem ra dùng là mất, kể cả khi các phần khác sai.
CREATE FUNCTION app_private.redeem_connector_code(
    p_client TEXT, p_code TEXT, p_redirect TEXT, p_challenge TEXT, p_access TEXT, p_refresh TEXT, p_now TIMESTAMPTZ)
RETURNS UUID LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_max_live CONSTANT INTEGER := 5;
    v_code   public."ConnectorCode"%ROWTYPE;
    v_client UUID;
    v_grant  UUID;
    v_old    UUID;
BEGIN
    DELETE FROM public."ConnectorCode" WHERE "codeHash" = p_code RETURNING * INTO v_code;
    IF NOT FOUND THEN RETURN NULL; END IF;
    SELECT "id" INTO v_client FROM public."ConnectorClient" WHERE "clientId" = p_client AND "active";
    IF v_client IS DISTINCT FROM v_code."clientRowId" OR v_code."expiresAt" <= p_now
       OR v_code."redirectUri" <> p_redirect OR v_code."codeChallenge" <> p_challenge
       OR NOT app_private.connector_player_ok(v_code."playerId", p_now) THEN
        RETURN NULL;
    END IF;
    -- Hai lần nối cùng lúc của một người thì xếp hàng, để giới hạn số kết nối luôn đúng.
    PERFORM 1 FROM public."Player" WHERE "id" = v_code."playerId" FOR UPDATE;
    INSERT INTO public."ConnectorGrant" ("clientRowId", "playerId", "scopes", "consentVersion", "consentedAt", "expiresAt")
    VALUES (v_client, v_code."playerId", v_code."scopes", v_code."consentVersion", v_code."createdAt", p_now + interval '180 days')
    RETURNING "id" INTO v_grant;
    PERFORM app_private.issue_connector_tokens(v_grant, p_access, p_refresh, p_now);
    FOR v_old IN
        SELECT g."id" FROM public."ConnectorGrant" g
         WHERE g."playerId" = v_code."playerId" AND g."revokedAt" IS NULL AND g."id" <> v_grant
         ORDER BY g."consentedAt" DESC, g."id" OFFSET v_max_live - 1
    LOOP
        PERFORM app_private.revoke_connector_grant(v_old, 'LIMIT', p_now);
    END LOOP;
    RETURN v_grant;
END $$;

-- Làm mới token. ok | invalid | off. "invalid" là invalid_grant; "off" là client đang tạm dừng, kết nối vẫn giữ.
CREATE FUNCTION app_private.refresh_connector_token(p_client TEXT, p_old TEXT, p_access TEXT, p_refresh TEXT, p_now TIMESTAMPTZ)
RETURNS TEXT LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_grace CONSTANT INTERVAL := interval '60 seconds';
    v_grant public."ConnectorGrant"%ROWTYPE;
    v_token public."ConnectorToken"%ROWTYPE;
    v_active BOOLEAN;
BEGIN
    SELECT c."active" INTO v_active FROM public."ConnectorClient" c WHERE c."clientId" = p_client;
    IF v_active IS NULL THEN RETURN 'invalid'; END IF;
    IF NOT v_active THEN RETURN 'off'; END IF;
    -- Khoá kết nối trước, token sau: hai lần làm mới cùng lúc thì xếp hàng.
    SELECT g.* INTO v_grant FROM public."ConnectorGrant" g
     WHERE g."id" = (SELECT t."grantId" FROM public."ConnectorToken" t WHERE t."tokenHash" = p_old AND t."kind" = 'REFRESH')
       AND g."clientRowId" = (SELECT c."id" FROM public."ConnectorClient" c WHERE c."clientId" = p_client)
     FOR UPDATE;
    IF NOT FOUND OR v_grant."revokedAt" IS NOT NULL OR v_grant."expiresAt" <= p_now THEN RETURN 'invalid'; END IF;
    SELECT t.* INTO v_token FROM public."ConnectorToken" t WHERE t."tokenHash" = p_old;
    IF NOT FOUND OR v_token."expiresAt" <= p_now OR NOT app_private.connector_player_ok(v_grant."playerId", p_now) THEN
        RETURN 'invalid';
    END IF;
    IF v_token."rotatedAt" IS NOT NULL AND v_token."rotatedAt" + v_grace < p_now THEN
        PERFORM app_private.revoke_connector_grant(v_grant."id", 'REUSE', p_now);
        RETURN 'invalid';
    END IF;
    UPDATE public."ConnectorToken" SET "rotatedAt" = coalesce("rotatedAt", p_now) WHERE "tokenHash" = p_old;
    PERFORM app_private.issue_connector_tokens(v_grant."id", p_access, p_refresh, p_now);
    RETURN 'ok';
END $$;

-- Cửa của mọi lệnh gọi công cụ. "result": ok | inactive | off | scope | too_fast. Chỉ "ok" mới có người chơi.
CREATE FUNCTION app_private.connector_read(p_token TEXT, p_scope TEXT, p_now TIMESTAMPTZ)
RETURNS TABLE ("result" TEXT, "playerId" UUID) LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_per_minute CONSTANT INTEGER := 10;
    v_per_day    CONSTANT INTEGER := 200;
    v_day    DATE := (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_minute TIMESTAMPTZ := date_trunc('minute', p_now);
    v_grant  public."ConnectorGrant"%ROWTYPE;
BEGIN
    SELECT g.* INTO v_grant FROM public."ConnectorToken" t JOIN public."ConnectorGrant" g ON g."id" = t."grantId"
     WHERE t."tokenHash" = p_token AND t."kind" = 'ACCESS' AND t."expiresAt" > p_now AND g."revokedAt" IS NULL AND g."expiresAt" > p_now;
    IF NOT FOUND THEN RETURN QUERY SELECT 'inactive'::text, NULL::uuid; RETURN; END IF;
    PERFORM 1 FROM public."ConnectorClient" c WHERE c."id" = v_grant."clientRowId" AND c."active";
    IF NOT FOUND THEN RETURN QUERY SELECT 'off'::text, NULL::uuid; RETURN; END IF;
    IF NOT app_private.connector_player_ok(v_grant."playerId", p_now) THEN
        RETURN QUERY SELECT 'inactive'::text, NULL::uuid; RETURN;
    END IF;
    IF NOT (p_scope = ANY (v_grant."scopes")) THEN RETURN QUERY SELECT 'scope'::text, NULL::uuid; RETURN; END IF;

    INSERT INTO public."ConnectorReadDay" AS d ("playerId", "day", "minuteStart") VALUES (v_grant."playerId", v_day, v_minute)
    ON CONFLICT ON CONSTRAINT "ConnectorReadDay_pkey" DO UPDATE
       SET "reads" = d."reads" + 1, "minuteStart" = v_minute,
           "minuteReads" = CASE WHEN d."minuteStart" = v_minute THEN d."minuteReads" + 1 ELSE 1 END
     WHERE d."reads" < v_per_day AND (d."minuteStart" <> v_minute OR d."minuteReads" < v_per_minute);
    IF NOT FOUND THEN RETURN QUERY SELECT 'too_fast'::text, NULL::uuid; RETURN; END IF;
    UPDATE public."ConnectorGrant" SET "lastReadAt" = p_now WHERE "id" = v_grant."id";
    RETURN QUERY SELECT 'ok'::text, v_grant."playerId";
END $$;

-- Nấc 2 của tắt khẩn cấp: tắt client và ngắt mọi kết nối.
CREATE FUNCTION app_private.revoke_all_connectors(p_now TIMESTAMPTZ)
RETURNS INTEGER LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_rows INTEGER;
BEGIN
    UPDATE public."ConnectorClient" SET "active" = false, "updatedAt" = p_now;
    DELETE FROM public."ConnectorCode";
    UPDATE public."ConnectorGrant" SET "revokedAt" = p_now, "revokedBy" = 'ADMIN' WHERE "revokedAt" IS NULL;
    GET DIAGNOSTICS v_rows = ROW_COUNT;
    DELETE FROM public."ConnectorToken";
    RETURN v_rows;
END $$;

-- Dọn mỗi đêm, gọi từ /api/cron/nightly. Kết nối không còn refresh token nào sống (30 ngày không dùng) cũng hết hạn.
CREATE FUNCTION app_private.purge_connectors(p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    DELETE FROM public."ConnectorCode" WHERE "expiresAt" <= p_now;
    DELETE FROM public."ConnectorToken" WHERE "expiresAt" <= p_now;
    UPDATE public."ConnectorGrant" g SET "revokedAt" = p_now, "revokedBy" = 'EXPIRED'
     WHERE g."revokedAt" IS NULL AND (g."expiresAt" <= p_now OR NOT EXISTS (
           SELECT 1 FROM public."ConnectorToken" t WHERE t."grantId" = g."id" AND t."kind" = 'REFRESH' AND t."rotatedAt" IS NULL));
    DELETE FROM public."ConnectorToken" t USING public."ConnectorGrant" g WHERE g."id" = t."grantId" AND g."revokedAt" IS NOT NULL;
    DELETE FROM public."ConnectorReadDay" WHERE "day" < (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 90;
    DELETE FROM public."ConnectorGrant" WHERE "revokedAt" < p_now - interval '24 months';
END $$;

ALTER TABLE "ConnectorClient" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorCode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorGrant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConnectorReadDay" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.connector_player_ok(UUID, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.revoke_connector_grant(UUID, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.issue_connector_tokens(UUID, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.redeem_connector_code(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.refresh_connector_token(TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.connector_read(TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.revoke_all_connectors(TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.purge_connectors(TIMESTAMPTZ) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ConnectorClient", "ConnectorCode", "ConnectorGrant", "ConnectorToken", "ConnectorReadDay" FROM anon, authenticated';
    END IF;
END $$;
```

- `active = false` cho client là nấc 1 của mục 9.
- `CREATE INDEX` trên `TrackEvent` khoá việc ghi bảng này trong lúc tạo. Xem cỡ bảng trước khi áp, chọn giờ vắng.
- Chỉ mục một phần không khai được trong `schema.prisma`; ghi chú trong model, theo file luật 06.

**Đã chạy thử** (24/12/2026): khối SQL trên chạy sạch trong Postgres tạm (PGlite) sau toàn bộ migration trên `main`. 48 kiểm tra đều đúng: mã và PKCE, làm mới và dùng lại token, mốc 18 tuổi, các giới hạn, tạm dừng, ngắt tất cả, dọn dẹp, xoá tài khoản. `db_hardening.test.sql` cũng qua. Chưa thử nhiều yêu cầu cùng lúc, vì PGlite chỉ có một kết nối. File thử không nằm trong PR; khi làm thật sẽ viết lại thành test ở mục 13.2.

## 13. Kế hoạch

### 13.1 Thứ tự

1. **Thử đường nối trước.** Làm OAuth và `get_xp_today` với dữ liệu mẫu trên một bản xem trước, nối từ claude.ai, rồi mở widget trên điện thoại Android thật. Việc này trả lời hai điều chưa kiểm chứng ở mục 3. Không nối được thì dừng, báo chủ dự án, chưa tốn công làm giao diện.
2. Chủ dự án trả lời mục 14 và duyệt SQL.
3. Mã đầy đủ, test PGlite, giao diện 12 ngôn ngữ.
4. Áp migration một lần. Connector vẫn **tắt**.
5. Luật sư đọc mục 11. Đăng chính sách.
6. Diễn tập tắt khẩn cấp.
7. Bật. Vài ngày sau xem lại số gộp.

### 13.2 Test

**PGlite, `tools/db-test/connector.test.sql`**

- Mã: đúng thì được; dùng lần hai, hết hạn, sai client, sai địa chỉ quay về, sai PKCE, client tắt thì không.
- Chưa khai năm sinh, dưới 18, bị khoá: không đổi mã, không làm mới, không đọc được. Mốc 18 tuổi khớp `isMinor()`, kể cả đêm giao thừa giờ Việt Nam.
- Refresh token: đổi mỗi lần; dùng lại trong 60 giây thì được, sau đó thì ngắt cả kết nối.
- Kết nối thứ sáu ngắt cái cũ nhất. Giới hạn theo phút và ngày tính chung mọi kết nối.
- Tắt rồi bật lại; ngắt tất cả; dọn mỗi đêm; xoá tài khoản.
- `db_hardening.test.sql` và `npm run test:schema` vẫn xanh.

**`tests/player/connector.test.ts`**

- **Khoá trả về là danh sách đóng.** Dò cả câu trả lời: không mã người chơi, email, tên, năm sinh, tên game, chuỗi ngày.
- Mọi công cụ có `title`, `readOnlyHint: true`, tên không quá 64 ký tự. Danh sách công cụ đúng ba tên; thêm công cụ là test đỏ.
- Không tệp nào của connector gọi `award_xp`, `ingest_events` hay ghi `XpLedgerEntry`, `JourneyStage`.
- Số ở `get_xp_today` khớp `XP_RULES` và khớp sổ sau khi chạy `ingest_events`, kể cả khi quá trần và lúc qua nửa đêm giờ Việt Nam.
- Mọi lý do từ chối cho cùng một câu 401. Đang tắt thì 503.
- Metadata đủ các trường ở mục 3; hai địa chỉ `/.well-known/` trả JSON, không bị middleware đổi đường.
- `banned-writes.test.ts`: `mcp` và `oauth` vào danh sách miễn kèm lý do, vì không dùng phiên; việc chặn tài khoản bị khoá nằm trong hàm SQL. Nút đồng ý vẫn gọi `refuseBanned()`.

**Giao diện, `tests/mobile/connector.test.mjs`** ở 390×844 và 1440×900: màn đồng ý, đăng nhập xong quay lại đúng màn, ngắt một chạm, câu cho người dưới 18 và chưa khai năm sinh.

**Thử thật:** claude.ai trên web, ứng dụng Claude trên Android, widget "Gom XP Game9K".

### 13.3 Ước lượng

| Phần | Cỡ |
| --- | --- |
| Thử đường nối (bước 1) | Nhỏ |
| Máy chủ OAuth: metadata, đồng ý, token, ngắt | Lớn |
| Migration, `schema.prisma`, test SQL | Vừa (nháp ở mục 12) |
| Ba công cụ MCP và thư viện đọc | Vừa |
| `/me/connections`, `/connect/claude`, màn đồng ý, chữ 12 ngôn ngữ | Lớn |
| Admin và tắt khẩn cấp | Nhỏ |
| Test | Vừa |

Một phiên Claude làm được trong một PR và một migration, ước chừng 1–2 giờ máy kể cả chạy test và build; đây là ước lượng, chưa đo. Phần chờ nằm ở con người: thử trên điện thoại thật, duyệt SQL, xem giao diện, và luật sư.

### 13.4 Để sau: danh bạ connector của Claude

Connector tự thêm không cần ai duyệt. Vào danh bạ thì người dùng tìm thấy và không phải dán địa chỉ, nhưng Anthropic đòi thêm [5][8]:

- chính sách quyền riêng tư, tài liệu hướng dẫn và kênh hỗ trợ công khai;
- một tài khoản thử có sẵn dữ liệu, và ít nhất ba câu hỏi mẫu chạy được;
- chứng minh sở hữu tên miền, công cụ có đủ chú thích, cam kết bảo trì;
- tài khoản nộp đơn phải thuộc gói trả phí.

Khi có nhiều người dùng từ danh bạ, Claude khuyên dùng CIMD thay vì DCR, đúng cách đã chọn. Tên định danh trong danh bạ **không đổi được** sau khi đăng, nên phải chọn kỹ. Đề xuất nộp sau khi connector chạy ổn ít nhất một tháng.

## 14. Câu hỏi cho chủ dự án

Đã trả lời: connector mở cho mọi người chơi từ 18 tuổi.

1. **Widget cần gì ngoài bốn ô XP?** Đề xuất bản đầu làm đủ ba công cụ, widget chỉ dùng `get_xp_today`.
2. **Có cần hình Chip trên widget không?** Nếu có thì làm thêm ảnh PNG theo đồ đang mặc, là một việc riêng.
3. **Địa chỉ connector là `https://game9k.com/api/mcp`, đồng ý không?** Chọn xong thì khó đổi, vì đổi là mọi người phải nối lại.
4. **Mức 200 lần đọc mỗi ngày, kết nối sống 180 ngày:** đồng ý không?
5. **Có luật sư đọc mục 11 trước khi mở không?** Đề xuất chưa mở cho người chơi khi chưa có. Trong lúc chờ, chủ dự án có thể tự thử bằng tài khoản của mình.
6. **Người chơi khác lấy widget "Gom XP Game9K" bằng cách nào:** chủ dự án chia sẻ artifact, hay trang hướng dẫn chỉ cách tự tạo? Chưa kiểm chứng widget chia sẻ có chạy với connector của người khác không.

## 15. Nguồn

Đọc ngày 24/12/2026.

1. [Claude: Building connectors](https://claude.com/docs/connectors/building)
2. [Claude: Connector authentication](https://claude.com/docs/connectors/building/authentication)
3. [Claude Help: Custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
4. [Claude: Connector troubleshooting](https://claude.com/docs/connectors/building/troubleshooting)
5. [Claude: Review criteria](https://claude.com/docs/connectors/building/review-criteria) và [Anthropic Software Directory Policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy)
6. [Anthropic: IP addresses](https://platform.claude.com/docs/en/api/ip-addresses)
7. [Anthropic: Consumer Terms](https://www.anthropic.com/legal/consumer-terms)
8. [Claude: Submission](https://claude.com/docs/connectors/building/submission)
9. Chưa mở được bản gốc, chỉ thấy qua kết quả tìm kiếm: [MCP Authorization 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization), [MCP 2026-07-28 release candidate](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/), [MCP Security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)

## 16. Bản đã làm, và chỗ khác thiết kế

### 16.1 Khác thiết kế

| Thiết kế | Bản làm thật | Vì sao |
| --- | --- | --- |
| Dùng CIMD, không mở DCR (mục 6.3) | **Dùng DCR, không quảng bá CIMD.** `POST /api/oauth/register` không lưu gì: hỏi với đúng địa chỉ quay về của Claude thì luôn nhận một client cố định `claude`, hỏi khác thì bị từ chối | Tài liệu của Claude không công bố địa chỉ CIMD của claude.ai. Khi máy chủ không quảng bá CIMD, Claude tự chuyển sang DCR. Cách này không tạo rác và không ai tạo được client lạ. Client id `claude` cũng nhập tay được ở "Your own OAuth client", không cần secret |
| Trang `/oauth/authorize` nhận yêu cầu | `GET /api/oauth/authorize` kiểm yêu cầu, cất vào cookie có chữ ký 10 phút, rồi mở `/oauth/authorize` | Trang không đặt được cookie. Nhờ vậy đường quay về sau đăng nhập chỉ là `/oauth/authorize`, không đụng giới hạn 512 ký tự của `safeReturnPath()`, và `state` không lọt vào sự kiện đo |
| Bảng client có `redirectUris` | Địa chỉ quay về ghi cứng trong `src/lib/connector/config.ts` | Chỉ có một client, một địa chỉ |
| Cờ mở | Thêm cột `audience`: `ADMIN` hoặc `ALL`. Kiểm trong hàm SQL ở lúc đổi mã, làm mới và mỗi lần đọc | Quyết định 24/12/2026 |
| Chỉ mục mới trên `TrackEvent` | Bỏ | Đã có chỉ mục theo người chơi và thời gian. Tạo thêm sẽ khoá việc ghi sự kiện trong lúc áp |
| Token và luồng mã | Thêm `iss` ở địa chỉ quay về (RFC 9207) | Chống lẫn máy chủ OAuth; tài liệu của Claude không nhắc tới |

### 16.2 Màn hình khoá

Ô **cài đặt nhanh** (Quick Settings) của Android ai cầm máy cũng xem được, kể cả khi máy đang khoá. Vì vậy:

- Dữ liệu trả cho connector **không có tên người chơi**, tên người dùng hay mã người chơi. Có test dò cả câu trả lời.
- Ô cài đặt nhanh chỉ nên hiện chữ chung, ví dụ "Mở widget". Không hiện số XP. Với widget có connector, ứng dụng Claude mặc định chỉ hiện "Open widget"; đừng bật "Show while locked".
- Trang `/connect/claude` nói rõ điều này ở phần widget.

### 16.3 Đường dẫn

| Đường dẫn | Mã |
| --- | --- |
| `/api/mcp` | `src/lib/connector/mcp.ts`, `read.ts` |
| `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource[/api/mcp]` | `src/lib/connector/config.ts` |
| `/api/oauth/authorize`, `cancel`, `token`, `revoke`, `register` | `src/lib/connector/oauth.ts`, `pending.ts` |
| `/oauth/authorize`, `/me/connections`, `/connect/claude` | `src/components/connector/`, chữ đủ 12 ngôn ngữ |
| `/admin/connector` | Tạm dừng, ngắt tất cả, mở, đóng, số gộp |

`/connect/claude` đang `noindex` và chưa nằm trong sitemap hay chân trang. Khi mở cho người chơi thì bỏ `noindex`, thêm vào sitemap và chân trang, và đăng phần chữ ở mục 11 sau khi luật sư đọc.

### 16.4 Tắt khẩn cấp, không cần deploy

1. `/admin/connector` → "Nấc 1: tạm dừng". Kết nối vẫn giữ; bật lại là dùng tiếp.
2. `/admin/connector` → "Nấc 2: ngắt tất cả". Mọi token mất, connector tạm dừng.
3. Vercel → Firewall: luật Deny cho đường dẫn bắt đầu bằng `/api/mcp`, `/api/oauth` và `/oauth`.

Khi trang admin không vào được nhưng database thì được: `UPDATE "ConnectorClient" SET "active" = false;`

### 16.5 Nối thử và đặt widget

Chỉ làm được sau khi migration đã áp và mã đã lên trang thật. Tài khoản Game9K phải là admin và đã khai năm sinh từ 18 tuổi.

1. Ở claude.ai, thêm custom connector: tên **Game9K**, địa chỉ `https://game9k.com/api/mcp`, phần nâng cao để trống.
2. Bấm kết nối, đăng nhập Game9K, tích các mục, bấm "Đồng ý".
3. Trong cuộc trò chuyện có widget, dán:

> Sửa widget "Gom XP Game9K" để đọc XP thật từ connector Game9K. Mình cho phép bạn đọc connector Game9K một lần bây giờ để dựng widget. Trong widget.json đặt connector: name "Game9K", tools ["get_xp_today"]. Trong load() gọi `connector.call("get_xp_today", {})`. Bốn ô: Thử thách ngày = dailyChallenge.done (+20), Game mới = newGame.earned / newGame.cap (+5), Kỷ lục = personalBest.earned / personalBest.cap (+5), Lượt chơi = roundFinished.earned / roundFinished.cap (+2). Tổng = xpFromThese. refreshMinutes 30. Bấm widget vẫn mở https://game9k.com/daily. Số lấy từ connector nên bỏ nút "Xong". Không hiện tên người chơi. Nếu có ô cài đặt nhanh thì chỉ hiện chữ chung "Mở widget", không hiện số.

### 16.6 Chưa kiểm chứng được

- Nối thật từ claude.ai: Claude có chọn DCR như tài liệu nói không, và có chấp nhận client id cố định không.
- Connector tự thêm có chạy trong ứng dụng Claude trên Android và trong widget không. Bài trợ giúp của Claude tự mâu thuẫn về điện thoại, và không nhắc tới Android.
- Nhiều yêu cầu cùng lúc trên Postgres thật. PGlite chỉ có một kết nối.

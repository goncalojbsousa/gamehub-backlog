# 138 · API chỉ đọc: app ngoài hiện XP và Chip của người chơi

Ngày: 24/12/2026. Trạng thái: chủ dự án **đã đồng ý hướng đi** (24/12/2026, phiên điều phối chuyển lời). Bản thiết kế này **chờ duyệt**. Chưa có mã, chưa có migration, chưa đụng Supabase.

**Ý chính:** chủ dự án có một app riêng nằm ngoài Game9K, muốn hiện XP và Chip của người chơi. Người chơi tự tạo một mã liên kết trên Game9K và đưa cho app. Từ đó app chỉ **đọc** được bốn thứ: XP, cấp bậc, huy hiệu, đồ Chip đang mặc. Người chơi ngắt lúc nào cũng được, một chạm.

Cần chủ dự án trả lời mục 11 trước khi viết mã.

## 1. Mục tiêu và ngoài phạm vi

**Mục tiêu**

- Người chơi thấy XP, cấp bậc, huy hiệu và Chip của mình trong app của chủ dự án.
- Người chơi biết rõ app nào đang đọc gì, và tự ngắt được.
- App không biết người chơi là ai: không tên, email, ảnh, năm sinh, tên người dùng hay mã người chơi.

**Ngoài phạm vi, không làm**

| Không làm | Vì sao |
| --- | --- |
| **API ghi XP từ ngoài** | XP chỉ do máy chủ Game9K tính, từ hoạt động trên Game9K. Mở đường ghi là mở đường gian lận |
| **MCP cho dữ liệu người chơi** | MCP, nếu có, chỉ để trợ lý AI đọc dữ liệu công khai |
| **Đưa gì vào game** | Không đụng `public/g/`, `g9k.js` hay khung game |
| **Đổi luật vật phẩm** | Luật ở [tài liệu 44](44-he-vat-pham-chip.md) mục 2 giữ nguyên: đồ của Chip chỉ để trang trí, không bán, không đổi, không may rủi. App ngoài không tặng, không mở khoá được món nào |
| Lịch sử chơi, giờ chơi, chuỗi ngày, điểm, nhóm, gia đình, bản lưu | App không cần để hiện XP và Chip. Giờ chơi và lịch sử chơi còn có thể là dữ liệu nhạy cảm ([tài liệu 47](47-luat-du-lieu-ca-nhan-2026.md), K8) |
| Báo ngay cho app khi XP đổi (webhook) | Để sau, nếu cần |

## 2. Đang có gì trong mã (đọc ngày 24/12/2026)

| Phần | Hiện trạng | Ảnh hưởng |
| --- | --- | --- |
| XP | `PlayerProgress.totalXp`, đọc qua `progressSnapshot()` | Dùng lại |
| Cấp bậc | 9 bậc, `LEVEL_FLOORS` và `levelProgress()` trong `src/lib/gamification/rules.ts`; tên bậc `level.title.1`–`9` có đủ 12 ngôn ngữ | Dùng lại |
| Huy hiệu | Tính lại mỗi lần đọc: `badgeStats()` rồi `computeDataBadges()` | Dùng lại, chỉ trả bậc, không trả con số phía sau |
| Đồ đang mặc | Lưu trong IndexedDB của máy. Mỗi lần đổi, máy gửi một sự kiện `chip_loadout`, nằm ở `TrackEvent`. **Chưa có mã nào đọc nó ở máy chủ** | Phải viết phần đọc (mục 6.3) |
| Màu Chip | Trên `main` có bốn lớp sơn (`paint-*`), là một ô của bộ đồ. Tô 16 màu theo vùng ở PR #450 (tài liệu 139), chưa gộp | Bản đầu trả lớp sơn; màu tô thêm sau |
| Xác thực | Khách dùng khoá của máy, tài khoản dùng cookie phiên. **Chưa có token cho bên ngoài** | Phải làm mới. Bảng `ApiToken` có sẵn dùng cho việc khác, không dùng lại |
| Trang của tôi | Có `/me/skills`, `/me/time`, `/me/notebook`… nhưng không có trang `/me` | Đặt ở `/me/apps`, dẫn từ Cài đặt |
| Tài liệu API | `/api/docs/openapi.json` trả về `src/lib/swagger.json`. Phần giới thiệu đang ghi "no API keys and no bearer tokens" | Phải sửa câu này (mục 6.6) |

Hai điều cần nói thẳng:

- **XP không chỉ đến từ lượt chơi.** Phần lớn đến từ chơi game (thử game mới, xong ván, phá kỷ lục, thử thách ngày, mốc chuỗi). Viết đánh giá và đổi trạng thái game cũng có XP. Điểm chung là máy chủ Game9K tính và có trần.
- **XP không chống gian lận tuyệt đối.** [Tài liệu 115](115-chong-gian-lan-diem.md) mục 4 ghi rõ người biết lập trình vẫn gửi giả được lượt chơi có vẻ hợp lý. Vì vậy app **không được dùng XP để đổi tiền, quà hay quyền lợi có giá trị**. Điều này cũng theo luật A2 và A3.

## 3. Luồng đồng ý

### 3.1 Liên kết

1. Trong app, người chơi bấm "Liên kết Game9K". App mở `https://game9k.com/me/apps?app=<client id>`.
2. Người chơi đăng nhập Game9K nếu chưa.
3. Màn đồng ý hiện: tên app, trang web của app, bốn mục app sẽ đọc, những thứ app **không** thấy, liên kết sống bao lâu, cách ngắt. Mỗi mục có một ô riêng, **không ô nào chọn sẵn**.
4. Người chơi bấm "Tạo mã". Trang hiện mã dạng `ABCD-EFGH` cùng dòng "Chỉ nhập mã này trong app *tên app*. Đừng gửi cho ai."
5. Người chơi nhập mã vào app. **Máy chủ** của app gửi mã kèm client id và secret, nhận về một token chỉ đọc.
6. Trang `/me/apps` hiện app vừa liên kết.

**Mã liên kết**

- 8 ký tự từ bảng 32 chữ và số không dễ nhầm, sinh bằng `crypto.randomInt`.
- Sống **10 phút**, dùng **một lần**. Tạo mã mới thì mã cũ của app đó mất.
- **Gắn với đúng một app.** App khác nhặt được cũng không đổi được.
- Không nằm trong URL. Database chỉ giữ SHA-256. Mã chỉ hiện một lần; quên thì tạo mã mới.

**Vì sao không làm OAuth đầy đủ ngay:** OAuth tiện hơn (không phải gõ mã) nhưng thêm chuyển hướng, `redirect_uri`, `state`, PKCE, tức thêm chỗ sai. Với một app của chính chủ dự án, mã liên kết là đủ. Bảng ở mục 8 không cản việc thêm OAuth sau.

### 3.2 Xem và ngắt

Trang `/me/apps`, mỗi app một thẻ:

- tên app, các mục được đọc, ngày liên kết, ngày hết hạn;
- lần đọc gần nhất và số lần đọc trong 7 ngày;
- nút **"Ngắt liên kết"**: một chạm, có hiệu lực ngay ở lần đọc kế tiếp. Không hộp hỏi lại, vì liên kết lại rất dễ;
- nút "Gia hạn", hiện khi còn dưới 30 ngày.

Liên kết hết hạn sau **180 ngày**, trừ khi người chơi gia hạn. Không tự gia hạn, không thông báo đẩy để nhắc.

Ngắt chỉ chặn các lần đọc sau. Dữ liệu app đã lưu thì app phải tự xoá, nên điều khoản dành cho app buộc xoá (mục 4). Trang ghi rõ điều này, không hứa là Game9K xoá được dữ liệu bên app.

## 4. Đăng ký app

- **Chỉ admin tạo app.** Không có trang đăng ký, không có đơn công khai. Lúc đầu chỉ có app của chủ dự án.
- Admin nhập tên, trang web `https`, các mục được phép xin. Hệ thống sinh:
  - `client id`, công khai, dạng `g9k_app_…`;
  - `client secret`, 32 byte ngẫu nhiên, **hiện một lần**, database chỉ giữ SHA-256.
- App mới ở trạng thái tắt, admin bật khi đã sẵn sàng. Tắt app là mọi token của app ngừng ngay.
- Đổi secret: secret cũ còn dùng được 24 giờ để app kịp cập nhật. Khi bị lộ thì chọn "đổi ngay", secret cũ mất liền.
- Secret chỉ nằm ở **máy chủ của app**, không nằm trong mã web hay gói cài điện thoại. App không có máy chủ thì không dùng được API này.

**App phải cam kết trước khi được bật**

1. Chỉ dùng dữ liệu để hiện cho chính người chơi đó.
2. Không bán, không chuyển cho bên khác, không dùng cho quảng cáo, không tìm cách biết người chơi là ai.
3. Không đổi XP, huy hiệu hay đồ của Chip thành tiền, quà, cá cược, crypto hay NFT.
4. Xoá dữ liệu đã lưu khi token ngừng hoạt động, chậm nhất 7 ngày.
5. Có chính sách quyền riêng tư công khai.

## 5. Người dưới 18 tuổi

| Người chơi | Liên kết được không |
| --- | --- |
| Khách chưa đăng nhập | **Không.** Trang mời đăng nhập |
| Có tài khoản, chưa khai năm sinh | **Không.** Trang mở ô khai năm sinh sẵn có |
| Dưới 18 | **Không** (phương án A, đề xuất) |
| Từ 18 | Được |
| Tài khoản bị khoá | Không, và liên kết đang có ngừng ngay |

Tuổi theo `isMinor()` hiện có, tính về phía an toàn: người sinh năm 2008 vẫn tính là dưới 18 tới hết năm 2026. Tuổi được kiểm **lúc tạo mã, lúc đổi mã và ở mỗi lần đọc**. Nếu năm sinh được sửa thành dưới 18 thì liên kết ngừng ngay.

**Ba phương án cho người dưới 18**

| | A. Không liên kết (**đề xuất**) | B. Ba mẹ trong nhóm gia đình duyệt | C. 16–17 tuổi tự liên kết |
| --- | --- | --- | --- |
| An toàn | Cao nhất, không dữ liệu trẻ em nào ra ngoài | Trung bình | Thấp |
| Vướng | Trẻ không thấy Chip của mình trong app | Vai "ba mẹ" do chủ nhóm đặt, không chứng minh được là người đại diện theo pháp luật. Cách đồng ý nào của cha mẹ hợp lệ là câu còn chờ luật sư (tài liệu 47, K1 và mục 5 câu 3) | Tuổi chỉ là tự khai (K2). Định nghĩa "trẻ em" cũng còn chờ luật sư |
| Việc thêm | Không | Thêm bước duyệt, thêm bảng, thêm test | Ít |

**Đề xuất:** làm A ngay. Chỉ làm B sau khi luật sư trả lời K1 và K2. Khi đó cần cả con và ba mẹ cùng bấm, ba mẹ xem và ngắt được, mặc định chỉ xin XP và cấp bậc.

Người dưới 18 mở `/me/apps` thấy một câu nhẹ nhàng: "Liên kết app dành cho người từ 18 tuổi. XP và Chip của bạn vẫn ở đây." App không nhận được lý do nào.

**Cần biết:** với phương án A, việc liên kết được đã cho app biết người chơi **khai là từ 18 tuổi**. App chỉ biết chừng đó, không biết năm sinh. Màn đồng ý nên ghi rõ.

## 6. API đề xuất

Mọi đường dẫn bằng tiếng Anh, chữ thường (skill `game9k-english-urls`). Test `tests/player/english-urls.test.ts` cần thêm các từ `external`, `v1`, `apps`, `code`, `link`, `token`, `secret` nếu chưa có.

### 6.1 Các điểm cuối

**Cho máy chủ của app**

| Lệnh | Việc | Xác thực |
| --- | --- | --- |
| `POST /api/external/v1/token` `{ "code": "ABCD-EFGH" }` | Đổi mã lấy token | client id + secret |
| `GET /api/external/v1/player?lang=vi` | Đọc dữ liệu trong phạm vi đã đồng ý | client id + secret + token |
| `DELETE /api/external/v1/token` | App tự ngắt, ví dụ khi người dùng xoá tài khoản bên app | client id + secret + token |

Tiêu đề gửi kèm: `X-Client-Id`, `X-Client-Secret`, `Authorization: Bearer <token>`. Cần **cả secret lẫn token**, nên riêng token bị lộ thì không đọc được gì.

**Cho người chơi, bằng phiên đăng nhập, cùng tên miền**

| Lệnh | Việc |
| --- | --- |
| `GET /api/player/apps` | App được duyệt và các liên kết của tôi |
| `POST /api/player/apps/{clientId}/code` `{ "scopes": [...] }` | Đồng ý và tạo mã |
| `PATCH /api/player/apps/{clientId}/link` | Gia hạn 180 ngày |
| `DELETE /api/player/apps/{clientId}/link` | Ngắt |

**Cho admin:** `GET`, `POST /api/admin/external-apps`; `PATCH /api/admin/external-apps/{id}` (bật, tắt, sửa); `POST /api/admin/external-apps/{id}/secret` (đổi secret).

### 6.2 Phạm vi quyền

| Scope | App đọc được | Câu trên màn đồng ý |
| --- | --- | --- |
| `progress:read` | Tổng XP, cấp 1–9, tên cấp, phần trăm tới cấp sau | "XP và cấp bậc" |
| `badges:read` | Huy hiệu đã đạt và bậc của nó | "Huy hiệu" |
| `chip:read` | Đồ và lớp sơn Chip đang mặc | "Đồ Chip đang mặc" |

Quyền thật là phần chung của ba danh sách: app được phép xin, người chơi đã tích, và app còn được phép lúc đọc. Không có scope ghi. Thêm scope mới thì người chơi phải đồng ý lại.

### 6.3 Dữ liệu trả về

```json
{
  "version": "1",
  "asOf": "2026-12-24T09:30:00Z",
  "linkExpiresAt": "2027-06-22T09:00:00Z",
  "scopes": ["progress:read", "badges:read", "chip:read"],
  "progress": {
    "totalXp": 1480,
    "level": 4,
    "maxLevel": 9,
    "title": "Người Khám Phá",
    "levelXp": 1225,
    "nextLevelXp": 2500,
    "percent": 20
  },
  "badges": [
    { "id": "explorer", "name": "…", "tier": 2, "maxTier": 3 }
  ],
  "chip": {
    "outfit": {
      "vehicle": "9kship",
      "head": "beanie",
      "face": null,
      "neck": "scarf-blue",
      "back": null,
      "paint": "paint-classic",
      "decal": "decal-star"
    },
    "layers": ["chip-base.svg", "beanie.svg"]
  }
}
```

- Scope không được đồng ý thì **không có khoá** đó trong câu trả lời.
- `lang` nhận 12 mã ngôn ngữ của Game9K, mặc định `vi`. Chỉ đổi `title` và `name`.
- Ở cấp 9, `nextLevelXp` là `null` và `percent` là 100.
- Chỉ trả huy hiệu đã đạt. Không trả con số phía sau, vì "30 ngày liên tiếp" hay "đã chơi 57 game" là thói quen chơi.
- **Không có trong câu trả lời:** mã người chơi, tên, tên người dùng, email, ảnh, tuổi, nhóm, chuỗi ngày, lần chơi cuối, game đã chơi. App đã biết token này thuộc về người dùng nào bên mình, nên không cần mã nào từ Game9K.

**Đồ của Chip**

- Lấy sự kiện `chip_loadout` mới nhất của người chơi, rồi **luôn** đi qua `cleanLoadout(raw, owned)`, với `owned` tính từ số liệu trên máy chủ. Món chưa có bị bỏ, đúng tài liệu 44 mục 4.4. Chưa có sự kiện nào thì trả bộ mặc định.
- `owned` cần số chặng Hành trình. `syncPlayerJourney()` hiện nay **vừa đọc vừa ghi**; API này phải dùng một hàm chỉ đọc (`playerJourneyXp()` cộng `viewJourney()`). Lượt Xe ủi tuyết lấy từ `PlayerGameStat.rounds`.
- `layers` là tên tệp theo thứ tự từ sau ra trước, do `chipLayers()` trả về, chỉ vẽ Chip, không vẽ phương tiện. App nên chép bộ SVG về máy chủ của mình, không tải thẳng từ game9k.com, để trình duyệt của người dùng app không gọi sang Game9K.
- **Màu tô (tài liệu 139):** sau khi PR #450 gộp, thêm khoá `chip.colors`. Màu nằm trong `PlayerGameSave`, mà test của tài liệu 100 chỉ cho `src/lib/saves/` đọc bảng này. Vì vậy phải thêm một hàm đọc riêng mục `chip-paint` trong chính `src/lib/saves/`, trả về mã màu đã qua `cleanPaint`. Không mở bản lưu của game nào.

### 6.4 Lỗi

Dạng lỗi giống API hiện có: `{ "error": "...", "code": "..." }`.

| HTTP | `code` | Khi nào |
| --- | --- | --- |
| 400 | `external.invalid` | Thiếu hoặc sai định dạng |
| 400 | `external.bad_code` | Mã sai, hết hạn, đã dùng, của app khác, hoặc người chơi không còn đủ điều kiện |
| 401 | `external.bad_client` | Client id hoặc secret sai, hoặc app đang tắt |
| 401 | `external.link_inactive` | Token sai, hết hạn, đã ngắt, tài khoản bị khoá hoặc không đủ tuổi |
| 429 | `external.too_fast` | Quá giới hạn, kèm `Retry-After` |

Các lý do khác nhau dùng chung một mã, để app không suy ra tuổi hay tình trạng tài khoản.

### 6.5 Tần suất, CORS, phiên bản

**Giới hạn đề xuất**

| Đối tượng | Mức |
| --- | --- |
| Đọc, mỗi liên kết | 5 lần mỗi phút, 100 lần mỗi ngày |
| Đọc, mỗi app | 600 lần mỗi phút |
| Đổi mã sai, mỗi app | 50 lần mỗi ngày; quá thì ngừng nhận mã tới hôm sau và admin thấy cảnh báo |
| Tạo mã, mỗi người chơi, mỗi app | Mã mới sau ít nhất 30 giây |

Mức theo ngày cố ý thấp. App đọc mỗi phút thì suy ra được lúc nào người chơi đang chơi. App nên đọc khi người dùng mở app và giữ kết quả ít nhất 15 phút. Không giới hạn theo IP và **không dùng `checkRateLimit()`**: hàm đó lưu IP và cho qua khi database lỗi. Ở đây lỗi thì từ chối.

**CORS:** không mở. Không trả `Access-Control-Allow-Origin` nào, vì trình duyệt không được giữ secret. Mọi câu trả lời có `Cache-Control: private, no-store`. Không đặt cookie, không đọc cookie phiên ở `/api/external/`.

**Phiên bản:** nằm trong đường dẫn, `v1`. Thêm khoá mới thì vẫn là `v1`, app phải bỏ qua khoá lạ. Xoá hay đổi nghĩa một khoá thì lên `v2`, `v1` chạy tiếp ít nhất 6 tháng.

### 6.6 Cập nhật tài liệu API

Tệp cần sửa là `src/lib/swagger.json`; route `src/app/api/docs/openapi.json/` chỉ trả tệp này ra.

- Thêm nhóm "External apps" với ba điểm cuối dành cho app, ví dụ và bảng lỗi.
- Thêm ba cách xác thực vào `securitySchemes`: `externalClientId`, `externalClientSecret` (tiêu đề), `externalPlayerToken` (bearer).
- Sửa câu "Game9K has no API keys and no bearer tokens": chỉ đúng với API của trang web.
- Ghi rõ app cần được Game9K duyệt. Không ghi các điểm cuối của admin.

## 7. Bảo mật và quyền riêng tư

- **Token** là chuỗi ngẫu nhiên 32 byte, tiền tố `g9k_ext_` để công cụ quét lộ khoá nhận ra. Không phải JWT, không chứa thông tin gì. Database chỉ giữ SHA-256. Ngắt liên kết thì xoá luôn hàm băm.
- **So secret** bằng `timingSafeEqual`, như `secretMatches()` hiện có.
- **Không ghi mã, token, secret** vào log, thông báo lỗi hay công cụ đo.
- **Nhật ký đồng ý:** ai, app nào, mục nào, lúc nào, phiên bản câu chữ nào, gia hạn và ngắt lúc nào. Tài liệu 47, K7 nêu yêu cầu này.
- **Nhật ký truy cập:** chỉ số lần đọc mỗi ngày của từng liên kết và giờ đọc gần nhất, giữ 90 ngày. Không IP, không user agent. Người chơi xem được ở `/me/apps`.
- **Không theo dõi trước khi đồng ý:** app mở `/me/apps?app=…` không tạo dòng nào trong database, không báo gì về app. Dòng đầu tiên chỉ có khi người chơi bấm "Tạo mã". Đổi mã xong app mới biết có liên kết.
- **Xoá tài khoản** thì mã, liên kết và nhật ký mất theo.
- **Chính sách quyền riêng tư** phải thêm một mục về app ngoài trước khi bật, đủ 12 ngôn ngữ.

| Rủi ro | Cách chặn | Còn lại |
| --- | --- | --- |
| Lộ secret của app | Vẫn cần token của từng người. Đổi secret ngay, tắt app một chạm | App tự giữ an toàn máy chủ của mình |
| Lộ database Game9K | Chỉ có hàm băm. Token và secret đủ dài để không dò được | Mã liên kết ngắn hơn nên dò được từ hàm băm, nhưng chỉ sống 10 phút, dùng một lần và cần secret |
| Đoán mã | 32⁸, hơn 1.000 tỉ khả năng; cần secret; 50 lần sai mỗi ngày | Một người cố nhập sai 50 lần sẽ chặn việc liên kết mới tới hôm sau; app phải tự giới hạn số lần nhập của từng người |
| Lừa người chơi đọc mã cho người khác | Mã gắn một app, có dòng cảnh báo, liên kết mới hiện ngay ở `/me/apps` | Kẻ lừa thấy được XP và Chip, không thấy danh tính |
| App đọc dày để biết giờ chơi | 100 lần mỗi ngày, không trả lần chơi cuối | Vẫn thấy XP có tăng trong ngày hay không |
| App ghép XP chính xác với hồ sơ công khai | Cam kết ở mục 4. Hồ sơ Game9K mặc định riêng tư | Người tự mở hồ sơ công khai thì có thể bị đoán ra |
| Hai lần đổi cùng một mã một lúc | Xoá mã và tạo liên kết trong một transaction | Chỉ một lần thành công |
| Sửa đồ Chip trên máy để khoe | `cleanLoadout` ở máy chủ | Không |
| Dữ liệu ra nước ngoài | Hỏi app chạy ở đâu (mục 11). Có thể phải vào hồ sơ K3 của tài liệu 47 | Cần luật sư |

## 8. SQL nháp

**Đây là bản nháp trong tài liệu, không phải migration.** Khi làm thật thì gộp thành một migration, theo `CLAUDE.md`.

- Tên bảng kiểu Prisma như toàn bộ database hiện nay.
- RLS bật, **không policy**, thu mọi quyền của `anon` và `authenticated`: Game9K chỉ đọc ghi qua máy chủ, như bảng `Passkey`.
- Mọi khoá ngoại có chỉ mục. Chỉ mục một phần cho luật "mỗi người, mỗi app một liên kết đang sống".

```sql
-- App ngoài được duyệt. Chỉ admin tạo. Secret chỉ giữ SHA-256.
CREATE TABLE "ExternalApp" (
    "id"             UUID         NOT NULL DEFAULT gen_random_uuid(),
    "clientId"       VARCHAR(40)  NOT NULL,
    "name"           VARCHAR(40)  NOT NULL,
    "siteUrl"        VARCHAR(200) NOT NULL,
    "secretHash"     CHAR(64)     NOT NULL,
    "oldSecretHash"  CHAR(64),
    "oldSecretUntil" TIMESTAMPTZ,
    "scopes"         TEXT[]       NOT NULL,
    "active"         BOOLEAN      NOT NULL DEFAULT false,
    "createdById"    UUID,
    "createdAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    "updatedAt"      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT "ExternalApp_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExternalApp_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ExternalApp_clientId_check" CHECK ("clientId" ~ '^g9k_app_[a-z0-9]{16,32}$'),
    CONSTRAINT "ExternalApp_siteUrl_check" CHECK ("siteUrl" ~ '^https://'),
    CONSTRAINT "ExternalApp_secret_check" CHECK ("secretHash" ~ '^[0-9a-f]{64}$' AND "oldSecretHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ExternalApp_old_secret_check" CHECK (("oldSecretHash" IS NULL) = ("oldSecretUntil" IS NULL)),
    CONSTRAINT "ExternalApp_scopes_check" CHECK (
        cardinality("scopes") > 0 AND "scopes" <@ ARRAY['progress:read', 'badges:read', 'chip:read'])
);
CREATE UNIQUE INDEX "ExternalApp_clientId_key" ON "ExternalApp"("clientId");
CREATE INDEX "idx_external_app_created_by" ON "ExternalApp"("createdById");

-- Mã liên kết đang chờ. Mỗi người, mỗi app tối đa một mã; tạo mã mới là ghi đè.
-- Đổi mã là xoá dòng, nên một mã không bao giờ dùng được hai lần.
CREATE TABLE "ExternalAppCode" (
    "appId"          UUID        NOT NULL,
    "playerId"       UUID        NOT NULL,
    "codeHash"       CHAR(64)    NOT NULL,
    "scopes"         TEXT[]      NOT NULL,
    "consentVersion" VARCHAR(20) NOT NULL,
    "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT now(),
    "expiresAt"      TIMESTAMPTZ NOT NULL,
    CONSTRAINT "ExternalAppCode_pkey" PRIMARY KEY ("appId", "playerId"),
    CONSTRAINT "ExternalAppCode_appId_fkey" FOREIGN KEY ("appId") REFERENCES "ExternalApp"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExternalAppCode_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExternalAppCode_hash_check" CHECK ("codeHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ExternalAppCode_scopes_check" CHECK (
        cardinality("scopes") > 0 AND "scopes" <@ ARRAY['progress:read', 'badges:read', 'chip:read']),
    CONSTRAINT "ExternalAppCode_expiry_check" CHECK (
        "expiresAt" > "createdAt" AND "expiresAt" <= "createdAt" + interval '10 minutes')
);
CREATE UNIQUE INDEX "ExternalAppCode_codeHash_key" ON "ExternalAppCode"("codeHash");
CREATE INDEX "idx_external_app_code_player" ON "ExternalAppCode"("playerId");

-- Liên kết, đồng thời là nhật ký đồng ý. Ngắt thì xoá hàm băm của token, giữ dòng.
CREATE TABLE "ExternalAppLink" (
    "id"             UUID        NOT NULL DEFAULT gen_random_uuid(),
    "appId"          UUID        NOT NULL,
    "playerId"       UUID        NOT NULL,
    "tokenHash"      CHAR(64),
    "scopes"         TEXT[]      NOT NULL,
    "consentVersion" VARCHAR(20) NOT NULL,
    "consentedAt"    TIMESTAMPTZ NOT NULL,
    "renewedAt"      TIMESTAMPTZ,
    "expiresAt"      TIMESTAMPTZ NOT NULL,
    "revokedAt"      TIMESTAMPTZ,
    "revokedBy"      VARCHAR(8),
    CONSTRAINT "ExternalAppLink_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ExternalAppLink_appId_fkey" FOREIGN KEY ("appId") REFERENCES "ExternalApp"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExternalAppLink_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ExternalAppLink_hash_check" CHECK ("tokenHash" ~ '^[0-9a-f]{64}$'),
    CONSTRAINT "ExternalAppLink_scopes_check" CHECK (
        cardinality("scopes") > 0 AND "scopes" <@ ARRAY['progress:read', 'badges:read', 'chip:read']),
    CONSTRAINT "ExternalAppLink_revoked_check" CHECK (
        ("revokedAt" IS NULL) = ("tokenHash" IS NOT NULL) AND ("revokedAt" IS NULL) = ("revokedBy" IS NULL)),
    CONSTRAINT "ExternalAppLink_revokedBy_check" CHECK ("revokedBy" IN ('PLAYER', 'APP', 'ADMIN', 'RELINK', 'EXPIRED'))
);
CREATE UNIQUE INDEX "ExternalAppLink_tokenHash_key" ON "ExternalAppLink"("tokenHash");
CREATE UNIQUE INDEX "ExternalAppLink_one_live" ON "ExternalAppLink"("appId", "playerId") WHERE "revokedAt" IS NULL;
CREATE INDEX "idx_external_app_link_app" ON "ExternalAppLink"("appId");
CREATE INDEX "idx_external_app_link_player" ON "ExternalAppLink"("playerId", "consentedAt" DESC);

-- Nhật ký truy cập theo ngày (giờ Việt Nam), kiêm bộ đếm giới hạn. Không IP, không user agent.
CREATE TABLE "ExternalAppReadDay" (
    "linkId"      UUID        NOT NULL,
    "day"         DATE        NOT NULL,
    "reads"       INTEGER     NOT NULL DEFAULT 1,
    "minuteStart" TIMESTAMPTZ NOT NULL,
    "minuteReads" SMALLINT    NOT NULL DEFAULT 1,
    "lastReadAt"  TIMESTAMPTZ NOT NULL,
    CONSTRAINT "ExternalAppReadDay_pkey" PRIMARY KEY ("linkId", "day"),
    CONSTRAINT "ExternalAppReadDay_linkId_fkey" FOREIGN KEY ("linkId") REFERENCES "ExternalAppLink"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_external_app_read_day" ON "ExternalAppReadDay"("day");

CREATE TABLE "ExternalAppDay" (
    "appId"       UUID        NOT NULL,
    "day"         DATE        NOT NULL,
    "reads"       INTEGER     NOT NULL DEFAULT 0,
    "minuteStart" TIMESTAMPTZ NOT NULL,
    "minuteReads" INTEGER     NOT NULL DEFAULT 0,
    "codeFails"   INTEGER     NOT NULL DEFAULT 0,
    CONSTRAINT "ExternalAppDay_pkey" PRIMARY KEY ("appId", "day"),
    CONSTRAINT "ExternalAppDay_appId_fkey" FOREIGN KEY ("appId") REFERENCES "ExternalApp"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Đồ Chip đang mặc: sự kiện mới nhất của một người chơi, không phải lướt qua mọi sự kiện khác.
CREATE INDEX "idx_track_event_chip_loadout" ON "TrackEvent"("playerId", "occurredAt" DESC) WHERE "name" = 'chip_loadout';

-- Ai được liên kết: tài khoản không bị khoá, đã khai năm sinh, từ 18 tuổi. Cùng luật với isMinor() trong src/lib/player/age.ts.
CREATE FUNCTION app_private.external_player_ok(p_player UUID, p_now TIMESTAMPTZ)
RETURNS BOOLEAN LANGUAGE sql STABLE SET search_path = '' AS $$
    SELECT EXISTS (
        SELECT 1 FROM public."Player" p JOIN public."User" u ON u."id" = p."userId"
         WHERE p."id" = p_player AND p."status" = 'LINKED' AND NOT u."isBanned"
           AND extract(year FROM p_now AT TIME ZONE 'Asia/Ho_Chi_Minh') - u."birthYear" > 18)
$$;

-- Đổi mã lấy liên kết, một transaction. NULL: mã không dùng được (không nói vì sao).
CREATE FUNCTION app_private.redeem_external_code(p_app UUID, p_code_hash TEXT, p_token_hash TEXT, p_now TIMESTAMPTZ)
RETURNS UUID LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_max_fails CONSTANT INTEGER := 50;
    v_day  DATE := (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_code public."ExternalAppCode"%ROWTYPE;
    v_link UUID;
BEGIN
    PERFORM 1 FROM public."ExternalApp" WHERE "id" = p_app AND "active";
    IF NOT FOUND THEN RETURN NULL; END IF;
    PERFORM 1 FROM public."ExternalAppDay" WHERE "appId" = p_app AND "day" = v_day AND "codeFails" >= v_max_fails;
    IF FOUND THEN RETURN NULL; END IF;

    DELETE FROM public."ExternalAppCode" WHERE "appId" = p_app AND "codeHash" = p_code_hash RETURNING * INTO v_code;
    IF NOT FOUND OR v_code."expiresAt" <= p_now OR NOT app_private.external_player_ok(v_code."playerId", p_now) THEN
        INSERT INTO public."ExternalAppDay" AS d ("appId", "day", "minuteStart", "codeFails") VALUES (p_app, v_day, p_now, 1)
        ON CONFLICT ("appId", "day") DO UPDATE SET "codeFails" = d."codeFails" + 1;
        RETURN NULL;
    END IF;

    UPDATE public."ExternalAppLink" SET "revokedAt" = p_now, "revokedBy" = 'RELINK', "tokenHash" = NULL
     WHERE "appId" = p_app AND "playerId" = v_code."playerId" AND "revokedAt" IS NULL;
    INSERT INTO public."ExternalAppLink" ("appId", "playerId", "tokenHash", "scopes", "consentVersion", "consentedAt", "expiresAt")
    VALUES (p_app, v_code."playerId", p_token_hash, v_code."scopes", v_code."consentVersion", v_code."createdAt", p_now + interval '180 days')
    RETURNING "id" INTO v_link;
    RETURN v_link;
END $$;

-- Cửa của mọi lần đọc: token còn sống, người chơi còn đủ điều kiện, chưa quá giới hạn; rồi ghi nhật ký.
-- "result": ok | inactive | too_fast. Chỉ "ok" mới có người chơi và scope.
CREATE FUNCTION app_private.external_app_read(p_app UUID, p_token_hash TEXT, p_now TIMESTAMPTZ)
RETURNS TABLE ("result" TEXT, "playerId" UUID, "scopes" TEXT[], "expiresAt" TIMESTAMPTZ) LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
    v_link_minute CONSTANT INTEGER := 5;
    v_link_day    CONSTANT INTEGER := 100;
    v_app_minute  CONSTANT INTEGER := 600;
    v_day    DATE := (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
    v_minute TIMESTAMPTZ := date_trunc('minute', p_now);
    v_link   public."ExternalAppLink"%ROWTYPE;
    v_scopes TEXT[];
BEGIN
    SELECT l.* INTO v_link FROM public."ExternalAppLink" l
     WHERE l."tokenHash" = p_token_hash AND l."appId" = p_app AND l."revokedAt" IS NULL AND l."expiresAt" > p_now;
    IF NOT FOUND OR NOT app_private.external_player_ok(v_link."playerId", p_now) THEN
        RETURN QUERY SELECT 'inactive'::text, NULL::uuid, NULL::text[], NULL::timestamptz; RETURN;
    END IF;
    -- App bị bớt quyền hay bị tắt thì có hiệu lực ngay, kể cả với liên kết cũ.
    SELECT array(SELECT unnest(v_link."scopes") INTERSECT SELECT unnest(a."scopes") ORDER BY 1) INTO v_scopes
      FROM public."ExternalApp" a WHERE a."id" = p_app AND a."active";
    IF v_scopes IS NULL OR cardinality(v_scopes) = 0 THEN
        RETURN QUERY SELECT 'inactive'::text, NULL::uuid, NULL::text[], NULL::timestamptz; RETURN;
    END IF;

    INSERT INTO public."ExternalAppReadDay" AS d ("linkId", "day", "minuteStart", "lastReadAt") VALUES (v_link."id", v_day, v_minute, p_now)
    ON CONFLICT ("linkId", "day") DO UPDATE
       SET "reads" = d."reads" + 1, "lastReadAt" = p_now, "minuteStart" = v_minute,
           "minuteReads" = CASE WHEN d."minuteStart" = v_minute THEN d."minuteReads" + 1 ELSE 1 END
     WHERE d."reads" < v_link_day AND (d."minuteStart" <> v_minute OR d."minuteReads" < v_link_minute);
    IF FOUND THEN
        INSERT INTO public."ExternalAppDay" AS d ("appId", "day", "reads", "minuteStart", "minuteReads") VALUES (p_app, v_day, 1, v_minute, 1)
        ON CONFLICT ("appId", "day") DO UPDATE
           SET "reads" = d."reads" + 1, "minuteStart" = v_minute,
               "minuteReads" = CASE WHEN d."minuteStart" = v_minute THEN d."minuteReads" + 1 ELSE 1 END
         WHERE d."minuteStart" <> v_minute OR d."minuteReads" < v_app_minute;
    END IF;
    IF NOT FOUND THEN
        RETURN QUERY SELECT 'too_fast'::text, NULL::uuid, NULL::text[], NULL::timestamptz; RETURN;
    END IF;
    RETURN QUERY SELECT 'ok'::text, v_link."playerId", v_scopes, v_link."expiresAt";
END $$;

-- Dọn mỗi đêm, gọi từ /api/cron/nightly.
CREATE FUNCTION app_private.purge_external_apps(p_now TIMESTAMPTZ)
RETURNS VOID LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    DELETE FROM public."ExternalAppCode" WHERE "expiresAt" <= p_now;
    UPDATE public."ExternalAppLink" SET "revokedAt" = p_now, "revokedBy" = 'EXPIRED', "tokenHash" = NULL
     WHERE "revokedAt" IS NULL AND "expiresAt" <= p_now;
    DELETE FROM public."ExternalAppReadDay" WHERE "day" < (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 90;
    DELETE FROM public."ExternalAppDay" WHERE "day" < (p_now AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 90;
    DELETE FROM public."ExternalAppLink" WHERE "revokedAt" < p_now - interval '24 months';
END $$;

ALTER TABLE "ExternalApp" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ExternalAppCode" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ExternalAppLink" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ExternalAppReadDay" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ExternalAppDay" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON FUNCTION app_private.external_player_ok(UUID, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.redeem_external_code(UUID, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.external_app_read(UUID, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION app_private.purge_external_apps(TIMESTAMPTZ) FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE 'REVOKE ALL ON "ExternalApp", "ExternalAppCode", "ExternalAppLink", "ExternalAppReadDay", "ExternalAppDay" FROM anon, authenticated';
    END IF;
END $$;
```

Ghi chú khi làm thật:

- `CREATE INDEX` trên `TrackEvent` khoá việc ghi bảng này trong lúc tạo. Xem cỡ bảng trước khi áp, chọn giờ vắng.
- Thời gian giữ nhật ký đồng ý (24 tháng) là đề xuất, cần luật sư xác nhận.
- Xoá tài khoản cũng xoá nhật ký đồng ý. Có cần giữ bằng chứng ẩn danh hay không là câu cho luật sư.
- Hai chỉ mục một phần không khai được trong `schema.prisma`; ghi chú trong model, theo file luật 06.

**Đã chạy thử** (24/12/2026): khối SQL trên chạy sạch trong Postgres tạm (PGlite) sau toàn bộ migration trên `main`. 25 trường hợp cho kết quả đúng: đổi mã, mốc 18 tuổi, các giới hạn, tắt app, bớt scope, dọn dẹp, xoá tài khoản. `db_hardening.test.sql` cũng qua. Chưa thử nhiều yêu cầu cùng lúc, vì PGlite chỉ có một kết nối. File thử không nằm trong PR; khi làm thật sẽ viết lại thành test ở mục 9.

## 9. Kế hoạch test

**PGlite, `tools/db-test/external_apps.test.sql`**

- Đổi mã: đúng thì được; lần hai, hết hạn, sai app, app tắt, app đủ 50 lần sai thì không.
- Người chưa khai năm sinh, dưới 18, bị khoá, khách: không đổi được mã. Đang liên kết mà đổi sang một trong các trạng thái đó thì lần đọc kế tiếp bị từ chối.
- Mốc 18 tuổi khớp `isMinor()`, kể cả đêm giao thừa giờ Việt Nam.
- Liên kết lại thì token cũ chết, chỉ còn một liên kết sống.
- Giới hạn theo phút, theo ngày, theo app; sang phút và sang ngày thì mở lại.
- App bị bớt scope thì liên kết cũ cũng mất scope đó.
- Xoá tài khoản thì xoá hết; việc dọn mỗi đêm xoá đúng thứ cần xoá.
- `db_hardening.test.sql` và `npm run test:schema` vẫn xanh.

**`tests/player/external-apps.test.ts`**

- **Danh sách khoá trả về là danh sách đóng.** Test dò cả câu trả lời, không được có mã người chơi, email, tên, năm sinh, chuỗi ngày.
- Thiếu scope nào thì không có khoá đó.
- Mọi lý do từ chối cho cùng một câu trả lời.
- Đồ Chip chưa có bị bỏ; `Math.random` không dùng để sinh mã.
- `/api/external/` chỉ có `POST` và `DELETE` trên `token`, `GET` trên `player`; không tệp nào ở đó gọi `award_xp`, `ingest_events` hay ghi `XpLedgerEntry`.
- Không có tiêu đề CORS, không đọc cookie phiên; đọc dữ liệu không ghi vào `JourneyStage`.
- `banned-writes.test.ts`: thêm nhóm `external` vào danh sách miễn kèm lý do, vì nhóm này không dùng phiên; việc chặn tài khoản bị khoá nằm trong hàm SQL.
- `english-urls.test.ts`: thêm từ mới. `swagger.json` hợp lệ và có đủ ba điểm cuối.

**Giao diện, `tests/mobile/external-apps.test.mjs`** ở 390×844 và 1440×900: tạo mã, ngắt một chạm, câu cho khách, cho người chưa khai năm sinh, cho người dưới 18.

**Thử thật** một lần với app của chủ dự án trước khi bật.

## 10. Ước lượng việc

| Phần | Cỡ |
| --- | --- |
| Migration, `schema.prisma`, test SQL | Vừa (nháp ở mục 8) |
| Thư viện máy chủ và ba điểm cuối cho app | Vừa |
| API của người chơi, trang `/me/apps`, chữ 12 ngôn ngữ | Lớn nhất |
| Phần admin: tạo, bật, tắt, đổi secret | Nhỏ |
| `swagger.json`, chính sách quyền riêng tư, trang hướng dẫn cho app | Nhỏ |
| Test | Vừa |

Một phiên Claude làm được trong một PR và một migration, ước chừng 30–60 phút máy, kể cả chạy test và build. Đây là ước lượng, chưa đo. Thời gian chờ nằm ở con người: trả lời mục 11, duyệt SQL, xem giao diện, luật sư (chỉ khi chọn phương án B hoặc C), và phía app nối vào.

**Thứ tự:** chủ dự án trả lời mục 11 → mã và test PGlite → duyệt giao diện và SQL → áp migration một lần → tạo app ở trạng thái tắt → thử → bật.

## 11. Câu hỏi cho chủ dự án

1. **Tên app và trang web của app là gì?** Hai thứ này hiện trên màn đồng ý.
2. **App chạy trên web, điện thoại hay cả hai? App có máy chủ riêng không, đặt ở nước nào?** Không có máy chủ thì phải đổi thiết kế; đặt ở nước ngoài thì liên quan hồ sơ chuyển dữ liệu.
3. **App hiện gì:** chỉ XP và cấp bậc, hay cả huy hiệu và đồ của Chip? Có dùng XP vào việc gì khác trong app không?
4. **Có cần Chip dạng ảnh không?** Đề xuất bản đầu trả danh sách lớp SVG để app tự ghép. Ảnh PNG vẽ sẵn làm sau nếu app không ghép được SVG. Kèm theo: chủ dự án có cho app đó dùng hình Chip không?
5. **Người dưới 18 tuổi:** đồng ý phương án A, chưa cho liên kết? App có nhắm tới trẻ em không?
6. **Liên kết sống 180 ngày rồi người chơi tự gia hạn, và mỗi người đọc tối đa 100 lần mỗi ngày:** hợp với app không?
7. **Ai đứng tên vận hành app:** cùng đơn vị với Game9K hay đơn vị khác? Câu trả lời quyết định cam kết ở mục 4 và cách viết chính sách quyền riêng tư.

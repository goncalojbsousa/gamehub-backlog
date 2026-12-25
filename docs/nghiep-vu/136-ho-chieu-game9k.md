# 136 · Hộ chiếu Game9K

Ngày: 24/12/2026. Trạng thái: đã có mã, **chờ chủ dự án duyệt giao diện**. Migration chưa áp lên Supabase.

> Chủ dự án (nguyên văn, 24/12/2026): "Builder Passport: cũng thêm cho game thủ: có thể khoe share mạng XH, nhóm bạn bè và gia đình"

**Ý chính:** cuối năm, mỗi người chơi có một cuốn hộ chiếu nhỏ kể lại năm chơi của mình. Lật từng trang, rồi tự chọn khoe ở đâu: mạng xã hội, nhóm bạn, nhóm gia đình.

Cảm hứng là trang tổng kết năm dạng cuốn hộ chiếu của Google AI Studio. Hình, chữ và cách vẽ là của Game9K: da xanh Chip, chữ vàng, giấy kem, Chip mặc đúng đồ người chơi đang có. Không dùng hình hay tên của Google.

## 1. Năm trang

| Trang | Có gì | Lấy từ |
| --- | --- | --- |
| 1. Bìa | Chip, năm, cấp bậc (9 bậc), nhãn dán hành tinh mới nhất | `XpLedgerEntry`, `chip_loadout` |
| 2. Game của năm | Game chơi nhiều nhất, kỷ lục của chính mình, hai game kế tiếp, tổng số | `PlayerGameDay` |
| 3. Hành trình | Mười hành tinh, ngày làm thử thách, chuỗi dài nhất | `JourneyStage`, `PlayerDay` |
| 4. Bưu thiếp của Chip | **Chỗ để sẵn.** Tài liệu 129 mới có bản phác | `postcards: []` |
| 5. Garage | Chip, tàu xe, đồ trên kệ | `src/lib/chip-items` |

- **Lật trang:** vuốt trên điện thoại, nút, hoặc phím mũi tên. Từ 1024px mở hai trang một lúc. Người chọn giảm chuyển động thì không có hiệu ứng lật.
- **Không so với ai:** không hạng, không phần trăm, không giờ chơi. Số 0 không hiện.
- **Số liệu dừng ở 31/12 của năm đó** (giờ Việt Nam) và tính lại mỗi lần mở, nên không lưu bản sao. Riêng bộ đồ Chip mặc là bộ mới nhất, trong số món đã có ở cuối năm.
- **Game không hiện:** game đã gỡ hay ẩn, và game xúc xắc (luật A2). Người xem không thấy game trên tuổi mình; ngoài nhóm thì chỉ game từ 12 tuổi trở xuống.
- Khi bưu thiếp có mã: điền `postcards` trong `src/lib/year-passport/server.ts`, trang 4 tự hiện.
- Khi tính năng tô màu đồ có mã: thêm màu vào `garage` ở cùng chỗ.

## 2. Thời gian

Chủ dự án đổi ngày mở sang **25/12** (25/12/2026). Menu ảnh đại diện luôn có mục Hộ chiếu.

| Lúc | Trang hộ chiếu | Lời mời ở `/gamification`, `/me/recap`, trang nhóm |
| --- | --- | --- |
| Trước 25/12 | Nói ngày mở, có lối vào game | Không có |
| 25/12 tới 20/2 (qua Tết) | Mở | Có thẻ mời |
| Sau 20/2 | **Vẫn mở, vẫn chia sẻ được** | Chỉ còn một dòng link |

Mỗi năm có cuốn riêng ở địa chỉ riêng. Không đếm ngược, không câu chữ sợ lỡ.

## 3. Ai chia sẻ được ở đâu

| Người chơi | Nhóm gia đình | Nhóm bạn | Link công khai và ảnh |
| --- | --- | --- | --- |
| Từ 18 tuổi, đã khai năm sinh | Có | Có | Có |
| Dưới 18 tuổi | Có | **Không** (N10) | **Không** |
| Chưa khai năm sinh | Không | Không | Không |
| Khách | Không | Không | Không, chỉ xem của mình |

- **Luôn do người chơi bấm.** Không gì được gửi hay đăng khi chưa bấm.
- Quyền kiểm ở máy chủ lúc đăng **và lúc mở**. Tài khoản đổi thành dưới 18 hay bị khoá thì link cũ và bài trong nhóm bạn tự ngừng.
- **Trong nhóm:** chỉ thành viên xem được, tên là biệt danh trong nhóm. Người đăng gỡ được bất cứ lúc nào; chủ nhóm và phó nhóm cũng gỡ được. Rời nhóm thì bài tự mất.
- **Ngoài nhóm:** mặc định không tên. Tên chỉ hiện khi người chơi tự đặt tên người dùng **và** tự bật hồ sơ công khai.
- Ảnh và trang công khai không có email, tên thật, năm sinh, mã người chơi, giờ chơi.

**Thẻ tổng kết năm ở `/me/recap`** (chủ dự án quyết 25/12/2026): người dưới 18 cũng không tạo được link công khai và ảnh. Trang vẫn cho xem số liệu của mình và chỉ sang hộ chiếu để đăng vào nhóm gia đình. Link cũ do người dưới 18 đã tạo không hiện số liệu nữa. Khách và tài khoản chưa khai năm sinh ở trang này vẫn như trước, vì quyết định chỉ nói về người dưới 18.

## 4. Đường chia sẻ

- Dùng bảng Chia sẻ có sẵn (Zalo, Messenger, Facebook, TikTok, sao chép, mã QR), link `/s/<code>`. Không thêm SDK, không thêm công cụ theo dõi.
- Ảnh dựng ở máy chủ: 1080×1920 (9:16), 1080×1080 (1:1), 1200×630 cho bản xem trước của link.
- Chữ trên ảnh là tiếng Việt, như mọi ảnh chia sẻ khác. Chữ trên trang có đủ 12 ngôn ngữ.

| Địa chỉ | Là gì |
| --- | --- |
| `/me/passport/2026` | Hộ chiếu của tôi |
| `/passport/<code>` | Trang người nhận link mở |
| `/friends/<id>/passport/<post>` | Hộ chiếu đăng trong nhóm (cả nhóm gia đình) |

## 5. Database

Một migration: `20270215090000_player_passport`.

- Bảng `GroupPassport`: nhóm, người, năm. Mỗi người một dòng mỗi năm trong một nhóm. RLS bật, không policy.
- `ShareLink` thêm loại `PASSPORT`, `score` là năm. Lệnh **nối thêm** vào danh sách đang có, nên không đè loại `POSTCARD` của tài liệu 129, áp trước hay sau đều được.
- Phải áp migration **trước hoặc cùng lúc** với bản deploy: chưa có bảng thì phần nhóm báo lỗi, phần xem hộ chiếu của mình vẫn chạy.

## 6. Hình

| | Sáng | Tối |
| --- | --- | --- |
| Điện thoại, bìa | ![](anh/136/cover-390-light.webp) | ![](anh/136/cover-390-dark.webp) |
| Điện thoại, trang game | ![](anh/136/games-390-light.webp) | ![](anh/136/games-390-dark.webp) |
| Máy tính, trang 2–3 | ![](anh/136/spread-1440-light.webp) | ![](anh/136/spread-1440-dark.webp) |

Ảnh chia sẻ 9:16 và 1:1:

![](anh/136/card-story.webp) ![](anh/136/card-square.webp)

## 7. Kiểm tra

- `tests/player/year-passport.test.ts`: số liệu, quyền xem trong nhóm, chặn dưới 18, không lộ định danh.
- `tests/mobile/year-passport.test.mjs`: vuốt, tràn ngang, vùng chạm, không tự đăng.
- `tools/db-test/player_passport.test.sql`: ràng buộc và RLS.

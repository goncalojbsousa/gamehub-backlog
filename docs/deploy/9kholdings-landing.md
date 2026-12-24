# Deploy trang công ty mẹ 9kholdings.com lên Spaceship Hyperlift

Trang tĩnh giới thiệu 9K Holdings và sản phẩm Game9K, nằm ở `sites/9kholdings/`. Đủ 12 ngôn ngữ của Game9K: tiếng Việt ở `/`, các ngôn ngữ khác ở `/en/`, `/zh/`, `/es/`, `/hi/`, `/ar/`, `/fr/`, `/pt/`, `/ru/`, `/ja/`, `/ko/`, `/it/`. Không cookie. JavaScript duy nhất là `assets/contact.js` cho hai form liên hệ; form gọi `https://game9k.com/api/contact/holdings`, ngoài ra không gọi mạng nào khác.

> **Đọc trước khi làm.** 9kholdings.com hiện đang chạy **bản đầy đủ của Game9K** ([hyperlift.md](hyperlift.md)). Đưa landing lên đúng tên miền này sẽ **thay** bản đó. Chưa có DNS hay cài đặt Hyperlift nào bị đổi.

## 1. Chọn cách đặt trang

| | **A. Landing ở 9kholdings.com** (khuyến nghị) | **B. Landing ở tên miền phụ** | **C. Chưa đổi** |
| --- | --- | --- | --- |
| Người vào 9kholdings.com thấy | Trang công ty mẹ | Vẫn là Game9K | Vẫn là Game9K |
| Landing ở đâu | `https://9kholdings.com` | Ví dụ `https://about.9kholdings.com` | Chỉ xem qua địa chỉ `.hyperlift.io` |
| Game ở đâu | `https://game9k.com` | Cả hai | Cả hai |
| Được | Công ty mẹ và sản phẩm tách rõ, đúng khi gọi vốn | Không đụng gì tới bản đang chạy | Thử an toàn |
| Mất | Bản Game9K dự phòng trên 9kholdings.com. Người đang đăng nhập ở đó phải đăng nhập lại ở game9k.com; tiến trình của **khách chưa đăng nhập** lưu trên máy sẽ không đi theo | Tên miền chính vẫn trùng nội dung với game9k.com | Chưa có trang công ty |
| Việc thêm | Link cũ như `/play/…` tự chuyển sang game9k.com (đã có trong `nginx.conf`) | Sửa `SITE` trong `build.mjs` thành địa chỉ mới, dựng lại | Không |

Nên làm **C trước để xem thử**, rồi chuyển sang A.

## 2. Điền ô trống

Mở `sites/9kholdings/build.mjs`, phần "Chủ dự án điền ở đây":

| Ô | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `EMAIL.investors`, `EMAIL.reviewers` | Đã điền `admin@game9k.com` | Hiện khi không có JavaScript hoặc form gửi lỗi. Không ghi email cá nhân |
| `LEGAL.vi`, `LEGAL.en` | Không | Pháp nhân ở Mỹ: tên chính xác, bang đăng ký, địa chỉ. Để trống thì trang không hiện. Nên hỏi luật sư trước khi công khai |

Dựng lại mọi trang:

```bash
node sites/9kholdings/build.mjs
```

Còn ô `[chủ dự án điền]` thì **bước dựng Docker báo lỗi và dừng**. Cố ý làm vậy để chữ đó không lên trang thật.

### Form liên hệ

Hai form (nhà đầu tư, tiến sĩ) gửi tên, email và lời nhắn sang `POST https://game9k.com/api/contact/holdings`, chạy trên Vercel.

1. API gửi thư qua Resend tới `admin@game9k.com`.
2. Resend từ chối, hoặc báo `bounced`, `failed`, `suppressed` về webhook `/api/webhooks/resend`: thư được gửi tiếp tới địa chỉ trong biến `ADMIN_EMAIL`.
3. Cả hai lỗi, hoặc trang không gọi được API: chữ đã viết vẫn còn và nút email hiện lại.

API chỉ nhận từ `https://9kholdings.com`; `nginx.conf` chuyển `www` về bản không `www` nên form ở đó vẫn dùng được, 5 thư mỗi giờ cho một IP, có ô bẫy bot. Lời nhắn không lưu vào database và không ghi vào log; Resend giữ một bản. Biến môi trường đặt trên Vercel, dự án `game9k-com`: `RESEND_API_KEY`, `EXPERT_MAIL_FROM`, `ADMIN_EMAIL`, `RESEND_WEBHOOK_SECRET` ([tài liệu 126](../nghiep-vu/126-bounty-game9k.md)). App Hyperlift không cần biến nào.

## 3. Tạo app mới trên Hyperlift

Tạo **app thứ hai**, không sửa app `game9k` đang chạy. Nhờ vậy có thể quay lại bất cứ lúc nào.

| Ô | Giá trị |
| --- | --- |
| Application name | `9kholdings-landing` |
| Github repository | `khanhlegood1/game9k.com` (cùng repo với app `game9k`; nhớ đẩy `main` sang đó, xem [hyperlift.md](hyperlift.md) mục 1) |
| Repository branch | `main` |
| Dockerfile | `sites/9kholdings/Dockerfile` |
| Biến môi trường | Không cần. Trang nghe cổng `8080` |

Hyperlift có [ô đường dẫn Dockerfile](https://www.spaceship.com/knowledgebase/hyperlift-deploy-app-github-dockerfile/), nhưng chưa thấy tài liệu nói thư mục gốc lúc dựng là repo hay thư mục chứa Dockerfile. Dockerfile này viết để chạy được với cả hai.

Dựng xong, mở địa chỉ `.hyperlift.io` của app và kiểm:

- `/`, `/en/`, `/ar/` và vài ngôn ngữ khác hiện đúng, có ảnh và chữ; nút chọn ngôn ngữ chạy;
- hai form liên hệ hiện ra; tắt JavaScript thì thấy nút email tới `admin@game9k.com`. Form **chỉ gửi được từ `https://9kholdings.com`**, nên ở địa chỉ `.hyperlift.io` nó báo chưa gửi được, đúng như thiết kế;
- `/play/g9k-heart-beat` chuyển sang game9k.com.

## 4. Chuyển tên miền (chỉ khi chọn A)

1. Trong app `game9k`, gỡ tên miền `9kholdings.com`, và `www.9kholdings.com` nếu có.
2. Trong app `9kholdings-landing`, thêm `9kholdings.com` và `www.9kholdings.com`.
3. Trang có thể gián đoạn trong lúc đổi. Chờ chứng chỉ SSL cấp xong rồi mở lại.
4. Mở https://9kholdings.com trên điện thoại và máy tính.
5. Giữ app `game9k` vài ngày rồi mới tắt. Các việc chạy theo giờ vẫn ở Vercel nên không bị ảnh hưởng.

**Quay lại:** làm ngược bước 1 và 2.

## 5. Xem thử trên máy

```bash
docker build -t 9kholdings sites/9kholdings
```

```bash
docker run -p 8080:8080 9kholdings
```

Chưa điền email thì lệnh đầu sẽ báo lỗi. Muốn xem ngay thì mở thư mục bằng một máy chủ tĩnh:

```bash
npx serve sites/9kholdings/public
```

## 6. Sửa trang

| Muốn đổi | Sửa ở |
| --- | --- |
| Chữ, số liệu của một ngôn ngữ | `sites/9kholdings/copy/<mã>.mjs`, rồi chạy lại `build.mjs`. Đổi một số thì sửa ở **cả 12 file** |
| Danh sách game, link, email | `sites/9kholdings/build.mjs`, rồi chạy lại file đó |
| Màu, bố cục | `sites/9kholdings/public/assets/site.css` |
| Ảnh hiện khi chia sẻ link | `node sites/9kholdings/og.cjs` |
| Kiểm tra | `node --import tsx --test tests/player/9kholdings-landing.test.ts` |

Bản dịch 10 ngôn ngữ (ngoài Việt và Anh) do AI viết, **chưa có người bản ngữ đọc lại**. Nên nhờ người đọc trước khi quảng bá ở nước đó.

Phần nhà đầu tư đi theo thứ tự: thị trường, vấn đề và cách giải quyết (`prob`), so sánh (`rows`), mô hình kinh doanh (`biz`), lộ trình (`state`), rủi ro (`risks`), nguyên tắc (`rules`). Ba luật khi sửa: chữ trên trang không nêu tên cổng game hay công ty khác (link nguồn số liệu thì được); chỉ ghi điều đang làm hoặc đã quyết; việc chưa có ghi "Sắp ra mắt" và khớp với `/roadmap` của Game9K.

Số trên trang có ngày đo. Khi có game đầu tiên được tiến sĩ ký, nhớ sửa phần "Kiểm chứng", câu dưới danh sách game, và các chỗ ghi "chưa ai ký" trong `prob`, `rows`, `risks`.

Chữ Trung, Hindi, Ả Rập, Nga, Nhật, Hàn dùng font có sẵn trong máy người xem. Font Be Vietnam Pro dùng giấy phép SIL OFL 1.1, bản giấy phép ở `public/assets/fonts/OFL.txt`. 9K Holdings chưa có logo riêng: trang tạm dùng huy hiệu 9K của Game9K cạnh chữ "Holdings".

# Deploy Game9K lên Spaceship Hyperlift (9kholdings.com)

Hyperlift dựng image từ `Dockerfile` ở gốc repo, rồi chạy container đó. Bản trên Vercel (game9khub.vercel.app) vẫn chạy song song. Hai bản dùng chung một cơ sở dữ liệu Supabase.

Trang giới thiệu công ty mẹ cho cùng tên miền, và các cách đặt nó cạnh bản này: [9kholdings-landing.md](9kholdings-landing.md).

## 1. Repo mà Hyperlift đọc

Hyperlift được nối với repo `khanhlegood1/game9k.com`, nhánh `main`. Repo này phải có cùng mã với `xuankhanh1612/gamehub-backlog`, gồm cả `Dockerfile` và `.dockerignore`. Mỗi lần cập nhật, đẩy `main` sang:

```bash
git remote add game9k https://github.com/khanhlegood1/game9k.com.git
```

```bash
git push game9k main
```

Thêm cách khác: cài Spaceship GitHub App cho `xuankhanh1612/gamehub-backlog`, rồi chọn repo này trong ô "Github repository".

## 2. Form "Set up application"

| Ô | Giá trị |
| --- | --- |
| Application name | `game9k` |
| Github repository | `khanhlegood1/game9k.com` |
| Repository branch | `main` |
| Dockerfile | `Dockerfile` (file nằm ở gốc repo) |
| Automatic builds | Bật: mỗi lần đẩy lên `main` thì dựng và chạy bản mới |

## 3. Biến môi trường (tối đa 20)

Chép giá trị từ Vercel: Project, Settings, Environment Variables, cột Production. Chỉ chép những biến đang có giá trị.

**Bắt buộc**

| Biến | Giá trị |
| --- | --- |
| `DATABASE_URL` | Giống Vercel (chuỗi kết nối pooler Supabase, cổng 6543) |
| `AUTH_SECRET` | Giống Vercel |
| `NEXTAUTH_URL` | `https://9kholdings.com` (không có `/` ở cuối) |
| `PORT` | `8080` (mặc định của Hyperlift; image cũng nghe 8080) |
| `SITE_URL` | `https://game9k.com`: canonical, sitemap và ảnh chia sẻ trỏ về site chính, để Google không thấy hai site trùng nội dung |

**Đăng nhập** (có trên Vercel thì chép)

| Biến | Ghi chú |
| --- | --- |
| `AUTH_GOOGLE_ID` | Đăng nhập Google |
| `AUTH_GOOGLE_SECRET` | Đăng nhập Google |
| `AUTH_ZALO_ID` | Đăng nhập Zalo |
| `AUTH_ZALO_SECRET` | Đăng nhập Zalo |
| `AUTH_DISCORD_ID` | Đăng nhập Discord |
| `AUTH_DISCORD_SECRET` | Đăng nhập Discord |
| `EMAIL_SERVER_HOST` | Đăng nhập bằng email |
| `EMAIL_SERVER_PORT` | Đăng nhập bằng email |
| `EMAIL_SERVER_USER` | Đăng nhập bằng email |
| `EMAIL_SERVER_PASSWORD` | Đăng nhập bằng email |
| `EMAIL_FROM` | Đăng nhập bằng email |

**Tính năng khác**

| Biến | Dùng cho |
| --- | --- |
| `GROQ_API_KEY` hoặc `ANTHROPIC_API_KEY` | Ô tìm game bằng câu tự nhiên |
| `FINDER_AI`, `FINDER_MODEL` | Ô tìm game bằng câu tự nhiên |
| `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Thông báo đẩy |
| `IGDB_CLIENT`, `IGDB_CLIENT_SECRET`, `IGDB_API_URL` | Dữ liệu game IGDB |

Không cần chép:

- `CRON_SECRET`: các việc chạy theo giờ vẫn chạy trên Vercel, xem mục 6.
- Các biến `AUTH_DATABASE_*` và `AUTH_SALT`: mã không đọc chúng.

`NEXT_PUBLIC_VAPID_PUBLIC_KEY` được gắn vào mã trình duyệt lúc dựng image. Đặt nó như một biến dựng (build argument) nếu Hyperlift có ô đó. Nếu không có, nút bật thông báo đẩy trên 9kholdings.com sẽ không bật được; mọi phần khác vẫn chạy.

## 4. Tên miền 9kholdings.com

1. Trong Hyperlift Manager, mở app `game9k`, thêm tên miền tuỳ chỉnh `9kholdings.com`, và cả `www.9kholdings.com` nếu muốn.
2. Nếu tên miền đăng ký ở Spaceship, Hyperlift tự thêm bản ghi DNS và cấp SSL. Nếu ở nơi khác, thêm đúng bản ghi DNS mà Hyperlift hiện ra.
3. Chờ DNS cập nhật, thường từ vài phút đến vài giờ. Sau đó mở https://9kholdings.com để kiểm tra.

## 5. Đăng nhập trên tên miền mới

Thêm địa chỉ trả về cho từng nhà cung cấp đăng nhập đang dùng:

| Nhà cung cấp | Thêm vào |
| --- | --- |
| Google Cloud Console, OAuth client, Authorized redirect URIs | `https://9kholdings.com/api/auth/callback/google` |
| Zalo for Developers, Callback URL | `https://9kholdings.com/api/auth/callback/zalo` |
| Discord Developer Portal, Redirects | `https://9kholdings.com/api/auth/callback/discord` |

Giữ nguyên các địa chỉ của game9khub.vercel.app để bản Vercel vẫn đăng nhập được.

## 6. Việc chạy theo giờ

`vercel.json` chạy `/api/cron/nightly` và `/api/cron/daily-push` trên Vercel. Hyperlift không có lịch chạy. Hai bản dùng chung cơ sở dữ liệu, nên cứ để Vercel chạy hai việc này. Đừng đặt thêm lịch trên Hyperlift, kẻo việc chạy hai lần.

## 7. Tài nguyên

- Gói Micro có 0,25 vCPU và 0,5 GiB RAM.
- Đo ngày 18/12/2026, dựng đủ image từ Dockerfile này (542 MB) rồi chạy trong container giới hạn 512 MB: RAM lúc chờ khoảng 200 MB, chạy bằng người dùng thường (uid 1001). Trang chủ, `/games`, `/launchpad`, `/studio`, `/events`, `/friends` và game trong `/g/` đều trả 200.
- Image giới hạn bộ nhớ của Node ở 384 MB (`NODE_OPTIONS`).
- Khi đông người chơi, nâng gói nếu Hyperlift báo hết RAM hoặc trang chậm.
- Bước dựng (`npm run build`) cần khoảng 2–3 GB RAM. Nếu Hyperlift báo lỗi hết bộ nhớ ở bước này, đó là giới hạn của máy dựng, không phải lỗi mã.

## 8. Chạy thử trên máy

```bash
docker build -t game9k .
```

```bash
docker run -p 8080:8080 --env-file .env game9k
```

Sau đó mở http://localhost:8080.

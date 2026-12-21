# Relay đăng nhập Zalo (máy chủ ở Việt Nam)

## Vì sao cần

Từ 29/02/2024, Zalo chỉ trả thông tin người dùng cho máy chủ có IP Việt Nam. Thông tin này gồm cả `id`, thứ đăng nhập bắt buộc phải có. Vercel không có máy chủ ở Việt Nam: Game9K chạy ở Hồng Kông/Singapore, nên Zalo trả lỗi `-501 Personal information is limited due to IP address not inside Vietnam`. Log game9k.com ngày 21/12/2026 cho thấy Zalo từ chối cả khi chỉ hỏi `fields=id`.

Relay là một máy chủ nhỏ đặt ở Việt Nam. Nó chỉ chuyển đúng một loại yêu cầu (`GET /v2.0/me`) tới `https://graph.zalo.me/`. Các bước khác của đăng nhập (mở trang Zalo, đổi mã lấy token) vẫn chạy thẳng từ Vercel như cũ.

## An toàn

- Relay nhìn thấy access token Zalo của người chơi, nên phải là máy do chủ dự án quản lý và chỉ chạy HTTPS. Mã Game9K từ chối relay `http://`.
- Chỉ yêu cầu mang đúng khoá `X-Relay-Key` mới được chuyển; mọi yêu cầu khác nhận 404. Relay không thành proxy mở cho người khác.
- Caddyfile không bật access log, để token không nằm trong log của máy.
- Khoá relay bị xoá khỏi header trước khi tới Zalo, nên Zalo không nhận được khoá.

## Các bước (chủ dự án)

1. **Thuê một VPS đặt tại Việt Nam** có IPv4 Việt Nam. Gói nhỏ nhất là đủ (1 vCPU, 1 GB RAM), chạy Ubuntu 24.04.
2. **DNS:** tạo bản ghi `A` tên `zalo-relay` trỏ tới IP của VPS, thành `zalo-relay.game9k.com`.
3. **Cài Caddy** trên VPS theo hướng dẫn chính thức (https://caddyserver.com/docs/install), rồi chép file `Caddyfile` này lên máy.
4. **Tạo khoá:** chạy `openssl rand -hex 24` và giữ kết quả bí mật.
5. **Chạy relay** (hoặc cấu hình thành dịch vụ systemd với hai biến môi trường này):
   ```bash
   RELAY_HOST=zalo-relay.game9k.com RELAY_KEY=<khoá> caddy run --config Caddyfile
   ```
6. **Kiểm tra từ máy bất kỳ.** Gửi một token sai:
   ```bash
   curl -s -H "X-Relay-Key: <khoá>" -H "access_token: thu" "https://zalo-relay.game9k.com/v2.0/me?fields=id"
   ```
   - Zalo báo lỗi token (một mã lỗi khác `-501`): relay đã có IP Việt Nam, đúng như mong muốn.
   - Vẫn ra `-501`: VPS không được Zalo coi là ở Việt Nam, cần đổi nhà cung cấp.
   - Thiếu hoặc sai khoá: relay trả 404.
7. **Vercel → Settings → Environment Variables (Production):**
   - `ZALO_GRAPH_RELAY` = `https://zalo-relay.game9k.com`
   - `ZALO_GRAPH_RELAY_KEY` = khoá ở bước 4

   Sau đó Redeploy.
8. **Thử đăng nhập Zalo.** Log Vercel lúc đó sẽ không còn `-501`. Nếu vẫn lỗi, dòng `[auth][zalo] profile request failed` sẽ có `relay: true` kèm mã lỗi của Zalo.

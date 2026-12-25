# 25. Tên miền riêng cho bản build game do Game9K lưu

Lập ngày 17/12/2026. Nhánh `claude/p0-launchpad-gates`. Hạng mục P0 số 4 trong `reports/Gây quỹ và phát hành game studio.md`.

**Việc của chủ dự án:** mua/tạo tên miền và dự án Vercel (hoặc bucket + CDN) theo §3. Phiên làm mã **không** đổi cài đặt Vercel hay DNS.

## 1. Vì sao cần

Game trên Game9K chạy trong `<iframe sandbox="allow-scripts allow-same-origin …">`. Với `allow-same-origin`, game giữ **nguồn gốc (origin) của chính địa chỉ nó nằm**. Vì vậy:

- Game ở tên miền khác (itch.io, GitHub Pages, trang của studio): game chỉ đọc được cookie và localStorage của tên miền đó. Không chạm được tới Game9K. **An toàn.**
- Game ở **chính tên miền Game9K** (`game9khub.vercel.app/...`): game cùng nguồn gốc với trang chơi. Khi đó mã của game đọc được cookie đăng nhập, IndexedDB tiến trình của người chơi, gọi API Game9K bằng danh nghĩa người chơi, và còn tự gỡ sandbox của mình. **Không bao giờ được xảy ra với game của studio.**

itch.io, Newgrounds và JammerCore đều làm cùng một cách: bản build người dùng tải lên được phục vụ từ một tên miền riêng, không có cookie (itch.io dùng `*.itch.zone` / `html-classic.itch.zone`).

## 2. Đã làm trong mã (đợt P0)

| Chặn | Ở đâu |
|---|---|
| Studio nộp hoặc gửi lại game có link chơi trên tên miền Game9K (kể cả bản preview `game9khub-git-…vercel.app`, tên miền đang chạy theo `NEXTAUTH_URL`, và host của chính request) bị từ chối với mã `own_domain` | `src/lib/studio/fields.ts` (`isGame9kUrl`), `src/lib/studio/rules.ts` (`submissionSchema`), `src/lib/studio/server.ts` (`isOwnDomainUrl`), hai route `/api/studio/submissions` |
| Trang chơi bỏ `allow-same-origin` khi địa chỉ game nằm trên nguồn gốc Game9K mà không phải game tự làm trong `public/g/` | `src/lib/player/sandbox.ts`, `src/app/play/[id]/play-game-frame.tsx` |
| Tin nhắn SDK từ khung "mờ" (origin `null`) vẫn chỉ được nhận khi đến từ đúng cửa sổ iframe của trang | `src/components/play/use-play-session.ts` |

**Vì sao chưa bỏ `allow-same-origin` cho mọi game của studio.** Game của studio hiện đều ở tên miền khác (đã chặn tên miền Game9K), nên `allow-same-origin` chỉ cho game quyền với *nguồn gốc của nó*, không phải của Game9K. Bỏ đi thì game nhận origin `null`: Unity, Construct, Godot và SDK của Poki/CrazyGames ném `SecurityError` khi chạm localStorage/IndexedDB, nên phần lớn game sẽ hỏng ngay màn đầu mà không đổi được gì về an toàn. Khi Game9K tự lưu bản build (tải zip, P1), các bản đó nằm ở tên miền riêng theo §3 nên `allow-same-origin` vẫn vô hại.

## 3. Tên miền riêng cho bản build tự lưu (chủ dự án làm)

### 3.1 Tên miền

- Một tên miền **khác hẳn** tên miền chính, không phải tên miền con của nó. Ví dụ: `g9kbuilds.net` hoặc `game9k-play.net` (tên cụ thể do chủ dự án chọn). Tên miền con của tên miền chính (`builds.game9k.vn`) **không đủ**: cookie đặt cho `.game9k.vn` sẽ đi kèm mọi request tới tên miền con.
- Mỗi bản build một đường dẫn bất biến: `https://<tên-miền-build>/<gameSlug>/<buildId>/index.html`. `buildId` tăng dần, không ghi đè bản cũ (để quay lui tức thì, xem P1 hạng mục 8).
- Nếu muốn cô lập giữa các studio với nhau, dùng tên miền con theo game: `https://<slug>.<tên-miền-build>/<buildId>/`. Khi đó thêm tên miền build vào [Public Suffix List](https://publicsuffix.org/) (giống `itch.zone`) để trình duyệt coi mỗi tên miền con là một "site" riêng.

### 3.2 Không cookie

- Tên miền build **không** chạy ứng dụng Next.js, không có đăng nhập, không có route `/api`. Chỉ phục vụ tệp tĩnh.
- Không cài analytics, không Vercel Analytics/Speed Insights trên dự án này.
- Kiểm tra: `curl -sI https://<tên-miền-build>/<slug>/<build>/index.html | grep -i set-cookie` phải rỗng.

### 3.3 Header bắt buộc

Đặt ở `vercel.json` của **dự án Vercel riêng** cho tên miền build (không phải dự án Game9K chính):

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Content-Security-Policy", "value": "default-src 'self' blob: data:; script-src 'self' https://game9khub.vercel.app 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; frame-ancestors https://game9khub.vercel.app; form-action 'none'; base-uri 'self'; object-src 'none'" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "no-referrer" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { "key": "Cross-Origin-Resource-Policy", "value": "cross-origin" },
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

Giải thích ngắn:

- `script-src` thêm Game9K chỉ để nạp `https://game9khub.vercel.app/g/g9k.js` (SDK nói chuyện với trang chơi bằng `postMessage`, không cần `connect-src`).
- `default-src 'self'` và `connect-src 'self'`: game không gọi được mạng quảng cáo, công cụ theo dõi hay máy chủ đào coin (khớp quy tắc G9K-5, G9K-6 ở `/studio/rules`). Studio cần thêm host (ví dụ máy chủ phòng chơi) thì xin, QA ghi vào danh sách cho phép của **riêng** game đó.
- `'unsafe-eval'` và `'wasm-unsafe-eval'` cần cho Unity/Godot/Construct. Chấp nhận được vì tên miền không có gì để lấy cắp (không cookie, không dữ liệu người chơi).
- `frame-ancestors` chỉ cho Game9K nhúng (thêm tên miền chính thức khi có).
- `form-action 'none'`: game không gửi biểu mẫu ra ngoài.
- Soát chính sách bằng [csp-evaluator](https://github.com/google/csp-evaluator) (Apache-2.0) trước khi bật.

### 3.4 Sau khi có tên miền

1. Báo tên miền cho phiên làm mã. Phiên đó sẽ thêm tên miền vào danh sách được phép nhúng của trang chơi, vào `connect-src`/`frame-src` của Game9K nếu có, và vào bước tải zip (P1, hạng mục 7).
2. Không thêm tên miền build vào `GAME9K_HOSTS` (đó là danh sách tên miền của *trang Game9K*, dùng để chặn).
3. Tên miền chính thức của Game9K (nếu sau này có, ví dụ `game9k.vn`) thì **thêm vào** `GAME9K_HOSTS` trong `src/lib/studio/fields.ts`, để studio không nộp được link trên đó.

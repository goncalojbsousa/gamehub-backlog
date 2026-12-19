# 37 · Đo cách dùng trang bằng Microsoft Clarity (chỉ khi người lớn đồng ý)

Ngày 19/12/2026. Mục đích: xem người chơi thật bấm đâu, kẹt đâu, bỏ đi lúc nào (ghi phiên và bản đồ nhiệt), mà vẫn giữ lời hứa **không theo dõi khi chưa đồng ý, không bao giờ với trẻ em**.

## Luật

| # | Luật | Ở đâu trong mã |
| --- | --- | --- |
| C1 | **Không có biến thì không có gì.** Thiếu `NEXT_PUBLIC_CLARITY_ID` (hoặc sai định dạng) thì bản build không chứa mã nạp Clarity, trang không tải byte nào của Clarity. | `next.config.mjs` (`env`), `src/app/layout.tsx`, `src/components/clarity/clarity-root.tsx` |
| C2 | **Chỉ chạy sau khi đồng ý (opt-in).** Ô hỏi nhỏ ở góc dưới, không nền mờ, không chặn trang. Nút “Đồng ý” và “Không, cảm ơn” cùng kiểu, cùng cỡ. Không có nút đóng để hỏi lại. Lựa chọn nhớ 180 ngày rồi hỏi lại một lần. | `consent-prompt.tsx`, `CONSENT_TTL_MS` trong `src/lib/clarity/policy.ts` |
| C3 | **Đổi ý lúc nào cũng được** ở trang Quyền riêng tư, mục “Đo cách dùng trang” (`/privacy#usage-analytics`). Rút lại thì xoá cookie Clarity và tải lại trang để không còn mã Clarity chạy. | `clarity-section.tsx`, `stopClarity` trong `load.ts` |
| C4 | **Global Privacy Control / Do Not Track** = từ chối, không hỏi. | `privacySignal` |
| C5 | **Không bao giờ với trẻ em.** Chỉ tài khoản đã đăng nhập, đã khai năm sinh và không dưới 18 tuổi mới được hỏi. Khách chưa đăng nhập, chưa khai năm sinh, dưới 18: không hỏi, không chạy (không chắc tuổi thì không bật). Đổi sang tài khoản trẻ em hoặc đăng xuất khi đang chạy: tải lại trang, Clarity dừng. | `adultForSure` |
| C6 | **Trang loại trừ:** `/parents`, `/family`, `/auth`, `/admin`, `/studio`, `/expert`, `/user/settings`, `/g/*` (game tự làm), `/api`. Đang chạy mà chuyển sang trang loại trừ: tải lại trang đó không có Clarity. Không bao giờ nạp trong game hay khung game: game không gọi mạng ra ngoài. | `excludedPath`, `clarity-gate.tsx` |
| C7 | **Không hỏi khi đang chơi** (`/play`, `/game`, `/random`): ô hỏi chờ sang trang khác (P2). | `quietPath` |
| C8 | **Che dữ liệu.** Dashboard đặt chế độ che Strict. Thêm vào đó, mọi `input`, `textarea`, `select`, vùng sửa được đều được gắn `data-clarity-mask="true"` khi Clarity chạy; khung chat Chíp, biệt danh, tên nhóm, mã mời, góp ý, hồ sơ, menu tài khoản có sẵn thuộc tính này trong mã. | `load.ts`, các thành phần liên quan |
| C9 | **Không gửi dữ liệu cá nhân.** Không gọi `identify`. Chỉ gắn nhãn chung: `lang` (ngôn ngữ), `device` (phone/tablet/desktop), `page` (mục đầu của đường dẫn, không id, không mã). Consent API v2: `analytics_Storage: granted`, `ad_Storage: denied`. | `loadClarity` |
| C10 | **Nhẹ.** Phần hỏi và bộ nạp là chunk tải sau khi trang tương tác xong (`next/dynamic`, `ssr: false`); script Clarity `async`, chỉ sau khi bấm “Đồng ý”. | `clarity-root.tsx` |

Chữ ô hỏi và mục pháp lý: `src/components/clarity/copy.ts` (vi, en) và `copy-locales/` (10 ngôn ngữ còn lại), kiểm bằng `node --import tsx tools/i18n/check-page-copy.mjs ../components/clarity`.

## Việc chủ dự án làm trên Clarity (khoảng 10 phút)

1. Vào <https://clarity.microsoft.com>, đăng nhập tài khoản Microsoft (hoặc Google) của Game9K.
2. **New project**: tên `Game9K`, website `https://game9k.com`, ngành “Games”.
3. Ở bước cài đặt, **chọn cài thủ công** (Install manually) và **không dán đoạn mã vào đâu cả**: Game9K tự nạp sau khi người chơi đồng ý. Không dùng tích hợp Google Tag Manager, WordPress… vì chúng nạp Clarity trước khi hỏi.
4. **Settings → Masking**: chọn **Strict** (che toàn bộ chữ trên trang và mọi ô nhập).
5. **Settings → Setup → Advanced settings**:
   - **Cookie consent / Cookies**: bật chế độ cần đồng ý (nếu có tuỳ chọn “Require cookie consent” hoặc tương tự). Game9K vẫn chỉ nạp Clarity sau khi đồng ý; tuỳ chọn này là lớp an toàn thứ hai.
   - **Tắt kết nối Google Analytics** và **không nối Microsoft Advertising / Bing Ads** (không dùng cho quảng cáo).
   - **Tắt “Smart events” hay các tính năng gợi ý bằng AI nếu chúng đọc nội dung trang**, khi không cần.
   - Nếu có tuỳ chọn **IP blocking**, thêm IP văn phòng để không đo chính mình.
6. **Settings → Team**: chỉ thêm người cần xem.
7. **Settings → Overview**: chép **Project ID** (khoảng 10 chữ cái và số thường, ví dụ `abcd123xyz`).
8. Trên **Vercel → Project → Settings → Environment Variables**, thêm `NEXT_PUBLIC_CLARITY_ID` = Project ID, môi trường **Production** (Preview tuỳ ý). Bấm **Redeploy** để bản build mới đọc biến (biến này được ghi vào lúc build, đổi biến mà không build lại thì không có tác dụng).
9. Muốn tắt hẳn: xoá biến trên Vercel rồi Redeploy.

## Cách kiểm tra

Tự động:

```bash
npm run test:player     # tests/player/clarity.test.ts: không biến, chưa đồng ý, từ chối, dưới 18, trang loại trừ, public/g, GPC/DNT
npm run build && grep -rl "clarity.ms/tag" .next/static   # không biến: không có kết quả nào
```

Bằng tay sau khi đặt biến và deploy:

1. Mở trang ở cửa sổ ẩn danh, **chưa đăng nhập**: không có ô hỏi; DevTools → Network lọc `clarity`: trống.
2. Đăng nhập tài khoản **dưới 18 tuổi**: không có ô hỏi, Network trống.
3. Đăng nhập tài khoản **người lớn**: ô hỏi hiện ở góc dưới. Network vẫn trống cho tới khi bấm.
4. Bấm **“Không, cảm ơn”**: ô hỏi mất, tải lại trang vẫn không hỏi, Network trống.
5. Vào `/privacy#usage-analytics`, bấm **“Đồng ý dùng Clarity”**: Network có `www.clarity.ms/tag/<ID>` rồi các yêu cầu tới `*.clarity.ms`. Trong Elements, các ô nhập có `data-clarity-mask="true"`.
6. Vào `/parents` hoặc `/family`: trang tải lại, không còn script `data-g9k-clarity`.
7. Bấm **“Rút lại đồng ý”**: trang tải lại, không còn yêu cầu tới Clarity; cookie `_clck`, `_clsk` bị xoá.
8. Bật Global Privacy Control (Brave, Firefox có sẵn; Chrome cần tiện ích) rồi đăng nhập người lớn: không hỏi.
9. Sau khoảng 2 giờ, bảng Clarity có phiên ghi lại: chữ phải bị che thành ô xám/dấu `•`.

## Nếu sau này có Content-Security-Policy

Hiện Game9K không gửi CSP. Nếu thêm, cho phép: `script-src https://www.clarity.ms https://scripts.clarity.ms`; `connect-src https://*.clarity.ms https://c.bing.com`; `img-src https://*.clarity.ms https://c.bing.com`. Đối chiếu lại tài liệu Clarity khi làm, vì Microsoft có thể đổi host.

## Pháp lý

- Chính sách quyền riêng tư (mục “Đo cách dùng trang”, đủ 12 ngôn ngữ): thu gì, không thu gì, không dùng với trẻ em và dưới 18, cách rút lại, liên kết chính sách của Microsoft.
- `/parents`: tài khoản trẻ em và dưới 18 không bao giờ bị đo.
- Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (thay khung của Nghị định 13/2023/NĐ-CP từ 01/01/2026, xem `docs/nghiep-vu/47-luat-du-lieu-ca-nhan-2026.md`): đồng ý rõ ràng, tự nguyện, rút lại được; im lặng không phải là đồng ý. Ô hỏi không có lựa chọn mặc định. Căn cứ: Luật 91 Điều 9 khoản 4 (im lặng không phải là đồng ý), NĐ 356/2025/NĐ-CP Điều 6 khoản 3 (không đặt mặc định đồng ý); theo bản OCR, cần đối chiếu PDF gốc. Còn thiếu nhật ký đồng ý (NĐ 356 Điều 6 khoản 2), xem K7 ở tài liệu 47.
- Lời hứa cũ “không SDK theo dõi khi người chơi chưa đồng ý” (luật studio, chuyên gia) nói về game và vẫn đúng: Clarity không bao giờ chạy trong game.

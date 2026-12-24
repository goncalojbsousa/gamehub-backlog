# 116 · Đăng nhập bằng passkey cho cha mẹ và người lớn

Ngày 24/12/2026. Trạng thái: chủ dự án **đã duyệt phương án** (24/12/2026, phiên điều phối chuyển lời). SQL được duyệt riêng; migration **đã áp** lên Supabase và đã ghi vào `_prisma_migrations`. Passkey **đang chạy trên game9k.com** (theo phiên điều phối, 24/12/2026); chưa ai thử trên iPhone hay Android thật (mục 8).

## 1. Tóm tắt

- Người lớn đăng nhập lần đầu như hiện nay (Google, hoặc cách khác đang bật), rồi thêm passkey. Lần sau chỉ cần mở khoá máy bằng vân tay, khuôn mặt hoặc mã PIN.
- Game9K tự kiểm tra passkey bằng thư viện SimpleWebAuthn (giấy phép MIT), gắn vào Auth.js đang chạy. **Không dùng passkey của Supabase Auth**, vì Game9K không dùng Supabase Auth.
- Cần **một migration** (bảng `Passkey`). Không cần bật gì trong Supabase Dashboard, không cần biến môi trường mới trên Vercel.
- Trẻ em và khách không đổi gì: vẫn chơi bằng danh tính ẩn danh trên máy.

## 2. Đăng nhập hiện nay (đọc từ code, 24/12/2026)

| Phần | Cách làm | Ở đâu |
| --- | --- | --- |
| Khách | Mã người chơi ngẫu nhiên và một khoá bí mật trong IndexedDB; máy chủ chỉ giữ SHA-256 của khoá | `src/lib/player/identity.ts`, `src/lib/player/server.ts` |
| Tài khoản | **Auth.js (NextAuth 5.0.0-beta.30)** với Prisma adapter, phiên JWT trong cookie, 30 ngày | `src/lib/auth/authConfig.ts` |
| Cách đăng nhập | Google; Discord, Steam, email khi có cấu hình; Zalo chỉ hiện khi có máy chuyển tiếp ở Việt Nam | `src/lib/auth/providerStatus.ts` |
| Nối khách vào tài khoản | Sau khi có phiên, máy gọi `POST /api/player/link` kèm khoá bí mật; máy chủ nối hoặc gộp tiến trình | `src/lib/player/link.ts` |
| Tuổi | Năm sinh hỏi một lần sau lần đăng nhập đầu | `src/lib/player/age.ts` |

Hai điều rút ra:

1. **Game9K vốn không giữ mật khẩu nào.** Passkey bớt phụ thuộc vào Google và Zalo ở những lần sau, và chống được trang giả mạo.
2. **Supabase ở đây chỉ là Postgres** (và Realtime cho phòng chơi). Trong code không có `@supabase/supabase-js`, không có phiên Supabase Auth.

## 3. Các phương án

| | A. Supabase Auth | B. Passkey có sẵn trong Auth.js | C. SimpleWebAuthn gắn vào Auth.js (**chọn**) |
| --- | --- | --- | --- |
| Tình trạng | Có sẵn nhưng ghi rõ **Experimental**, "API may change without notice" | Thử nghiệm: phải bật `experimental.enableWebAuthn`, thư viện tự in cảnh báo | Bản phát hành chính thức 14.x |
| Hợp với Game9K | Không. Phải chuyển mọi tài khoản từ Auth.js sang Supabase Auth, vì passkey ở đó thuộc về người dùng của Supabase Auth và cần email hoặc điện thoại đã xác nhận. Tài khoản Zalo không có email | Một phần. Khoá ở SimpleWebAuthn 9 (2024), trong khi bản hiện nay là 14 | Có. Giữ nguyên tài khoản, phiên và việc nối khách |
| Migration | Lớn, đụng mọi khoá ngoại tới `User` | Một bảng `Authenticator` theo mẫu của Auth.js | Một bảng `Passkey` do Game9K đặt |
| Được | Ít code về mật mã, có API quản trị | Ít code hơn C | Đặt được luật riêng (chỉ người lớn, vừa đăng nhập, tối đa 10) và có bản vá bảo mật mới |
| Mất | Đổi cả hệ thống đăng nhập; phụ thuộc một tính năng còn thử nghiệm | Kẹt ở bản thư viện cũ | Game9K tự giữ phần luật và test |
| Chủ dự án phải làm | Bật trong Dashboard, đặt RP ID và origin | Không | Không |

**Giấy phép của C** (đọc từ gói cài thật): `@simplewebauthn/server` 14.2.1 và `@simplewebauthn/browser` 14.2.0 là MIT. 23 gói kéo theo là MIT, BSD-3-Clause, Apache-2.0 hoặc 0BSD. Không có GPL, LGPL, AGPL, MPL.

**Phiên bản:** SimpleWebAuthn 14 cần Node 22 trở lên. Dự án Vercel `game9k-com` đang ở Node 26, CI cũng Node 26. Auth.js khai peer tuỳ chọn `^9`, nên `package.json` có mục `overrides`; Game9K không dùng phần passkey của Auth.js nên không ảnh hưởng.

## 4. Các luồng

### 4.1 Thêm passkey sau lần đăng nhập đầu

1. Người lớn đăng nhập trên một máy mới và đã khai năm sinh.
2. Một thẻ nhỏ mời "Lần sau vào nhanh hơn?", có "Thêm passkey" và "Để sau". Bấm "Để sau" thì máy đó không hỏi lại. Thẻ không hiện ở trang chơi game.
3. Có thể thêm bất cứ lúc nào ở **Cài đặt → Passkey**.

Luật ở máy chủ, không chỉ ở giao diện:

- phải có năm sinh và từ đủ 18 tuổi theo `isMinor`;
- phải **vừa đăng nhập trong 10 phút**. Nhờ vậy, trẻ cầm máy của bố mẹ đang mở sẵn không thêm được passkey của mình. Quá 10 phút thì xác nhận bằng passkey đã có, hoặc đăng xuất rồi đăng nhập lại;
- tối đa 10 passkey mỗi tài khoản.

### 4.2 Đăng nhập

Trang đăng nhập có nút "Đăng nhập bằng passkey" ngay dưới Google. Người dùng không gõ gì: máy tự đưa ra tài khoản đã lưu. Sau đó mọi thứ chạy như các cách đăng nhập khác, kể cả nối tiến trình của khách.

Trình duyệt nằm trong ứng dụng khác (Zalo, Facebook) có thể không có passkey. Khi đó nút trả lời bằng một câu: mở game9k.com trong Safari hoặc Chrome. Chưa thử được trong Zalo thật (mục 8).

### 4.3 Mất máy

- Passkey lưu trong iCloud Keychain hoặc Google Password Manager tự có trên máy mới.
- Không có thì đăng nhập bằng cách ban đầu (Google…). Tài khoản nào cũng có cách này, vì passkey chỉ **thêm** vào, không thay thế.
- Rồi vào Cài đặt gỡ passkey của máy đã mất.
- Không có mã khôi phục hay câu hỏi bí mật: thêm chúng là thêm một thứ để lộ.

### 4.4 Gỡ passkey

Cài đặt → Passkey → "Gỡ", xác nhận một lần. Passkey bị xoá khỏi máy chủ ngay. Gỡ không cần vừa đăng nhập, để người mất máy làm được nhanh. Phiên đang mở trên máy đã mất vẫn sống tới khi hết hạn, giống mọi cách đăng nhập hiện nay (mục 8).

## 5. Dữ liệu

Bảng `Passkey`: mã credential, **khoá công khai**, bộ đếm, kiểu kết nối, loại máy (iPhone, Android, Windows…), có đồng bộ hay không, ngày tạo, lần dùng cuối. Xoá tài khoản thì xoá theo (`ON DELETE CASCADE`). RLS bật, không cấp quyền cho `anon` và `authenticated`.

- **Không có dữ liệu sinh trắc học.** Vân tay và khuôn mặt do máy kiểm tra và không rời khỏi máy. Game9K chỉ nhận chữ ký và một dấu "đã xác minh".
- Không hỏi máy là đời nào hay của hãng nào (`attestation: none`).
- Tên lưu cùng passkey trong máy là tên người dùng Game9K, **không phải email**, vì trình quản lý mật khẩu có thể đồng bộ tên này lên mây (luật A7).
- Không thêm công cụ theo dõi nào.

## 6. An toàn

- RP ID là `game9k.com`, viết cứng trong code. **Đổi tên miền thì mọi passkey mất tác dụng**, người dùng phải thêm lại.
- Bản xem trước trên Vercel dùng tên miền của chính nó, nên passkey ở đó không dùng được trên game9k.com và ngược lại.
- Câu đố (challenge) nằm trong cookie `HttpOnly` có chữ ký, sống 5 phút, gắn với mục đích và người dùng. Khách bấm đăng nhập không tạo dòng nào trong database.
- Mỗi câu đố chỉ đăng nhập được một lần: máy chủ ghi giờ của câu đố gần nhất và từ chối câu đố cũ hơn hoặc bằng.
- Luôn bắt buộc mở khoá máy (`userVerification: required`).
- Tài khoản bị khoá không thêm hay gỡ được passkey (`refuseBanned`), và đăng nhập như các cách khác: chỉ đọc.

## 7. Triển khai

1. Chủ dự án duyệt SQL (phương án đã duyệt 24/12/2026).
2. Phiên điều phối áp migration `20270127100000_passkeys`, ghi `_prisma_migrations`.
3. Gộp PR. Thứ tự 2 và 3 đổi được: khi chưa có bảng, nút và mục cài đặt tự ẩn.

**Chủ dự án phải tự làm:** không có gì trong Supabase hay Vercel. Nên thử một lần trên iPhone và một máy Android thật.

## 8. Chưa làm hoặc chưa kiểm chứng

- Chưa thử trên máy thật và trong trình duyệt của Zalo, Facebook. Test tự động dùng máy xác thực ảo của Chromium.
- "Đăng xuất khỏi mọi máy" chưa có, vì phiên là JWT. Đây là việc riêng, áp dụng cho mọi cách đăng nhập.
- Chưa cho tạo tài khoản chỉ bằng passkey: mất passkey là mất tài khoản.

## 9. Đã kiểm tra

- Test máy chủ `tests/player/passkey.test.ts`: chữ ký thật, từ chối trang khác, câu đố khác, máy chưa mở khoá, khoá tráo, gửi lại.
- Test SQL `tools/db-test/passkeys.test.sql` và test giao diện `tests/mobile/passkey.test.mjs` (390×844, 1440×900).
- Mục Passkey trong Cài đặt đủ 12 ngôn ngữ: [390×844](anh/116-passkey-12-ngon-ngu-390.webp), [1440×900](anh/116-passkey-12-ngon-ngu-1440.webp).
- Chạy tay cả luồng với Postgres tạm, Auth.js thật và máy xác thực ảo của Chromium: thêm, đăng nhập, gửi lại bị chặn, gỡ rồi không vào được nữa.
- Sửa kèm một lỗi có sẵn trong `src/context/playerContext.tsx`: sau khi đăng nhập, dòng "Đã lưu N lượt chơi vào tài khoản" lúc hiện lúc không. Thẻ mời passkey dựa vào cùng tín hiệu đó.

## 10. Nguồn (đọc ngày 24/12/2026)

- Supabase, "Passkey authentication": <https://supabase.com/docs/guides/auth/passkeys> (đọc qua công cụ tra tài liệu của Supabase).
- Auth.js: mã nguồn `@auth/core` 0.41.0 cài trong repo, tệp `lib/utils/assert.js` và `package.json`.
- SimpleWebAuthn: `LICENSE.md` và `CHANGELOG.md` tại <https://github.com/MasterKale/SimpleWebAuthn>, và gói trên npm.
- Trình duyệt trong ứng dụng: chỉ đọc tóm tắt tìm kiếm của <https://developer.android.com/identity/sign-in/credential-manager-webview>. Trang authjs.dev, simplewebauthn.dev và passkeys.dev không mở được từ máy làm việc.

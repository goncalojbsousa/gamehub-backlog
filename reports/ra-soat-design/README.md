# Rà soát design Game9K · 18/12/2026

Việc chủ dự án giao: rà soát design cho mọi màn hình, từng menu, nút, link và câu chữ theo sứ mệnh *"Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau"* và slogan *"Một thế giới trong tim hay trong đầu"*.

Nhánh: `claude/g9k-ra-soat-design`. Không đổi database, không gọi Supabase. Không đụng `src/lib/gamification/rules.ts`, chỗ hiển thị cấp, `src/components/leaderboard` và `src/lib/leaderboard`.

## Cách làm

- Build bản `main` (commit `009c585`), chạy local, chụp **33 trang × 2 cỡ** (390×844 và 1440×900) bằng `tools/screens/shot.cjs`, cộng menu điện thoại ở 375×700.
- Đo mọi nút và link dưới 44px bằng Playwright, thử phím Esc, focus, cuộn ngang.
- Lọc câu chữ tiếng Việt (`src/constants/i18n/vi.ts`, các file `copy.ts`) theo từ cấm (file 01, 02 trong `docs/quy-tac/`), dark pattern và giọng văn.
- Giới hạn: máy chạy thử không có database, nên phần cần dữ liệu (studio, bản đồ 9K, thử thách ngày) hiện trạng thái lỗi. Chính nhờ vậy mà thấy được các trạng thái lỗi. Ảnh ngoài thành ô xanh. Trang `/game/[slug]` cần IGDB nên chưa kiểm tra.

## Kết quả theo màn

Mức độ: **Cao** = chặn người chơi hoặc sai luật; **Vừa** = khó dùng, không nhất quán; **Nhẹ** = câu chữ, chi tiết.

| Màn | Lỗi tìm thấy | Mức | Trạng thái |
| --- | --- | --- | --- |
| Navbar (điện thoại) | Nút tìm kiếm, ngôn ngữ, sáng/tối, đăng nhập chỉ 32–40px (dưới 44px). Không đủ chỗ phóng to ở 375px | Vừa | **Đã sửa**: cả bốn nút 44px; nút sáng/tối chuyển vào menu ☰ (chỉ trên điện thoại), có chữ "Bật chế độ tối" |
| Navbar, menu ☰ | Không đóng bằng Esc; mục "Sự kiện" có hai biểu tượng (🎉 và 🎄) | Vừa | **Đã sửa**: Esc đóng menu và trả focus về nút ☰; mục Sự kiện chỉ còn biểu tượng mùa |
| Ô tìm kiếm navbar | Bấm Esc **ở bất kỳ đâu** trên trang làm mất focus (lỗi bàn phím toàn trang) | Cao | **Đã sửa**: chỉ khi đang ở ô tìm kiếm hoặc kết quả |
| Menu người dùng | Ảnh đại diện 40px; các mục thiếu `role="menuitem"`; không đóng bằng Esc; mục ~40px | Vừa | **Đã sửa** |
| Chọn ngôn ngữ | Nút và từng ngôn ngữ dưới 44px | Nhẹ | **Đã sửa** |
| Chân trang | Cột "Điều hướng" chỉ có Trang chủ, Tìm kiếm (không lối vào game); link cao 24px; chữ "Launchpad" viết cứng, không qua i18n | Vừa | **Đã sửa**: cột "Chơi" (Trang chủ, Chơi ngay, Sự kiện, Thử thách, Tìm kiếm), link 44px trên điện thoại, `<nav>` có nhãn, chữ qua i18n |
| Trang chủ | Hai khối sự kiện liền nhau ("Mùa Giáng Sinh" và "Giáng Sinh 2026 · Ngày 1/14") trước kệ game thứ hai | Vừa | **Cần chủ dự án quyết** (xem dưới) |
| `/play/[id]` (1440×900) | Thanh "Toàn màn hình / Tải lại / Chơi tiếp" nằm dưới mép màn hình đầu | Vừa | **Đã sửa**: khung game trên laptop cao `100dvh − 19rem`, thanh nút luôn thấy |
| `/play/[id]` | "Nguồn dữ liệu" (chữ kỹ thuật), "Quay lại danh mục" dài | Nhẹ | **Đã sửa**: "Nguồn game", "Về kho game" |
| Thẻ game (lưới) | Thẻ cùng hàng cao thấp khác nhau; nút trạng thái chỉ có `title`; nhãn 👍 % cao 24px | Nhẹ | **Đã sửa**: thẻ cao đều; `aria-label`; vùng chạm nhãn % 44px (hình giữ nguyên) |
| `/games/...` | `<h1>` đọc thành "Giải đố87" (dính số) | Nhẹ | **Đã sửa** |
| `/gamification` | Sáu link con là chữ xanh cao 20px, trên điện thoại chiếm 2 dòng sát nhau | Vừa | **Đã sửa**: chip 44px, một hàng vuốt ngang trên điện thoại |
| `/gamification`, `/daily` | Nút Chíp (góc phải dưới) che cột "+XP" khi cuộn | Nhẹ | Ghi nhận, chưa sửa (ảnh hưởng mọi trang, cần làm riêng) |
| `/friends`, `/family` | Trên laptop là dải 640px giữa màn 1440px; nút "Vào nhóm" và "Tạo nhóm" khi chưa bấm được trông như hai loại nút khác nhau; nút 36px | Vừa | **Đã sửa**: rộng tới `max-w-5xl`, "Vào nhóm" và "Tạo nhóm" đặt cạnh nhau, danh sách nhóm 2 cột, nút 44px, trạng thái tắt cùng một kiểu |
| `/studio` | Lỗi tải chỉ có câu "Có lỗi xảy ra. Vui lòng thử lại." mà **không có nút Thử lại** (trang cụt) | Cao | **Đã sửa**: câu rõ hơn, có nút Thử lại |
| Trang lỗi chung (`error.tsx`) | Tiêu đề nền đỏ "Đã xảy ra lỗi!", hiện tên lỗi kỹ thuật cho người chơi, không có lối vào game | Vừa | **Đã sửa**: cùng kiểu trang 404, nút Thử lại, Chơi ngay, Về trang chủ |
| `/auth/sign-in` | Lối ra duy nhất là link chữ 12px "← Về trang chủ"; ba lợi ích chung chung | Vừa | **Đã sửa**: nút "Chơi ngay, đăng nhập sau" (đúng luật P3), lợi ích cụ thể: cấp độ đi theo bạn, chơi cùng nhóm, thách bạn bằng link |
| 404 | Câu "Xin lỗi, chúng tôi không tìm thấy…" khô | Nhẹ | **Đã sửa** |
| `/universe` | "Có lỗi, thử lại sau nhé." đặt cạnh nút "Thử lại" (nói ngược nhau) | Nhẹ | **Đã sửa** |
| `/user/settings` | "người dùng khác" (giọng phần mềm) | Nhẹ | **Đã sửa**: "người chơi khác" |
| `/events`, `/events/mua-giang-sinh`, `/daily`, `/search`, `/universe`, `/journey`, `/launchpad`, `/roadmap`, `/about`, `/parents`, `/terms`, `/privacy`, `/copyright`, `/playground`, `/me/*`, `/expert` | Không lỗi JS, có `<h1>`, không cuộn ngang, có lối vào game ở trạng thái trống | — | Đạt |

## Câu chữ

| Chỗ | Trước | Sau | Lý do |
| --- | --- | --- | --- |
| `story.tet.ended` | "**Lễ** Tết đã kết thúc…" | "Tết đã qua…" | Luật file 01: không dùng chữ "Lễ …" |
| `astro.guess.notRight` | "chưa **trúng** lần này" | "chưa đúng lần này" | "Trúng" gợi xổ số (file 02, A2) |
| 15 câu báo lỗi | "Vui lòng…", "Đã xảy ra lỗi!", "thất bại" | "…Bạn thử lại nhé.", "Có trục trặc nhỏ" | Một giọng ấm, không đổ lỗi; hết chữ "Vui lòng" trong `vi.ts` |
| Chân trang | "Điều hướng" | "Chơi" | Cột đầu dẫn vào game |

Đã lọc toàn bộ `vi.ts` và mã nguồn: **không còn** "Chúa", "Kinh Thánh", "Hiển Linh", "Mùa Yêu Thương", "Tam Thể", "3 Body Problem", "Netflix" trong chữ người chơi thấy; "NFT", "crypto", "vòng quay" chỉ xuất hiện trong câu **cấm** (quy tắc studio, luật sự kiện). Không thấy câu doạ mất ("sắp mất chuỗi", "đừng bỏ lỡ", "chỉ còn").

Mọi chữ mới và chữ đổi nghĩa đi qua `tools/i18n/add-keys.mjs` cho 12 ngôn ngữ: `tools/i18n/batches/ra-soat-design-new.json` (thêm) và `ra-soat-design-replace.json` (thay). Câu chỉ đổi giọng tiếng Việt (nghĩa không đổi) sửa thẳng trong `vi.ts`.

## Ảnh trước và sau (`anh/`)

| Màn | Ảnh |
| --- | --- |
| Navbar điện thoại | [home-phone.jpg](anh/home-phone.jpg) |
| Menu ☰ điện thoại (sau) | [menu-phone-sau.jpg](anh/menu-phone-sau.jpg) |
| `/play/[id]` 1440×900 | [play-g9k-lat-the-1440x900.jpg](anh/play-g9k-lat-the-1440x900.jpg) |
| `/gamification` | [gamification-phone.jpg](anh/gamification-phone.jpg) |
| `/friends` 1440×900 | [friends-1440x900.jpg](anh/friends-1440x900.jpg) |
| `/studio` lỗi tải | [studio-phone.jpg](anh/studio-phone.jpg) |
| Đăng nhập | [auth-sign-in-phone.jpg](anh/auth-sign-in-phone.jpg) |
| 404 và chân trang | [not-a-page-phone.jpg](anh/not-a-page-phone.jpg) |
| `/universe` lỗi tải | [universe-phone.jpg](anh/universe-phone.jpg) |

## Đợt 2: theo quyết định của chủ dự án (18/12/2026)

| Việc | Đã làm |
| --- | --- |
| Gộp hai khối sự kiện trên trang chủ | Dải "Mùa Giáng Sinh" thành nút vàng "⭐ Mùa Giáng Sinh ›" trong đầu khối "Giáng Sinh 2026 · Ngày n/14". Dải cũ chỉ hiện khi hôm đó không có khối game mùa (ví dụ 01–10/01). |
| Thống nhất màu nút | Quy ước ghi vào `docs/quy-tac/06-ky-thuat-va-quy-trinh.md`: nút chính xanh `color_accent`, nút phụ viền, vàng chỉ trên dải mùa lễ nền tối, nền đen chỉ cho trạng thái "đang chọn". Đổi khoảng 25 nút: Đăng nhập (navbar), Tìm, Toàn màn hình, Studio, Nhóm bạn, `/me/*`, `/about`, `/parents`, thẻ kết quả, năm sinh, nút trên khối mùa lễ (trắng/đỏ thành vàng/viền). Nút "Chơi tiếp" trên màn mời nghỉ giải lao để viền, không sáng màu, để không xui bỏ nghỉ. Không đụng bảng xếp hạng và trang quản trị. |
| Năm trang chỉ có tiếng Việt và tiếng Anh | `launchpad`, `family`, `playground`, `studio`: 10 ngôn ngữ còn lại ở `src/app/<trang>/copy-locales/<mã>.ts`, tải khi người chơi chọn ngôn ngữ (`src/lib/i18n/use-page-copy.ts`), nên trang không nặng thêm. `/about`: khối nhà đầu tư cũng theo cách này (để khỏi làm nặng catalogue mà mọi trang đều tải). Script `tools/i18n/check-page-copy.mjs` kiểm khoá, độ dài mảng, chỗ trống `{n}`, chuỗi rỗng, chữ Việt sót. Điều khoản studio (văn bản pháp lý) vẫn chỉ tiếng Việt và tiếng Anh. |
| Nút Chíp che cột +XP | Bảng "Cách kiếm XP" đưa số XP sang cột trái, cạnh phải không còn số để bị che (áp dụng cho cả `/gamification` và `/daily`). |
| Nền kem của khu Nhóm bạn | `/friends`, `/family`, trang nhóm, mạch truyện, hành trình nhóm dùng nền và thẻ chung. Màu "terrarium" chỉ còn trong cảnh 3D hành tinh và xưởng hành tinh, vì phần đầu trang xưởng dùng chung cho cảnh 3D. |

## Kiểm tra

| Lệnh | Kết quả |
| --- | --- |
| `npx tsc --noEmit` | Sạch |
| `npm run lint` | Không cảnh báo |
| `npm run build` | Thành công |
| `npm run perf:budget` | Đạt. Đợt 2 nâng 1 kB cho `/play/[id]`, `/friends/[id]/planet`, `/studio`: main đã vượt sẵn ba trang này sau đợt gộp SEO; nhánh này chỉ thêm 0,1–0,4 kB |
| `npm run test:player` | Đợt 1: 479/479. Đợt 2 (sau khi gộp main): 524/524 |
| `MOBILE_BASE=http://localhost:3078 npm run test:mobile` | Đợt 1: 76/76. Đợt 2: 85/85 |
| `node --import tsx tools/i18n/check-page-copy.mjs` | 5 trang × 10 ngôn ngữ khớp tiếng Anh |

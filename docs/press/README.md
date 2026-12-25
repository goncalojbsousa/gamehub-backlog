# Bộ tài liệu báo chí Game9K (press kit)

Trang công khai: **https://game9k.com/press** (`src/app/press/`). Làm ngày 20/12/2026, **chờ chủ dự án duyệt câu chữ** trước khi gộp main.

Bộ này là phần công khai. Pitch deck và white paper là tài liệu riêng, không để ở đây. Không đưa số liệu kinh doanh nội bộ hay doanh thu vào bộ này.

## Có gì trong bộ

| Phần | File | Ghi chú |
| --- | --- | --- |
| Trang /press | `src/app/press/` | Thông tin nhanh, logo và Chip, ảnh chụp, đoạn giới thiệu, thông cáo, quy định thương hiệu, liên hệ. Chữ giao diện đủ 12 ngôn ngữ (`copy.ts`, `copy-locales/`); chữ dài có tiếng Việt và tiếng Anh. |
| Đoạn giới thiệu 50, 100, 250 chữ | `boilerplate.vi.md`, `boilerplate.en.md` | Trang đọc thẳng từ file này. |
| Thông cáo ra mắt (mẫu) | `launch-release.vi.md`, `launch-release.en.md` | Trang đọc thẳng từ file này. |
| Logo, biểu tượng | `public/press/game9k-logo-light.*`, `game9k-logo-dark.*`, `game9k-icon.*` | Chép **nguyên** từ `docs/brand/live/` (logo A "Huy hiệu", duyệt 18/12/2026). PNG nền trong suốt, rộng 1600 px (icon 512 px). |
| Linh vật Chip | `public/press/chip-wave.*`, `chip-point.*`, `chip-cheer.*` | Chép nguyên từ `public/brand/chip-fox/`. PNG 1024 px. |
| Ảnh chụp màn hình | `public/press/screenshots/<trang>-desktop.webp` (1440×900), `<trang>-phone.webp` (390×844) | Ảnh thật của game9k.com, chụp 20/12/2026, khách chưa đăng nhập, tiếng Việt. Trang: `home` (/), `play` (/play), `game` (/play/g9k-snow-plow), `journey` (/journey, Hành trình Hệ Mặt Trời), `studio` (/studio). |
| Văn bản cho người đọc | `public/press/texts/*.txt` | Sinh từ các file `.md` ở đây: ô chờ điền đã thay bằng chữ trung tính, `{games}` thành "1.970" (vi) hoặc "1,970" (en). |
| Trọn bộ | `public/press/game9k-press-kit.zip` (khoảng 1 MB) | Mọi file trong `public/press/`. Cỡ file ghi ở `src/app/press/kit-meta.json`. |
| Ảnh chụp trang /press | `anh/press-1440x900.png`, `anh/press-390x844.png` | Để chủ dự án duyệt giao diện. |

Cả thư mục `public/press/` nặng khoảng 2,1 MB; test chặn ở 4 MB.

## Bảng thông tin kèm nguồn

Chỉ công khai số đã đo. Trên trang, số game được tính lại mỗi lần dựng trang (mỗi lần deploy) từ danh mục trong mã nguồn, và trang ghi ngày dựng. Test báo đỏ nếu danh mục tụt dưới 1.970, để chủ dự án quyết lại con số.

| Thông tin | Giá trị | Nguồn | Ngày đo |
| --- | --- | --- | --- |
| Kho game (con số công bố) | **hơn 1.970 game** / **over 1,970 games** (các ngôn ngữ khác dịch tương đương) | Chủ dự án chốt cách ghi ngày 20/12/2026. Số đếm: **1.975** = `openPlayComboGames.length` (`src/data/playcombo-games.ts`: 2.177 game nguồn trừ game `isRemovedGame`; gồm 1.956 game đối tác và 19 game tự làm). Khớp Supabase: `GameCuration` có 667 `SHELF` + 1.308 `TRIAL` = 1.975. Con số công bố là hằng số cố định `PUBLISHED_GAMES = 1970` ở **một chỗ duy nhất**, `src/lib/press/game-count.ts` (`libraryFloor()`): kho có vượt 1.980 thì vẫn ghi "hơn 1.970" (chủ dự án chốt lại 22/12/2026), chỉ chủ dự án đổi; trang, `texts/*.txt` và thông cáo đều lấy từ đó (ô `{games}` trong các file `.md`). Không dùng 339 (số game đang hiện trên /play), "hơn 1.500" hay "305 chọn từ 20.000". | 20/12/2026 |
| Game do Game9K tự làm, đang trên kệ | **14** | `ownGames` (19 game, `src/data/own-games.ts`) trừ 5 game đã cho nghỉ (`RETIRED_OWN_GAMES`). | 20/12/2026 |
| Ngôn ngữ giao diện | **12** | `locales` trong `src/constants/locales.ts`: vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it. | 20/12/2026 |
| Chặng Hành trình Hệ Mặt Trời | **10** | `docs/quy-tac/03-hanh-trinh-va-thien-van.md`; trang /journey ("Chặng 1/10"). | 20/12/2026 |
| Giá cho người chơi | Miễn phí | `/support`: "Mọi game trên Game9K đều chơi miễn phí"; `/about`: "Hiện chưa thu tiền người chơi". | 20/12/2026 |
| Slogan, sứ mệnh | "Một thế giới trong tim hay trong đầu"; "Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau." | `docs/quy-tac/01-san-pham.md` (P9, sứ mệnh 17/12/2026); khoá `j3.motto`, `manifesto.mission`. | |
| Linh vật | Chip, chú cáo hoa tiêu | `docs/quy-tac/01-san-pham.md` (P12, P15), `docs/nghiep-vu/41-linh-vat-cao-chip.md`. | |
| Email liên hệ hiện có | admin@game9k.com | Đã có trên /about, /privacy, /terms, /roadmap. Dùng tạm cho báo chí tới khi có đầu mối riêng. | |

Không đưa lên trang: số người dùng, lượt chơi, doanh thu, đối tác, nhà đầu tư, giải thưởng. Chưa có số đã đo và được phép công khai.

## Ô chờ chủ dự án điền

Ô viết `[chủ dự án điền]` hoặc `[chủ dự án điền: mô tả]`. **Chữ này không bao giờ ra ngoài**: trên trang, ô giữa câu thành "(đang cập nhật)" / "(to be announced)", đoạn chỉ có ô thành một dòng trung tính, dòng nơi và ngày phát hành (in đậm) được bỏ hẳn. Máy chủ xoá chữ trong ô trước khi gửi trang, nên mã nguồn trang cũng không có. Test: `tests/player/press-kit.test.ts`.

| Ô | Ở đâu | Trên trang hiện |
| --- | --- | --- |
| Ngày ra mắt | `src/app/press/facts.ts` → `launched` | "Đang cập nhật" |
| Trụ sở | `facts.ts` → `headquarters` | "Đang cập nhật" |
| Người sáng lập (họ tên, chức danh) | `facts.ts` → `founder` | "Đang cập nhật" |
| Người phát ngôn báo chí | `facts.ts` → `pressContactName` | Không hiện dòng tên |
| Email báo chí | `facts.ts` → `pressEmail` | Câu "Đầu mối báo chí đang được cập nhật…" và nút gửi tới admin@game9k.com |
| Nơi và ngày phát hành thông cáo | đầu `launch-release.vi.md`, `launch-release.en.md` | Bỏ hẳn dòng này |
| Câu trích dẫn của nhà sáng lập | mục "Lời nhà sáng lập" / "From the founder" | "Phần này sẽ có trong bản phát hành chính thức." |
| Liên hệ báo chí trong thông cáo | mục cuối của hai file thông cáo | "Phần này sẽ có trong bản phát hành chính thức." |

Không tự đặt các giá trị này. Không ghi email nào chưa có trên trang.

## Cập nhật bộ press kit

1. **Sửa câu chữ:** sửa file `.md` ở đây. Số kho game luôn viết `{games}`, không gõ số (test chặn) (đoạn giới thiệu giữ trong ±15% số chữ của mục; test kiểm tra). Chữ giao diện của trang: `src/app/press/copy.ts` (vi, en) và `copy-locales/` (10 ngôn ngữ), rồi chạy `node --import tsx tools/i18n/check-page-copy.mjs press`.
2. **Điền ô của chủ dự án:** thay `[chủ dự án điền]` trong `facts.ts` hoặc trong file `.md`.
3. **Chụp lại ảnh màn hình** (khi giao diện đổi nhiều):
   ```bash
   node tools/press/shoot-live.cjs /tmp/press-shots        # game9k.com thật, 2 cỡ
   ```
   Xem từng ảnh, rồi sửa `SHOTS_TAKEN` trong `src/app/press/files.ts`.
4. **Dựng lại file tải về** (sau bước 1, 2 hoặc 3):
   ```bash
   node --import tsx tools/press/build-kit.mjs [/tmp/press-shots]
   ```
   Lệnh chép logo và Chip từ bản đã duyệt, xuất PNG, đổi ảnh chụp sang webp, sinh `texts/*.txt`, đóng zip và ghi cỡ zip vào `kit-meta.json`. Test báo đỏ nếu `texts/` hay `kit-meta.json` cũ hơn file nguồn.
5. **Logo mới được duyệt:** cập nhật `docs/brand/live/` trước (`tools/brand/logo-a.cjs`), rồi chạy bước 4. Không vẽ logo riêng cho bộ này.
6. **Sửa bảng nguồn ở trên** với số và ngày đo mới.
7. Chạy `npm run test:player`, `npm run build`, `npm run perf:budget` (/press ≤ 170 kB).

## Ghi chú

- Ảnh chụp có ảnh bìa game của nhà phát hành khác; trang ghi rõ ảnh bìa thuộc nhà phát hành từng game.
- Trang tĩnh, không script ngoài, không đo người xem. Ảnh tải lười (`next/image`).
- Đường dẫn và tên file tiếng Anh, chữ thường (skill `game9k-english-urls`); từ mới đã thêm vào `tests/player/english-urls.test.ts`.

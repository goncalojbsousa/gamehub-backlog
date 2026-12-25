# Studio và Launchpad: trước và sau khi làm lại giao diện (17/12/2026)

Ảnh chụp cả trang, bản build chạy local, dữ liệu mẫu (không phải số liệu thật; dữ liệu mẫu không nằm trong trang).
Mỗi màn có 6 ảnh: `-phone` 390×844, `-mid` 720×900, `-desktop` 1440×900, thêm `-dark` cho bản tối.

| Tên ảnh | Trang |
| --- | --- |
| `launchpad`, `launchpad-empty` | `/launchpad` có kế hoạch / chưa có kế hoạch |
| `round` | `/launchpad/[id]`, một kế hoạch phiên bản đang làm |
| `studio` | `/studio` đã đăng nhập, một studio có 3 game |
| `studio-out` | `/studio` chưa đăng nhập (chỉ có ảnh sau: ảnh trước bị chụp nhầm trạng thái đăng nhập nên đã bỏ) |
| `stlaunchpad` | `/studio/launchpad` |
| `submit` | `/studio/submit` |
| `stats` | `/studio/games/[slug]` |
| `rules`, `terms` | `/studio/rules`, `/studio/terms` |

Bộ thành phần dùng chung: `src/components/studio-ui/` (dải màu, hero, thẻ, nút 44px, nhãn trạng thái, thanh tiến độ, các bước, icon nét lucide). Màu ở `--sui-*` trong `src/app/globals.css`.

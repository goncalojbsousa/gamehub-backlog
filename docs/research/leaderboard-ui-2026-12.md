# Bảng xếp hạng kiểu game: nguồn tham khảo (21/12/2026)

Yêu cầu của chủ dự án: /leaderboard "đẹp hơn", theo hai hình chụp từ một video YouTube về làm UI game (màn thắng và bảng TOP 5: nền tím, dải chéo hồng, chấm halftone, chữ đậm nén nghiêng vàng viền đen, thanh tối góc cắt, ô hạng vuông, nhãn điểm vàng, nút nghiêng viền dày).

## Đã xem (tìm trên GitHub ngày 21/12/2026)

| Dự án | Sao | Giấy phép | Lấy gì |
| --- | --- | --- | --- |
| [nostalgic-css/NES.css](https://github.com/nostalgic-css/NES.css) | ~21,9k | MIT | Ý tưởng viền dày tối và bóng đổ cứng (không mờ) để khối trông như "đồ chơi". Không chép mã. |
| [RonenNess/RPGUI](https://github.com/RonenNess/RPGUI) | ~1k | zlib (README; GitHub ghi NOASSERTION) | Cách dựng khung UI game chỉ bằng CSS, không ảnh. Không chép mã. |
| [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | ~24k | MIT | Mẫu "hiện dần lệch nhịp" (stagger) và lấp lánh; làm lại bằng vài keyframe CSS, không thêm thư viện. |
| [trophyso/ui](https://github.com/trophyso/ui) | ~170 | MIT | Bộ thành phần gamification (shadcn): bảng xếp hạng có hàng của mình nổi bật, huy hiệu. Tham khảo bố cục, không chép mã. |
| [FormidableLabs/react-game-kit](https://github.com/FormidableLabs/react-game-kit) | ~4,6k | MIT | Không có bảng xếp hạng; loại. |
| [catdad/canvas-confetti](https://github.com/catdad/canvas-confetti) | ~12,9k | ISC | Loại: thêm JS và canvas cho một hiệu ứng trang trí. Dùng vài mẩu giấy CSS đứng yên. |
| Kenney UI Pack ([kenney.nl](https://kenney.nl/assets/ui-pack)) | — | CC0 | Bảng màu và cách bo góc của nút game; không cần tải ảnh vì mọi hình khối vẽ bằng CSS/SVG. |
| [Barlow](https://github.com/jpt/barlow) (gói npm `@fontsource/barlow-condensed`) | — | **OFL 1.1** | Phông **Barlow Condensed ExtraBold Italic**, dùng thật (xem dưới). |

Không dùng tài sản của game thương hiệu nào; không dùng chữ của các game đó. Game9K nói "điểm, kỷ lục, hạng".

## Phông chữ

- Barlow Condensed 800 Italic, OFL 1.1, giấy phép ở `src/components/leaderboard/fonts/OFL.txt`.
- Gộp 3 phần latin, latin-ext, vietnamese của fontsource bằng `pyftmerge`, rồi cắt còn Latin, Latin-1, Latin Extended-A, tiếng Việt và vài dấu câu bằng `pyftsubset`: **27,5 kB** woff2, tự host qua `next/font/local`, chỉ trang /leaderboard tải.
- Chữ Trung, Nhật, Hàn, Ả Rập, Hindi, Kirin dùng phông đậm của máy (đã chụp tiếng Nhật để kiểm).

## Làm gì với dữ liệu có thật

Trang chỉ có: tên game, ảnh, số người chơi hôm nay, chiều điểm (cao/thấp hơn là giỏi), top 3 hôm nay (hạng, điểm, tên công khai hoặc "Phi hành gia #tag"). Không có ảnh người chơi, không có cấp bậc trên bảng này, và trang dựng sẵn mỗi 5 phút nên không biết người xem là ai. Vì vậy:

- Ảnh đại diện vuông là **chữ cái đầu** trên ô màu (màu cố định theo tên), không phải ảnh.
- "Dòng của mình nổi bật" nằm ở bảng của từng game (trang chơi, `board-panel.tsx`): dòng `lb-me` màu xanh Chip có viền sáng. Bảng đó cũng đổi sang thanh chéo cùng kiểu.
- Không thêm số liệu mới, không thêm cấp bậc.

## Ảnh

`docs/design/leaderboard-2026-12/`: `truoc-*` (trước), `sau-*` (sau), cùng dữ liệu mẫu (`G9K_LB_DEMO=1`, chỉ cho máy chụp, không bao giờ bật trên Vercel).

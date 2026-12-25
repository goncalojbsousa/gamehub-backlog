# Tự làm game `/playground`

Ngày: 16/12/2026. Chủ dự án yêu cầu làm rõ Sân chơi dùng để làm gì. Trang cũ trình diễn 5 tiêu chí duyệt game, người chơi không dùng được và vẫn hiện game bài đã gỡ. Trang mới trả lời một câu: **nơi người chơi tự làm game nhỏ, và studio thử game trước khi gửi**.

| Công cụ | Cho ai | Học từ |
|---|---|---|
| `/playground/box-puzzle` Vẽ màn đẩy hộp | Người chơi | PuzzleScript (MIT): vẽ theo ô, chia sẻ bằng link |
| `/playground/memory-cards` Bộ lật thẻ của tôi | Người chơi, gia đình | Bitsy (MIT): chọn hình là có game |
| `/playground/test-game` Thử game trước khi gửi | Studio | Poki Inspector: khung máy, nhật ký SDK, danh sách tự kiểm tra |

Không chép mã của các dự án trên.

## Quy tắc

- **Cả màn chơi nằm trong link** (`?m=`, `?e=`), không lưu trên máy chủ. Link chỉ chứa ô tường, hộp, hình có sẵn và số bước; không có chữ tự do nên không cần kiểm duyệt.
- **Phải tự giải được mới chia sẻ được**, nên màn nào gửi từ trang này cũng có lời giải.
- `t=` là số bước của người gửi, ai cũng sửa được trong link. Vì vậy không cộng XP và không có bảng xếp hạng.
- Công cụ thử game không đọc link game từ địa chỉ trang: chỉ mở link do người dùng tự dán.
- Trang giới thiệu công cụ mã nguồn mở bên ngoài (PuzzleScript, Bitsy, microStudio, KAPLAY, GDevelop) cho người muốn làm game thật, rồi dẫn về cổng studio.

Mã: `src/lib/playground/`, `src/app/playground/`, test `tests/player/playground.test.ts`.

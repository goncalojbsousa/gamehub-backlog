# Nhóm gia đình `/family`

Ngày: 16/12/2026. Phục vụ ba điều chủ dự án muốn Game9K làm tốt hơn cổng game khác: cha mẹ yên tâm, cha mẹ chơi cùng con, cha mẹ gửi game cho con. Một migration: `20261217140000_family_groups`.

## Vai trò

| Ai | Làm được gì |
|---|---|
| Chủ nhóm | Đặt hoặc bỏ vai **ba mẹ** cho người từ 18 tuổi (theo năm sinh trong tài khoản), kể cả chính mình. **Mời một thành viên ra khỏi nhóm** (cả nhóm bạn lẫn nhóm gia đình, từ 23/12/2026) |
| Ba mẹ | Với con đã bật “Cho ba mẹ đồng hành”: xem phút chơi hôm nay theo từng game, tổng 7 ngày, đặt tối đa 30, 60, 90, 120 hoặc 180 phút mỗi ngày |
| Người dưới 18 tuổi | Tự bật hoặc tắt “Cho ba mẹ đồng hành”. Mặc định tắt |
| Mọi thành viên | Gửi game cho nhau, con cũng gửi được cho ba mẹ |

## Quy tắc

- **Con phải tự bật.** Người lạ dụ trẻ vào một nhóm “gia đình” không thấy gì. Khi con tắt, ba mẹ thấy là đã tắt và giới hạn của ba mẹ ngừng áp dụng; giới hạn theo luật (60 phút mỗi game, 180 phút mỗi ngày) vẫn giữ.
- Giới hạn của ba mẹ chỉ **ngắn hơn** luật. Ở nhiều nhóm thì lấy số nhỏ nhất. Máy nhớ giới hạn gần nhất nên khi mất mạng vẫn áp dụng.
- Thành viên khác (cô, bác, bạn) không thấy ai dưới 18 tuổi và không thấy giờ chơi.
- **Gửi trực tiếp:** nút “Chia sẻ” của game → chọn người nhà → game hiện ở trang chủ người nhận. Kèm 1 trong 4 câu có sẵn, không có chữ tự do. Tối đa 20 game mỗi người mỗi ngày. Không gửi được game có nhãn tuổi cao hơn tuổi người nhận; người chưa khai năm sinh thì không nhận được game 18+.
- **Gửi gián tiếp:** link Zalo, Messenger hoặc sao chép, người nhận không cần tài khoản.
- **Mời ra khỏi nhóm:** chỉ chủ nhóm, trong “Cài đặt hành tinh”, có hộp hỏi lại. Người đó không xem được nhóm nữa; khoảnh khắc và game đã gửi trong nhóm bị xoá theo, lượt chơi và XP riêng giữ nguyên. Mã mời đang sống bị huỷ cùng lúc để người đó không vào lại bằng mã cũ. Không thông báo cho người được mời ra, không ghi vào nhật ký nhóm. Phó nhóm không mời ra được ai; chủ nhóm muốn đi thì dùng “Rời nhóm”. API: `DELETE /api/friends/{id}/members/{playerId}`.
- Người gửi thấy “Đã chơi” khi người nhận mở game sau lúc gửi.

Mã: `src/lib/friends/family.ts`, `src/app/family/`, `src/components/home/family-inbox.tsx`, `src/components/share/send-to-family.tsx`. Test: `tools/db-test/family_groups.test.sql`, `tests/player/age.test.ts`.

# 28 · Chiến dịch "Bốn tín hiệu" (21/12/2026 → 17/01/2027)

> Chủ dự án duyệt 17/12/2026. Code: `src/lib/four-signals/*`, `src/components/four-signals/*`, trang `/events/bon-tin-hieu`, API `/api/four-signals`. Dữ liệu: migration `20270107090000_four_signals`. Test: `tests/player/four-signals.test.ts`, `tools/db-test/four_signals.test.sql`.

## 1. Câu chuyện

Đêm Đông chí, Chíp bắt được một tín hiệu lạ từ vũ trụ gồm 4 mảnh. Mỗi tuần nhóm giải mã một mảnh, tức một chữ:

| Chương | Ngày (giờ VN) | Chữ | Tên hoạt động |
| --- | --- | --- | --- |
| 1 | 21–27/12 (Đông chí, Noel) | **Sinh tồn** | Giữ lửa qua đêm dài nhất |
| 2 | 28/12–03/01 (giao thừa, cận nhật) | **Mở rộng** | Mở thêm điều mới |
| 3 | 04–10/01 | **Chuỗi nghi ngờ** | Chuỗi kiểm chứng |
| 4 | 11–17/01 | **Bùng nổ công nghệ** | Phòng thí nghiệm quỹ đạo (Tuần lễ Ba Vật Thể) |

Trên trang, 4 chữ nằm ở 4 góc, nối nét đứt vào dấu "?" ở giữa; chữ chưa giải mã thì mờ, có ổ khoá và **không lộ chữ**. Ngày **14/01** dấu "?" sáng lên thành câu hỏi: *"Vũ trụ rộng thế, sao chưa ai gọi mình?"* (nghịch lý Fermi, Enrico Fermi 1950), kèm liên kết tới ô trả lời trên trang Tuần lễ Ba Vật Thể.

Khẩu hiệu: **"Khoa học thật, không bịa"**. Bốn chữ giữ nguyên tiếng Việt ở mọi ngôn ngữ (chúng là "tín hiệu"); tên hoạt động được dịch.

## 2. Luật cứng

- **Không nhắc** tên phim, truyện, tác giả, nền tảng phát hành hay thuật ngữ riêng của truyện ở bất kỳ đâu (mã, chữ, ảnh, meta, i18n). Danh sách đầy đủ và bản quét nằm trong `tests/player/four-signals.test.ts` (test "never names"). Tên hoạt động chương 3 và 4 được chọn để không dịch sát thuật ngữ của truyện ở ngôn ngữ nào.
- **Miễn phí.** Phần thưởng chỉ là huy hiệu và đồ trang trí; ai làm đủ cũng đạt; không có gì ngẫu nhiên; không phạt; không mất gì. Test quét mọi chữ của chiến dịch để chặn các từ về thưởng hiện vật, bốc thăm, đặt cửa (danh sách trong `tests/player/four-signals.test.ts`, test "only badges and decorations").
- **Giọng vui, tò mò, hợp gia đình.** Không từ ngữ bạo lực, không coi văn minh khác là mối nguy, không nhóm đấu nhóm, không bảng xếp hạng (test quét cả các từ này).
- **Trẻ em không phải thức khuya.** Hẹn giờ Đông chí và cận nhật là phần thêm (huy hiệu "Tôi đã ở đó" sẵn có ở `/events/sky/...`). Không chương nào cần có mặt đúng giờ. Giới hạn giờ chơi dưới 18 tuổi giữ nguyên; chiến dịch không gửi thông báo.
- **Không bịa số liệu** (mục 5).

## 3. Luật từng chương

Một "con tàu" là một nhóm (bạn bè hoặc gia đình) hoặc một người chơi lẻ. Người chơi có chữ khi **tàu của riêng họ hoặc bất kỳ nhóm nào họ ở** đã giải mã chữ đó. Người chơi lẻ vẫn xem, góp lửa cho riêng mình và được mời lập nhóm.

**Chương 1 · Sinh tồn.** Mỗi lượt chơi game bất kỳ (kể cả game sự kiện Giáng Sinh) là một đốm lửa, **tối đa 3 đốm một người một ngày** giờ VN, chỉ tính 21–27/12 (`PlayerDay.rounds`). Cần **10 đốm × số người được tính** (nhóm tính 2..6 người như mục tiêu chặng; người lẻ 1). Ví dụ: 2 người chơi 3 lượt trong 4 ngày là đủ. Cơ sở dữ liệu kiểm lại số đốm khi ghi.

**Chương 2 · Mở rộng.** Mỗi điều sau là một bước, chỉ tính 28/12–03/01:
- mỗi thành viên **thử một game chưa từng chơi** (lượt đầu tiên của game đó) **hoặc mở một chặng** trên tàu riêng: 1 bước mỗi người;
- Trái Đất của nhóm **mở thêm ít nhất một mục/menu** (so với số mục đã mở trước 28/12, lưu ở `FourSignalsEarthBase`): 1 bước;
- tàu nhóm **hoàn thành một chặng**: 1 bước;
- **có thêm một bạn mới đã vào nhóm** (tính theo `joinedAt`, không tính người tạo nhóm): 1 bước, **tối đa 1 lần mỗi nhóm**, mời bao nhiêu cũng không thêm.

Cần: người lẻ 1 bước; nhóm 2 bước (nhóm tính 2 người) hoặc 3 bước. Chỉ mời người thì không bao giờ đủ với nhóm 3 người trở lên.

> Khác với bản duyệt: bản duyệt ghi "mỗi thành viên mở 1 chặng hoặc menu mới". Một chặng cần 1 500 XP mỗi người (khoảng 25 ngày ở mức 60 XP/ngày), nên trong một tuần gần như không ai mở được chặng; menu thì là của cả nhóm. Vì vậy thêm "thử một game chưa từng chơi" cho từng người và tính theo số bước chứ không bắt mọi thành viên, để nhóm có người ít chơi vẫn đạt. PM xem lại.

**Chương 3 · Chuỗi kiểm chứng.** Mỗi ngày 04–10/01 Chíp nhận 3 "tin" về vũ trụ, 1 tin sai. Mỗi thành viên chọn tin sai, rồi xem lời giải kèm nguồn và gợi ý tự kiểm bằng toạ độ thật trên trang Hệ Mặt Trời. Bộ câu của một ngày mở từ 00:00 ngày đó (đồng hồ cơ sở dữ liệu) và mở tới hết 10/01, nên ai lỡ một ngày vẫn làm bù được. Một câu trả lời mỗi người mỗi ngày, không sửa. **Đáp án chỉ trả về sau khi đã chọn.** Nhóm giải mã khi các thành viên **cộng lại tham gia đủ 5/7 ngày**, đúng hay sai đều tính (cơ sở dữ liệu kiểm lại). Ngân hàng câu: mục 6.

**Chương 4 · Bùng nổ công nghệ.** Do phiên "Tuần lễ Ba Vật Thể" làm (nhánh `claude/three-body-week`): trang `/events/tuan-le-ba-vat-the`, phòng thí nghiệm `/journey/system/lab`, huy hiệu "Nhà quỹ đạo". Chữ 4 giải mã khi người chơi có huy hiệu đó; nhóm có chữ 4 khi một thành viên có. Huy hiệu đọc qua **một hàm duy nhất** `hasOrbitBadge` trong `src/lib/four-signals/orbit-badge.ts` (khoá `ORBIT_BADGE_ID = 'orbitKeeper'`, cờ `ORBIT_BADGE_READY`). Chưa gắn thì trang ghi "Đang chuẩn bị", không chữ nào được ghi, test chương 4 bị skip kèm lý do.

**Kết thúc.** Đủ 4 chữ: huy hiệu **"Giải mã Bốn tín hiệu"** (`fourSignals` trong `src/lib/player/badges.ts`, tính lại từ dữ liệu mỗi lần đọc) và **chảo ăng-ten 📡** trên Trái Đất của nhóm có đủ 4 chữ. Khi chiến dịch kết thúc (hoặc ai đủ 4 chữ sớm), Chíp hé lộ **"Tín hiệu tiếp theo: đêm Mùng 1 Tết"**: nhật thực hình khuyên 22:59 ngày 06/02/2027 giờ VN (Việt Nam không thấy), trỏ sang sự kiện Tết `/events/lunar-new-year-2027` và trang hẹn giờ của nhật thực.

Chữ đã giải mã không bao giờ mất. Dữ liệu của mỗi chương chỉ lấy trong tuần của chương đó; dòng giải mã vẫn ghi được tới hết 31/01/2027 (người vào muộn vẫn thấy chữ của mình).

## 4. Giao diện

- `/events/bon-tin-hieu`: sơ đồ 4 chữ + "?", tiến độ của từng nhóm và của riêng mình theo chương, chương đang chạy đứng đầu trên điện thoại, chương sau khoá kèm giờ mở, hẹn giờ trên trời (không bắt buộc), nguồn số liệu. Trên máy tính: cột trái (sơ đồ, tiến độ, hẹn giờ) dính khi cuộn, cột phải là các chương.
- Băng chiến dịch ở trang chủ (dưới lưới game đầu tiên) và `/events`, từ 18/12 tới 17/01.
- Thẻ trên trang nhóm (chỉ thành viên): sơ đồ nhỏ, số của tuần này, chảo ăng-ten khi đủ.
- Thẻ chia sẻ mỗi chữ đã giải mã: loại link `SIGNAL` (`score` = số chương) qua `/api/share` và `/s/[code]`; ảnh chỉ sáng chữ được chia sẻ, chữ khác là dấu chấm. Không bao giờ có tên thật.
- 12 ngôn ngữ (bộ chữ `signals.*`, `badge.fourSignals.*`, nguồn ở `tools/i18n/batches/four-signals.py`).

## 5. Lịch và nguồn số liệu

| Mốc | Giờ VN | Nguồn |
| --- | --- | --- |
| Đông chí | 22/12/2026 03:51 (±5 phút) | `computeEvents` (`src/lib/astro`, phần tử JPL); USNO: 21/12 20:50 UTC |
| Trái Đất cận nhật | 03/01/2027 06:36 (±240 phút) | `computeEvents`; mô hình Kepler lệch vài giờ so với giá trị công bố (tài liệu 23 mục 18) |
| Mưa sao băng Quadrantids | đỉnh **khoảng 3–4/1** (không ghi giờ) | Lịch mưa sao băng IMO |
| Dấu "?" thành câu hỏi | 14/01/2027 | Lịch chiến dịch |
| Nhật thực hình khuyên (Tết) | 06/02/2027 22:59 | Bảng NASA GSFC (Espenak) trong `src/lib/astro/eclipses.ts` |

Trục Trái Đất nghiêng 23,44° (giá trị IAU, cũng có trong `FACTS` của `src/lib/journey/ephemeris.ts`). Test kiểm các giờ trên lấy đúng từ `computeEvents`.

## 6. Ngân hàng câu hỏi chương 3

(Đợt B.)

## 7. Dữ liệu (một migration)

`20270107090000_four_signals`:
- `FourSignalsDecode`: một dòng mỗi tàu mỗi chương; `decodedAt` luôn là `now()` của cơ sở dữ liệu; không ghi được trước khi chương mở hay sau 31/01/2027; không sửa. Chương 1 và 3 được cơ sở dữ liệu kiểm lại điều kiện.
- `FourSignalsEarthBase`: số mục Trái Đất đã mở trước 28/12 (đổi được tới 27/12, từ 28/12 chỉ ghi lần đầu, đóng từ 04/01).
- `FourSignalsAnswer`: một câu trả lời mỗi người mỗi ngày 04–10/01, không trước ngày của nó, đóng khi hết 10/01, không sửa. Không lưu điểm đúng sai.
- `ShareLink.kind` thêm `SIGNAL`. Danh sách loại được đọc từ ràng buộc đang có rồi thêm vào, nên migration khác thêm loại cùng lúc không bị mất.
- Lịch nằm trong một hàm `app_private.four_signals_start(n)`; test SQL dời lịch quanh hôm nay trong giao dịch rồi hoàn lại.
- RLS bật, không cấp quyền cho `anon`. Không xoá bảng hay cột. Khoá ngoại tới `Player`/`FriendGroup` chỉ ở SQL (model Prisma dùng chung không đổi).
- Thử trên PGlite (`npm run test:db`). **PM áp Supabase.**

## 8. Kiểm thử bằng giờ giả

Chỉ khi máy chủ chạy với `G9K_TEST_CLOCK=1` (không bao giờ đặt trên Vercel): `?at=<giờ ISO>` đổi đồng hồ của trang và API, `?demo=<0..4>` hiện tiến độ mẫu để chụp ảnh. Khi đó không ghi gì vào cơ sở dữ liệu. Trên production hai tham số này bị bỏ qua.

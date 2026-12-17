# 27 · Phòng thí nghiệm quỹ đạo

> Brief chủ dự án duyệt 17/12/2026, thay cho bản "tuần lễ riêng 11–17/01" cùng ngày.
>
> - **Code:**
>   - vật lý: `src/lib/astro/three-body.ts`
>   - ánh sáng: `src/lib/astro/light-time.ts`
>   - cửa sổ huy hiệu: `src/lib/astro/orbit-lab-window.ts`
>   - máy chủ: `src/lib/astro/three-body-server.ts`
>   - thẻ chia sẻ: `src/lib/astro/orbit-copy.ts`, `src/app/s/[code]/orbit-image.tsx`
>   - giao diện: `src/components/three-body/*`
> - **Trang:** `/journey/system/lab`, `/friends/[id]/journey/system/lab`.
> - **API:** `/api/three-body/{run,light,week}`.
> - **Dữ liệu:** migration `20270107100000_orbit_lab`.
> - **Test:** `tests/player/orbit-lab.test.ts`, `tools/db-test/orbit_lab.test.sql`.

## 1. Đặt trong đâu

- Phòng thí nghiệm là **khoa học thật**, mở cả năm, đi từ trang Hệ Mặt Trời và trung tâm Hành trình.
- Từ **03 đến 10/01/2027** (giờ Việt Nam), nó là một phần của chương 3 **"Theo ngôi sao · 03/01"** trong chiến dịch **"Mùa Giáng Sinh"** (21/12/2026–10/01/2027, `/events/mua-giang-sinh`). Phiên four-signals làm chiến dịch; chiến dịch trỏ tới phòng thí nghiệm.
- Phòng thí nghiệm không có trang sự kiện riêng, không có thẻ riêng trên `/events`, không có cốt truyện bịa đặt và không ám chỉ phim hay truyện nào.
- Theo luật A6 (`docs/quy-tac/02`) và luật quảng cáo: phần này là khoa học thuần, không có lời nhắn tôn giáo. Chữ người chơi thấy không dùng "Lễ …", tên lễ, hay từ ngữ tôn giáo; nếu phòng thí nghiệm có nhắc tới chiến dịch thì chỉ dùng "Mùa Giáng Sinh" và "Theo ngôi sao · 03/01". Hiện phòng thí nghiệm không nhắc tên chiến dịch. Test chặn.
- Theo luật "Không nói quá" (`docs/quy-tac/01`): đây là học bằng mô hình, không nói là "góp sức cho nghiên cứu".

## 2. Luật

| # | Luật | Cách giữ |
| --- | --- | --- |
| 1 | Tên hiển thị **"Phòng thí nghiệm quỹ đạo"**. "Bài toán ba vật thể" chỉ được nhắc **một lần**, trong câu giải thích khoa học (`tb.lab.lead`) | Test: tiêu đề trang, metadata, thẻ chia sẻ không có "ba vật thể"; trong toàn bộ chữ tiếng Việt chỉ `tb.lab.lead` nhắc |
| 2 | Không tên tác phẩm, tác giả, nền tảng chiếu, nhân vật, thuật ngữ riêng của truyện; không cốt truyện bịa | Test quét mọi file của tính năng, chữ 12 ngôn ngữ, và toàn bộ `src/`, `prisma/`, `docs/nghiep-vu/`, `docs/quy-tac/`, `tools/i18n/`. Tiếng Trung, Nhật, Hàn chỉ dùng trọn thuật ngữ vật lý (三体问题, 三体問題, 삼체 문제) |
| 3 | Không phí, không giải thưởng vật chất, không may rủi, không cá cược | Phần thưởng duy nhất là huy hiệu "Nhà quỹ đạo", ai làm đủ 2 việc đều có. Code không dùng số ngẫu nhiên (test) |
| 4 | Vui, hợp cả gia đình (tối đa PEGI 12) | Không chữ xung đột; kết quả gọi là "bay ra xa", "chạm nhau" |
| 5 | Câu Chíp ngắn | Mỗi câu ≤ 20 chữ (test đếm) |

## 3. Nội dung

### 3.1 Ba hệ

| Hệ | Số liệu | Nguồn | Đã đơn giản hoá |
| --- | --- | --- | --- |
| Mặt Trời – Trái Đất – Mặt Trăng (mặc định) | Vị trí thật lúc mở trang. Vận tốc lấy từ cùng mô hình, đo cách nhau vài giờ. Khối lượng (M☉): 1; 3,003489·10⁻⁶; 3,694303·10⁻⁸ (tỉ lệ Trái Đất/Mặt Trăng 81,30). G = k² Gauss | Phần tử quỹ đạo NASA JPL (tài liệu 23, mục 9a); khối lượng IAU 2015 | Chỉ 3 thiên thể. "Trái Đất" của JPL là khối tâm Trái Đất–Mặt Trăng, nên code tách thành hai vật. Mặt Trăng lấy từ chuỗi rút gọn (~1°): sau 1 năm lệch pha khoảng 120° so với lịch thật, khoảng cách vẫn 359–417 nghìn km |
| Hệ sao gần nhất: Alpha Centauri A, B, Proxima | A 1,0788 M☉, B 0,9092 M☉, a = 23,3 AU, e = 0,5208, chu kỳ 79,91 năm. Proxima 0,1221 M☉, a ≈ 8 700 AU, e ≈ 0,50, chu kỳ ≈ 547 000 năm | Akeson và cộng sự 2021 (AJ 162:14); Kervella, Thévenin & Lovis 2017 (A&A 598:L7) | Cả ba trong một mặt phẳng. A và B bắt đầu lúc xa nhau nhất (khoảng 1995). Proxima bắt đầu ở điểm xa nhất (13 050 AU). Chạy 400 năm |
| Hình số 8 | G = m = 1; x₁ = (0,97000436; −0,24308753), x₂ = −x₁, x₃ = 0; v₃ = (−0,93240737; −0,86473146), v₁ = v₂ = −v₃/2; chu kỳ 6,32591398 | Moore 1993; Chenciner & Montgomery 2000; giá trị Simó | Đơn vị tự chọn. Chạy 3 vòng |

- **Người chơi làm gì:** kéo một vật (hoặc dùng nút ← ↑ ↓ →), đổi khối lượng, bấm Chạy / Tạm dừng / Thử lại / Về vị trí ban đầu.
  - Tốc độ: ×1, ×2, ×4.
  - Khung nhìn: "Cả hệ" hoặc "Quanh …".
- **Bắt đầu chạy:** ba vật được đưa về hệ khối tâm, nên đổi khối lượng hay kéo một vật không làm cả hệ trôi khỏi khung. Máy chủ nhận đúng các vật đó.
- **Kết quả:**
  - "Cả ba vẫn ở cùng nhau tới cuối". Không vật nào bay đi hay chạm nhau. Đường đi có thể gọn hoặc rối; Chíp mời người chơi tự nhìn, không gọi một quỹ đạo rối là "ổn định".
  - "Một vật bay ra xa".
  - "Hai vật chạm nhau".
  - "Dừng sớm" (quá 400 000 bước).
- **Trục X·Y·Z:** dùng lại của trang Hệ Mặt Trời (3D dùng `axesGroup`). Gốc toạ độ là khối tâm, có ghi trên hình.
- 2D (canvas) hiện ngay; three.js chỉ tải khi bấm "Xem 3D".

### 3.2 Tích phân số và sai số

- **Phương pháp:** Velocity Verlet, bậc 2, symplectic. Bước thích nghi: dt = 0,01 × thời gian rơi tự do ngắn nhất giữa hai vật. Không mạng, không số ngẫu nhiên. Trang, máy chủ và ảnh chia sẻ chạy cùng một code.
- **Đo ngày 17/12/2026:**

| Hệ | Số bước | Năng lượng lệch |
| --- | --- | --- |
| Hình số 8, 3 vòng | 6 600 | tối đa 5,3·10⁻⁶ (test đòi < 10⁻⁵; sau 1 chu kỳ các vật về chỗ cũ trong 2·10⁻³) |
| Mặt Trời–Trái Đất–Mặt Trăng, 1 năm | 8 500 | 2·10⁻¹¹ |
| Alpha Centauri, 400 năm | 3 606 | 2·10⁻⁶ |

- Mỗi khung hình tối đa 2 500 bước, để điện thoại tầm trung vẫn mượt.

### 3.3 Ánh sáng đi bao lâu

- **Cách tính:** thời gian = khoảng cách thật hôm nay (JPL) / 299 792,458 km/s.
- **Hiện ở ba chỗ:**
  - thẻ "Ánh sáng đi bao lâu" dưới phòng thí nghiệm;
  - dòng 📡 trên trung tâm Hành trình, ví dụ "Nhóm bạn đang ở Sao Hỏa: ánh sáng từ đó mất … mới tới Trái Đất". Tàu một người ghi "Tàu bạn". Ở Trái Đất thì ghi "ánh sáng Mặt Trời tới đây mất khoảng 8 phút";
  - từng ô hộ chiếu (💡).
- **Kiểm bằng test:**
  - Mặt Trời 8,1–8,25 phút giữa tháng 1;
  - Mặt Trăng 1,15–1,4 giây;
  - Sao Hỏa 2018–2033: ngắn nhất ~3,0–3,4 phút, dài nhất ~21,5–22,6 phút;
  - Sao Hải Vương ~4,2 giờ.

### 3.4 Huy hiệu "Nhà quỹ đạo" (03–10/01/2027)

| Mã | Việc | Bằng chứng DB đòi |
| --- | --- | --- |
| LAB | Chạy một quỹ đạo tới cuối (ổn định hay vỡ đều được) | Một `OrbitLabRun` của người chơi trong cửa sổ |
| LIGHT | Chạm một thiên thể trong thẻ "Ánh sáng đi bao lâu" | Không |

- Huy hiệu `orbitKeeper` có mốc 2, đếm từ `OrbitLabStep`. Hiện trong bảng huy hiệu từ 03/01/2027 và trên trang phòng thí nghiệm. Không cộng XP, không cho lợi thế.
- **Thẻ chia sẻ `ORBIT`:**
  - `score` là id của `OrbitLabRun`;
  - chỉ tạo khi người chơi bấm chia sẻ;
  - máy chủ chạy lại đúng lượt đó và vẽ đường đi;
  - chỉ hiện tên người dùng tự đặt, nếu không có thì "Bạn của bạn".

## 4. Dữ liệu (một migration: `20270107100000_orbit_lab`)

- **`OrbitLabRun`:** lượt chạy. Kết quả do máy chủ tự tính lại. `createdAt` luôn là `now()`. Tối đa 200 lượt/ngày/người. Không sửa được.
- **`OrbitLabStep`:** (người chơi, LAB|LIGHT).
  - Chỉ nhận trong `app_private.orbit_lab_window()` = [03/01/2027 00:00, 11/01/2027 00:00) giờ Việt Nam, tính theo `now()` của DB.
  - Bước LAB cần một lượt chạy trong cửa sổ.
  - Không sửa được.
- **`ShareLink.kind`:** thêm `ORBIT` bằng khối DO đọc ràng buộc đang có rồi thêm vào, **không** viết danh sách cứng. Nhờ vậy áp trước hay sau migration của chiến dịch (ví dụ `SIGNAL` hay kind khác) đều không mất kind nào. Ràng buộc `ShareLink_orbit_check`: `score` > 0, không có `gameSlug`.
- RLS bật, không cấp quyền cho `anon`/`authenticated`. Không xoá bảng hay cột nào. Đã thử trên PGlite (`npm run test:db`). **PM áp Supabase.**

## 5. Cho chiến dịch gọi (móc chương 3 "Theo ngôi sao · 03/01")

| Cần | Hàm | Ở đâu |
| --- | --- | --- |
| Người chơi có "Nhà quỹ đạo" | `hasOrbitKeeperBadge(playerId: string): Promise<boolean>`: đủ 2 dòng `OrbitLabStep` (LAB, LIGHT); trả false nếu migration chưa áp | `src/lib/astro/three-body-server.ts` |
| Nhiều người (thành viên nhóm) | `orbitKeeperBadgeHolders(playerIds: readonly string[]): Promise<Set<string>>` | cùng file |
| Đường dẫn | `/journey/system/lab` (nhóm: `/friends/[id]/journey/system/lab`) | |

Nhánh này **không** gộp nhánh four-signals, và đã bỏ file móc tạm `src/lib/four-signals/orbit-badge.ts`. PM nối hàm trên vào móc chương 3 khi gộp.

## 6. Còn mở

- **Khách gộp vào tài khoản:** lượt chạy và bước của khách chưa chuyển theo. Hẹn giờ thiên văn (`AstroPresence`) hiện cũng như vậy.
- **Mặt Trăng mô phỏng:** lệch pha dần so với lịch thật, như đã nói ở mục 3.1.

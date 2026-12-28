# 150 · Chip Khoan Lòng Đất (g9k-chip-drill)

Ngày 28/12/2026. Chủ dự án muốn đưa DOKI DELVE! (RUN.world) vào kho; không tìm thấy mã nguồn hay giấy phép công khai, nên chọn làm một game đào mỏ riêng. Không chép mã, hình, tên hay màn chơi của DOKI DELVE!.

## Vì sao làm game này

- Lý do chính: chủ dự án yêu cầu.
- Số liệu ngành đã ghi trong skill `game9k-own-game-quality`: nhóm Simulation chiếm 22,3% và Action 17,1% lượt chơi trên YouTube Playables (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/)).
- **Chưa có** số liệu riêng cho thể loại đào mỏ, và chưa đọc số liệu của Game9K. Điểm đèn xanh G **chưa chấm được**; cổng 1 coi như chưa qua, chủ dự án quyết.

## Luật chơi

- 7 cột, sâu 120 m, sáu tầng 20 m: đất, sét, cát kết, đá vôi, đá phiến, đá hoa cương. Độ sâu là của game, không phải tỉ lệ thật; thứ tự tầng ngoài đời mỗi nơi một khác.
- Đào tốn pin theo độ cứng, đi đường đã mở tốn 1. Trạm nghỉ mỗi 20 m: bán khoáng, sạc 40, nâng cấp mũi khoan, bình pin, túi (chỉ trong lượt).
- Hết pin hoặc tự dừng: khoáng chưa bán không tính.
- Điểm = xu bán khoáng + 5 × độ sâu + pin còn lại khi tới đáy. Cao hơn là tốt hơn.
- Ba hầm, bản đồ sinh từ số hạt cố định: không may rủi (file 02, A2), Thách bạn cùng hầm thì cùng bản đồ. Một lượt độc lập nên không cần `G9K.save`; kỷ lục giữ trên máy.

## Khoáng vật

Thạch anh, thạch cao, hematit, canxit, pirit, mica, vàng: mỗi loại một câu trong `locales/`. Đây là kiến thức phổ thông, **chưa được tiến sĩ kiểm chứng** (P7), nên chưa gắn nhãn "Đã kiểm chứng kiến thức".

## Còn lại

- Cổng 2: chưa so ảnh cạnh game đào mỏ hàng đầu trên Poki/CrazyGames.
- Cổng 4: đo trên điện thoại thật.
- Áp migration `20270307090000_own_game_chip_drill` lên Supabase sau khi chủ dự án duyệt.

## Chủ dự án duyệt (28/12/2026)

- Duyệt đưa lên kệ dù cổng 1 chưa chấm được điểm G và cổng 2 chưa so ảnh. Đây là ngoại lệ cho riêng game này, skill không đổi.
- Đồng ý áp migration `20270307090000_own_game_chip_drill` lên Supabase và merge.
- Kiểm chứng kiến thức khoáng vật (P7) làm sau; tới lúc đó game chưa gắn nhãn "Đã kiểm chứng kiến thức".

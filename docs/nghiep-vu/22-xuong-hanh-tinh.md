# 22 · Xưởng hành tinh (S9)

**Trang:** `/friends/[id]/planet` · **API:** `GET/PUT /api/friends/[id]/planet/world`
**Mã:** `src/lib/planet/unlocks.ts` (bảng mở khoá), `src/lib/planet/workshop.ts` (định dạng + kiểm tra),
`src/lib/planet/workshop-server.ts`, `src/features/pocket-world/ui/**`
**Migration:** `20261225090000_planet_workshop`

## Ý tưởng

Hành tinh của nhóm không đứng yên từ lúc sinh ra. Toàn bộ 3D Pocket World Terrarium (của chủ dự án)
được đưa vào: 24 công cụ, 4 góc máy, 4 chế độ giờ, xoay/phóng, 35 chủ đề, đổi tên, phát triển làng,
tham quan 30 giây, hệ toạ độ X·Y·Z và các hành tinh vũ trụ mới. Mọi thứ **hiện ra ngay từ đầu**, cái
chưa mở có 🔒 và "cần N XP nhóm" ngay cạnh. Bấm vào mục khoá: hiện nhóm đang có bao nhiêu XP, còn
thiếu bao nhiêu, gợi ý cả nhóm chơi game để góp XP, nút "Chơi game ngay" và "Mục tiêu tuần của nhóm".
Thanh tiến độ "Mở khoá toàn hành tinh: x/y" ở đầu trang.

## Luật mở khoá (một luật cho mọi nhóm)

- Nguồn XP: `FriendGroup.planetXp` = tổng XP các tuần của nhóm (mỗi bạn tối đa 60 XP/ngày, xem
  14-hanh-tinh-nhom.md). Con số này chỉ tăng, nên cái đã mở không bao giờ bị khoá lại.
- Một mục mở khi `planetXp ≥ xp` của mục. Không mua bằng tiền, không ngẫu nhiên, không quay thưởng.
- Theme hiện tại của nhóm (S1) luôn dùng được, không cần XP.
- Thứ tự từ dễ đến khó (trích): cây 100 · góc Quả cầu 100 · hoa 150 · nâng/hạ đất 200 · xoay & phóng 200 ·
  giờ trong ngày 250 · xoá 300 · cừu 400 · dân làng 500 · đổi tên 600 · nhà 700 · bộ chủ đề 800 ·
  phát triển làng 1.200 · tham quan 1.800 · núi 2.700 · hệ toạ độ 4.500 · ô hành tinh 1 5.000 ·
  hồ 6.500 · hải đăng 7.500 · cầu vồng 9.000 · sao băng 11.000 · Sao Thổ 15.000 · Sao Hải Vương 18.000 ·
  ô hành tinh 6 25.000 (mở toàn hành tinh).
- Chủ đề: 4 mùa → ngũ hành → 12 con giáp → lễ Tết → hệ Mặt Trời (đặc biệt, đắt nhất).
- Hành tinh vũ trụ: 6 ô, mỗi ô một mức XP; vành Vàng/Băng/Sao Thổ/12 con giáp mở riêng.
- **Xe ủi tuyết nhiều người** của bản gốc cần máy chủ WebSocket riêng nên chưa chép: hiện ở mức
  30.000 XP với nhãn "sắp có", không mở được kể cả khi đủ XP, không tính vào x/y.

## Quyền

- Thành viên nhóm: đặt đồ, đổi chủ đề, giờ, tên, thêm hành tinh vũ trụ. Lưu tự động sau 1,5 giây,
  chung cho cả nhóm.
- Người ngoài: chỉ xem (xoay, phóng, đổi góc nhìn) và chỉ với nhóm bạn đang hiện trên bản đồ 9K.
  Nhóm gia đình không bao giờ cho người ngoài xem. Nhóm khác: "không tìm thấy".

## Lưu thế giới

- Bản gốc đặt đồ có chút ngẫu nhiên, nên thế giới được lưu dưới dạng **danh sách thao tác**
  (công cụ + hướng trên hành tinh, hoặc "phát triển làng"), phát lại theo thứ tự khi mở trang,
  cùng tên, chủ đề, giờ. Tối đa 800 thao tác; đầy thì cần xoá bớt.
- Hành tinh vũ trụ lưu thành hàng riêng (`GroupSpacePlanet`, ô 1..6).
- Server kiểm tra lại **mọi** công cụ, theme, giờ, vành, ô trong bản gửi lên với XP hiện tại của
  nhóm; JSON tối đa 64 KiB. Hai bạn lưu cùng lúc: `rev` khác → 409, trang tải bản mới nhất.

## Máy yếu

`can-render-3d` sai (dưới 4 GB, dưới 4 nhân, tiết kiệm dữ liệu, không WebGL 2) hoặc mất WebGL:
hiện ảnh HD 2D của hành tinh và lộ trình mở khoá, không tải three.js. three.js chỉ tải động trên
trang này, không nằm trong lượt tải đầu của trang nào.

## Không có

Gemini / API key; máy chủ xe ủi tuyết nhiều người; nhật ký thay đổi (`GroupPlanetLog` giữ nguyên).

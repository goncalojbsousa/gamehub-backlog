# Đánh giá: CaptainKhanhGame có làm thành game cho Game9K được không?

Ngày 19/12/2026 · Repo `xuankhanh1612/CaptainKhanhGame`, commit `a6c12f1` (28/07/2026) · Bản chạy https://captain-khanh-game.vercel.app/ · Chỉ đánh giá, không sửa repo game.

**Kết luận: (c) chưa nên đưa lên, ở cả dạng game tự làm lẫn bản G9K.** Điểm đèn xanh **G ≈ 48/100** (cần ≥ 70). Nếu chủ dự án vẫn muốn giữ game này, đường hợp lý duy nhất là **(a) nộp như game studio qua `/studio/submit`** sau khi làm 9 việc ở mục 7 (khoảng 6–9 ngày công, cần máy Mac hoặc Windows cài Solar2D). Không nên làm bản G9K kiểu Clockwork: chi phí làm lại ảnh và build gần bằng làm game mới, mà G vẫn dưới ngưỡng.

Ba lý do chặn chính:

1. **Ảnh người thật trong game.** Nhân vật chính, các khuôn mặt ở menu và màn thua là ảnh chụp người thật cắt ghép (có cả người khác, không riêng chủ repo). Cần sự đồng ý của từng người, và trái phong cách hình ảnh nhất quán của cổng 2.
2. **Nguồn gốc và giấy phép chưa rõ.** Repo **không có file LICENSE**. Game gốc là **"Captain Rhino" của Big Deal Studio** (`com.bigdealstudio.captainrhino`, `build.settings`). Ảnh thực phẩm trên bản đồ màn, logo "Racing Cars" và 15 file âm thanh đều không ghi nguồn.
3. **Quá nặng: khoảng 23 MB tải đầu**, gấp khoảng 3 lần mức Poki khuyên (dưới 8 MB) và vượt ngưỡng 20 MB của CrazyGames trên điện thoại.

## Bảng cổng

| Cổng | Kết quả | Lý do chính |
| --- | --- | --- |
| 1 · Đèn xanh | **Trượt (G ≈ 48)** | Thể loại vật lý kéo-bắn có người chơi, nhưng kho đã nhiều game cùng kiểu. Phải làm lại phần lớn hình ảnh. |
| 2 · Giao diện | **Trượt** | Hình gốc (tê giác phi hành gia, poster cổ động) đẹp và có chất riêng, nhưng bị trộn với ảnh chụp người thật, ảnh thực phẩm kiểu stock và logo lạ. Toàn bộ chữ tiếng Anh. Hướng dẫn là popup chữ dài. |
| 3 · Luật cứng | **Trượt (sửa được, nhưng tốn công)** | Không LICENSE. Ảnh người thật. Nút mua "bản không quảng cáo $0.99". Poster "The Motherland will not forget you". Cùng tên miền còn có trang "Angry Bird", "NFT Khánh Game". |
| 4 · Kỹ thuật | **Trượt** | Khoảng 23 MB. Chưa gọi `g9k.js`. Muốn gọi thì phải sửa Lua rồi build lại bằng Solar2D. Nhúng iframe thì chạy được. |

## 1. Game là gì

- **Engine:** Solar2D (tên cũ Corona SDK), viết bằng Lua (`main.lua`, `script/*.lua`, khoảng 0,6 MB mã). Bản web là build HTML5 của Solar2D: `public/index.html`, `CaptainKhanhGame1.bin` (0,88 MB) và `CaptainKhanhGame1.data` (23,97 MB, chứa toàn bộ ảnh và tiếng). README chỉ có một dòng: "Cần cài solar2d mới chạy được game".
- **Nguồn gốc:** game di động "Captain Rhino", màn mở đầu ghi "BIGDEAL STUDIO PRESENTS" (`image/bigdeal-presents.png`, `companylogo.png`). Mã còn lớp quảng cáo AdMob, mua trong ứng dụng, Facebook, Google Analytics (`UA-87184624-1`, `script/load.lua:160`), nhưng đều đã bị tắt hoặc thay bằng hàm rỗng (`main.lua:6-45`). Tìm trên web không thấy trang cửa hàng của "Captain Rhino", nên chưa xác minh được Big Deal Studio là ai và chủ repo có giữ quyền không.
- **Lối chơi:** kéo rồi thả để phóng tê giác phi hành gia (nay là ảnh người thật) từ bệ, bay qua trường hấp dẫn của các hành tinh, nhặt sao và chạm cờ đích. Chạm màn hình để tăng tốc 1–2 lần mỗi màn. Có 61 màn (`script/class/levelData.lua`). Hạng mục: vật lý, kéo-bắn, giải đố quỹ đạo, hợp chơi một tay trên điện thoại cầm dọc (`build.settings`: chỉ `portrait`).
- **Lớp phủ "sức khoẻ":** bản đồ màn được dán ảnh rau quả, vitamin, Omega-3, bình nước, giày chạy. Đây là phần chủ repo thêm sau (khớp với các trang "Trạm Game Y Tế" trong `public/`).

| Menu 390x844 | Bản đồ màn | Hướng dẫn | Màn 1 đang kéo |
| --- | --- | --- | --- |
| ![](img/captain-khanh-game/menu-390.webp) | ![](img/captain-khanh-game/ban-do-man.webp) | ![](img/captain-khanh-game/huong-dan.webp) | ![](img/captain-khanh-game/man-1-keo-ban.webp) |

Ảnh menu ở 1440x900: ![](img/captain-khanh-game/menu-1440.webp)

(Đã làm mờ mặt người thật trong ảnh chụp.)

### So với game top cùng thể loại (cổng 2)

Game vật lý kéo-bắn nổi bật trên Poki/CrazyGames đều có một phong cách vẽ thống nhất, nhân vật hoạt hình rõ ràng, hiệu ứng "nảy" khi chạm, và hướng dẫn bằng bàn tay động ngay trong lượt đầu. So với chúng:

- **Được:** hình vẽ gốc của Big Deal Studio (tê giác, poster kiểu cổ động, nền vũ trụ) có chất riêng. Vật lý quỹ đạo chạy mượt, có khói, lửa tên lửa, đường ngắm.
- **Chưa được:** ảnh người thật cắt viền trắng dán đè lên nền vẽ; logo "Racing Cars" đặt giữa hành tinh; ảnh thực phẩm 3D kiểu stock lệch phong cách. Mọi chữ là tiếng Anh, vẽ sẵn trong ảnh, nên dịch phải vẽ lại ảnh. Hướng dẫn là popup 2 trang chữ nhỏ ("Drag anywhere on the screen...") phải bấm CLOSE. Màn hình cố định 768x1280 kiểu letterbox: ở 1440x900 game chỉ là dải dọc 600 px giữa màn hình, ở 390x844 có viền đen trên dưới.

Kết luận cổng 2: **chưa đạt**. Nếu bỏ hết ảnh người thật và ảnh stock, quay về hình gốc thì gần đạt, nhưng vẫn phải vẽ lại chữ sang tiếng Việt.

## 2. Giấy phép và nguồn gốc

| Thứ | Nguồn | Giấy phép | Đánh giá |
| --- | --- | --- | --- |
| Mã Lua của game | Big Deal Studio, chủ repo sửa thêm | **Không có file LICENSE** | Trượt. Chủ repo phải xác nhận mình giữ quyền "Captain Rhino" và thêm giấy phép. |
| Engine Solar2D (`index.html`, `.bin`) | Solar2D | MIT (Solar2D mở mã theo MIT từ năm 2020) | Đạt. |
| `zlib.js` trong `index.html` | imaya/zlib.js | MIT | Đạt. |
| `physicsData` (`script/class/body.lua`) | Sinh bằng PhysicsEditor | Là dữ liệu do công cụ tạo, thuộc người làm game | Đạt. |
| Hình vẽ gốc (tê giác, poster, hành tinh, nút, font vẽ sẵn) | Có vẻ là của Big Deal Studio | Không ghi | Cần chủ repo xác nhận quyền. |
| **Ảnh người thật**: `image/play/character1.png`, `image/play/idel/*`, `image/control/win-illo.png`, `image/control/fail-illo.png`, mặt cạnh chữ "RHINO" ở menu | Ảnh chụp | Không có giấy đồng ý | **Trượt.** Có ít nhất 4–5 người khác nhau. Cần sự đồng ý bằng văn bản của từng người, hoặc gỡ. |
| Ảnh thực phẩm, vitamin, giày, bình nước trên bản đồ màn | Không ghi; trông như ảnh stock hoặc ảnh do AI tạo | Không rõ | Trượt (luật 05: "không rõ nguồn ảnh"). Đôi giày chạy có sọc giống mẫu giày có thương hiệu, cần kiểm. |
| Logo "Racing Cars" trên hành tinh màn 1 | Không rõ | Không rõ | Có thể là logo của đơn vị khác. Gỡ. |
| 15 file `audio/*.mp3` | Không ghi | Không rõ | Cần chủ repo khai nguồn, hoặc thay bằng tiếng CC0. |

### Tên "Captain"

Tên trong game là **"Captain Rhino"**, tên repo là "CaptainKhanhGame". Chữ "Captain" đứng một mình là từ thông dụng, không thuộc riêng Marvel. Nhưng Marvel giữ các nhãn "Captain America" và "Captain Marvel", nên tên kiểu "Captain + tên" dễ bị liên tưởng và dễ bị gỡ trên cửa hàng ứng dụng. "Captain Rhino" không trùng nhân vật Marvel nào mình biết (nhân vật Rhino của Marvel là phản diện Người Nhện, không có chữ Captain). Rủi ro thấp, nhưng nên đặt **tên tiếng Việt mới** cho bản Game9K, ví dụ "Tê Giác Du Hành".

## 3. Nội dung (luật cứng, file 02)

- **Cờ bạc, quay thưởng, hộp quà ngẫu nhiên:** không có. Sao nhặt được là cố định trong màn, không may rủi. **Đạt.**
- **Mua trong game:** menu có nút "UPDATE TO AD-FREE VERSION FOR ONLY $0.99!!" và ảnh "No ads & Full level" (`image/menu-buy.png`, `script/lib/libInapp.lua`). Trên web nút này không mua được gì, nhưng vẫn hiện. Phải gỡ (G9K không cho quảng cáo, và A5 không khoá màn sau tường phí).
- **NFT, crypto:** game không có. Nhưng cùng tên miền `captain-khanh-game.vercel.app` có `portal-index.html` (HTTP 200) dẫn tới "Angry Bird NFT Khánh Game" (`angry-bird-nft-khanh.vercel.app`). Bản đưa lên Game9K không được kèm các trang này.
- **Máu me, bạo lực:** chỉ có nổ, khói và tiếng "shotgun", "expgun" kiểu hoạt hình. "gravityGun" trong mã là vòng hút, không phải súng. Không có máu. Khoảng PEGI 7. **Đạt.**
- **Ma quỷ, người ngoài hành tinh, kỳ bí (A8):** không có. Hố đen, lỗ sâu, sao chổi, tiểu hành tinh là thiên văn có thật. **Đạt.** Nhân vật là tê giác phi hành gia, không phải người ngoài hành tinh.
- **Tôn giáo:** không có từ ngữ tôn giáo. **Đạt.**
- **Trung lập chính trị:** màn thua là poster kiểu cổ động "THE MOTHERLAND WILL NOT FORGET YOU!!!", màn thắng là "REPORT: MISSION ACCOMPLISHED!!!". Đây là hài hước theo phong cách poster cũ, nhưng câu "Tổ quốc sẽ không quên bạn" chạm vào chủ đề chính trị và lịch sử. Nên đổi chữ khi dịch.
- **Nhái game thương hiệu:** lối chơi kéo-bắn qua trường hấp dẫn là thể loại, không chép game nào. Nhưng các trang phụ trong `public/` dùng tên "Angry Bird" (thương hiệu của Rovio), ví dụ `bao-ve-co-the-camera-key-2angrybird.html`, `human-camera-key-1angrybird.html`. Không được kèm.
- **Dữ liệu cá nhân (A7):** game Solar2D không gọi mạng. Nhưng các trang "Bảo Vệ Cơ Thể" cùng repo mở **camera** (MediaPipe Hands tải từ `cdn.jsdelivr.net`) và Tailwind CDN. Không được kèm.

## 4. Kỹ thuật (đo ngày 19/12/2026)

Đo bằng Playwright, Chromium không GPU (`--use-gl=swiftshader`), ở 390x844 (giả lập điện thoại, có chạm) và 1440x900.

| Mục | Kết quả |
| --- | --- |
| Lỗi JS | Không có `pageerror`, không lỗi console ở cả hai cỡ. |
| Host được gọi | Chỉ `captain-khanh-game.vercel.app` (`/`, `.bin`, `.data`) và 2 blob nội bộ. Không CDN, không SDK theo dõi. |
| Cookie | Không có. |
| Dung lượng tải | `index.html` 26 KB + `.bin` 0,88 MB + `.data` **22,8 MB** (curl, brotli chỉ giảm khoảng 5% vì ảnh đã nén sẵn) ≈ **23,7 MB**. Không có `vercel.json`. Cache là `max-age=0, must-revalidate`, nên mỗi lần vào đều phải hỏi lại máy chủ. |
| Thời gian tải | Sự kiện `load` của trang: 0,2–0,6 s. Menu hiện sau khoảng 8–12 s trên máy đo (phải tải và giải nén 23 MB). |
| Màn hình | Canvas letterbox 768x1280. Ở 390x844: canvas 390x585, có viền đen. Ở 1440x900: dải 600x900 ở giữa. |
| Chạm | Kéo-thả và chạm tăng tốc chạy được bằng chuột. Lối chơi hợp với chạm một ngón. |
| Iframe `sandbox="allow-scripts allow-same-origin"` | **Chạy được.** Có một cảnh báo `focus-without-user-activation` (vô hại). |
| Tạm dừng khi chuyển tab | `index.html` không có xử lý `visibilitychange`. Trong Lua, khi `applicationResume` chỉ có `global.unFocus` (`play1.lua:856`) để bật lại bảng tạm dừng. Chưa xác nhận được trình duyệt không GPU có dừng tiếng không; cần thử trên máy thật. |
| FPS | Game đặt `fps = 30` (`config.lua`). Máy đo không GPU đếm được khoảng 20 khung hình/giây, nên chưa kết luận được. |

### Có báo `round_start` / `round_end` với điểm là số được không?

**Được, nhưng phải sửa Lua và build lại.** Bản HTML5 hiện có là file đã biên dịch, không gắn `g9k.js` vào giữa được. Solar2D HTML5 cho Lua gọi JavaScript qua plugin JS (file `<tên>_js.js` đặt cạnh `main.lua`, Lua gọi `require("<tên>")`). Cách làm:

- `round_start` khi vào một màn (`script/play1.lua`, hàm tạo màn và `reStart`, dòng 344).
- `round_end` khi thắng hoặc thua, điểm = `group.countStar` (0–3, dòng 769), hoặc tốt hơn là `số màn × 10 + số sao` để có kỷ lục tăng dần. Chiều điểm: cao hơn là tốt hơn.
- `G9K.ready()` khi menu hiện.

Lượt chơi là từng màn ngắn (10–30 giây), hợp với kỷ lục và Thách bạn theo màn.

## 5. Điểm đèn xanh G

`G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Điểm/kỷ lục/Thách bạn + 0,15·Làm đẹp trong một đợt`

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu | 60 | Vật lý, kéo-bắn, giải đố ngắn hợp điện thoại là nhóm được chơi nhiều (Brain & Puzzle 23,6%, Action 17,1% trên YouTube Playables). Nhưng đây không phải thể loại hút nhất, và chưa có số liệu Game9K riêng cho kiểu "bay qua trường hấp dẫn". |
| Khoảng trống kho | 35 | Kho đã có nhiều game vật lý và kéo-bắn của nhà phát hành. Chủ đề vũ trụ có ích cho Hành trình Hệ Mặt Trời, nhưng không phải ô trống. |
| Điểm/kỷ lục/Thách bạn | 55 | Có sao 0–3 mỗi màn và 61 màn, đủ làm kỷ lục theo màn. Không có một điểm số liên tục tự nhiên. |
| Làm đẹp trong một đợt | 25 | Phải gỡ hoặc thay mọi ảnh người thật và ảnh stock, vẽ lại chữ tiếng Việt, giảm từ 23 MB xuống dưới 8 MB, build lại bằng Solar2D (công cụ không có trong máy Linux của phiên làm việc). |

**G = 0,40·60 + 0,25·35 + 0,20·55 + 0,15·25 = 24 + 8,75 + 11 + 3,75 ≈ 48.** Dưới 70, nên **không làm** theo kiểu game Game9K tự làm.

## 6. So ba đường

| Đường | Đánh giá |
| --- | --- |
| (a) Nộp như game studio qua `/studio/submit` | **Khả thi nếu chủ dự án muốn.** Chủ repo (hoặc Big Deal Studio) tự sửa theo mục 7 và chịu trách nhiệm về quyền. QA chấm theo G9K-1…14 và 4 cam kết. Lên Launchpad và để số liệu thật quyết định. |
| (b) Làm bản G9K như Clockwork | **Không nên.** Clockwork chỉ cần thêm lệnh build Vite. Ở đây phải sửa Lua, vẽ lại ảnh chữ, build bằng Solar2D trên Mac/Windows. Công gần bằng làm game mới, mà G = 48. |
| (c) Không đưa lên | **Đề xuất hiện tại**, cho tới khi xong ít nhất việc 1–3 bên dưới. |

## 7. Việc cần sửa (nếu đi đường a)

| # | Việc | Ai | Công |
| --- | --- | --- | --- |
| 1 | Xác nhận quyền với "Captain Rhino" và Big Deal Studio. Thêm `LICENSE` (MIT hoặc Apache-2.0) và file `CREDITS.md` ghi nguồn từng nhóm ảnh và tiếng. | Chủ repo | 0,5 ngày |
| 2 | Gỡ mọi ảnh người thật (nhân vật, khuôn mặt ở menu, màn thắng/thua), hoặc có giấy đồng ý của từng người. Khuyên quay lại tê giác vẽ gốc. | Chủ repo | 1 ngày |
| 3 | Gỡ ảnh thực phẩm/vitamin/giày và logo "Racing Cars" không rõ nguồn, hoặc thay bằng ảnh tự vẽ hay CC0 cùng phong cách. Khai nguồn hoặc thay 15 file mp3. | Chủ repo | 1–2 ngày |
| 4 | Gỡ nút mua "$0.99", ảnh "No ads & Full level", `libInapp`, `libAdmob`, `libFacebook`, mã Google Analytics và Flurry. Mở khoá đủ 61 màn. | Lập trình Lua | 0,5 ngày |
| 5 | Dịch tiếng Việt: chữ trong mã và **chữ vẽ sẵn trong ảnh** (tiêu đề, CHAPTER, HOW TO PLAY, TRY AGAIN, NEXT, poster). Đổi câu "Motherland". Đặt tên mới không có "Captain". | Đồ hoạ + Lua | 1–1,5 ngày |
| 6 | Thay popup hướng dẫn bằng bàn tay động trong lượt đầu của màn 1 (kéo → thả), bỏ popup chữ. | Lua | 0,5 ngày |
| 7 | Plugin JS gọi `g9k.js`: `ready`, `round_start`, `round_end` với điểm là số. Kèm tạm dừng và tắt tiếng khi `visibilitychange`. | Lua + JS | 1 ngày |
| 8 | Giảm dung lượng từ 23,7 MB xuống **dưới 8 MB**, tốt nhất dưới 5 MB: bỏ ảnh không dùng (`play1 copy.lua`, `menu10.lua`, `planet-face.png` 1975x1718, các bản `big-planet-*` trùng), nén ảnh, mp3 mono 64 kbps. Thêm `vercel.json` cho cache dài cho `.bin`/`.data`. | Lua + build | 1 ngày |
| 9 | Tách bản game ra repo hoặc thư mục deploy riêng: chỉ còn `index.html`, `.bin`, `.data`. **Không kèm** các trang "Bảo Vệ Cơ Thể", camera MediaPipe, "Angry Bird", "NFT", portal. Thêm `CNAME`/tên miền riêng theo luật studio. | Chủ repo | 0,5 ngày |

Tổng: khoảng **6–9 ngày công**, cần **Solar2D Simulator trên macOS hoặc Windows** để build lại HTML5. Phiên đánh giá này không build được vì máy là Linux không có Solar2D.

Sau khi sửa: chạy bộ kiểm `/playground/test-game` (SDK, không gọi mạng ngoài), chụp lại hai cỡ màn hình và so lại với game top cùng thể loại trước khi nộp.

## Phụ lục: cách đo

- Clone `--depth 1` repo game vào `/home/user/CaptainKhanhGame`, đọc `main.lua`, `config.lua`, `build.settings`, `script/**`, `public/*.html`, xem trực tiếp các ảnh trong `image/`.
- Playwright (Chromium có sẵn trong máy, `--use-gl=swiftshader`): mở trang ở 390x844 (isMobile, hasTouch) và 1440x900, ghi `pageerror`, `console.error`, host từng request, cookie. Bấm START GAME → chọn màn 1 → đóng hướng dẫn → kéo-thả để phóng → màn thua.
- `curl -I` để lấy header, `curl --compressed` để đo kích thước thật của `.data`.
- Iframe: trang thử `https://host.test/` (Playwright route) nhúng game với `sandbox="allow-scripts allow-same-origin"`.
- Tìm "Captain Rhino" Big Deal Studio trên web: không ra kết quả nào trùng.

## Cập nhật 19/12/2026: dùng mã từ commit `2a894f5` trở về trước

Chủ dự án cho biết lấy mã từ commit [`2a894f5`](https://github.com/xuankhanh1612/CaptainKhanhGame/commit/2a894f5b1f47a8091fb9636e36a5280dc2c49108) ("cài solar2d mới chạy được game", 05/10/2021) trở về trước thì không dính hình người. Đã kiểm lại ở commit này:

- **Hình ảnh:** soát cả 161 ảnh PNG. **Không có ảnh người thật**, không có ảnh thực phẩm/vitamin/giày, không có logo "Racing Cars". Nhân vật là tê giác phi hành gia vẽ hoạt hình (`tg_*.png`, `idel*.png`, `rhino_menu.png`), cùng một phong cách. Cổng 2 từ "trượt" lên **gần đạt**, chỉ còn phải dịch chữ vẽ sẵn trong ảnh.
- **Chưa có bản web:** chỉ có mã Lua, ảnh, âm thanh. Phải build HTML5 bằng Solar2D.
- **Còn phải gỡ:**
  - nút mua `btnbuy1/2.png` ("ad-free $0.99"), `btnrestore.png`, `menu-buy.png` ("No ads & Full level");
  - `script/lib/libAdmob`, plugin Flurry/Google Analytics (`main.lua:6-31`);
  - quyền vị trí và `BILLING` trong `build.settings` (không dùng cho bản web).
- **Còn phải sửa:** chữ "THE MOTHERLAND WILL NOT FORGET YOU!!!" trong `image/control/fail-illo.png`.
- **Chưa giải quyết:**
  - chưa có LICENSE;
  - logo và chữ "BIGDEAL STUDIO" (`companylogo.png`, `bigdeal-presents.png`);
  - 15 file `audio/*.mp3` chưa ghi nguồn.

  Chủ dự án cần xác nhận quyền với hình vẽ và âm thanh của Big Deal Studio.
- **Dung lượng gốc:** ảnh 17 MB, âm thanh 11 MB. Nén ảnh (PNG tối ưu hoặc giảm cỡ) và hạ bitrate nhạc nền là có thể xuống dưới 8 MB.

**Đánh giá lại:** vẫn không nên làm thành game Game9K tự làm (G ước khoảng 51, dưới 70). Nhưng đường **(a) nộp như game của studio** nay khả thi hơn nhiều: bỏ được việc gỡ ảnh người thật và thay ảnh stock. Ước khoảng **3–5 ngày công**:

1. xác nhận quyền và thêm LICENSE, CREDITS;
2. gỡ mua hàng, quảng cáo, theo dõi;
3. sửa poster;
4. dịch chữ trong khoảng 20 ảnh sang tiếng Việt, đổi tên game;
5. hướng dẫn lồng vào lượt đầu;
6. plugin `g9k.js` và tạm dừng khi ẩn tab;
7. nén xuống dưới 8 MB;
8. build HTML5 bằng Solar2D, deploy riêng.

## Bản sạch g9k (19/12/2026)

Chủ dự án xác nhận ngày 19/12/2026: có quyền dùng hình vẽ và âm thanh của Big Deal Studio trong game này. Bản sạch đi theo đường **(a) nộp như game của studio** qua `/studio/submit`, không phải game Game9K tự làm.

- **Repo game:** nhánh [`claude/g9k-ban-sach`](https://github.com/xuankhanh1612/CaptainKhanhGame/tree/claude/g9k-ban-sach) của `xuankhanh1612/CaptainKhanhGame`, tách đúng từ commit `2a894f5` (05/10/2021). Không lấy file nào từ các commit sau. Không đụng `main`, không mở PR.
- **Tên game mới:** **Tê Giác Vũ Trụ**. Hai tên khác đã cân nhắc: "Tê Giác Du Hành", "Phi Hành Tê Giác". Chọn "Tê Giác Vũ Trụ" vì ngắn, dễ nhớ, nói đúng game, và tách được hai dòng cân nhau cho logo chữ ở menu ("TÊ GIÁC / VŨ TRỤ") như "CAPTAIN / RHINO" cũ. Không chứa "Captain". Chưa tra nhãn hiệu đã đăng ký; nên tra trước khi nộp.

| Menu (ghép tĩnh từ ảnh mới) | Poster thắng và thua | Gợi ý lượt đầu và nút |
| --- | --- | --- |
| ![](img/captain-khanh-game/ban-sach-menu.webp) | ![](img/captain-khanh-game/ban-sach-poster.webp) | ![](img/captain-khanh-game/ban-sach-goi-y-va-nut.webp) |

Ba ảnh trên là ảnh ghép từ file ảnh mới, **không phải ảnh chụp game đang chạy** (chưa build được, xem dưới). Ảnh thứ ba đặt bàn tay và dòng chữ gợi ý lên nền ảnh hướng dẫn cũ (trong nền vẫn còn bàn tay gốc).

### Đã làm

1. **Giấy phép:** `LICENSE` (MIT, chỉ cho mã; ghi rõ hình và tiếng không thuộc MIT), `CREDITS.md` (hình và tiếng của Big Deal Studio, chủ dự án xác nhận quyền ngày 19/12/2026; Solar2D MIT; TexturePacker và PhysicsEditor chỉ là công cụ tạo dữ liệu; font OFL).
2. **Gỡ mua hàng, quảng cáo, theo dõi:**
   - xoá `libInapp`, `libAdmob`, `libAdmob1`, `libFacebook`, mọi lệnh Flurry, Google Analytics và AdMob, hàm kiểm tra mạng (gọi `google.com`), lắng nghe vị trí ở menu;
   - xoá ảnh `btnbuy1/2`, `btnrestore`, `menu-buy`, `restore`;
   - `build.settings` mới: không plugin, không quyền mạng/vị trí/BILLING, bỏ khoá giấy phép Google trong `config.lua`;
   - mở sẵn cả **50 màn** (bản gốc có 50 màn trong bản đồ, không phải 61 như ghi ở mục 1).
   - Trong mã không còn lệnh gọi mạng nào.
3. **Poster thua:** "THE MOTHERLAND WILL NOT FORGET YOU!!!" → "THỬ LẠI NHÉ, PHI HÀNH GIA!!!". Chữ cũ được xoá bằng inpaint, chữ mới cùng màu kem, có hạt nhiễu như giấy in. Poster thắng: "BÁO CÁO: NHIỆM VỤ HOÀN THÀNH RỰC RỠ!!!", giữ độ nghiêng của chữ gốc.
4. **Tiếng Việt:** vẽ lại 24 ảnh có chữ bằng `tools/lam-anh-tieng-viet.py` (đọc ảnh gốc từ `2a894f5`, chạy lại được). Font có dấu, giấy phép SIL OFL, nằm trong `fonts/` của repo game:
   - **Anton:** nút, poster;
   - **Bungee:** logo chữ, chương, "TUYỆT ĐỈNH!!!";
   - **Oswald:** chữ mảnh.

   | Chữ cũ | Chữ mới |
   | --- | --- |
   | BACK, HELP, CLOSE, NEXT, PREV | QUAY LẠI, CÁCH CHƠI, ĐÓNG, TIẾP, TRƯỚC |
   | QUIT, REPLAY, SETTINGS, LEVEL | THOÁT, CHƠI LẠI, CÀI ĐẶT, MÀN |
   | TRY AGAIN, NEXT LEVEL | THỬ LẠI, MÀN TIẾP |
   | LOADING, LOCKED, YOU ARE HERE | ĐANG TẢI, KHOÁ, BẠN Ở ĐÂY |
   | START GAME, PRESENTS | BẮT ĐẦU, GIỚI THIỆU |
   | CAPTAIN RHINO | TÊ GIÁC VŨ TRỤ |
   | CHAPTER 1 / A RECKLESS APPROACH | CHƯƠNG 1 / CÚ PHÓNG LIỀU LĨNH |
   | MISSION ACCOMPLISHED, PERFECTO!!! | NHIỆM VỤ HOÀN THÀNH RỰC RỠ, TUYỆT ĐỈNH!!! |
   | HOW TO PLAY và 4 trang hướng dẫn | CÁCH CHƠI, chú thích dịch đủ ý; "LEVEL 36" trong ảnh → "MÀN 36" |

   Giữ logo "bigdeal studio" ở màn mở đầu và dòng "BIGDEAL STUDIO" ở menu (tên studio làm game). Trong mã chỉ còn chữ số (số màn), không còn chữ tiếng Anh nào hiện ra.
5. **Hướng dẫn:** bỏ popup tự bật ở lượt đầu. Màn 1 hiện bàn tay động (lấy từ hình vẽ gốc) kéo xuống rồi thả, kèm một dòng "KÉO RỒI THẢ ĐỂ PHÓNG". Chạm màn hình là tắt. Bốn trang "Cách chơi" (bỏ trang thứ 5 chỉ có lời chào) vẫn mở được từ nút "?" trong bảng tạm dừng, không bắt đọc.
6. **Báo lượt chơi Game9K:**
   - `script/lib/g9k.lua` gọi plugin JS `g9k_js.js` theo cơ chế của Solar2D: `require("g9k_js")` đọc file trong gói `.data` rồi chèn vào trang (đã đọc mã nguồn `Rtt_EmscriptenJSPluginLoader.cpp` để chắc).
   - `g9k_js.js` mang **bản sao nguyên văn `public/g/g9k.js` (version 3)**, nên không phải tải gì từ host khác. Nếu trang đã có `G9K` thì bản sao tự bỏ qua.
   - `G9K.ready()` khi menu hiện lần đầu.
   - `round_start` khi vào màn, chơi lại hoặc sang màn tiếp.
   - `round_end` đúng một lần mỗi màn. Lua có cờ chặn gửi hai lần, và gửi `0` khi rời màn chưa xong.
   - Tab ẩn (`visibilitychange`, `pagehide`) hoặc Solar2D bị tạm dừng: tắt tiếng; nếu đang trong màn thì bật bảng tạm dừng. Hiện lại: bật tiếng, màn chờ người chơi bấm Tiếp tục.
7. **Dung lượng:** xem bảng dưới.
8. **Chuẩn bị deploy:**
   - `vercel.json` (`outputDirectory: dist-web`, không bước build, cache 1 giờ cho `.bin`/`.data`, chặn camera/mic/vị trí/thanh toán, không chặn nhúng iframe);
   - `tools/chuan-bi-dist-web.mjs` chỉ chép `index.html`, `.bin`, `.data` vào `dist-web/`, đặt `lang="vi"` và tiêu đề, báo lỗi nếu có trang khác, tài nguyên từ host ngoài, hoặc quá 10 MB;
   - `README.md` hướng dẫn từng bước.

### Cách tính điểm

| Kết thúc màn | Điểm `round_end` |
| --- | --- |
| Thắng màn N với S sao (0–5) | **N × 10 + S**. Ví dụ màn 7, 3 sao → 73; màn 50, 5 sao → 505 |
| Thua, hoặc thoát giữa màn | **0** |

Số nguyên, cao hơn là tốt hơn. Vì mọi màn đã mở sẵn, kỷ lục cá nhân phản ánh "màn khó nhất đã qua, và qua đẹp tới đâu". Thua gửi 0 để không bao giờ cao hơn một lần thắng.

### Dung lượng

| | Trước (`2a894f5`) | Sau |
| --- | --- | --- |
| Ảnh | 17,15 MB | 2,98 MB |
| Âm thanh | 11,06 MB | 2,95 MB |
| Icon và ảnh khởi động iOS/Android | 9,22 MB | 0 (bỏ, chỉ dùng cho bản di động) |
| Mã Lua và khác | 0,70 MB | 0,52 MB |
| **Tổng file vào gói `.data`** | **38,1 MB** | **6,45 MB** |
| Ước tải đầu (cộng engine `.bin` khoảng 0,9 MB) | — | **khoảng 7,4 MB** (dưới 8 MB; cần đo lại sau khi build) |

Cách nén (`tools/nen-tai-nguyen.py`):

- **PNG:** libimagequant rồi oxipng. Ảnh chỉ thay khi nhỏ hơn và PSNR ≥ 34 dB. Không đổi kích thước ảnh nào, vì sprite sheet có toạ độ khung.
- **Nền vũ trụ `bg.jpg`:** từ 2,1 MB xuống 0,22 MB (JPEG q74, giữ 1024x4096).
- **MP3:** tất cả chuyển mono 64 kbps. Bỏ `shotgun.mp3` vì trùng hệt `fire.mp3` và không được phát.
- **Nhạc menu:** bản gốc dài **5 phút 20 giây**. Bản web chỉ giữ **150 giây đầu**, mờ dần 4 giây cuối rồi lặp lại (6,3 MB → 1,2 MB). Đây là thay đổi nội dung duy nhất về âm thanh. Nếu chủ dự án muốn giữ đủ bài thì tải đầu thêm khoảng 1,3 MB, vẫn dưới 9 MB.

### Build: chưa build được trong phiên này

- Proxy của máy chỉ cho đọc mã nguồn qua git. Tải bản phát hành Solar2D từ GitHub (`coronalabs/corona/releases`) bị chặn (HTTP 403), nên không cố lách.
- Theo mã nguồn Solar2D, bộ build HTML5 (`webPackageApp.lua`) dùng `zip`/`unzip` và gói dựng sẵn `webtemplate.zip` có trong bản Simulator Mac/Windows. Vì vậy cũng chưa chạy thử được bằng Playwright, chưa chụp được màn game thật, và chưa đo lỗi JS, host, cookie trên bản build.
- Đã kiểm được những gì kiểm được không cần build:
  - cú pháp toàn bộ Lua (Lua 5.1, 34 file);
  - logic báo lượt `tools/test-g9k.lua`: ra `ready, start, end:73, start, end:0, start, end:505`, tab ẩn chỉ tắt tiếng một lần;
  - plugin `g9k_js.js` chạy trong iframe `sandbox="allow-scripts allow-same-origin"` (Playwright): trang cha nhận đúng `g9k:ready`, `g9k:round_start`, `g9k:round_end` kèm `score: 73` và `score: 0`, không gọi host nào khác;
  - mọi đường dẫn ảnh/tiếng trong mã đều có file. Riêng `failobj.lua` vẫn trỏ tới `image/play/faceplanet1/*`, thư mục không có ngay từ bản gốc; đây là mã chết, không được gọi.

### Việc còn lại cho chủ dự án

1. Trên Mac hoặc Windows có Solar2D: mở `main.lua` → **File → Build → HTML5**, Application Name `TeGiacVuTru`, lưu ra ngoài repo.
2. `node tools/chuan-bi-dist-web.mjs <thư mục>/TeGiacVuTru.html5` → tạo `dist-web/`. Mở thử bằng `python3 -m http.server -d dist-web`, và trong `/playground/test-game`. Phải thấy `ready`, `round_start`, `round_end` kèm điểm.
3. Commit `dist-web/` (khoảng 7–8 MB) lên nhánh `claude/g9k-ban-sach` và push.
4. Tạo **dự án Vercel mới, riêng** từ nhánh này. Không dùng dự án `captain-khanh-game` cũ, vì nó còn trang Angry Bird, NFT và camera.
5. Chơi thử trên điện thoại thật: bàn tay gợi ý ở màn 1; chữ trên các nút vừa chỗ (vài nút rộng hơn chữ tiếng Anh cũ); tạm dừng và tắt tiếng khi chuyển tab; tiếng có bật lại khi quay lại.
6. Tra nhãn hiệu cho tên "Tê Giác Vũ Trụ", làm ảnh bìa với tên mới, rồi nộp qua `/studio/submit`.

### Rủi ro

- **Chưa chạy thật lần nào.** Các thay đổi Lua chỉ được kiểm cú pháp và logic tách rời. Lỗi lúc chạy (ví dụ vị trí bàn tay gợi ý, độ rộng nút mới) chỉ lộ ra sau khi build.
- **Quyền với hình và tiếng** dựa trên xác nhận của chủ dự án ngày 19/12/2026. Chưa có văn bản của Big Deal Studio trong repo. QA Game9K có thể hỏi bằng chứng theo G9K-1.
- **Nhạc menu bị cắt** còn 150 giây (xem trên).
- **Mở sẵn 50 màn** làm mất cảm giác "mở khoá dần". Có thể bật lại bằng cách bỏ vòng lặp mở khoá trong `script/class/gData.lua`; không có tường phí nào liên quan.
- **Bản sao SDK:** `g9k.js` sau này có bản mới thì phải chép lại vào `g9k_js.js`.

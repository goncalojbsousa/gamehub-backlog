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

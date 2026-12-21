# 63. Chấm cổng 1 (đèn xanh): trò chữ tiếng Việt, bắn bóng, ghép 3

Lập ngày 21/12/2026. Theo skill `game9k-own-game-quality` (cổng 1). Đây là việc chấm điểm, chưa viết mã game.

Ba ứng viên đến từ báo cáo "Kho game trên GitHub có chất lượng gần game Facebook Gaming" (nhánh `claude/inspiring-clarke-b2ar3q`, `docs/research/kho-game-github-kieu-facebook-2026-12.md`).

## Kết luận ngắn

| Game | Nhu cầu (0,40) | Khoảng trống kho (0,25) | Điểm/kỷ lục/Thách bạn (0,20) | Làm đẹp trong một đợt (0,15) | **G** | Quyết định |
|---|---|---|---|---|---|---|
| Trò chữ tiếng Việt | 70 | 95 | 90 | 55 | **78** | **Làm** (đạt, kèm điều kiện về danh sách từ) |
| Bắn bóng | 60 | 35 | 75 | 70 | **58** | Không làm |
| Ghép 3 | 75 | 20 | 75 | 55 | **58** | Không làm |

Chỉ trò chữ tiếng Việt qua ngưỡng G ≥ 70. Bắn bóng và ghép 3 đã có nhiều game của nhà phát hành trong kho. Lý do còn lại để làm bản riêng chỉ là có điểm, kỷ lục, Thách bạn qua `g9k.js`, hợp thử thách ngày và có chữ tiếng Việt. Lý do đó không đủ để bù cho khoảng trống kho thấp. Việc nên làm là **tuyển và đẩy lên kệ** game tốt cùng thể loại đã có (§6).

## 1. Câu hỏi bắt buộc: kho đã có game cùng thể loại chưa?

Game9K là cổng game tuyển chọn, không phải xưởng game. Trước khi chấm, đếm game cùng thể loại đang có.

Cách đếm:

- File `src/data/playcombo-games.json` (2.177 game của nhà phát hành, chủ yếu GamePix và htmlgames), đối chiếu `src/data/selection.json` (324 game được chọn hiện ra cho người chơi).
- Bảng `GameCuration` trên Supabase (2.196 dòng: 669 SHELF, 1.308 TRIAL, 219 REMOVED). Chỉ chạy SELECT.
- Lọc theo tên và mô tả: bắn bóng = có "bubble" và "shoot/aim/launch/cannon"; ghép 3 = `category = match3`; trò chữ = "word, crossword, anagram, spelling, hangman, woggle".

| Thể loại | Trong file kho | Không bị ẩn | Đang ở kệ SHELF | Trong `selection.json` | Có `hasResultSdk` (có điểm) | Tiếng Việt |
|---|---|---|---|---|---|---|
| Bắn bóng | 28 | 27 | 1 | 1 (Orange Ranch) | 0 | 0 |
| Ghép 3 | 208 | 207 | 32 | 19 | 0 | 0 |
| Trò chữ | 26 | 24 | 7 | 6 | 0 | **0** |

Ghi chú:

- Nhóm ghép 3 của kho có lẫn một số game bắn bóng (cùng `category = match3`). Hai dòng trên trùng nhau một phần.
- Bắn bóng trong kho có nhiều biến thể: cổ điển (Bubble Shooter Classic Pop, Bubble Shooter POP), theo màn (Bubble Shooter Treasure Rush, Bubble Voyage), xoay vòng (Ferris Wheel, Egyptian Marbles), theo mùa (Christmas Buster). Phần lớn đang ở kệ TRIAL, chưa được tuyển lên SHELF.
- Ghép 3 trong `selection.json` đã có 19 game, ví dụ Jewel Christmas Mania, Treasures of Montezuma 3, Tasty Jewel, Ocean Crash, Gemcrafter.
- 26 trò chữ đều là **tiếng Anh**: Daily Word Search, Letter Scramble, Picture Words, Bee English, Hangman, Word Connect... Không có trò chữ tiếng Việt nào. Trong file kho còn một game của nhà phát hành tên "Wordle" (không nằm trong `selection.json`).
- Không game nào trong ba thể loại gửi điểm về Game9K. Chỉ 21 game có `hasResultSdk`, đều là game tự làm.

## 2. Số liệu của chính Game9K

Bảng `PlayEvent` có 640 sự kiện, 116 người chơi, từ 16/12 đến 21/12/2026 (6 ngày). **Mẫu còn rất nhỏ**, chỉ dùng làm tín hiệu, không dùng làm bằng chứng chính.

| Game | Thể loại | Lượt mở | Người chơi | Thời gian chơi |
|---|---|---|---|---|
| Jewel Christmas Mania | ghép 3 | 7 | 4 | 748 giây |
| Block Puzzle Jewel | ghép 3 | 2 | 2 | 0 |
| Bubble Hero 3D | ghép 3 / bóng | 2 | 2 | 0 |
| Pop-Pop Kitties | ghép 3 | 1 | 1 | 20 giây |
| Christmas Buster | bắn bóng | 1 | 1 | 6 giây |
| Just Bubbles | đập bóng | 1 | 1 | 10 giây |
| Bee English | chữ (tiếng Anh) | 1 | 1 | 0 |
| Daily Word Search | chữ (tiếng Anh) | 1 | 1 | 0 |

Đọc số liệu:

- **Ghép 3** có tín hiệu tốt nhất: Jewel Christmas Mania là game nhà phát hành có thời gian chơi cao thứ hai (sau Chess Master 3D). Nhưng tín hiệu này đến từ game **đã có** trong kho, nên nó ủng hộ việc đẩy game sẵn có lên kệ, không ủng hộ việc tự làm.
- **Bắn bóng** gần như không ai chơi: 1 lượt mở, 6 giây.
- **Trò chữ tiếng Anh** có 2 lượt mở, 0 giây chơi. Người chơi Việt mở game chữ tiếng Anh rồi rời ngay. Đây là tín hiệu (yếu) cho thấy cần bản tiếng Việt.
- Game tự làm (có điểm, có tên tiếng Việt) chiếm phần lớn lượt mở: Xe ủi tuyết 47, Ghép số 2048 32, Đấu pháo tuyết 16, Tính nhẩm 16. Phần này có thiên lệch vì game tự làm luôn đứng đầu danh sách (`playcombo-games.ts`).
- **Từ khoá tìm kiếm ở `/search`: chưa có số liệu.** `TrackEvent` không có sự kiện tìm kiếm nào (các sự kiện có: `daily_view`, `web_vital`, `shelf_click`, `game_ready`...). Đề xuất thêm sự kiện `search` (từ khoá đã chuẩn hoá, số kết quả) để cổng 1 lần sau có số liệu này. Không làm trong tài liệu này.

## 3. Số liệu ngành có nguồn

Số liệu dùng chung, đã kiểm trong `docs/research/nguoi-choi-2026-12.md` và đợt 2 (`21-game-tu-lam-dot-2.md`):

- **[N1]** Thể loại là tiêu chí số 1 khi chọn game mới (49%) ([GamesBeat, Facebook & GameRefinery](https://gamesbeat.com/gamerefinery-facebook-heres-why-gamers-will-pick-up-a-new-game)).
- **[N2]** YouTube Playables (ước tính bên thứ ba): Brain & Puzzle 23,6% lượt chơi; 57 game chiếm 50% lượt chơi ([Playables Radar](https://playablesradar.com/)).
- **[N3]** Game bứt phá 2025 của Poki đều đơn giản, hợp điện thoại ([Mobidictum](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/)).

Nguồn mới (21/12/2026). Lưu ý: môi trường này không mở được các trang `appmagic.rocks`, `pocketgamer.biz`, `naavik.co`, `crazygames.com` (bị chặn mạng). Các ý dưới đây lấy từ **tiêu đề và trích đoạn kết quả tìm kiếm**. Cần mở bản gốc để kiểm trước khi trích ra ngoài.

- **[G1] Giải đố (puzzle) chiếm hơn 44% chi tiêu của người chơi casual nửa đầu 2026, khoảng 4,9 tỉ USD** ([PocketGamer.biz](https://www.pocketgamer.biz/puzzle-accounts-for-44-of-casual-mobile-earnings-in-h1-2026/), [AppMagic H1 2026](https://appmagic.rocks/blog/casual-report-H12026)).
- **[G2] Royal Match chiếm 51% doanh thu ghép 3 năm 2024** ([PocketGamer.biz](https://www.pocketgamer.biz/royal-match-earned-51-of-all-match-3-revenue-in-2024)). Ghép 3 là thể loại lớn nhưng dồn vào vài game rất bóng bẩy. Bản làm nhanh khó cạnh tranh về hình.
- **[G3]** Các phân nhánh giải đố ngách đang đổi thị trường giải đố mobile ([Naavik](https://naavik.co/digest/how-niche-subgenres-are-reshaping-the-mobile-puzzle-market/)).
- **[G4] Bắn bóng** có trang tag riêng trên CrazyGames; game đầu bảng là bản của Arkadium. CrazyGames nói thể loại này "dễ chơi cho mọi lứa tuổi" ([CrazyGames, tag bubble shooter](https://crazygames.com/t/bubble-shooter)). Không tìm được số lượt chơi theo thể loại.
- **[G5] Trò chữ**: Facebook xếp Word thành một danh mục riêng trong Gaming Tab, và nói trò chữ hợp kiểu chơi qua lại giữa bạn bè trên Messenger ([Meta for Developers, Instant Games](https://developers.facebook.com/documentation/games/acquire/discovery)). Sensor Tower có bảng xếp hạng riêng cho "word puzzle games" mỗi quý 2025 ([Sensor Tower](https://sensortower.com/blog/2025-q4-ios-top-5-word-puzzle-games-revenue-us-603697f4241bc16eb8570d37)). NYT Games báo người chơi giải hơn 11 tỉ câu đố năm 2025 ([PocketGamer.biz](https://www.pocketgamer.biz/nyt-games-multiplayer-word-game-crossplay-surpasses-one-million-downloads)).
- **[G6] Trò chữ tiếng Việt ở Việt Nam**: game show "Vua tiếng Việt" (VTV3, từ 2021) xoay quanh vốn từ, chính tả, ngữ nghĩa; đã sang mùa 7, quán quân nhận giải cao kỷ lục của VTV3 ([VTV](https://english.vtv.vn/news/king-of-vietnamese-season-3-new-and-unique-rules-320-million-vnd-prize-2024022910054525.htm), [Tuổi Trẻ](https://tuoitre.vn/khong-de-tim-vua-tieng-viet-20211101090410217.htm), [VietnamPlus](https://www.vietnamplus.vn/chang-trai-phat-trien-ung-dung-tro-thanh-quan-quan-vua-tieng-viet-post753750.vnp)). Đây là chỉ báo gián tiếp, không có số rating.

## 4. Chấm từng game

### 4.1 Trò chữ tiếng Việt: G = 78, **làm**

| Mục | Điểm | Lý do và nguồn |
|---|---|---|
| Nhu cầu | 70 | Brain & Puzzle là nhóm lớn nhất [N2]; Word là danh mục riêng trên Facebook [G5]; người Việt thích chơi chữ [G6]. Số liệu Game9K: game chữ tiếng Anh được mở rồi bỏ (0 giây), nên nhu cầu tiếng Việt chưa đo được trực tiếp. Không cho cao hơn vì chưa có số liệu trực tiếp. |
| Khoảng trống kho | 95 | Kho có 26 trò chữ, **0 trò tiếng Việt** (§1). Poki/CrazyGames cũng không có trò chữ tiếng Việt. Đây là đúng loại "ô trống mà chưa studio nào làm" mà skill cho phép. |
| Điểm, kỷ lục, Thách bạn | 90 | Điểm là số từ tìm được trong thời gian cố định, rất dễ hiểu. Cùng một bàn chữ cho mọi người mỗi ngày, nên Thách bạn và thử thách ngày đều công bằng. |
| Làm đẹp trong một đợt | 55 | Phần hình đơn giản (ô chữ, hoạt hình nối). Phần khó là **danh sách từ**: không có nguồn giấy phép thoáng (§5), phải tự soạn và duyệt tay. Còn phải xử lý dấu tiếng Việt trên điện thoại. |

`G = 0,40·70 + 0,25·95 + 0,20·90 + 0,15·55 = 28 + 23,75 + 18 + 8,25 = 78`.

Điều kiện để làm: danh sách từ tự soạn xong và duyệt trước khi viết mã (§5). Nếu không soạn được tối thiểu khoảng 1.500 từ sạch thì dừng, không làm bản ít từ.

### 4.2 Bắn bóng: G = 58, không làm

| Mục | Điểm | Lý do và nguồn |
|---|---|---|
| Nhu cầu | 60 | Thể loại casual quen thuộc, có tag riêng trên CrazyGames [G4], thuộc nhóm giải đố [N2]. Không có số lượt chơi theo thể loại. Số liệu Game9K: 1 lượt mở, 6 giây (§2). |
| Khoảng trống kho | 35 | Kho có 28 game bắn bóng của nhà phát hành, đủ kiểu (cổ điển, theo màn, xoay vòng, theo mùa). Chỉ 1 game đang ở SHELF. Thiếu là do **chưa tuyển**, không phải do thiếu game. Lý do còn lại chỉ là có điểm/Thách bạn và chữ tiếng Việt. |
| Điểm, kỷ lục, Thách bạn | 75 | Chế độ vô tận có điểm rõ. Chế độ theo màn thì điểm khó so giữa hai người. |
| Làm đẹp trong một đợt | 70 | Có mã nền `rembound/Bubble-Shooter-HTML5` (MIT), nhưng chỉ là mã mẫu: phải vẽ lại toàn bộ, thêm bóng nảy tường, rơi cụm, hạt nổ. Làm được trong một đợt, nhưng để đẹp ngang bản Arkadium thì khó. |

`G = 0,40·60 + 0,25·35 + 0,20·75 + 0,15·70 = 24 + 8,75 + 15 + 10,5 ≈ 58`.

### 4.3 Ghép 3: G = 58, không làm

| Mục | Điểm | Lý do và nguồn |
|---|---|---|
| Nhu cầu | 75 | Giải đố là nhóm doanh thu casual lớn nhất [G1]; ghép 3 là phân nhánh lớn [G2]. Số liệu Game9K: Jewel Christmas Mania có thời gian chơi cao (748 giây, 4 người). |
| Khoảng trống kho | 20 | Kho có 208 game ghép 3; 32 ở SHELF; 19 trong `selection.json`. Game ghép 3 được chơi nhiều nhất của Game9K là game sẵn có. Lý do làm bản riêng chỉ còn là có điểm/Thách bạn và chữ tiếng Việt. |
| Điểm, kỷ lục, Thách bạn | 75 | Chế độ tính giờ hoặc giới hạn nước đi cho điểm rõ. Hợp thử thách ngày nếu cố định bàn bằng hạt giống ngày. |
| Làm đẹp trong một đợt | 55 | Game top cùng thể loại rất bóng bẩy: rơi dây chuyền, viên đặc biệt, hoạt hình mượt [G2]. `rembound/Match-3-Game-HTML5` (MIT) chỉ là mã mẫu. Rất dễ ra "game rác" nếu làm vội. Rủi ro giống "look" của game thương hiệu (viên ngọc, kẹo) phải tránh. |

`G = 0,40·75 + 0,25·20 + 0,20·75 + 0,15·55 = 30 + 5 + 15 + 8,25 ≈ 58`.

Nhu cầu ghép 3 cao nhất trong ba game, nhưng kho đã đủ. Muốn có điểm cho ghép 3 thì mời studio làm (§6).

## 5. Trò chữ tiếng Việt: danh sách từ lấy ở đâu?

Chỉ nhận nguồn MIT/Apache/BSD/zlib/CC0 hoặc tự soạn. Đã kiểm ngày 21/12/2026:

| Nguồn | Giấy phép ghi | Gốc dữ liệu | Kết luận |
|---|---|---|---|
| Danh sách Viet11K/22K/39K/74K của Hồ Ngọc Đức (Free Vietnamese Dictionary Project) | GPL ([trang dự án](https://informatik.uni-leipzig.de/~duc/software/misc/wordlist.html), không mở được từ đây; GPL theo [duyet/vietnamese-wordlist](https://github.com/duyet/vietnamese-wordlist)) | gốc | **Loại**: GPL |
| `duyet/vietnamese-wordlist` | GPL | lấy từ Hồ Ngọc Đức | **Loại**: GPL |
| `dictionary-vi` (npm, wooorm) | GPL-2.0 cho file từ điển, MIT cho phần mã | hunspell-vi | **Loại**: dữ liệu GPL |
| `1ec5/hunspell-vi` | không thấy câu giấy phép trên trang | README ghi gốc từ GNU Aspell và danh sách của Hồ Ngọc Đức | **Loại**: gốc GPL |
| `@vntk/dictionary` (npm) | file LICENSE ghi MIT (đã đọc) | trong gói có đúng các file `Viet11K.txt`... `Viet74K.txt`, trùng tên và nội dung kiểu danh sách Hồ Ngọc Đức; README không ghi nguồn | **Loại**: gắn nhãn MIT lên dữ liệu gốc GPL, không đáng tin |
| `@cspell/dict-vi-vn` (npm) | LICENSE MIT (đã đọc), README ghi "Some packages may have other licenses included" | dựng từ `src/hunspell/vi.dic` (file Hunspell) | **Loại**: rất có thể là dữ liệu hunspell-vi, gốc GPL |
| Wiktionary tiếng Việt | CC BY-SA | | **Loại**: không thuộc danh sách giấy phép được nhận |

**Kết luận: không có nguồn danh sách từ tiếng Việt nào đủ sạch giấy phép. Phải tự soạn.**

Cách tự soạn:

- Soạn tay theo chủ đề quen thuộc với mọi lứa tuổi: gia đình, trường học, con vật, cây cối, món ăn, thời tiết, đồ dùng, nghề nghiệp, Tết, quê hương. Mục tiêu 1.500 đến 3.000 từ ghép hai tiếng.
- Không chép từ các danh sách GPL ở trên, cũng không dùng chúng để lọc tự động rồi giữ kết quả.
- Lưu ở dạng tệp dữ liệu trong `public/g/` (không gọi mạng), có dòng ghi "Danh sách từ do Game9K tự soạn, CC0".
- **Lọc từ nhạy cảm**: danh sách chặn cũng tự soạn (tục, chửi, kỳ thị, bạo lực, tình dục, chính trị, tôn giáo, cờ bạc). Ví dụ danh sách Viet11K có các mục như "a dua", "ả đào", "ác thú": đó là lý do phải soạn tay chứ không lọc từ danh sách lớn. Repo `blue-eyes-vn/vietnamese-offensive-words` ghi MIT trên GitHub nhưng chưa đọc file LICENSE; chỉ tham khảo sau khi kiểm.
- Hai người duyệt mỗi từ. Từ nào nghi ngờ thì bỏ. Mỗi bàn chữ tạo tự động phải kiểm để không ghép ra từ trong danh sách chặn.

## 6. Đề xuất thay thế cho bắn bóng và ghép 3

Không tự làm. Thay vào đó:

1. **Bắn bóng: tuyển lên kệ.** Chấm 27 game không bị ẩn theo quy trình tuyển chọn (`docs/quy-tac/05-studio-va-tuyen-chon-game.md`, `docs/nghiep-vu/09-tuyen-chon-game.md`, `tools/catalog/curate.mjs`), chọn 3 đến 5 game tốt nhất (ứng viên: Bubble Shooter Classic Pop, Bubble Shooter POP, Bubble Shooter Treasure Rush, Bubble Voyage, Christmas Buster cho mùa Giáng Sinh) và đưa từ TRIAL lên SHELF. Kiểm từng game: không quảng cáo chen ngang, tải nhanh, chơi được trên điện thoại.
2. **Ghép 3: giữ 19 game đang chọn, đẩy game có số liệu tốt.** Jewel Christmas Mania nên nằm ở hàng theo mùa Giáng Sinh. Xem lại game ghép 3 có "look" gần game thương hiệu (kẹo, ngọc) trước khi đưa lên hàng nổi bật.
3. **Mời studio làm bản có điểm.** Đưa "bắn bóng / ghép 3 có `g9k.js`" vào danh sách thể loại cần ở `/studio/submit`. Studio có SDK thì có điểm, kỷ lục và Thách bạn mà Game9K không phải tự làm.
4. **Chấm lại sau 21 ngày** khi có thêm số liệu (§2) và khi đã có sự kiện tìm kiếm. Nếu nhu cầu tăng rõ và không studio nào gửi bản có điểm, chấm lại cổng 1.

## 7. Phác trò chữ tiếng Việt (để giao cho phiên làm game)

Tên tạm: **"Ghép tiếng cùng Chip"**. Không dùng tên, hình, luật hay "look" của Wordle, Word World, Boggle hay game chữ thương hiệu nào.

### Luật chơi riêng

- Tiếng Việt viết theo **tiếng** (âm tiết). Game dùng đơn vị là tiếng có dấu đầy đủ, không phải chữ cái. Người chơi không phải gõ dấu trên điện thoại.
- Bàn 4×4 ô, mỗi ô là một tiếng (ví dụ "học", "sinh", "trường", "hoa", "mai"...). Bàn được tạo sao cho chứa ít nhất 12 từ trong danh sách.
- Người chơi vuốt hoặc chạm lần lượt **hai hoặc ba ô kề nhau** (ngang, dọc, chéo) để ghép thành một từ. Ví dụ "học" + "sinh" = "học sinh".
- Từ đúng: ô sáng lên, Chip vỗ tay, cộng điểm. Từ hai tiếng 10 điểm, ba tiếng 25 điểm. Một từ chỉ tính một lần.
- Lượt chơi 90 giây. Thêm gợi ý chủ đề của bàn (ví dụ "Hôm nay: Tết") để trẻ em cũng chơi được.
- Hết giờ: hiện các từ đã tìm và **các từ còn sót kèm nghĩa ngắn**, để người chơi học thêm từ (hợp tuyên ngôn "chơi để hiểu thế giới").

### Phong cách hình

- Linh vật cáo **Chip** đứng cạnh bàn, có 3 trạng thái: chờ, vui khi đúng, nghiêng đầu khi sai.
- Ô bo tròn như thẻ giấy, màu ấm (cam Chip, kem, xanh lá nhạt), chữ to ≥ 22px trên điện thoại, font có dấu tiếng Việt chuẩn, nhúng sẵn trong `public/g/`.
- Độ nảy: đường nối phát sáng khi vuốt, ô bật khi chọn, "+10" bay lên, rung nhẹ khi sai, pháo giấy khi lập kỷ lục. Dùng `fx.js` sẵn có.
- Bìa `public/g/covers/`: Chip cầm thẻ chữ, không chữ nhỏ.

### Báo điểm qua `g9k.js`

- `round_start`: khi người chơi ghép từ đầu tiên (hoặc bấm Bắt đầu), không phải khi vừa mở trang.
- `round_end`: một lần, khi hết 90 giây, kèm điểm là số. Chiều điểm `DESC` (cao hơn tốt hơn).
- Bỏ giữa chừng thì gửi `round_end` không điểm, như cách đợt 2 làm với game tính giờ.

### Thử thách ngày

**Hợp.** Bàn chữ tạo từ hạt giống là ngày (`YYYY-MM-DD`), nên mọi người cùng ngày có cùng bàn. `DailyChallenge` đã có `goal = SCORE`, đặt `target` theo phân vị điểm sau vài ngày. Thách bạn so trên cùng bàn nên công bằng. Ngoài bàn ngày, có chế độ "Bàn ngẫu nhiên" để chơi tiếp.

### Việc phải làm trước khi viết mã

1. Soạn và duyệt danh sách từ + danh sách chặn (§5). Ghi người duyệt và ngày.
2. Mời một nhóm nhỏ (gia đình, học sinh) chơi thử bản giấy hoặc bản mẫu 5 bàn để chắc luật dễ hiểu trong 10 giây.
3. Dòng `GameCuration` đi trong một migration cho cả đợt, theo CLAUDE.md. Tài liệu này không tạo migration nào.

## 8. Đã làm và chưa làm

- Supabase: chỉ chạy SELECT đọc số liệu (`GameCuration`, `PlayEvent`, `TrackEvent`). Không DDL, không ghi, không migration.
- Chưa mở được bản gốc các trang số liệu ngành (bị chặn mạng); các ý [G1] đến [G4] lấy từ trích đoạn tìm kiếm.
- Chưa có số liệu tìm kiếm `/search` vì chưa ghi sự kiện tìm kiếm.

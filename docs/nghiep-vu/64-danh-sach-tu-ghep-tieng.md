# 64 · Danh sách từ cho "Ghép tiếng cùng Chip"

Ngày soạn: 21/12/2026. **Trạng thái: chờ chủ dự án và hai người duyệt.** Chưa có mã game, chưa có migration.

Sửa 25/12/2026: bỏ 7 từ, thêm 6 tiếng và 230 cụm chặn, gộp chủ đề bàn "Tính cách tốt" với "Cảm xúc tốt" (§5, §6, §8). Lần sửa này **không** thay cho lượt duyệt của hai người ở §9.

Danh sách từ và danh sách chặn cho trò chữ "Ghép tiếng cùng Chip" (phác luật chơi ở `docs/nghiep-vu/63-cham-cong-1-tro-chu-ban-bong-ghep-3.md` §7, PR #271). Bàn 4×4, mỗi ô một **tiếng** có dấu; người chơi nối 2–3 ô kề nhau thành một từ. Hết giờ, game hiện các từ còn sót kèm nghĩa ngắn.

| File | Là gì |
|---|---|
| `public/g/word-link/words.tsv` | Danh sách từ, game tải về (120 KB, 36 KB khi nén gzip). |
| `tools/ghep-tieng/chan.txt` | Danh sách chặn. **Không** chép vào `public/`. |
| `tools/ghep-tieng/kiem-tra.mjs` | Kiểm danh sách, in thống kê, thử tạo bàn. `node tools/ghep-tieng/kiem-tra.mjs` (thêm `--chu-de` để thử bàn theo chủ đề, `--mau 30` để in 30 từ ngẫu nhiên). |
| `tests/player/ghep-tieng-tu.test.ts` | Test chạy trong `npm run test:player`. |

Đề bài ghi `public/g/ghep-tieng/tu.tsv`. Skill `game9k-english-urls` (chủ dự án 19/12/2026) bắt mọi file trong `public/` có tên tiếng Anh, và test `english-urls` sẽ đỏ với tên tiếng Việt, nên file nằm ở `public/g/word-link/words.tsv`. Hai từ `word`, `words` và đuôi `.tsv` được thêm vào danh sách duyệt của test đó. Thư mục `tools/` và tài liệu giữ tên tiếng Việt vì không phải đường dẫn công khai.

## 1. Nguồn và giấy phép

- **Game9K tự soạn toàn bộ, phát hành CC0 1.0.** Dòng đầu file: `# Danh sách từ do Game9K tự soạn, CC0 1.0. …`. Danh sách chặn cũng tự soạn, cũng CC0.
- Soạn từ hiểu biết tiếng Việt của người soạn, theo chủ đề. **Không** tải, chép, lọc tự động hay đối chiếu với bất kỳ danh sách hay từ điển nào: Hồ Ngọc Đức Viet11K–74K, `duyet/vietnamese-wordlist`, hunspell-vi, `dictionary-vi`, `@vntk/dictionary`, `@cspell/dict-vi-vn`, Wiktionary, từ điển in (lý do ở tài liệu 63 §5). Không cài gói nào trong số đó.
- Nghĩa ngắn cũng tự viết, không chép định nghĩa từ điển.

## 2. Định dạng

- TSV, UTF-8, xuống dòng `\n`. Dòng 1: ghi chú CC0 (bắt đầu bằng `#`). Dòng 2: tiêu đề `tu	chu_de	do_kho	nghia`. Sắp theo thứ tự chủ đề ở bảng §6, rồi theo bảng chữ cái tiếng Việt (`Intl.Collator('vi')`).
- `tu`: 2 hoặc 3 tiếng, chữ thường, chuẩn Unicode **NFC**, các tiếng cách nhau đúng một dấu cách.
- `chu_de`: một trong 23 mã cố định (`TOPICS` trong `kiem-tra.mjs`).
- `do_kho`: `1` dễ (trẻ 6+ hiểu), `2` vừa, `3` khó (từ Hán Việt hay từ ít gặp hơn với trẻ, vẫn là từ thông dụng).
- `nghia`: một câu tiếng Việt 3–12 tiếng, viết cho trẻ em hiểu. Tên riêng trong nghĩa (Tết, Trung thu, Mặt Trời, Trái Đất) viết hoa như bình thường; chỉ cột `tu` là chữ thường.

## 3. Kiểu bỏ dấu: **kiểu mới**

Toàn bộ danh sách dùng kiểu bỏ dấu mới: với vần `oa`, `oe`, `uy` không có phụ âm cuối, dấu đặt trên chữ thứ hai.

| Dùng | Không dùng |
|---|---|
| hoà, hoả, hoạ, khoá, toà | hòa, hỏa, họa, khóa, tòa |
| khoẻ, xoè, loé | khỏe, xòe, lóe |
| thuỷ, luỹ, nhuỵ | thủy, lũy, nhụy |

Các vần khác không đổi giữa hai kiểu (`hoàn`, `thuyền`, `quả`, `mùa`, `mía`). Bộ kiểm tra tính vị trí dấu đúng cho từng tiếng và báo lỗi nếu gặp kiểu cũ, nên khi thêm từ mới không cần nhớ quy tắc: chạy `node tools/ghep-tieng/kiem-tra.mjs` là biết.

## 4. Quy tắc chọn từ

1. Từ có thật, thông dụng, mọi lứa tuổi; phần lớn trẻ 6+ hiểu (48% số từ là độ khó 1).
2. Ưu tiên từ hai tiếng. Từ ba tiếng chỉ nhận khi là **một tên gọi chung dùng như một từ và ai cũng biết**: `bánh trung thu`, `xe cứu hoả`, `cầu trượt nước`, `hươu cao cổ`, `bảng cửu chương`. Không nhận cụm tự do (`xe đạp điện`, `máy giặt đồ`, `cá vàng nhỏ`, `máy bay giấy`). Phân vân thì bỏ.
3. Không tên riêng (người, nơi chốn, thương hiệu, game). Tên hành tinh (`sao hoả`, `sao mộc`) là tên gọi chung tiếng Việt nên được giữ.
4. Thêm từ dùng chung tiếng với từ đã có (`hoa`, `nước`, `cá`, `cây`, `nhà`, `bánh`, `học`…) để bàn 4×4 có nhiều từ đan nhau.
5. Nghĩa đúng khoa học ở chủ đề vũ trụ: `mặt trăng` là vệ tinh của Trái Đất, `sao hải vương` là hành tinh xa nhất, `cá voi` là thú biển thở bằng phổi.

## 5. Quy tắc loại từ và danh sách chặn

Theo `docs/quy-tac/02-noi-dung-an-toan.md`, không đưa vào danh sách từ:

| Nhóm | Ví dụ loại |
|---|---|
| Tục, chửi, tình dục, kỳ thị; từ bình thường nhưng có **nghĩa lóng tục hay chê bai phổ biến** | xem "Từ đã bỏ vì nghĩa lóng" dưới đây |
| Bạo lực, vũ khí, chiến tranh, chết chóc, bệnh nặng | súng, kiếm, lính, pháo đài, bệnh nặng |
| Rượu, bia, thuốc lá, chất cấm | rượu, bia, thuốc lá |
| Cờ bạc, đỏ đen, xổ số, cá cược, bài lá, quay thưởng | đỏ đen, xổ số, lô tô, bầu cua |
| Chính trị, tôn giáo, mê tín | chùa, nhà thờ, cúng bái, xem bói |
| Ma quỷ, phù thuỷ, người ngoài hành tinh, UFO, chuyện kỳ bí | ma, quỷ, yêu tinh, đĩa bay |
| Tên riêng, thương hiệu, tên game thương hiệu | tên thành phố, tên hãng |
| Hán Việt quá khó hoặc ít dùng | |

**Từ không đưa vào hoặc đã bỏ vì nghĩa lóng** (từ bình thường, nhưng có nghĩa lóng tục hay chê bai mà học sinh hay dùng): `bươm bướm`, các từ có tiếng `bưởi`, `trà xanh`, `dế mèn`, `dê con`, `bánh bèo` (không đưa vào khi soạn); `chim non`, `áo mưa` (đã soạn rồi bỏ, §8). Các tiếng hay cụm có nghĩa lóng nằm trong `chan.txt` để bàn không vô tình ghép ra.

**Danh sách chặn** (`tools/ghep-tieng/chan.txt`): 102 tiếng và 375 cụm 2–3 tiếng (trước 25/12/2026: 96 và 145), chia 7 nhóm: (1) tục, tình dục, quan hệ người lớn; (2) chửi, xúc phạm, kỳ thị; (3) bạo lực, chết chóc, tự hại, bệnh nặng; (4) rượu bia, chất cấm; (5) cờ bạc; (6) tôn giáo, mê tín, ma quỷ, chuyện kỳ bí; (7) chính trị. Tài liệu này không chép lại các từ tục; xem trực tiếp file nếu cần.

- Một **tiếng** trong danh sách chặn không bao giờ có trong từ nào và không bao giờ lên bàn.
- Một **cụm** thường gồm các tiếng bình thường có trong danh sách (ví dụ "đỏ" và "đen" đều là màu). Không từ nào được trùng hay chứa cụm đó, và trên bàn không được có đường ô kề nhau đọc ra cụm đó **theo bất kỳ chiều nào**, vì người chơi vuốt được cả hai chiều.
- Bộ tạo bàn trong `kiem-tra.mjs` loại mọi bàn có mục chặn. Game thật phải làm y như vậy (dùng chung `findBlocked`, hoặc chép logic sang mã game; khi đó danh sách chặn cần đi theo game dưới dạng khác, vì file này không được nằm trong `public/`, xem §9).

**Tiếng có thể đứng lẻ trên một ô** mà nhìn riêng thì hơi nhạy cảm (chủ dự án đồng ý cách xử lý ngày 25/12/2026):

- **Không còn đứng lẻ:** `mày`, `cúng`, `bói`, `đâm`, `cút`, `lính`. Đã bỏ 7 từ chứa chúng (`lông mày`, `ấm cúng`, `chim bói cá`, `đâm chồi`, `chim cút`, `trứng cút`, `lính cứu hoả`) và đưa 6 tiếng này vào danh sách chặn dạng tiếng.
- **Giữ lại, thêm cụm chặn:** `tử` (sư tử, tử tế): tử hình, tử thi, tử trận, tử sĩ. `gái` (chị gái, con gái): mê gái, tán gái, cua gái. `pháo` (pháo hoa): đại pháo, pháo kích. `tiên` (tổ tiên): ông tiên. `hồn` (hồn nhiên): cô hồn, cầu hồn.
- **Chặn thêm theo góp ý phiên duyệt:** cờ vàng, bò đỏ, ba que, thắt cổ, cặp bồ, tiểu tam, ngoại tình, sinh dục, tổ tôm, tam cúc, xì tố.

**Cụm rà thêm ngày 25/12/2026, chờ chủ dự án xem.** 207 cụm cùng loại, tự soạn, đều ghép được từ tiếng đang có trong danh sách và không trùng từ nào của danh sách. Vài cụm có nghĩa bình thường nhưng vẫn chặn cho chắc, vì chặn một cụm chỉ khiến bàn tránh xếp các ô đó cạnh nhau, không làm mất từ. Muốn bỏ cụm nào thì xoá dòng đó trong `chan.txt`.

| Nhóm | Số cụm | Cụm thêm |
|---|---:|---|
| Chính trị nhạy cảm | 25 | ba sọc, hoàng sa, trường sa, biển đông, lưỡi bò, bán nước, đấu tố, thuyền nhân, vượt biên, giải phóng, đảo chính, đấu tranh, bí thư, cộng hoà, cộng nô, cộng quân, hồng quân, tàu cộng, trung cộng, thái thú, thiên an môn, đình công, bãi công, bãi khoá, tuần hành |
| Tự hại | 11 | tự sát, tự rạch, rạch tay, rạch mặt, nhảy sông, buộc cổ, nhịn ăn, sinh tử, cảm tử, quyết tử, tử thương |
| Quan hệ người lớn | 76 | bắt bồ, bồ nhà, cặp kè, cắm sừng, người tình, tình nhân, tình địch, tình tay ba, vợ bé, vợ nhỏ, ly hôn, ly dị, ly thân, thả thính, trăng hoa, nguyệt hoa, động phòng, hôn môi, hôn lưỡi, mê trai, tán trai, cua trai, dại trai, ham trai, dại gái, ham gái, gái tơ, trai tơ, gái ôm, làm gái, gái bán hoa, làng chơi, nhà thổ, vũ trường, hộp đêm, chăn dắt, chăn rau, hàng ngon, mát xa, phim nóng, phim đen, phim heo, phim con heo, cảnh nóng, ảnh nóng, vòng một, vòng ba, dạng chân, háo sắc, sắc dục, sắc tình, xuân tình, xuân dược, hứng tình, kích dục, dục vọng, tính dục, động dục, thú tính, giao hợp, giao hoan, hành lạc, hoan lạc, lạc thú, sinh lý, thụ tinh, tinh trùng, tinh hoàn, dương vật, quy đầu, cậu nhỏ, âm đạo, âm hộ, âm vật, đầu ti, hậu môn |
| Cờ bạc, bài bạc | 36 | ba cây, bài cào, bài tây, bài ba lá, bài bạc, cát tê, bộ bài, quân bài, con bài, ván bài, bốc bài, chia bài, cắt bài, lật bài, con bạc, chơi bạc, thắng bạc, nhà bạc, chiếu bạc, canh bạc, ván bạc, cờ gian, lắc bầu, đá gà, bán độ, bắt độ, vé số, dò số, quay số, chơi số, số đỏ, soi cầu, đánh lô, chơi lô, con lô, quay hũ |
| Chuyện ma, kỳ bí, mê tín | 59 | âm hồn, hương hồn, bắt hồn, âm ti, âm gian, dương gian, người âm, suối vàng, chín suối, về trời, hồi dương, áo quan, đầu lâu, xương người, nhà hoang, hồ ly, thành tinh, người sói, siêu nhiên, đồng cô, bà đồng, thầy đồng, bà cốt, thầy bà, thầy tướng, tướng số, tử vi, lá số, hoàng đạo, phong thuỷ, cầu cơ, giải hạn, vận hạn, sao quả tạ, vàng mã, hàng mã, hoá vàng, cầu an, cầu siêu, cầu tự, cầu tài, cầu may, cầu phúc, tế lễ, tế trời, thổ địa, thổ công, ông địa, tiên cá, tiên đồng, tiên nhân, thành tiên, tam bảo, đạo sĩ, đạo giáo, đạo hồi, giáo hội, giáo sĩ, hành hương |

**Đã cân nhắc, chưa chặn, chờ chủ dự án quyết:** `nhà nước` (hai tiếng dùng nhiều nhất nhì, từ trung tính), `mây mưa` và `chăn gối` (nghĩa đen là thời tiết, đồ dùng), `vòng quay`, `âm dương`, `ông táo`, `công an`, `đồng tính`.

## 6. Thống kê

Chạy `node tools/ghep-tieng/kiem-tra.mjs` ngày 25/12/2026, sau khi sửa. Số của bản 21/12/2026 ghi trong ngoặc khi khác.

- **2.089 từ** (2.096): 1.876 từ hai tiếng, 213 từ ba tiếng (**10,2%**).
- Độ khó: **1 dễ 1.002**, **2 vừa 929**, **3 khó 158**.
- **1.462 tiếng** (1.468) khác nhau. Mỗi tiếng có mặt trung bình trong **3,00 từ**. **701 tiếng (48%)** chỉ xuất hiện trong một từ: các tiếng này hiếm khi lên bàn vì ít cách ghép.
- Tiếng dùng nhiều nhất: hoa 47, nước 47, cá 43, cây 42, nhà 42, bánh 41, học 40, quả 32, xe 32, con 28.

| Mã | Chủ đề | Số từ | Bàn theo chủ đề đạt ≥ 12 từ | Trung bình từ/bàn |
|---|---|---:|---:|---:|
| `gia-dinh` | Gia đình | 124 | 100% | 19,5 |
| `truong-hoc` | Trường học | 147 | 100% | 16,6 |
| `con-vat` | Con vật | 157 | 100% | 15,7 |
| `cay-hoa` | Cây cối và hoa | 111 | 100% | 17,0 |
| `mon-an` | Món ăn Việt | 172 | 100% | 18,7 |
| `do-uong` | Đồ uống không cồn | 39 | 100% | 16,1 |
| `trai-cay` | Trái cây | 68 | 100% | 15,5 |
| `thoi-tiet` | Thời tiết và mùa | 85 | 100% | 16,7 |
| `thien-nhien` | Thiên nhiên | 93 | 100% | 16,1 |
| `do-dung` | Đồ dùng trong nhà | 116 | 100% | 14,7 |
| `quan-ao` | Quần áo | 69 | 100% | 14,8 |
| `nghe-nghiep` | Nghề nghiệp | 90 | 100% | 13,7 |
| `phuong-tien` | Phương tiện | 83 | 100% | 14,7 |
| `the-thao` | Thể thao | 68 | 100% | 14,4 |
| `nghe-thuat` | Âm nhạc và nghệ thuật | 91 | 100% | 13,5 |
| `co-the` | Cơ thể | 73 | 100% | 16,9 |
| `cam-xuc` | Cảm xúc tốt (bàn gộp thêm `tinh-cach`) | 70 | 100% | 14,8 |
| `tinh-cach` | Tính cách tốt | 70 | gộp vào `cam-xuc` | |
| `mau-hinh` | Màu sắc và hình dạng | 68 | 100% | 15,5 |
| `tet-le-hoi` | Tết và lễ hội dân gian | 73 | 100% | 13,5 |
| `que-huong` | Quê hương | 75 | 100% | 15,6 |
| `khoa-hoc` | Vũ trụ và khoa học | 84 | 100% | 13,1 |
| `do-choi` | Đồ chơi và trò chơi dân gian | 63 | 98,5% | 13,4 |

Cột "bàn theo chủ đề": 200 bàn mỗi chủ đề (`--chu-de`), bàn ưu tiên từ của chủ đề cho gợi ý "Hôm nay: …".

**Chủ đề bàn gộp "Tính cách tốt" với "Cảm xúc tốt"** (chủ dự án đồng ý 25/12/2026). Từ chỉ tính cách ít dùng chung tiếng với nhau: đứng riêng chỉ 52,5% bàn đạt (bản 21/12/2026), gộp lại thì 200/200 bàn đạt. Vì vậy `tinh-cach` chỉ còn là mã ở cột `chu_de` của file từ, **không là chủ đề bàn riêng**. Danh sách chủ đề bàn là `BOARD_TOPICS` trong `kiem-tra.mjs` (22 chủ đề; mã `cam-xuc` lấy từ của cả hai, tên "Cảm xúc và tính cách tốt"); `makeBoard` báo lỗi nếu nhận mã `tinh-cach`.

So với số phiên duyệt đo ngày 24/12: số từ (2.089), bàn chung (500/500 bàn đạt ≥ 12 từ, 0 bàn còn mục chặn) và chủ đề gộp (200/200) đều khớp, kể cả sau khi thêm các cụm ở §5. Chủ đề `do-choi` là chủ đề duy nhất dưới 100% (98,5%, tức 3/200 bàn dưới 12 từ; bản 21/12/2026 là 98%).

## 7. Thử tạo bàn

Cách tạo (hàm `makeBoard`, tất định theo hạt giống):

1. Đặt một từ ngẫu nhiên theo một đường ô kề nhau.
2. Lặp: chọn một ô đã có tiếng, chọn một từ chứa tiếng đó, đặt phần còn lại của từ vào các ô trống kề bên (ô dùng chung phải trùng tiếng).
3. Ô còn trống nhận một tiếng ngẫu nhiên trong danh sách.
4. Tối ưu cục bộ 250 bước: đổi một ô sang một tiếng ghép được với ô kề, giữ nếu số từ không giảm và không sinh mục chặn.
5. Đếm mọi đường 2–3 ô đọc ra từ trong danh sách. Bàn có mục chặn hoặc dưới 12 từ thì thử lại với hạt giống phụ `<hạt giống>#1`, `#2`… (tối đa 20 lần, vẫn tất định: cùng ngày `YYYY-MM-DD` luôn ra cùng bàn).

Kết quả 1.000 bàn, đo lại 25/12/2026 (hạt giống `thu-chung-0` … `thu-chung-999`, không theo chủ đề):

- **1.000/1.000 bàn đạt ≥ 12 từ (100%)**. 95,9% đạt ngay lần đặt đầu, 4,1% cần thử lại hạt giống phụ.
- Trung bình **17,9 từ/bàn**, ít nhất 12.
- **0 bàn** còn mục chặn.
- Chạy mất khoảng 20 giây cho 1.000 bàn trên máy tạo PR (khoảng 20 ms một bàn). Trên điện thoại tầm trung có thể chậm hơn vài lần: game nên tạo bàn ngày sẵn (hoặc tạo trong Web Worker) chứ không chặn giao diện.

Bản đầu chưa có bước 4 chỉ đạt 18% ngay lần đầu và 96,8% sau khi thử lại, trung bình 12,9 từ/bàn. Bước tối ưu là phần làm bàn dày từ.

## 8. Lượt rà riêng sau khi soạn

Sau khi soạn xong, đọc lại toàn bộ 2.098 từ một lượt riêng để tìm nghĩa lóng xấu, từ phạm nhóm cấm và nghĩa sai.

- **Bỏ 2 từ**: `áo mưa` (nghĩa lóng phổ biến, đưa vào danh sách chặn) và `đỡ đần` (để tiếng `đần`, một lời chê, không đứng lẻ trên bàn). Danh sách còn 2.096 từ.
- **Sửa 8 nghĩa**: `ngay ngắn` (trước ghi nhầm là "thẳng thắn"), `bò sát` (nghĩa vòng lặp), `hoa đào` và `hoa ti gôn` ("hoa hồng" dễ hiểu nhầm là hoa hồng; sửa thành "màu hồng"), `mặt trăng` (mặt trăng không tự phát sáng: sửa thành vệ tinh của Trái Đất), `khủng long` (không phải loài nào cũng khổng lồ), `cá voi` (không phải loài nào cũng lớn nhất), `chim gáy`.
- **Thêm 38 mục chặn**: cụm do hai tiếng bình thường trong danh sách ghép ra nghĩa xấu khi đứng cạnh nhau, ví dụ `bao cao su`, `tình dục`, `trẻ trâu`, `bắt cóc`, `cắt cổ`, `nhảy cầu`, `phóng hoả`, `quân đội`, `bộ đội`, `bác hồ`, `cờ đỏ`, `thầy bói`, `ông trời`.
- Trước lượt rà, lúc viết danh sách chặn, đã bỏ thêm `chim non` và chuyển các tiếng `cúng`, `bói`, `mày`, `đần` từ "tiếng chặn" sang "cụm chặn" vì chúng nằm trong từ tốt (`ấm cúng`, `chim bói cá`, `lông mày`, `đỡ đần`).

Người soạn không phải người bản ngữ ở mọi vùng; nghĩa lóng thay đổi nhanh và khác theo vùng. Vì vậy hai người duyệt (§9) vẫn là bước bắt buộc.

**Sửa ngày 25/12/2026** theo góp ý của phiên duyệt, chủ dự án đồng ý: bỏ 7 từ, thêm 6 tiếng chặn và 23 cụm chặn nêu đích danh; rà thêm 207 cụm cùng loại (§5). `cúng`, `bói`, `mày` vì vậy quay lại dạng "tiếng chặn". Danh sách còn 2.089 từ.

## 9. Hướng dẫn duyệt cho 2 người

Mỗi từ phải được **hai người** đọc (tài liệu 63 §5). Từ nào một trong hai người nghi ngờ thì bỏ.

**Chuẩn bị**

1. Mở `public/g/word-link/words.tsv` bằng Google Sheets hoặc Excel (Tệp › Nhập, chọn phân cách bằng Tab, UTF-8). Bỏ qua dòng 1 (ghi chú).
2. Thêm 6 cột bên phải: `duyet_1`, `nguoi_1`, `ngay_1`, `duyet_2`, `nguoi_2`, `ngay_2`. Không gửi bảng này ra ngoài nhóm duyệt.
3. Mỗi người đọc **cả danh sách**, không chia đôi: người 1 điền 3 cột `_1`, người 2 điền 3 cột `_2`, không xem cột của người kia trước khi xong.

**Cách đánh dấu** (cột `duyet_1` hoặc `duyet_2`)

| Ghi | Nghĩa |
|---|---|
| để trống | Đồng ý giữ nguyên |
| `BỎ: <lý do>` | Bỏ từ. Lý do ngắn: `lóng`, `khó`, `không phải từ`, `vùng miền`, `nhóm cấm`… |
| `NGHĨA: <nghĩa mới>` | Sửa nghĩa (3–12 tiếng) |
| `KHÓ: <1/2/3>` | Đổi độ khó |
| `CHỦ ĐỀ: <mã>` | Đổi chủ đề (mã ở §6) |
| `CHẶN: <cụm>` | Thêm một cụm vào danh sách chặn (không bỏ từ) |

Cũng đọc `tools/ghep-tieng/chan.txt` và §5 ("tiếng có thể đứng lẻ"), ghi đề xuất vào cuối bảng.

**Gộp kết quả**

- Một người ghi `BỎ` là bỏ.
- Hai người cùng sửa một từ mà khác nhau: chủ dự án chọn.
- Gửi bảng đã điền cho phiên làm việc tiếp theo. Phiên đó sửa `words.tsv` và `chan.txt`, chạy `node tools/ghep-tieng/kiem-tra.mjs` và `npm run test:player`, cập nhật thống kê ở §6–7 và ghi một dòng vào bảng dưới đây. Nếu sau khi bỏ từ mà danh sách dưới 2.000 từ hoặc tỉ lệ bàn đạt dưới 90%, phiên đó soạn thêm từ (cũng tự soạn, cũng qua hai người duyệt).

**Nhật ký duyệt** (để trống, chờ chủ dự án)

| Vòng | Người duyệt 1 | Ngày | Người duyệt 2 | Ngày | Số từ bỏ | Số từ sửa | Chủ dự án chốt | Ngày |
|---|---|---|---|---|---:|---:|---|---|
| 1 | | | | | | | | |

## 10. Việc cho phiên làm game

- Game tải `words.tsv` một lần (36 KB gzip), không gọi mạng nào khác.
- Danh sách chặn **không** được nằm trong `public/`. Hai cách: (a) tạo bàn ngày trên máy chủ hoặc lúc build, chỉ gửi 16 tiếng xuống trình duyệt; (b) nếu tạo bàn ngẫu nhiên trên máy, build ra một file chỉ chứa **mã băm** của các cụm chặn, không chứa chữ. Chọn cách nào là việc của phiên làm game; cả hai đều phải chạy `findBlocked` hoặc logic tương đương.
- Bàn ngày dùng hạt giống `YYYY-MM-DD`. Gợi ý chủ đề: chọn trong `BOARD_TOPICS`, không dùng `tinh-cach` làm chủ đề riêng (§6).
- Màn hết giờ hiện các từ còn sót kèm `nghia`.
- Phiên làm game vẫn phải qua các cổng của skill `game9k-own-game-quality` trước khi viết mã.

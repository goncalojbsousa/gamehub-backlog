# Bài mẫu tiếng Việt

Dùng cho nhóm Facebook, Voz, Tinhte, Spiderum, Discord Việt. Mỗi loại có **bản ngắn** và **bản dài**. Đọc [README.md](README.md) (checklist) trước khi đăng, và **sửa lời theo giọng của bạn**: bài giống hệt nhau ở nhiều nhóm dễ bị Facebook đánh dấu spam.

## Điều có thật được phép nói (kiểm trong mã ngày 19/12/2026)

| Nói được | Nguồn trong repo |
| --- | --- |
| Miễn phí, chơi ngay trong trình duyệt, không cần cài, không bắt đăng ký trước khi chơi | `docs/quy-tac/01-san-pham.md` P3 |
| Khoảng 300 game tuyển chọn (lọc từ hơn 20.000 game của nhà phát hành), cộng 21 game Game9K tự làm (21/12) | `src/data/selection.json` (324 mục), `src/data/own-games.ts`, trang `/parents` |
| Game tự làm: Ô ăn quan, Cờ caro, Sudoku 4 mức, Ghép số 2048, Dò mìn, Lật thẻ trí nhớ, Tính nhẩm 60 giây, Rắn săn mồi, Xếp 5 bi, Cờ vua 3D, Xe ủi tuyết, Đấu pháo tuyết… | `src/data/own-games.ts` |
| Không game bài, cờ bạc, cá cược, không hộp quà may rủi, không crypto/NFT | `docs/quy-tac/02-noi-dung-an-toan.md` |
| Nhóm bạn và nhóm gia đình vào bằng mã mời (hết hạn sau 24 giờ), "Thách bạn" bằng một đường link | `/parents`, `src/constants/i18n/vi.ts` |
| Dưới 18 tuổi (khi đã khai năm sinh): tối đa 60 phút mỗi game, 180 phút mỗi ngày; ba mẹ đặt được mức thấp hơn | `/parents` |
| Không có chat, không tin nhắn riêng giữa người với người | `/parents`, `docs/nghiep-vu/39-hoi-chip-ve-game.md` |
| Chip (chú cáo hoa tiêu, không phải robot): trẻ em, dưới 18 và khách chỉ bấm câu hỏi soạn sẵn, Chip trả lời theo kịch bản, không gửi gì ra ngoài | `docs/nghiep-vu/39-hoi-chip-ve-game.md`, `src/lib/search/ai-gate.ts` |
| 12 ngôn ngữ | `src/constants/locales.ts`, trang `/about` |
| Studio nộp game miễn phí ở `/studio/submit` (cần đăng nhập, mở studio), Game9K duyệt theo bộ quy tắc G9K | `src/app/studio/`, `docs/quy-tac/05` |

**Không được nói:** "hơn 2.000 game" (con số cũ, nay chỉ đưa ra khoảng 300), "chơi cùng thời gian thực 4 người" (chưa thấy trong mã), "Hẹn giờ thiên văn" (sắp ra mắt), "không có quảng cáo nào" (một số game của nhà phát hành có quảng cáo riêng trong khung game), số người dùng, giải thưởng, "kiếm tiền".

## Link có UTM

Đường dẫn và khoá UTM đều tiếng Anh, chữ thường, gạch nối (skill `game9k-english-urls`). Mẫu:

```
https://game9k.com/?utm_source=<nguồn>&utm_medium=<loại>&utm_campaign=launch-2026-12&utm_content=<tên-nhóm-ngắn>
```

| Nơi đăng | Link |
| --- | --- |
| Nhóm Facebook game chung | `https://game9k.com/?utm_source=facebook&utm_medium=group&utm_campaign=launch-2026-12&utm_content=<ten-nhom>` |
| Nhóm phụ huynh | `https://game9k.com/parents?utm_source=facebook&utm_medium=group&utm_campaign=launch-2026-12&utm_content=<ten-nhom>` |
| Nhóm làm game | `https://game9k.com/studio?utm_source=facebook&utm_medium=group&utm_campaign=launch-2026-12&utm_content=<ten-nhom>` |
| Voz | `https://game9k.com/?utm_source=voz&utm_medium=forum&utm_campaign=launch-2026-12` |
| Tinhte | `https://game9k.com/?utm_source=tinhte&utm_medium=forum&utm_campaign=launch-2026-12` |
| Spiderum | `https://game9k.com/about?utm_source=spiderum&utm_medium=blog&utm_campaign=launch-2026-12` |
| Discord | `https://game9k.com/?utm_source=discord&utm_medium=community&utm_campaign=launch-2026-12&utm_content=<ten-server>` |
| Một game cụ thể | `https://game9k.com/play/g9k-mandarin-square-capturing?utm_source=...` (Ô ăn quan), `/play/g9k-gomoku` (Cờ caro), `/play/g9k-sudoku`, `/play/g9k-2048`, `/play/g9k-minesweeper` |

`<ten-nhom>` viết không dấu, gạch nối, ví dụ `hoi-cha-me-0-6-tuoi`. Như vậy xem số liệu sẽ biết nhóm nào mang người chơi thật về.

## Ảnh và video đính kèm (lấy từ repo)

| Dùng cho | File |
| --- | --- |
| Logo vuông, ảnh đại diện | `public/icon-512.png`, `docs/brand/live/app-icon.svg` |
| Ảnh chia sẻ mặc định (khung 1200×630) | `public/og-default.jpg` |
| Thanh menu thật trên điện thoại / máy tính | `docs/brand/live/nav-phone.png`, `docs/brand/live/nav-desk.png` |
| Bìa game tự làm (vuông) | `public/g/covers/o-an-quan.webp`, `caro.webp`, `merge-2048.webp`, `minesweeper.webp`, `memory-match.webp`, `mental-math.webp` |
| Chip | `docs/brand/chip-fox/chip-chan-dung.svg`, `public/brand/chip-fox/card-flying.svg` |
| Trang nhóm bạn (ảnh thiết kế) | `docs/design/v5/N4-trang-nhom.jpg`, `docs/screens/group-redesign/after/` |
| Video ngắn | Dựng theo `docs/video/02-quang-cao-15s-mot-cham-la-choi.md` (15 giây) hoặc phim `docs/video/film-08/` (bản 15s/30s) |

Gợi ý tốt nhất: **quay màn hình điện thoại 10–15 giây**: mở game9k.com, chạm một game tự làm (Ô ăn quan hoặc 2048), chơi luôn. Không quay ảnh bìa game của hãng khác cận cảnh; không có hình bài, xúc xắc, tiền.

---

## 1. Nhóm Facebook game chung (game online, game web, giải đố)

### Bản ngắn

> Chào cả nhà, mình là người làm **Game9K** (game9k.com), xin phép admin chia sẻ 🙏
>
> Đây là cổng game chơi ngay trên trình duyệt: chạm là chơi, không cần tải, không bắt đăng ký, chạy tốt trên điện thoại. Bọn mình chọn khoảng 300 game (giải đố, trí nhớ, 2048, đua xe, phiêu lưu…) và tự làm vài game Việt như Ô ăn quan, Cờ caro. Không có game bài, cờ bạc.
>
> Mọi người chơi thử rồi chê giúp mình nhé, game nào dở mình gỡ: [link UTM]

Ảnh: quay màn hình 10 giây mở trang và chơi Ô ăn quan, hoặc `public/og-default.jpg`.

### Bản dài

> Chào cả nhà, mình là người làm **Game9K** (game9k.com). Đã đọc nội quy nhóm, nếu bài không hợp thì admin cứ xoá giúp mình nhé.
>
> Bọn mình làm Game9K vì muốn có một chỗ chơi game nhẹ trên điện thoại mà:
> • **Một chạm là chơi**: không tải app, không bắt tạo tài khoản. Muốn giữ tiến trình thì đăng nhập sau.
> • **Ít mà hay**: lọc từ hơn 20.000 game của nhà phát hành còn khoảng 300 game theo điểm người chơi chấm. Có giải đố, trí nhớ, ghép số, đua xe, phiêu lưu, hành động nhẹ.
> • **Có game Việt tự làm**: Ô ăn quan, Cờ caro, Sudoku 4 mức, Dò mìn, Tính nhẩm 60 giây, 2048…
> • **Chơi với bạn bè**: lập nhóm bằng mã mời, cộng điểm chung, gửi "Thách bạn" bằng một đường link.
> • **Sạch**: không game bài, cờ bạc, không hộp quà may rủi, không crypto.
>
> Nói thật để mọi người biết: phần lớn game chạy từ máy chủ nhà phát hành nên một số game có quảng cáo riêng bên trong khung game. Game9K không thu tiền người chơi.
>
> Mình đang cần góp ý thật: game nào lag trên máy bạn, game nào nên gỡ, thể loại nào còn thiếu. Bình luận hoặc gửi ở trang Góp ý (game9k.com/feedback) đều được ạ.
>
> 👉 [link UTM]

Ảnh: 3 ảnh: `docs/brand/live/nav-phone.png`, bìa `o-an-quan.webp`, bìa `merge-2048.webp`; hoặc video 15 giây.

---

## 2. Nhóm phụ huynh, gia đình

Không nhắm vào trẻ em. Bài viết **cho ba mẹ**, nói rõ giới hạn và cái chưa làm được.

### Bản ngắn

> Chào các ba mẹ, mình là người làm trang game **Game9K**, xin phép admin chia sẻ một công cụ cho ba mẹ có con hay đòi chơi game điện thoại.
>
> • Không game bài, cờ bạc, không hộp quà may rủi; game bắn súng có nhãn 12+/16+.
> • Không có chat, không tin nhắn riêng giữa người với người. Trợ lý Chip với trẻ dưới 18 chỉ cho bấm câu hỏi soạn sẵn và trả lời theo kịch bản, không chat AI tự do.
> • Con dưới 18 (khai năm sinh khi tạo tài khoản): tối đa 60 phút mỗi game, 180 phút mỗi ngày, ba mẹ đặt mức thấp hơn được.
>
> Ba mẹ đọc trang dành cho phụ huynh trước khi cho con chơi nhé: [link /parents UTM]

Ảnh: chụp màn hình trang `/parents` trên điện thoại (chụp từ trang thật), hoặc bìa `o-an-quan.webp` + `mental-math.webp`. **Không dùng ảnh trẻ em.**

### Bản dài

> Chào các ba mẹ, mình là người làm **Game9K** (game9k.com), một trang game chơi trên trình duyệt. Mình chia sẻ ở đây vì muốn ba mẹ góp ý, không phải để kêu các con vào chơi. Nếu nhóm không cho giới thiệu sản phẩm, admin cứ xoá giúp mình.
>
> Ba mẹ thường hỏi 4 câu, mình trả lời thẳng:
>
> **1. Con chơi gì?** Khoảng 300 game chọn lọc và vài game Việt tự làm (Ô ăn quan, Cờ caro, Sudoku, Tính nhẩm 60 giây). Không game bài, cờ bạc, mạt chược, cá cược, không mở hòm may rủi. Game bắn súng, đánh nhau có nhãn 12+/16+; tài khoản chưa đủ tuổi không mở được. Bọn mình chưa chơi hết từng game, nên thấy game nào không hợp thì báo để xem lại.
>
> **2. Chơi bao lâu?** Khi tài khoản khai đúng năm sinh và dưới 18: tối đa 60 phút mỗi game, 180 phút mỗi ngày, báo trước 10 phút, hết giờ là dừng, không có nút "chơi thêm". Trong nhóm gia đình ba mẹ đặt được mức thấp hơn và xem hôm nay con chơi game gì, bao lâu (khi con cùng ba mẹ bật "Cho ba mẹ đồng hành"). Nếu con chơi không đăng nhập thì chỉ được nhắc nghỉ, không bị dừng.
>
> **3. Ai liên lạc được với con?** Không có chat, không tin nhắn riêng. Nhóm chỉ vào bằng mã mời, mã hết hạn sau 24 giờ. Trợ lý Chip với trẻ dưới 18 và khách chỉ cho bấm câu hỏi soạn sẵn, trả lời theo kịch bản, không gửi lời hỏi ra ngoài.
>
> **4. Trang biết gì về con?** Chỉ hỏi năm sinh, không bán dữ liệu. Tài khoản dưới 18 không bị đo cách dùng trang.
>
> Một điều ba mẹ nên biết: phần lớn game chạy từ máy chủ nhà phát hành nên một số game có quảng cáo riêng trong khung game.
>
> Trang dành cho phụ huynh, có hướng dẫn 4 bước lập nhóm gia đình: [link /parents UTM]
>
> Ba mẹ thấy còn thiếu gì để yên tâm, góp ý giúp mình nhé.

---

## 3. Nhóm làm game, indie Việt (mời studio)

### Bản ngắn

> Chào anh em dev, mình là người làm **Game9K** (game9k.com), cổng game HTML5 cho người Việt. Bọn mình đang mở cổng Studio: nộp game web/HTML5 **miễn phí**, không độc quyền, có QA đọc và phản hồi theo bộ quy tắc rõ ràng, game lên kệ thì có số liệu người chơi thật.
>
> Nộp ở đây (đăng nhập, mở studio rồi nộp): [link /studio/submit UTM]. Ai có câu hỏi cứ hỏi dưới bài nhé.

Ảnh: `docs/screens/studio-launchpad/after/` (giao diện cổng Studio) hoặc dựng theo `docs/video/06-moi-studio-30s.md`.

### Bản dài

> Chào anh em, mình là người làm **Game9K** (game9k.com). Bài hơi dài, mong admin duyệt giúp.
>
> Bọn mình làm một cổng game HTML5 tuyển chọn, kiểu Poki/CrazyGames nhưng cho người Việt, chạy tốt trên điện thoại và trình duyệt Zalo/Facebook. Đang muốn có thêm game của studio Việt, nên mở **cổng Studio**:
>
> • **Nộp miễn phí, không độc quyền.** Game vẫn là của bạn, bạn vẫn đưa lên nơi khác được.
> • **Có người duyệt thật.** QA chấm theo bộ quy tắc G9K (xem ở game9k.com/studio/rules). Trả về thì ghi rõ số quy tắc, có luồng phản hồi để sửa rồi gửi lại.
> • **SDK nhẹ** `g9k.js`: `G9K.ready()`, `G9K.loading(pct)`, sự kiện vòng chơi; có lớp tương thích PokiSDK và CrazyGames.SDK nên game đã làm cho hai nơi đó chuyển sang dễ. SDK không gửi dữ liệu người chơi.
> • **Launchpad**: game mới chạy thử mềm, đủ 300 lượt chơi và 7 ngày thì có số D1/D7, thời gian chơi để bạn mang đi xin quỹ, gọi vốn.
>
> Nói rõ để khỏi hiểu lầm: **hiện chưa chia doanh thu** (điều khoản ghi rõ), chưa nhận tiền của người chơi. Không nhận game bài, cờ bạc, crypto/NFT, game có hộp quà may rủi.
>
> Nộp game: [link /studio/submit UTM]
> Trang Studio: [link /studio UTM]
>
> Bọn mình cũng muốn nghe anh em chê: SDK thiếu gì, quy tắc nào vô lý. Cảm ơn mọi người.

---

## 4. Voz (box Trò chơi điện tử / Điểm báo / Chuyện trò linh tinh tuỳ luật)

Giọng diễn đàn, kể chuyện làm sản phẩm, xin chửi nhẹ tay. Voz ghét quảng cáo lộ liễu: **đọc luật box trước**, có thể phải đăng ở box cho phép giới thiệu sản phẩm/dự án cá nhân.

### Bản ngắn

> **[Xin góp ý] Làm cái web game HTML5 chơi ngay, không quảng cáo popup, không game bài**
>
> Chào các thím, em là người làm game9k.com. Web game chạm là chơi trên điện thoại, không tải, không bắt đăng ký. Lọc còn ~300 game + vài game tự code (Ô ăn quan, Cờ caro, Dò mìn, 2048). Không game bài/đỏ đen.
>
> Các thím vào chơi rồi chê giúp em: chỗ nào chậm, game nào rác. [link UTM]

### Bản dài

> **[Xin góp ý] Chuyện làm một cổng game HTML5 cho người Việt: lọc 20k game còn 300**
>
> Chào các thím. Em là người làm Game9K (game9k.com), lập thớt để kể chuyện làm và xin gạch đá.
>
> **Vì sao làm?** Em muốn một chỗ chơi game nhẹ trên điện thoại mà mở là chơi, không phải tải app, không bắt đăng ký, không có game bài đỏ đen chen vào. Các cổng nước ngoài thì hay, nhưng chữ tiếng Anh và nhiều game nặng với máy tầm trung.
>
> **Làm gì?**
> • Kéo danh mục hơn 20.000 game HTML5 của nhà phát hành, lọc theo điểm người chơi chấm, đọc lại tên, mô tả, ảnh bìa, gỡ game bài, cờ bạc, hòm may rủi, máu me. Còn khoảng 300.
> • Tự code 21 game nhẹ: Ô ăn quan, Cờ caro, Sudoku, Dò mìn, Tính nhẩm 60 giây, Xếp 5 bi…
> • Nhóm bạn bằng mã mời, điểm chung, "Thách bạn" bằng link.
> • Next.js, ưu tiên điện thoại; 12 ngôn ngữ.
>
> **Chưa làm được / nói trước:** phần lớn game chạy từ máy chủ nhà phát hành nên một số game có quảng cáo riêng trong khung game. Chưa có phòng chơi realtime. Chưa thu tiền ai.
>
> **Cần các thím:** máy nào lag, game nào nên gỡ, giao diện chỗ nào khó chịu. Chửi thẳng cũng được, em ghi hết.
>
> Link: [link UTM]

Ảnh: `docs/brand/live/nav-desk.png`, `nav-phone.png`, 1–2 bìa game tự làm.

---

## 5. Tinhte (chuyên mục Game hoặc mục giới thiệu sản phẩm/ứng dụng)

Tinhte thích bài có ảnh đẹp, trình bày gọn, giọng lịch sự. Đọc nội quy về bài quảng cáo; nhiều chuyên mục yêu cầu ghi rõ là bài của người làm sản phẩm.

### Bản ngắn

> **Game9K: cổng game HTML5 tuyển chọn, một chạm là chơi trên điện thoại**
>
> Mình là người làm Game9K, xin chia sẻ và nhờ anh em trải nghiệm: chơi ngay trên trình duyệt, không cần cài, không bắt đăng ký; khoảng 300 game chọn lọc và vài game Việt tự làm; không game bài, cờ bạc; có nhóm bạn và nhóm gia đình với giới hạn giờ chơi cho trẻ dưới 18.
>
> Anh em thử và cho mình xin nhận xét nhé: [link UTM]

### Bản dài

Dùng lại bản dài Voz nhưng đổi giọng: bỏ "thím", chia 4 đoạn có tiêu đề nhỏ **Ý tưởng · Có gì · Chưa có gì · Xin góp ý**, chèn 4–6 ảnh xen giữa (thanh menu điện thoại, trang chủ, một game tự làm đang chơi, trang nhóm `N4-trang-nhom.jpg`, trang `/parents`). Câu kết:

> Mình đọc hết bình luận và sẽ cập nhật bài khi sửa xong những gì anh em góp ý.

---

## 6. Spiderum (bài dạng tiểu luận, chủ đề Sáng tạo / Khởi nghiệp / Công nghệ)

Spiderum không hợp bài quảng cáo ngắn. Chỉ đăng **bản dài** dạng chia sẻ kinh nghiệm, link để ở cuối.

### Bản ngắn (dùng làm phần sapo)

> Mình mất vài tháng lọc hơn 20.000 game trình duyệt xuống còn khoảng 300, và học được rằng làm "ít mà hay" khó hơn làm "nhiều" rất nhiều.

### Bản dài (dàn ý, viết thành 1.200–1.800 chữ)

1. **Mở:** chuyện con nhỏ cầm điện thoại cha mẹ, mở game là gặp quảng cáo, game bài, hòm may rủi. Câu hỏi: có làm được một chỗ chơi sạch mà vẫn vui không? (Mình là người làm Game9K, nói ngay từ đầu.)
2. **Lọc thế nào:** điểm người chơi chấm, đọc tên, mô tả, ảnh bìa; luật cứng không đỏ đen, không crypto, không máu me; nhãn tuổi 12+/16+. Thừa nhận: chưa chơi hết từng game.
3. **Một chạm là chơi:** vì sao không bắt đăng ký; vì sao ưu tiên điện thoại tầm trung.
4. **Trẻ em và ba mẹ:** giới hạn giờ theo luật Việt Nam cho người dưới 18, không chat giữa người với người, trợ lý Chip chỉ trả lời theo kịch bản với trẻ.
5. **Cái chưa làm được:** quảng cáo của nhà phát hành trong khung game, chưa có doanh thu, chưa có phòng chơi realtime.
6. **Kết:** mời đọc góp ý, link `game9k.com/about` có UTM.

---

## 7. Discord game Việt (kênh #self-promo, #showcase hoặc tương đương)

### Bản ngắn

> Chào mọi người 👋 mình là người làm **Game9K**: cổng game HTML5 chơi ngay trên trình duyệt, không tải, không bắt đăng ký, không game bài. Có vài game Việt tự làm (Ô ăn quan, Cờ caro). Chơi thử và chê giúp mình nhé: [link UTM]

### Bản dài

Bản ngắn + 3 gạch đầu dòng (nhóm bạn bằng mã mời, "Thách bạn" bằng link, studio nộp game miễn phí ở /studio/submit) + 1 ảnh `nav-phone.png`. Chỉ đăng ở kênh được phép, không ping @everyone, không nhắn riêng thành viên.

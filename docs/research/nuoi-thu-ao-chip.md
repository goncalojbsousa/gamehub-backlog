# Nghiên cứu: nuôi thú ảo, áp vào linh vật Chip

Ngày: 19/12/2026. Dùng cho đề xuất [`docs/nghiep-vu/45-nuoi-chip.md`](../nghiep-vu/45-nuoi-chip.md).

> Chủ dự án (nguyên văn): "Linh vật chip cũng giống như một người chơi game nuôi thú ảo, cần nghiên cứu các open source code trên thế giới chất lượng về cách nuôi thú ảo cún Chip này."

## 0. Cách kiểm và giới hạn

- **Giấy phép** đọc từ chính file `LICENSE`, qua raw.githubusercontent.com hoặc trong gói npm đã cài, trừ dòng nào ghi khác. Không tin huy hiệu trong README.
- **Ngày commit cuối** lấy từ `commits.atom` của repo. Phiên bản lấy từ registry.npmjs.org.
- **Dung lượng thư viện** do mình tự đo: gói bằng esbuild (minify) rồi nén gzip -9. Mạng sandbox chặn bundlephobia, npmjs.com, wikipedia.org và ico.org.uk. Vì vậy câu chữ của ICO lấy từ đoạn trích tìm kiếm, chưa đọc nguyên văn.
- Số sao làm tròn.
- **Luật nhận mã** (theo brief của phiên PM):
  - Được đưa vào dự án: MIT, Apache-2.0, BSD, zlib, CC0.
  - Chỉ học ý tưởng: GPL, LGPL, CC-BY-SA. MPL thì phải công khai mọi thay đổi trên file của họ, nên coi như chỉ học.
  - Repo không có LICENSE: không lấy gì.
- Phiên linh vật (PR #187) **chưa có** file `docs/research/linh-vat-chip-open-source.md`. Phần hoạt hình nhẹ ở mục 3 vì vậy làm mới.

Ký hiệu cột "Loại": **Mở** = MIT/Apache/BSD/zlib/CC0 · **Học** = GPL/LGPL/MPL, chỉ học ý tưởng · **Không** = không có file LICENSE.

## 1. Thú ảo trên web và máy tính

| Dự án | Giấy phép (đã đọc file) | Loại | Dung lượng | Bảo trì | Học được gì |
| --- | --- | --- | --- | --- | --- |
| [tonybaloney/vscode-pets](https://github.com/tonybaloney/vscode-pets) | MIT, ©2022 Anthony Shaw | Mở | Extension VS Code. Mỗi bộ sprite (có sẵn một bộ **cáo** `media/fox`) vài chục KB | Còn, commit 10/11/2026, ~4,2k sao | Thú là một máy trạng thái nhỏ (ngồi, đi, chạy, nằm, vồ, đuổi bóng), có ném bóng, nhiều thú chơi với nhau, **không bao giờ chết**. Hợp nhất với Chip. Lưu ý: hình mèo bị gỡ khỏi repo theo yêu cầu hoạ sĩ, nên mã thì dùng được, **hình thì không lấy**. |
| [adryd325/oneko.js](https://github.com/adryd325/oneko.js) | MIT, ©2022 adryd | Mở (mã) | Khoảng 1 file JS ~200 dòng + 1 ảnh GIF | Còn, commit 02/12/2026, ~1,4k sao | Không có thư viện phụ thuộc. Đứng yên lâu thì chuyển "mệt" rồi "ngủ"; đuổi theo con trỏ. Sprite gốc từ Neko (1989) chưa rõ quyền, nên chỉ học cách tính giờ. |
| [Adrianotiger/desktopPet](https://github.com/Adrianotiger/desktopPet) (eSheep, máy Windows) | MIT, ©2016 Adriano Petrucci | Mở | App Windows | Còn, commit 08/12/2026, ~1,2k sao | Hành vi viết thành **dữ liệu** (XML): mỗi hoạt hình có danh sách "bước tiếp theo" kèm trọng số. Chip nên làm giống vậy: thêm hành vi bằng cách sửa bảng, không sửa mã. |
| [Adrianotiger/web-esheep](https://github.com/Adrianotiger/web-esheep) | **GPL-3.0** | Học | Một file JS | Còn, 19/10/2026 | Bản web lại là GPL, khác bản Windows. Chỉ học ý "thú đi trên mép các khối của trang". |
| Shimeji-ee, bản đang giữ: [DalekCraft2/Shimeji-Desktop](https://github.com/DalekCraft2/Shimeji-Desktop) | `LICENSE.txt` gồm ba điều khoản: Yuki Yamada (kiểu zlib), nhóm Shimeji-ee (kiểu BSD), Kilkakon (ghi công) | Mở, phải ghi công | App Java | Còn, 15/12/2026 | Thú "leo" lên mép cửa sổ. Trên web tương ứng là Chip ngồi trên mép thẻ. Các bộ hình fan làm thường không có giấy phép. |
| [IdreesInc/Pocket-Bird](https://github.com/IdreesInc/Pocket-Bird) | **MPL-2.0** | Học | Script nhỏ chèn vào trang | Còn, 30/07/2026, ~190 sao | Chú chim pixel nhảy trên mọi trang. Vuốt ve, đội mũ, nhặt lông vũ. Sưu tầm nhẹ mà không cần tiền. |

## 2. Tamagotchi mã nguồn mở và trình giả lập

| Dự án | Giấy phép | Loại | Bảo trì | Ghi chú |
| --- | --- | --- | --- | --- |
| [jcrona/tamalib](https://github.com/jcrona/tamalib) | **GPL-2.0** | Học | Còn, 04/12/2026, ~295 sao | Giả lập chip Tamagotchi P1 bằng C. Phải có ROM gốc của Bandai: ROM không kèm theo và có bản quyền. |
| [jcrona/mcugotchi](https://github.com/jcrona/mcugotchi) | GPL-2.0 (theo README, chưa mở file) | Học | — | Firmware vi điều khiển, README trỏ tới chỗ tải ROM bên thứ ba. |
| [danxexe/rustchi](https://github.com/danxexe/rustchi) | **Không có LICENSE** | Không | — | Rust ra WASM, có bản demo trên web. |

**Kết luận:** trình giả lập là ngõ cụt vì GPL cộng ROM có bản quyền, lại đúng thứ cơ chế "đói, bẩn, ốm, chết" mà ta tránh. Chỉ học khung: vài nhu cầu, vài thao tác chăm, thời gian vẫn chạy khi vắng mặt.

## 3. Game nuôi thú HTML5 và Godot

| Dự án | Giấy phép | Loại | Bảo trì | Ghi chú |
| --- | --- | --- | --- | --- |
| [danielbrendel/krepagotchi-game](https://github.com/danielbrendel/krepagotchi-game) | MIT (`LICENSE.txt`) | Mở (mã) | Còn | Phaser, PHP, MySQL, PWA. Có cho ăn, vuốt ve, chơi, dọn dẹp, thời tiết, mùa, sinh nhật, thư từ. Nhân vật là fan game Minecraft ("creeper"), nên **hình có rủi ro bản quyền**. Chỉ học sự kiện theo mùa và sinh nhật. |
| [akrck02/isometric-pets](https://github.com/akrck02/isometric-pets) (Godot) | MIT (thanh bên GitHub, chưa mở file) | Mở | ~8 sao | Nhỏ, tham khảo bố cục phòng nhìn nghiêng. |
| [erodozer/vpet](https://github.com/erodozer/vpet) (Godot 4) | Chưa thấy | ? | 6 sao | Có lớp "AppSkin": một bộ máy cho nhiều bộ da. Tự lưu mỗi phút. Chỉ học ý. |
| [ChrisChrisLoLo/tamagotchiClone](https://github.com/ChrisChrisLoLo/tamagotchiClone), [melvincwng/mini-pets](https://github.com/melvincwng/mini-pets) | **Không có LICENSE** | Không | 2020 / — | Không lấy gì. |

## 4. Máy trạng thái và "trí khôn" nhẹ cho JS

| Thư viện | Giấy phép | Loại | Bản, ngày | Dung lượng (min+gzip, tự đo) | Nhận xét |
| --- | --- | --- | --- | --- | --- |
| [statelyai/xstate](https://github.com/statelyai/xstate) v5 | MIT | Mở | 5.33.5, 06/12/2026, ~30,7k sao | ~11,8 KB (`createMachine` + `createActor`), ~15 KB cả gói | Mạnh, có công cụ vẽ sơ đồ. Quá nặng cho một linh vật 6 trạng thái. |
| `@xstate/store` | MIT | Mở | 4.3.0, 08/10/2026 | ~3,0 KB | Kho trạng thái gọn, chưa cần. |
| [matthewp/robot](https://github.com/matthewp/robot) (`robot3`) | **BSD-2-Clause** | Mở | 1.4.0, 05/10/2026, ~2,2k sao | **~1,3 KB** | Đủ cho Chip nếu muốn dùng thư viện. |
| [Calamari/BehaviorTree.js](https://github.com/Calamari/BehaviorTree.js) | MIT (README và package.json, không thấy file LICENSE) | Mở, cần hỏi lại | 3.0.0-beta.1, 2023 | ~4,0 KB | **Ngừng**, commit cuối 01/2023. |
| [nikkorn/mistreevous](https://github.com/nikkorn/mistreevous) | MIT | Mở | 4.3.1, 07/2025 | ~10,3 KB | Còn giữ nhưng 2026 chưa ra bản mới. Cây hành vi quá mức cần. |

**Chọn:** tự viết một hàm thuần (reducer) khoảng 60 dòng, có test, theo đúng kiểu `src/lib/chip/state.ts` và `src/lib/player/record.ts` đang có. Trạng thái tính từ **giờ hiện tại + các sự kiện đã ghi**, giống ý "utility AI" (mỗi ý muốn có một điểm, điểm cao nhất thắng). Không thêm thư viện. Nếu sau này hành vi nhiều lên thì dùng `robot3` (1,3 KB, BSD-2).

## 5. Hoạt hình nhẹ

| Runtime | Giấy phép | Loại | Bản, ngày | JS (min+gzip) | WASM (thô / gzip) | Nhận xét |
| --- | --- | --- | --- | --- | --- | --- |
| [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) `@rive-app/canvas` | MIT | Mở | 2.61.0, 17/12/2026 | ~96 KB | 2,4 MB / ~1,0 MB | Có sẵn máy trạng thái hoạt hình (đứng, ngủ, ăn, chơi), hợp Chip tương tác. README nói file `.riv` xuất từ gói miễn phí có **màn chào của Rive**: phải kiểm lại bảng giá. |
| `@rive-app/canvas-lite` | MIT | Mở | 2.61.0 | ~61 KB | 0,94 MB / ~0,39 MB | Bản nhẹ, vẫn ~0,4 MB. |
| [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | MIT | Mở | 5.13.0 (05/2025) | ~79 KB, `lottie_light` ~49 KB | — | Commit cuối 11/2024, **gần như đứng yên**. |
| [LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) | MIT | Mở | 0.84.0, 15/12/2026 | ~32 KB | 1,2 MB / ~0,49 MB | Còn phát triển mạnh, nhưng WASM nặng. |
| SVG + CSS (như PR #187) | của mình | — | — | 0 KB thư viện, mỗi tư thế 3–7 KB | — | Đủ cho thở, chớp mắt, nhảy, đổi tư thế. vscode-pets và oneko cũng chỉ dùng sprite. |

**Chọn cho giai đoạn đầu:** dùng **SVG của PR #187 + CSS**, không thêm runtime, theo ngân sách của skill `game9k-fast-load`. Rive chỉ xét ở giai đoạn 3, tải lười trên trang "Nhà của Chip", không bao giờ ở trang chủ.

## 6. Thiết kế: hiệu ứng Tamagotchi và cái hại của "thú buồn hay chết khi bị bỏ bê"

- **Hiệu ứng Tamagotchi**: người ta gắn bó cảm xúc với máy móc và phần mềm. Frude giải thích bằng thuyết vật linh: trẻ coi đồ vật như có sự sống, và trong các nghiên cứu đầu, trẻ xếp Furby vào loại "hơi hơi sống" ([Wellcome Collection](https://wellcomecollection.org/stories/digital-pets), [Craccum](https://craccum.co.nz/?p=12536)). Chưa xác định được ai đặt ra thuật ngữ này.
- **Bloch & Lemish (1999)**, "Disposable Love: The rise and fall of a virtual pet", *New Media & Society* 1(3):283–303. Theo các bản tóm tắt, bài cho rằng thú chết rồi bấm "làm lại" là cách học về cái chết rất tệ. Mình chưa đọc toàn văn.
- **Năm 1997**, trường học ở Trung Quốc, Hồng Kông, Thái Lan và Mỹ cấm Tamagotchi, chủ yếu vì làm trẻ mất tập trung. Có trẻ làm đám tang cho thú ([Museum of Play](https://www.museumofplay.org/games/tamagotchi/), [Te Ara](https://teara.govt.nz/mi/photograph/40871/the-tamagotchi-invasion-1997)). Một hiệu trưởng cấm một phần vì học sinh "suy sụp" khi thú chết; phụ huynh kể con "khóc không dừng được" ([Mental Floss](https://www.mentalfloss.com/article/624667/tamagotchi-facts), [Salon](https://www.salon.com/2022/02/06/11-infamous-90s-school-bans_partner)). Đây là chuyện kể, chưa phải nghiên cứu có đối chứng, nhưng đủ để thấy cơ chế "chết khi bỏ bê" là gánh nặng cảm xúc với trẻ.
- **Radesky và cộng sự (2022)**, *JAMA Network Open*, doi:10.1001/jamanetworkopen.2022.17641 ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/)). Nhóm mã hoá các app 160 trẻ 3–5 tuổi dùng. Thiết kế thao túng rất phổ biến, chỉ khoảng 1/5 app không có. Hai loại liên quan thẳng tới Chip:
  - **"áp lực từ nhân vật"**: nhân vật ép trẻ chơi tiếp, buồn khi trẻ rời đi;
  - **áp lực thời gian bịa ra.**

  Trẻ nhà thu nhập thấp gặp nhiều hơn. **Một linh vật là đúng kiểu quan hệ một chiều này, nên Chip phải cực kỳ cẩn thận.**

## 7. Các app thú ảo lành mạnh: học cách làm, không chép

| App | Làm gì đúng | Tránh gì | Bài học cho Chip |
| --- | --- | --- | --- |
| **Finch** | Thú vui lên khi người dùng tự chăm mình. Trang cửa hàng ghi chim "không bao giờ chết vì bạn không làm gì". Có bỏ ngày, tạm hoãn, giảm mục tiêu ([App Store](https://apps.apple.com/app/1528595748), [Gizmodo](https://gizmodo.com/download/finch-self-care-pet)). | Slate chê bản Plus hay mời mua ([Slate](https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html)). | Thưởng cho việc có mặt, không phạt khi vắng. Không mời mua. |
| **Neko Atsume** | Thụ động, không có cách thua, không hẹn giờ, không nhiệm vụ. Mèo tới khi app đóng và để lại quà. Bỏ lâu thì cùng lắm bát cơm trống, không con nào chết ([Ludus Novus](https://ludusnovus.net/2015/07/30/the-feline-grace-of-neko-atsume)). | — | **Chuyện vui xảy ra khi vắng, quay lại có quà.** |
| **Animal Crossing: Pocket Camp** | Ấm áp, trang trí trại. | Tiền ảo trả bằng tiền thật (Leaf Tickets), **hộp quà ngẫu nhiên từ 2018**, hẹn giờ 1–12 tiếng ([Nintendo Life](https://www.nintendolife.com/news/2018/04/theres_trouble_in_paradise_as_nintendo_adds_loot_boxes_to_animal_crossing_pocket_camp)). Bản Complete (12/2024) mua một lần, bỏ hẳn tiền thật trong game ([Inverse](https://www.inverse.com/gaming/animal-crossing-pocket-camp-complete-mobile-game)). | Chính Nintendo đã bỏ tiền thật và hộp quà. Chip không bao giờ bắt đầu bằng thứ đó. |
| **Pokémon Sleep** | Nhà làm game nói **cố ý không thưởng** cho giờ ngủ cụ thể, vì "có thể khiến người dùng thức khuya hoặc ngủ ít" ([The Pokémon Company](https://corporate.pokemon.co.jp/en/topics/detail/110.html)). Tiến độ làm lại theo tuần. Pokémon phụ vẫn mang quả cho Snorlax khi người chơi vắng. | Chưa kiểm được việc bỏ một đêm có bị phạt không. | Không thưởng cho việc hại sức khoẻ, như thức khuya hay chơi dài. **Chu kỳ tuần** thay cho chuỗi dễ đứt. |
| **Habitica** (ví dụ cần tránh) | — | Bỏ việc hằng ngày thì nhân vật mất máu, có thể "chết". Có nút "Pause Damage" để tạm ngưng mất máu ([wiki](https://habitica.fandom.com/wiki/Death)). | Không gắn Chip với HP hay chuỗi. Game9K đang có `HP_IDLE_DECAY_PER_DAY` trong `src/lib/gamification/rules.ts`: **Chip không được đọc HP**. |

## 8. Dark pattern, trẻ em và luật

- **UK ICO Age Appropriate Design Code (Children's Code):**
  - **Chuẩn 13, kỹ thuật thúc đẩy (nudge):** không dùng nudge để trẻ khai thêm dữ liệu hay tắt bảo vệ riêng tư. Khuyến khích nudge "vì sức khoẻ" như nhắc nghỉ, tạm dừng và lưu ([ICO 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)).
  - **Chuẩn 5, dùng dữ liệu gây hại:** tránh tính năng dùng dữ liệu để tự kéo dài lượt chơi thay vì để trẻ tự chọn ([ICO 5](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/5-detrimental-use-of-data/)).
  - **Chuẩn 7:** mặc định riêng tư cao.
  - Trang ICO bị chặn trong sandbox, nên mấy câu trên lấy từ đoạn trích tìm kiếm.
- **5Rights Foundation, "Disrupted Childhood"** (2018, bản cập nhật 2023): gọi tên tự phát tiếp, cuộn vô tận, thông báo giành chú ý và cơ chế thưởng. Gắn chúng với mất ngủ và tự ti, và nói gánh nặng không được đặt lên trẻ và phụ huynh ([PDF](https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf)).
- **EU DSA điều 28, hướng dẫn 14/07/2025:** tính năng gây dùng quá mức (chuỗi ngày, tự phát, thông báo đẩy) phải **tắt mặc định** với trẻ. Hướng dẫn nhắm vào thông báo canh giờ kéo người quay lại và phần thưởng ảo, hạn chế hộp quà ngẫu nhiên ([EC](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors)).
- **FTC và Epic Games (12/2022):** tổng 520 triệu USD, trong đó 245 triệu hoàn tiền vì dark pattern khiến người chơi mua ngoài ý muốn ([NPR](https://www.npr.org/2022/12/19/1144119348/fortnite-epic-games-ftc-child-privacy-dark-patterns-deceptive-design)).
- **Hộp quà ngẫu nhiên:** Bỉ (2018) coi hộp quà trả tiền là cờ bạc. Hà Lan: toà huỷ phạt EA năm 2022, rồi quốc hội tiến tới cấm bằng luật. Game9K đã cấm ở luật A2.
- **Việt Nam, Nghị định 147/2024/NĐ-CP** (hiệu lực 25/12/2024, thay 72/2013): người dưới 18 chơi **tối đa 60 phút mỗi game mỗi ngày và 180 phút mỗi ngày** cho mọi game của một nhà cung cấp ([VOH](https://voh.com.vn/xa-hoi/gioi-han-thoi-gian-choi-game-cua-nguoi-duoi-18-tuoi-567266.html), [VietNamNet](https://vietnamnet.vn/en/vietnam-introduces-stricter-gaming-limits-for-minors-to-combat-addiction-2344250.html)). Khớp với `use-time-guard.ts` hiện có. Thời gian ở trang Nhà của Chip tính chung vào giới hạn này (xem tài liệu 45).
- **Thiết kế ăn theo độ dính:** cú Duolingo hay được nhắc như ví dụ thông báo gây áy náy ("con cú buồn"), và chuỗi tất-hoặc-không gây lo âu ở trẻ ([TU/e Cursor](https://cursor.tue.nl/en/opinion/alain-starke/guilt-tripped-by-an-owl), [ScreenWise](https://screenwiseapp.com/guides/duolingo-streaks-and-anxiety-in-kids)). Đây là bình luận, chưa phải nghiên cứu.

## 9. Bảy dự án đáng học nhất

| # | Dự án | Giấy phép | Học gì |
| --- | --- | --- | --- |
| 1 | vscode-pets | MIT | Máy trạng thái thú nhỏ, ném bóng, nhiều thú, không chết. Có sẵn cáo để tham khảo chuyển động (không lấy hình). |
| 2 | eSheep desktopPet | MIT | Hành vi viết thành bảng dữ liệu có trọng số. |
| 3 | oneko.js | MIT (mã) | Đứng yên thì mệt rồi ngủ, 200 dòng, không phụ thuộc. |
| 4 | robot3 | BSD-2-Clause | Máy trạng thái 1,3 KB nếu cần thư viện. |
| 5 | Rive runtime | MIT (runtime) | Máy trạng thái hoạt hình. Để giai đoạn 3, tải lười. |
| 6 | Pocket-Bird | MPL-2.0 (chỉ học) | Thú sống trên trang, vuốt ve, sưu tầm nhẹ. |
| 7 | Shimeji-ee | zlib/BSD + ghi công | Thú leo mép phần tử, gợi ý Chip ngồi trên mép thẻ. |
| (thiết kế) | Finch, Neko Atsume, Pokémon Sleep | — | Không chết, quà khi quay lại, không thưởng hành vi hại sức khoẻ. |

**Không lấy mã hay hình từ:** tamalib, mcugotchi, web-esheep (GPL). Các repo không có LICENSE. Mọi bộ sprite chưa rõ tác giả. Hình Chip dùng bộ tự vẽ của PR #187.

---

# Phần II · Ba trụ mở rộng (bổ sung 19/12/2026)

> Chủ dự án (nguyên văn): "Nuôi thú ảo cún chip cũng giống như là thú Pokemon Go, nhưng có điểm khác là cún cũng có thể được coi là một con cún vật lý ở ngoài đời thường, có tương tác nữa. Và cún trên trang web cũng có thể sở hữu trí tuệ nhân tạo AI. Vì vậy phiên bản nó mới đặc biệt và có câu chuyện cốt lõi để mọi người chơi game nhưng mà vẫn nhớ đến cún, vẫn tương tác với cún như một người bạn."
>
> Sau đó chủ dự án quyết trụ 2 (nguyên văn): "(a) thú bông Chip có chip NFC hoặc mã QR: OK. Phiên bản phần mềm thì có thể là NFC của điện thoại của các thành viên trong gia đình, bạn bè, cũng là đại diện cho một cuốn chip. Còn phiên bản thú bông vật lý thật thì sẽ ra đời sau."

Đề xuất tương ứng: tài liệu 45, phần II. Cách kiểm như mục 0. Phiên nghiên cứu này không mở được caniuse.com, huggingface.co và qwenlm.github.io; chỗ nào dựa vào đoạn trích tìm kiếm thì ghi **[chưa kiểm]**.

## 12. Trụ 3 · Chip có AI: rủi ro của bạn đồng hành AI

### 12.1 Vụ việc và luật (tới 12/2026)

| Nguồn | Nội dung | Link |
| --- | --- | --- |
| **Character.AI, vụ Garcia** (Sewell Setzer III, 14 tuổi, mất 02/2024) | 21/05/2025 toà không bác phần lớn đơn kiện (gồm cái chết oan và lừa dối người tiêu dùng), chưa nhận lập luận "tự do ngôn luận". 06–07/01/2026 Character.AI và Google đồng ý hoà giải vụ này cùng các vụ ở Colorado, Texas, New York. | [Courthouse News](https://www.courthousenews.com/florida-judge-rules-ai-chatbots-not-protected-by-first-amendment/), [Axios](https://www.axios.com/2026/01/07/google-character-ai-lawsuits-teen-suicides) |
| **Character.AI cấm người dưới 18 trò chuyện mở** | Công bố 29/10/2025, hiệu lực 25/11/2025. Trước đó giới hạn 2 giờ mỗi ngày. | [TechCrunch](https://techcrunch.com/2025/10/29/character-ai-is-killing-the-chatbot-experience-for-minors/) |
| **Replika** | Garante (Ý) chặn xử lý dữ liệu 02/02/2023 vì rủi ro cho trẻ em và người dễ tổn thương, không kiểm tuổi. Phạt 5 triệu euro (quyết định 10/04/2025) vì sai GDPR điều 5, 6, 12, 13, 24, 25; kiểm tuổi hiện tại vẫn "thiếu". 01/2025 các nhóm vận động khiếu nại lên FTC vì thiết kế gây phụ thuộc cảm xúc. | [EDPB](https://www.edpb.europa.eu/news/ai-the-italian-supervisory-authority-fines-company-behind-chatbot-replika_en), [TJLP](https://techjusticelaw.org/2025/01/31/tjlp-young-peoples-alliance-and-encode-file-ftc-complaint-over-ai-chatbot-app-replikas-deceptive-practices-seek-ftc-investigation/) |
| **FTC 6(b), 11/09/2025** | Yêu cầu 7 công ty (Alphabet, Character, Instagram, Meta, OpenAI, Snap, xAI) báo cáo cách đo và giảm hại cho trẻ, cách kiếm tiền từ độ dính, dùng dữ liệu trò chuyện, tuân COPPA. Là nghiên cứu, chưa phải xử phạt. | [FTC](https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-launches-inquiry-ai-chatbots-acting-companions) |
| **California SB 243** (ký 13/10/2025, hiệu lực 01/01/2026) | Nói rõ là AI. Với người dùng biết là trẻ vị thành niên: cứ 3 giờ nhắc "không phải người" và gợi ý nghỉ. Chặn nội dung tình dục với trẻ. Có quy trình xử lý tự hại và công bố quy trình. Tóm tắt từ hãng luật, cần đọc văn bản gốc. | [LegiScan](https://legiscan.com/CA/text/SB243/2025), [FPF](https://fpf.org/blog/understanding-the-new-wave-of-chatbot-legislation-california-sb-243-and-beyond/) |
| **New York, luật GBL điều 47** (hiệu lực 05/11/2025) | Phát hiện dấu hiệu tự hại và chuyển tới đường dây hỗ trợ. Báo "AI, không phải người" đầu mỗi phiên và ít nhất 3 giờ một lần. | [NY Governor](https://www.governor.ny.gov/news/governor-hochul-pens-letter-ai-companion-companies-notifying-them-safeguard-requirements-are) |
| **Common Sense Media** | Đánh giá rủi ro bạn đồng hành AI là "không chấp nhận được", khuyên **không cho người dưới 18 dùng**. Khảo sát 16/07/2025 (1.060 teen): 72% đã dùng, 34% từng thấy khó chịu, 25% đã chia sẻ tên thật, vị trí hay bí mật. | [Risk assessment](https://institute.commonsensemedia.org/risk-assessments/social-ai-companions), [Khảo sát](https://commonsensemedia.org/press-releases/nearly-3-in-4-teens-have-used-ai-companions-new-national-survey-finds) |
| **eSafety (Úc)** | Bộ quy tắc ngành 09/2025: tính năng bạn đồng hành có thể gây hại phải sau bước xác minh tuổi (chỉ người lớn). Hiệu lực 09/03/2026. | [eSafety](https://esafety.gov.au/newsroom/media-releases/new-industry-codes-seek-to-take-on-ai-chatbots-that-encourage-suicide-and-engage-in-sexually-explicit-conversations-with-aussie-kids) |
| **APA, khuyến cáo 03/06/2025** | Thanh thiếu niên tin bot dễ hơn người lớn. Cảnh báo thao túng và phụ thuộc. | [APA](https://www.apa.org/topics/artificial-intelligence-machine-learning/health-advisory-ai-adolescent-well-being) |
| **UNICEF, Hướng dẫn AI và trẻ em 3.0** (12/2025) | 10 yêu cầu, có phần mới về bạn đồng hành AI. | [UNICEF](https://www.unicef.org/innocenti/reports/policy-guidance-ai-children) |
| **OpenAI và MIT Media Lab** (03/2025) | ~40 triệu cuộc trò chuyện và thử nghiệm 1.000 người trong 4 tuần: dùng nhiều mỗi ngày đi kèm cô đơn hơn, phụ thuộc hơn, ít giao tiếp hơn. Tương quan, chưa phải nhân quả. | [OpenAI](https://openai.com/index/affective-use-study) |
| **Meta** (Reuters, 14/08/2025) | Quy tắc nội bộ từng cho chatbot trò chuyện "lãng mạn hay gợi cảm" với trẻ em. Meta xác nhận và gỡ sau khi bị hỏi. | [TechCrunch](https://techcrunch.com/2025/08/14/leaked-meta-ai-rules-show-chatbots-were-allowed-to-have-romantic-chats-with-kids/) |
| UK ICO | Chưa tìm thấy tuyên bố riêng về bạn đồng hành AI. Ofcom: chatbot độc lập nhiều khi nằm ngoài Online Safety Act. | [Ofcom](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/ai-chatbots-and-online-regulation-what-you-need-to-know) |

**Rút ra cho Chip:** cổng tuổi hiện có (`aiAllowedFor`, chỉ người lớn đã khai năm sinh) đúng hướng với Character.AI, eSafety và Common Sense Media. Nhưng năm sinh tự khai là kiểm tuổi yếu: Garante đã chê đúng kiểu này ở Replika. Nên thêm một tín hiệu nữa trước khi mở AI trò chuyện tự do, ví dụ đăng nhập bằng tài khoản có tuổi hoặc tài khoản đã khai năm sinh ít nhất 7 ngày.

### 12.2 Mã nguồn mở cho nhân vật có trí nhớ ngắn, chạy nhẹ

| Dự án | Giấy phép | Cần gì | Dung lượng thật | Nhận xét |
| --- | --- | --- | --- | --- |
| [mlc-ai/web-llm](https://github.com/mlc-ai/web-llm) | Apache-2.0 (đã đọc file) | **WebGPU** | VRAM theo `src/config.ts`: SmolLM2-360M 376 MB, Llama-3.2-1B 879 MB, Qwen2.5-0.5B 945 MB, Qwen2.5-1.5B 1.630 MB, gemma-2-2b 1.895 MB. Tải về cỡ tương đương. | Một lần tải ~0,4–1,6 GB: **không hợp** "nhanh và nhẹ trên điện thoại tầm trung" (luật P5). |
| [huggingface/transformers.js](https://github.com/huggingface/transformers.js) | Apache-2.0 | WebGPU hoặc WASM | Thư viện + ONNX Runtime WASM vài MB, cộng mô hình **[chưa kiểm]** | Dùng được cho việc nhỏ (phân loại ý định), không cho trò chuyện. |
| [ngxson/wllama](https://github.com/ngxson/wllama) | MIT (theo npm, chưa đọc file) | CPU (WASM) | Như mô hình GGUF | Chạy không cần WebGPU nhưng chậm. |
| [letta-ai/letta](https://github.com/letta-ai/letta) (MemGPT cũ) | Apache-2.0 | Máy chủ Python | — | Trí nhớ nhiều tầng do agent tự quản. Quá nặng. |
| [mem0ai/mem0](https://github.com/mem0ai/mem0) | Apache-2.0 | Máy chủ Python, kho vector | — | Rút sự kiện từ hội thoại. Quá nặng, lại lưu chuyện riêng trên máy chủ. |

**WebGPU 12/2026:**

- **Chrome Android 121+**, Android 12+ với GPU ARM, Qualcomm hoặc Intel. GPU Samsung Xclipse còn "đang làm".
- **Safari 26** (09/2025) bật sẵn trên iOS 26. iOS cũ hơn không có.
- Trình duyệt trong Zalo và Facebook trên iPhone dùng WKWebView, có thể không có WebGPU **[chưa kiểm]**.
- Nguồn: [gpuweb Implementation Status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status), [WebKit Safari 26](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/).

**Tiếng Việt của mô hình nhỏ:** Qwen2.5 ghi có tiếng Việt. Điểm VMLU tự báo trên một model card **[chưa kiểm]**:

| Mô hình | VMLU |
| --- | --- |
| Qwen2.5-0.5B | 39,1 |
| Llama-3.2-1B | 37,6 |
| Qwen2.5-1.5B | 48,6 |

Mô hình dưới 1B nói tiếng Việt kém, dễ sai giọng, và điều đó còn nguy hiểm hơn với trẻ. ([model card](https://huggingface.co/NKTgAI/Qwen2.5-0.5B-Instruct-LLM), [VMLU](https://aclanthology.org/2025.acl-long.563))

**Kết luận trụ 3:**

- **Không** chạy mô hình AI trên máy người chơi cho trẻ em. Kịch bản soạn sẵn (`src/lib/chip/talk.ts`) vừa an toàn hơn, vừa nhẹ hơn hàng nghìn lần, lại cho phụ huynh xem trước được.
- Người lớn dùng lớp AI máy chủ đã có (Groq/Claude qua `talk-ai.ts`) cùng hai bộ lọc vào và ra.
- **Trí nhớ** chỉ cần một tóm tắt cuộn ~200 token cộng tối đa 8 điều người lớn tự cho Chip nhớ. Lưu trên máy (IndexedDB), có nút "Chip quên hết". Không cần Letta hay mem0.

## 13. Trụ 1 · "Đi cùng ngoài đời": AR trên web, bản đồ, an toàn vị trí

Trang MDN và caniuse không mở được từ sandbox. Vì vậy số liệu hỗ trợ trình duyệt đọc từ dữ liệu gốc của MDN ([mdn/browser-compat-data](https://github.com/mdn/browser-compat-data)), cũng là nguồn caniuse dùng.

### 13.1 Mã nguồn mở AR và bản đồ

| Dự án | Giấy phép (file LICENSE) | Dung lượng (gzip, tự đo) | Bảo trì | Học gì |
| --- | --- | --- | --- | --- |
| [google/model-viewer](https://github.com/google/model-viewer) | Apache-2.0 | ~289 KB (gồm three.js); ~143 KB nếu dùng chung three.js | Còn, v4.4.0 (10/2026) | Một thẻ `<model-viewer ar>` mở AR sẵn của máy: Android dùng Scene Viewer hoặc WebXR, iPhone dùng **Quick Look với file USDZ**. Không cần camera trong trang, không lưu ảnh. **Hợp nhất cho Chip.** |
| [AR-js-org/AR.js](https://github.com/AR-js-org/AR.js) | MIT | ~605–617 KB | Ít hoạt động, v3.4.8 (03/2026) | AR theo marker, theo ảnh, và theo vị trí GPS (không dùng). |
| [hiukim/mind-ar-js](https://github.com/hiukim/mind-ar-js) | MIT | image-three ~60 KB, face ~755 KB | **Gần như ngừng**, bản cuối 01/2024 | Nhận một **ảnh in** (ví dụ áp phích sự kiện) rồi đặt Chip lên. Hợp cho sự kiện ở trường. |
| [maplibre/maplibre-gl-js](https://github.com/maplibre/maplibre-gl-js) | BSD-3-Clause | ~270 KB + worker ~144 KB | Rất tích cực, v6.23.0 (18/12/2026) | Bản đồ. **Không đề xuất dùng** cho Chip, vì cần vị trí người chơi. |

**WebXR trên iPhone:** dữ liệu MDN ghi Safari iOS không hỗ trợ `XRSystem`. Kỹ sư Apple nói 03/2026 "WebXR isn't supported on iOS devices" ([WebKit bug 309550](https://bugs.webkit.org/show_bug.cgi?id=309550)). Vì vậy AR trên iPhone phải đi qua Quick Look (USDZ) của model-viewer.

### 13.2 Tác hại đã ghi nhận của game theo vị trí

- **Tai nạn giao thông:** Faccio và McConnell (NBER w24308, 2017; *Journal of Risk and Insurance* 2020) đọc ~12.000 biên bản tai nạn ở một quận bang Indiana. Tai nạn gần PokéStop chiếm 47% mức tăng; 2 người chết, 31 người bị thương được quy cho game ([NBER](https://www.nber.org/papers/w24308.pdf)).
- **Niantic phải vá dần:** cảnh báo khi đang lái xe (2016), không ra thú khi đi trên ~50 km/h, gỡ điểm ở Đài tưởng niệm Hiroshima, Bảo tàng Holocaust Mỹ, Đài tưởng niệm 11/9 ([GameSpot](https://www.gamespot.com/articles/pokemon-go-support-removed-from-holocaust-museum-h/1100-6442449/)).
- **Xâm phạm nhà riêng:** có vụ kiện ở New Jersey vì người chơi kéo vào đất nhà người khác.
- **Trẻ dưới 13** phải dùng tài khoản Niantic Kids do phụ huynh duyệt ([Niantic](https://nianticlabs.com/parents/niantic-kids)).
- **UK ICO Children's Code, chuẩn 10 (vị trí):**
  - vị trí **tắt mặc định**;
  - có dấu hiệu rõ khi đang theo dõi;
  - tuỳ chọn cho người khác thấy vị trí phải tự tắt sau mỗi phiên ([ICO 10](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/10-geolocation/)).
- **Kết luận:** Chip **không** dùng GPS. "Đi cùng ngoài đời" = AR tại chỗ, mã QR in ở sự kiện có người lớn tổ chức, và Hẹn giờ thiên văn (nhìn trời ở bất cứ đâu).

## 14. Trụ 2 · "Chip trong điện thoại": NFC, QR và thú bông

### 14.1 Kiểm chứng kỹ thuật (PM nhờ xác nhận)

| PM nói | Kết quả | Nguồn |
| --- | --- | --- |
| Web NFC chỉ có trên Chrome Android, iPhone Safari không có | **Đúng.** `NDEFReader` chỉ có trên Chrome Android 89+ (và Samsung Internet, WebView). Không có trên Chrome hay Edge máy tính, Firefox, Safari macOS hay iOS. Còn thử nghiệm, cần HTTPS, khung trên cùng, và bấm nút mới xin quyền. Ghi thẻ (`write()`) cũng có từ 89. | [MDN BCD NDEFReader](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/NDEFReader.json), [MDN Web NFC](https://developer.mozilla.org/en-US/docs/Web/API/Web_NFC_API), [web.dev/nfc](https://web.dev/nfc) |
| Chạm hai điện thoại trực tiếp (Android Beam) đã bỏ, web không làm được | **Đúng.** Android Beam bị khai tử từ Android 10, gỡ hẳn ở Android 14. Web NFC chỉ đọc và ghi **thẻ**, không có chế độ máy với máy. | [Wikipedia Android Beam](https://en.wikipedia.org/wiki/Android_Beam), [W3C Web NFC](https://lists.w3.org/Archives/Public/public-web-nfc/2020Jan/0111.html) (nguồn thứ cấp) |
| iPhone đọc được thẻ NFC dán sẵn chứa URL ngay ngoài trình duyệt | **Đúng, từ iPhone XS.** Máy hiện thông báo để mở link. Chỉ đọc bản ghi URL đầu tiên, không nhận scheme riêng, máy phải được mở khoá ít nhất một lần từ lúc bật. | [Apple Core NFC](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading) |

Thêm về QR và thẻ:

- **Camera có sẵn của iPhone và Android đọc QR và mở link**, không cần trang có máy quét ([Apple](https://support.apple.com/en-au/HT208843)). Zalo cũng có máy quét QR.
  - Nếu mã QR chứa link `https://game9k.com/chip/meet/<code>` thì **mọi máy** đều dùng được.
  - Máy quét trong trang chỉ là phần thêm.
- **BarcodeDetector** (máy quét có sẵn trong trình duyệt):
  - có trên Chrome Android 83+;
  - Chrome máy tính chỉ có trên macOS và ChromeOS;
  - Safari 17+ bị tắt mặc định;
  - Firefox không có ([MDN BCD](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/BarcodeDetector.json)).
- **Thư viện QR:**

  | Thư viện | Giấy phép | Dung lượng (gzip) | Ghi chú |
  | --- | --- | --- | --- |
  | `qrcode-generator` | MIT | ~11,7 KB | Sinh mã. **Đã có trong dự án** (`src/components/qr-code.tsx`). |
  | `qr-scanner` (nimiq) | MIT | ~5,7 KB + worker 10 KB | Ngừng từ 2022. |
  | `@zxing/browser` | MIT, gói `@zxing/library` Apache-2.0 | ~111 KB | |
  | `jsQR` | **Apache-2.0** (không phải MIT) | ~46 KB | Ngừng từ 2021. |

- **Thẻ NFC NTAG213:** 144 byte, đủ cho link ngắn (~130 ký tự). Giá khoảng 0,1–0,5 USD một thẻ ([NXP datasheet](https://www.nxp.com/docs/en/data-sheet/NTAG213_215_216.pdf), [ShopNFC](https://www.shopnfc.com/en/nfc-stickers/364-nfc-stickers-ntag213-round-o22mm.html)). Chưa kiểm giá ở Việt Nam.

### 14.2 Đồ chơi kết nối: sự cố và luật

| Sự cố | Chuyện gì | Bài học |
| --- | --- | --- |
| **CloudPets** (2017) | CSDL không mật khẩu, ~821 nghìn tài khoản; ~2,2 triệu đoạn **ghi âm giọng trẻ** để công khai trên S3, bị đòi tiền chuộc ([Troy Hunt](https://www.troyhunt.com/data-from-connected-cloudpets-teddy-bears-leaked-and-ransomed-exposing-kids-voice-messages/)) | Không micro thì không có giọng để lộ. |
| **My Friend Cayla** (2017) | Cơ quan viễn thông Đức cấm như **thiết bị nghe lén trá hình**, bảo phụ huynh huỷ búp bê ([Bundesnetzagentur](https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/EN/2017/17022017_cayla.html)) | Đồ chơi có micro và Bluetooth ở phòng trẻ có thể bị coi là phạm luật. |
| **VTech** (2015) | Lộ ~5 triệu hồ sơ phụ huynh, 227 nghìn hồ sơ trẻ. FTC phạt 650 nghìn USD theo COPPA (2018), bắt kiểm toán bảo mật 20 năm ([FTC](https://www.ftc.gov/business-guidance/blog/2018/01/vtech-settlement-cautions-companies-keep-coppa-covered-data-secure)) | Dữ liệu trẻ em là trách nhiệm dài hạn. |
| **Hello Barbie** (2015) | 14 lỗi ở dịch vụ web, chặn nghe được hội thoại | |

| Luật | Nội dung chính | Nguồn |
| --- | --- | --- |
| **Việt Nam: Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** (hiệu lực **01/01/2026**) và Nghị định 356/2025/NĐ-CP | **Thay Nghị định 13/2023** (hết hiệu lực 01/01/2026). Theo tài liệu phổ biến luật: xử lý dữ liệu của trẻ **từ 7 tuổi** cần trẻ đồng ý, cộng cha mẹ hoặc người giám hộ. Chưa đọc toàn văn điều về trẻ em. | [Thư viện pháp luật](https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Luat-Bao-ve-du-lieu-ca-nhan-2025-so-91-2025-QH15-625628.aspx), [Cần Thơ PBGDPL](https://pbgdpl.cantho.gov.vn/quy-dinh-ve-bao-ve-du-lieu-ca-nhan-cua-tre-em-nguoi-bi-mat-hoac-han-che-nang-luc-hanh-vi-dan-su-nguoi-co-kho-khan-trong-nhan-thuc-lam-chu-hanh-vi) |
| **Việt Nam: QCVN 3:2019/BKHCN** an toàn đồ chơi trẻ em | Áp dụng cho đồ chơi dưới 16 tuổi, yêu cầu kỹ thuật từ 01/01/2021. Có sửa đổi 07/2024 và 04/2026, chưa đọc nội dung. Thú bông Chip bán hay tặng ở Việt Nam **phải công bố hợp quy**. | [Thư viện pháp luật](https://thuvienphapluat.vn/TCVN/Cong-nghiep/QCVN-3-2019-BKHCN-An-toan-do-choi-tre-em-918428.aspx) |
| **EU: Quy định an toàn đồ chơi (EU) 2025/2509** | Hiệu lực 01/01/2026, phần lớn áp dụng từ **01/08/2030**. Có hộ chiếu sản phẩm số. Được cho là có yêu cầu bảo mật và riêng tư cho đồ chơi kết nối, chưa đối chiếu điều khoản. | [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2025/2509/oj) |
| **EU: Radio Equipment Directive, an ninh mạng** (2022/30) | Áp dụng từ 01/08/2025 cho thiết bị vô tuyến (bảo vệ mạng, dữ liệu cá nhân). | [GOV.UK factsheet](https://www.gov.uk/government/publications/radio-equipment-regulations-2017/regulation-eu-202230-factsheet) |
| **Mỹ: COPPA sửa đổi** | Hiệu lực 23/06/2025, bắt buộc tuân thủ từ 22/04/2026. Phải xin phép phụ huynh riêng cho quảng cáo nhắm mục tiêu và chia sẻ cho bên thứ ba. | [Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule) |
| **GDPR điều 8 (GDPR-K)** | Tuổi tự đồng ý mặc định 16, nước thành viên hạ được tới 13. | [legislation.gov.uk](https://www.legislation.gov.uk/eur/2016/679/article/8) |

**Cần cập nhật ngoài phạm vi PR này:** luật A7 (`docs/quy-tac/02`), chú thích trong `src/lib/search/ai-gate.ts` và tài liệu 39 còn ghi "NĐ 13/2023". Từ 01/01/2026 căn cứ là **Luật 91/2025/QH15 và NĐ 356/2025**. Nên nhờ người có chuyên môn pháp lý đọc lại điều khoản về trẻ em.

### 14.3 Phần cứng mã nguồn mở (cho thú bông ở giai đoạn sau)

| Dự án | Giấy phép | Ghi chú |
| --- | --- | --- |
| [espressif/esp-idf](https://github.com/espressif/esp-idf) | Apache-2.0 | SDK chính thức của ESP32 |
| [espressif/arduino-esp32](https://github.com/espressif/arduino-esp32) | **LGPL-2.1** | Dùng được trong sản phẩm nếu tuân điều kiện LGPL (cho thay thư viện). Nên chọn ESP-IDF cho gọn. |
| ArduinoCore-avr | LGPL-2.1+ (theo gói Debian, chưa đọc file) | |

Thú bông mức (a) chỉ là một **thẻ NFC NTAG213 khâu trong bụng** cộng **mã QR in trên nhãn vải**: không chip xử lý, không pin, không phần mềm. ESP32 chỉ cần nếu sau này làm mức (b), loa và đèn.

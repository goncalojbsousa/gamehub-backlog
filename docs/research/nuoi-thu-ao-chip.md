# Nghiên cứu: nuôi thú ảo, áp vào linh vật Chíp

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
| [tonybaloney/vscode-pets](https://github.com/tonybaloney/vscode-pets) | MIT, ©2022 Anthony Shaw | Mở | Extension VS Code. Mỗi bộ sprite (có sẵn một bộ **cáo** `media/fox`) vài chục KB | Còn, commit 10/11/2026, ~4,2k sao | Thú là một máy trạng thái nhỏ (ngồi, đi, chạy, nằm, vồ, đuổi bóng), có ném bóng, nhiều thú chơi với nhau, **không bao giờ chết**. Hợp nhất với Chíp. Lưu ý: hình mèo bị gỡ khỏi repo theo yêu cầu hoạ sĩ, nên mã thì dùng được, **hình thì không lấy**. |
| [adryd325/oneko.js](https://github.com/adryd325/oneko.js) | MIT, ©2022 adryd | Mở (mã) | Khoảng 1 file JS ~200 dòng + 1 ảnh GIF | Còn, commit 02/12/2026, ~1,4k sao | Không có thư viện phụ thuộc. Đứng yên lâu thì chuyển "mệt" rồi "ngủ"; đuổi theo con trỏ. Sprite gốc từ Neko (1989) chưa rõ quyền, nên chỉ học cách tính giờ. |
| [Adrianotiger/desktopPet](https://github.com/Adrianotiger/desktopPet) (eSheep, máy Windows) | MIT, ©2016 Adriano Petrucci | Mở | App Windows | Còn, commit 08/12/2026, ~1,2k sao | Hành vi viết thành **dữ liệu** (XML): mỗi hoạt hình có danh sách "bước tiếp theo" kèm trọng số. Chíp nên làm giống vậy: thêm hành vi bằng cách sửa bảng, không sửa mã. |
| [Adrianotiger/web-esheep](https://github.com/Adrianotiger/web-esheep) | **GPL-3.0** | Học | Một file JS | Còn, 19/10/2026 | Bản web lại là GPL, khác bản Windows. Chỉ học ý "thú đi trên mép các khối của trang". |
| Shimeji-ee, bản đang giữ: [DalekCraft2/Shimeji-Desktop](https://github.com/DalekCraft2/Shimeji-Desktop) | `LICENSE.txt` gồm ba điều khoản: Yuki Yamada (kiểu zlib), nhóm Shimeji-ee (kiểu BSD), Kilkakon (ghi công) | Mở, phải ghi công | App Java | Còn, 15/12/2026 | Thú "leo" lên mép cửa sổ. Trên web tương ứng là Chíp ngồi trên mép thẻ. Các bộ hình fan làm thường không có giấy phép. |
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
| [matthewp/robot](https://github.com/matthewp/robot) (`robot3`) | **BSD-2-Clause** | Mở | 1.4.0, 05/10/2026, ~2,2k sao | **~1,3 KB** | Đủ cho Chíp nếu muốn dùng thư viện. |
| [Calamari/BehaviorTree.js](https://github.com/Calamari/BehaviorTree.js) | MIT (README và package.json, không thấy file LICENSE) | Mở, cần hỏi lại | 3.0.0-beta.1, 2023 | ~4,0 KB | **Ngừng**, commit cuối 01/2023. |
| [nikkorn/mistreevous](https://github.com/nikkorn/mistreevous) | MIT | Mở | 4.3.1, 07/2025 | ~10,3 KB | Còn giữ nhưng 2026 chưa ra bản mới. Cây hành vi quá mức cần. |

**Chọn:** tự viết một hàm thuần (reducer) khoảng 60 dòng, có test, theo đúng kiểu `src/lib/chip/state.ts` và `src/lib/player/record.ts` đang có. Trạng thái tính từ **giờ hiện tại + các sự kiện đã ghi**, giống ý "utility AI" (mỗi ý muốn có một điểm, điểm cao nhất thắng). Không thêm thư viện. Nếu sau này hành vi nhiều lên thì dùng `robot3` (1,3 KB, BSD-2).

## 5. Hoạt hình nhẹ

| Runtime | Giấy phép | Loại | Bản, ngày | JS (min+gzip) | WASM (thô / gzip) | Nhận xét |
| --- | --- | --- | --- | --- | --- | --- |
| [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) `@rive-app/canvas` | MIT | Mở | 2.61.0, 17/12/2026 | ~96 KB | 2,4 MB / ~1,0 MB | Có sẵn máy trạng thái hoạt hình (đứng, ngủ, ăn, chơi), hợp Chíp tương tác. README nói file `.riv` xuất từ gói miễn phí có **màn chào của Rive**: phải kiểm lại bảng giá. |
| `@rive-app/canvas-lite` | MIT | Mở | 2.61.0 | ~61 KB | 0,94 MB / ~0,39 MB | Bản nhẹ, vẫn ~0,4 MB. |
| [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | MIT | Mở | 5.13.0 (05/2025) | ~79 KB, `lottie_light` ~49 KB | — | Commit cuối 11/2024, **gần như đứng yên**. |
| [LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) | MIT | Mở | 0.84.0, 15/12/2026 | ~32 KB | 1,2 MB / ~0,49 MB | Còn phát triển mạnh, nhưng WASM nặng. |
| SVG + CSS (như PR #187) | của mình | — | — | 0 KB thư viện, mỗi tư thế 3–7 KB | — | Đủ cho thở, chớp mắt, nhảy, đổi tư thế. vscode-pets và oneko cũng chỉ dùng sprite. |

**Chọn cho giai đoạn đầu:** dùng **SVG của PR #187 + CSS**, không thêm runtime, theo ngân sách của skill `game9k-fast-load`. Rive chỉ xét ở giai đoạn 3, tải lười trên trang "Nhà của Chíp", không bao giờ ở trang chủ.

## 6. Thiết kế: hiệu ứng Tamagotchi và cái hại của "thú buồn hay chết khi bị bỏ bê"

- **Hiệu ứng Tamagotchi**: người ta gắn bó cảm xúc với máy móc và phần mềm. Frude giải thích bằng thuyết vật linh: trẻ coi đồ vật như có sự sống, và trong các nghiên cứu đầu, trẻ xếp Furby vào loại "hơi hơi sống" ([Wellcome Collection](https://wellcomecollection.org/stories/digital-pets), [Craccum](https://craccum.co.nz/?p=12536)). Chưa xác định được ai đặt ra thuật ngữ này.
- **Bloch & Lemish (1999)**, "Disposable Love: The rise and fall of a virtual pet", *New Media & Society* 1(3):283–303. Theo các bản tóm tắt, bài cho rằng thú chết rồi bấm "làm lại" là cách học về cái chết rất tệ. Mình chưa đọc toàn văn.
- **Năm 1997**, trường học ở Trung Quốc, Hồng Kông, Thái Lan và Mỹ cấm Tamagotchi, chủ yếu vì làm trẻ mất tập trung. Có trẻ làm đám tang cho thú ([Museum of Play](https://www.museumofplay.org/games/tamagotchi/), [Te Ara](https://teara.govt.nz/mi/photograph/40871/the-tamagotchi-invasion-1997)). Một hiệu trưởng cấm một phần vì học sinh "suy sụp" khi thú chết; phụ huynh kể con "khóc không dừng được" ([Mental Floss](https://www.mentalfloss.com/article/624667/tamagotchi-facts), [Salon](https://www.salon.com/2022/02/06/11-infamous-90s-school-bans_partner)). Đây là chuyện kể, chưa phải nghiên cứu có đối chứng, nhưng đủ để thấy cơ chế "chết khi bỏ bê" là gánh nặng cảm xúc với trẻ.
- **Radesky và cộng sự (2022)**, *JAMA Network Open*, doi:10.1001/jamanetworkopen.2022.17641 ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/)). Nhóm mã hoá các app 160 trẻ 3–5 tuổi dùng. Thiết kế thao túng rất phổ biến, chỉ khoảng 1/5 app không có. Hai loại liên quan thẳng tới Chíp:
  - **"áp lực từ nhân vật"**: nhân vật ép trẻ chơi tiếp, buồn khi trẻ rời đi;
  - **áp lực thời gian bịa ra.**

  Trẻ nhà thu nhập thấp gặp nhiều hơn. **Một linh vật là đúng kiểu quan hệ một chiều này, nên Chíp phải cực kỳ cẩn thận.**

## 7. Các app thú ảo lành mạnh: học cách làm, không chép

| App | Làm gì đúng | Tránh gì | Bài học cho Chíp |
| --- | --- | --- | --- |
| **Finch** | Thú vui lên khi người dùng tự chăm mình. Trang cửa hàng ghi chim "không bao giờ chết vì bạn không làm gì". Có bỏ ngày, tạm hoãn, giảm mục tiêu ([App Store](https://apps.apple.com/app/1528595748), [Gizmodo](https://gizmodo.com/download/finch-self-care-pet)). | Slate chê bản Plus hay mời mua ([Slate](https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html)). | Thưởng cho việc có mặt, không phạt khi vắng. Không mời mua. |
| **Neko Atsume** | Thụ động, không có cách thua, không hẹn giờ, không nhiệm vụ. Mèo tới khi app đóng và để lại quà. Bỏ lâu thì cùng lắm bát cơm trống, không con nào chết ([Ludus Novus](https://ludusnovus.net/2015/07/30/the-feline-grace-of-neko-atsume)). | — | **Chuyện vui xảy ra khi vắng, quay lại có quà.** |
| **Animal Crossing: Pocket Camp** | Ấm áp, trang trí trại. | Tiền ảo trả bằng tiền thật (Leaf Tickets), **hộp quà ngẫu nhiên từ 2018**, hẹn giờ 1–12 tiếng ([Nintendo Life](https://www.nintendolife.com/news/2018/04/theres_trouble_in_paradise_as_nintendo_adds_loot_boxes_to_animal_crossing_pocket_camp)). Bản Complete (12/2024) mua một lần, bỏ hẳn tiền thật trong game ([Inverse](https://www.inverse.com/gaming/animal-crossing-pocket-camp-complete-mobile-game)). | Chính Nintendo đã bỏ tiền thật và hộp quà. Chíp không bao giờ bắt đầu bằng thứ đó. |
| **Pokémon Sleep** | Nhà làm game nói **cố ý không thưởng** cho giờ ngủ cụ thể, vì "có thể khiến người dùng thức khuya hoặc ngủ ít" ([The Pokémon Company](https://corporate.pokemon.co.jp/en/topics/detail/110.html)). Tiến độ làm lại theo tuần. Pokémon phụ vẫn mang quả cho Snorlax khi người chơi vắng. | Chưa kiểm được việc bỏ một đêm có bị phạt không. | Không thưởng cho việc hại sức khoẻ, như thức khuya hay chơi dài. **Chu kỳ tuần** thay cho chuỗi dễ đứt. |
| **Habitica** (ví dụ cần tránh) | — | Bỏ việc hằng ngày thì nhân vật mất máu, có thể "chết". Có nút "Pause Damage" để tạm ngưng mất máu ([wiki](https://habitica.fandom.com/wiki/Death)). | Không gắn Chíp với HP hay chuỗi. Game9K đang có `HP_IDLE_DECAY_PER_DAY` trong `src/lib/gamification/rules.ts`: **Chíp không được đọc HP**. |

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
- **Việt Nam, Nghị định 147/2024/NĐ-CP** (hiệu lực 25/12/2024, thay 72/2013): người dưới 18 chơi **tối đa 60 phút mỗi game mỗi ngày và 180 phút mỗi ngày** cho mọi game của một nhà cung cấp ([VOH](https://voh.com.vn/xa-hoi/gioi-han-thoi-gian-choi-game-cua-nguoi-duoi-18-tuoi-567266.html), [VietNamNet](https://vietnamnet.vn/en/vietnam-introduces-stricter-gaming-limits-for-minors-to-combat-addiction-2344250.html)). Khớp với `use-time-guard.ts` hiện có. Thời gian ở trang Nhà của Chíp tính chung vào giới hạn này (xem tài liệu 45).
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
| 7 | Shimeji-ee | zlib/BSD + ghi công | Thú leo mép phần tử, gợi ý Chíp ngồi trên mép thẻ. |
| (thiết kế) | Finch, Neko Atsume, Pokémon Sleep | — | Không chết, quà khi quay lại, không thưởng hành vi hại sức khoẻ. |

**Không lấy mã hay hình từ:** tamalib, mcugotchi, web-esheep (GPL). Các repo không có LICENSE. Mọi bộ sprite chưa rõ tác giả. Hình Chíp dùng bộ tự vẽ của PR #187.

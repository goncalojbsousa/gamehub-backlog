# Đánh giá repo CoworkingPartner (khanhlx6/CoworkingPartner)

Ngày 19/12/2026. Chỉ đánh giá và đề xuất: chưa sửa mã sản phẩm, chưa viết migration, chưa đụng Supabase/Vercel, chưa thêm gì lên kệ.

Bản được xem: commit `a4cd220` (nhánh mặc định, clone ngày 19/12/2026), 81 file, thư mục `public/` nặng 96 MB.

## Kết luận một dòng

| Câu hỏi | Kết luận |
| --- | --- |
| 1. Đưa lên kệ như một game? | **Không.** Đây là ứng dụng "bạn đồng hành làm việc" (chia sẻ màn hình, nói chuyện giọng nói với Gemini Live), không có lượt chơi, không có điểm. Repo không có file LICENSE, cần khoá Gemini, gửi màn hình/camera/mic ra Google và gửi chữ người dùng tới một dịch vụ AI ẩn danh (Pollinations). Trượt cả 4 cổng. |
| 2. Dùng làm avatar cho Chíp? | **Chỉ mượn ý tưởng, không lấy mã hay mô hình.** Avatar trong repo là người hoạt hình kiểu anime (Inochi2D/VRM, 18–23 MB mỗi mô hình), không phải Chíp, mà Chíp đã có sẵn bằng SVG, tải 0 byte. Hai ý đáng học là **thẻ cảm xúc trong câu trả lời → nét mặt** và **miệng nhép theo lúc nói**. Tự viết lại cho SVG của Chíp, khoảng 3 giờ. |
| 3. Trò chuyện về game với AI, trẻ em không bao giờ nói chuyện với người lạ? | **Làm được**, theo kiểu "**Hỏi Chíp về game**": chỉ người với Chíp, không có chat giữa người với người. Trẻ em và khách chưa rõ tuổi chỉ bấm câu hỏi chọn sẵn, câu trả lời soạn theo luật ngay trong máy, không gửi gì ra AI ngoài. Chỉ người lớn đã khai năm sinh mới gõ chữ tự do, đi qua lớp AI đang có (Groq/Claude). MVP khoảng 29 giờ, **không cần migration**. |

## 1. Repo là gì

| Mục | Bằng chứng |
| --- | --- |
| Tên, mô tả | `metadata.json`: "Remix Co-working Partner: Share your screen and think out loud with a live voice partner that sees edits in real time and grounds references with Google Search." Có xin quyền `microphone`, `camera`, `display-capture`. Đây là app "remix" từ mẫu Google AI Studio. |
| Stack | Vite 8 + React 19 + TypeScript, máy chủ Node `server.js` (639 dòng). Thư viện chính: `@google/genai`, `three`, `@pixiv/three-vrm`, `mesh-avatar` (`package.json`). |
| Tính năng | Chia sẻ màn hình (`src/audio/screenCapture.ts:27` `getDisplayMedia`), mic (`src/audio/liveAudio.ts:65`), camera để avatar bắt chước mặt (`src/avatar/media.ts:97`, MediaPipe face/pose), phụ đề chạy, tóm tắt buổi làm việc (recap), avatar 2D/3D nhép miệng, ba chế độ góp ý: thiết kế, slide, brainstorm (`src/lib/freeAi.ts:92-120`). |
| Có phải game? | **Không.** Không có lượt chơi, điểm, thắng thua. |
| Dịch vụ ngoài | (a) **Gemini Live** qua WebRTC và "Gemini 4 Hydrogen" để tóm tắt (`server.js:6-9`, route `POST /api/live/webrtc/start` ở `server.js:529`), cần `GEMINI_API_KEY` (`server.js:64`), kèm Google Search grounding. (b) **Pollinations** `https://text.pollinations.ai` (`src/lib/freeAi.ts:15`), gọi **thẳng từ trình duyệt**, không khoá. Lời nhắn người dùng nằm ngay trong URL GET (`freeAi.ts:224-227`), dự phòng bằng POST tới 4.000 ký tự (`freeAi.ts:249-260`). (c) **Gemini Nano trong Chrome** (`LanguageModel`, chạy trong máy) nếu có. (d) Web Speech API của trình duyệt (`src/lib/freeSpeech.ts`). (e) Google Fonts từ CDN (`index.html`). Không thấy Firebase, analytics hay chat giữa người với người. |
| Khoá API trong trình duyệt | Không nhúng khoá. Khoá Gemini nằm ở máy chủ, hoặc lấy qua bộ chọn khoá của AI Studio (`src/components/ApiKeyModal.tsx`, `src/lib/aistudioKey.ts`). Đường "miễn phí" Pollinations thì không cần khoá, nhưng gửi chữ người dùng cho bên thứ ba ẩn danh. |
| Dung lượng | `public/` 96 MB. Avatar mặc định Aka (`src/App.tsx:163`): `Aka.original-rig.inx` 17,7 MB + `Aka.original.motion.json` 5,1 MB + runtime `inochi2d_bg.wasm` 0,9 MB, tức **khoảng 23,7 MB chỉ để hiện avatar**. Midori 20,6 MB, VRM nam 18,5 MB, LeafBoy 2,8 MB, `miko.mavatar` 2,2 MB. MediaPipe (để bắt chước mặt): wasm 9,6 MB + mô hình 3,8 + 5,8 MB. Còn có một ảnh chụp màn hình PNG 2,8 MB trong `public/assets/aistudio/`. Ngân sách Game9K (skill `game9k-fast-load`): JS tải đầu ≤ 220 kB, game 2D < 1 MB. |

## 2. Bảng giấy phép, an toàn, kỹ thuật

### Giấy phép

| Thành phần | Nguồn | Giấy phép | Dùng được ở Game9K? |
| --- | --- | --- | --- |
| Mã nguồn repo | khanhlx6, dựa trên mẫu Google AI Studio, một phần "adapted from khanhlx6/aituber-onair" (`src/lib/freeAi.ts:5`) | **Không có file LICENSE.** Đầu từng file có `SPDX-License-Identifier: Apache-2.0` nhưng không ghi chủ bản quyền. | **Chỉ mượn ý tưởng** (luật cổng 3: không nhận repo thiếu file giấy phép). Muốn chuyển mã thì phải xin tác giả thêm file LICENSE. |
| Mô hình Aka (Inochi2D) | seagetch, `Inochi2D/example-models`, đã chỉnh rig | CC BY 4.0 (`public/inochi2d/models/Aka.ATTRIBUTION.md`) | Về giấy phép thì được nếu ghi công, nhưng **không hợp**: nhân vật người, không phải Chíp, nặng 23 MB. |
| Mô hình Midori (Inochi2D) | seagetch | CC BY 4.0 | Như trên. |
| LeafBoy.vrm | Polygonal Mind, 100Avatars R3 | CC0 (`public/vrm/LeafBoy.ATTRIBUTION.md`) | Được, nhưng không hợp thương hiệu. |
| HairSample_Male.vrm | Mẫu VRoid Studio (Pixiv), lấy lại từ `madjin/vrm-samples` | File ghi CC0, nhưng mẫu chính thức của VRoid có **điều kiện sử dụng riêng** của Pixiv (chính file đó dẫn link) | **Chưa rõ, không dùng.** Bản mirror tự ghi CC0 thì chưa đủ làm bằng. |
| `miko.mavatar` (avatar "Miko") | aituberonair.com, theo điều khoản `https://miko.aituberonair.com/#terms` (`src/components/PartnerAvatar.tsx:37`) | Điều khoản riêng, không phải giấy phép mở | **Không dùng.** |
| Runtime Inochi2D (wasm) | Inox2D | BSD-2 + các crate MIT (`public/inochi2d/runtime/THIRD-PARTY-NOTICES.md`) | Được, nhưng không cần. |
| MediaPipe (wasm, `.task`) | Google | Thư viện Apache-2.0; giấy phép từng mô hình phải xem model card | Không cần (Game9K không bật camera). |
| `mesh-avatar` 0.11.0 | shinshin86/mesh-avatar-studio | MIT (npm) | Được, nhưng không cần. |
| `three`, `@pixiv/three-vrm` | | MIT | Game9K đã có three.js cho hành tinh 3D. |
| Giọng nói | Web Speech API của trình duyệt và giọng Gemini Live | Không có file giọng đi kèm | Không có gì để lấy. |
| Ảnh `public/assets/aistudio/*.png` | Ảnh chụp màn hình, không ghi nguồn | Không rõ | Không dùng. |

### An toàn và luật nội dung (file `docs/quy-tac/02-noi-dung-an-toan.md`)

| Luật | Kết quả |
| --- | --- |
| A1–A3 cờ bạc, hộp quà ngẫu nhiên, crypto/NFT | Không thấy. |
| A4 máu me | Không thấy. |
| A6 tôn giáo, A8 người ngoài hành tinh/kỳ bí | Không thấy trong prompt và giao diện đã đọc. |
| A7 dữ liệu cá nhân | **Trượt.** Màn hình, camera, giọng nói gửi tới Gemini Live. Chữ tự do gửi tới Pollinations, nằm ngay trong URL (dễ bị ghi vào log), không có thoả thuận xử lý dữ liệu. Không có kiểm tra tuổi hay phụ huynh đồng ý. |
| Không đóng vai người thật, không quan hệ tình cảm | Prompt chỉ là "đối tác đồng hành làm việc" Miko (`freeAi.ts:140, 150`), không có nội dung tình cảm. Nhưng avatar là người hoạt hình biết bắt chước mặt người dùng. Với trẻ em, kiểu "người bạn ảo" này dễ tạo gắn bó, nên Chíp phải giữ hình robot hành tinh. |
| Chat giữa người với người | Không có (tốt), nhưng cũng không có lọc vào/ra. |

### Kỹ thuật so với chuẩn Game9K

| Tiêu chí | CoworkingPartner | Chuẩn Game9K |
| --- | --- | --- |
| Gọi mạng ra ngoài | Gemini, Pollinations, Google Fonts | Game không gọi ra ngoài; app chỉ dùng lớp AI phía server |
| Khoá API | Cần `GEMINI_API_KEY` | Không thêm khoá mới |
| Tải đầu | Khoảng 24 MB (avatar mặc định) | Game 2D < 1 MB, JS trang ≤ 220 kB |
| Điện thoại | Chia sẻ màn hình (`getDisplayMedia`) không có trên iPhone Safari, Android Chrome hay trình duyệt trong Zalo/Facebook | Phải chạy trên điện thoại (skill `game9k-mobile-check`) |
| Máy chủ | Node `server.js` riêng (WebRTC signaling) | Next.js trên Vercel, không đổi Vercel |
| SDK lượt chơi | Không có `round_start`/`round_end` | Bắt buộc cho game |

## 3. Nếu coi là game: điểm G và cổng 1–4

`G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn + 0,15·Làm được đẹp trong một đợt`

| Mục | Điểm (0–100) | Lý do |
| --- | --- | --- |
| Nhu cầu | 0 | Không phải thể loại game nào trong số liệu (Brain & Puzzle, Simulation, Action…); người chơi Game9K không tìm "bạn làm việc". |
| Khoảng trống kho | 0 | Không phải ô game nào. |
| Điểm/kỷ lục/Thách bạn | 0 | Không có lượt chơi hay điểm. |
| Làm đẹp trong một đợt | 20 | Giao diện gọn, nhưng nặng và không chạy được trên điện thoại. |
| **G** | **3** | Dưới xa ngưỡng 70. |

| Cổng | Kết quả |
| --- | --- |
| 1. Đèn xanh | **Trượt** (G = 3). |
| 2. Giao diện | **Trượt**: không có ảnh bìa, không có lượt chơi đầu, không chạy ở 390x844 với tính năng chính (chia sẻ màn hình). |
| 3. Luật cứng | **Trượt**: thiếu file LICENSE, gọi mạng ra ngoài, có mô hình theo điều khoản riêng. |
| 4. Kỹ thuật | **Trượt**: không có SDK `g9k.js`, tải 24 MB, cần máy chủ Node riêng. |

**Ảnh chụp:** không có. Dựng repo cần cài gói và chạy mã của repo lạ; bước đó bị chặn trong phiên này, nên không có ảnh `docs/research/anh/coworking-*.png`. Các kết luận trên dựa trên đọc mã và đo dung lượng file, không cần chạy app. Nếu chủ dự án vẫn muốn có ảnh, có thể cho phép dựng trong một phiên riêng.

## 4. Chíp hiện có (điểm gắn)

- **Hình Chíp:** `src/components/chat/mascot.tsx`, hành tinh xanh có mặt, vẽ bằng SVG, đã biết thở, chớp mắt và nhép miệng khi `talking` (tải 0 byte).
- **Khung chat:** `src/components/chat/chat-launcher.tsx` (tải động khi bấm) và `chat-panel.tsx` (lời nhắn chỉ giữ trong `sessionStorage`, tối đa 24 tin, đóng tab là mất). Gửi câu hỏi tới `GET /api/finder?q=` (`src/app/api/finder/route.ts`).
- **Lớp AI:** `src/lib/search/ai-reader.ts` dùng Groq (`GROQ_API_KEY`) hoặc Claude (`ANTHROPIC_API_KEY`), tắt bằng `FINDER_AI=off`, chờ tối đa 6 giây rồi rơi về bộ đọc từ khoá. Mô hình **chỉ đọc**, trả JSON, không tự bịa ra game. Câu hỏi cắt còn 200 ký tự, mỗi IP được 20 lượt đọc bằng AI mỗi 10 phút.
- **Tin nhắn của Chíp:** `src/lib/chip/state.ts`, `days.ts`, trang `/chip`. Kịch bản viết sẵn, chọn bằng hai nút, không gõ chữ (`docs/nghiep-vu/31-dien-thoai-cua-chip.md`). Đây chính là mẫu an toàn cho trẻ em.
- **Tuổi và phụ huynh:** `src/lib/player/age.ts` (`isMinor`, giới hạn 60 phút/game, 180 phút/ngày theo NĐ 147/2024). Nhóm gia đình có cờ `guardian`, `guided`, `dailyMinutes` (`prisma/schema.prisma:761-763`), giao diện ở `src/app/family/`.

**Rủi ro đang có, không do repo này:** `/api/finder` hiện gửi câu gõ tự do (từ 3 chữ trở lên, tối đa 200 ký tự) của **mọi** khách, kể cả trẻ em và khách chưa rõ tuổi, tới Groq/Claude mỗi khi có khoá. Chính sách quyền riêng tư (`src/components/legal/privacy-vi.tsx`) chưa nhắc tới hai bên xử lý này. Lưu ý thêm: `isMinor(null)` trả `false`, nghĩa là khách chưa khai tuổi đang được coi như người lớn. Với AI thì phải làm ngược lại: chưa rõ tuổi thì coi là trẻ em. Đề xuất sửa trong một việc riêng (xem mục 7).

## 5. Phương án đề xuất

### 5a. Avatar Chíp: tự làm, không lấy từ repo

Không dùng Inochi2D, VRM hay Miko: nặng 18–24 MB mỗi mô hình, nhân vật là người (ngược với Chíp là robot hành tinh), giấy phép lẫn lộn (CC BY, điều khoản VRoid, điều khoản riêng của Miko), và cần camera để bắt chước mặt (không hợp với trẻ em).

Chỉ mượn hai ý, tự viết mới:

1. **Thẻ cảm xúc → nét mặt.** Repo bắt AI mở đầu câu trả lời bằng `[happy]`, `[surprised]`… rồi đổi thẻ đó thành nét mặt (`parseEmotionTaggedReply`, `freeAi.ts:74-90`). Ở Game9K: `Mascot` nhận thêm `mood: 'vui' | 'nghi' | 'ngac-nhien' | 'ngu'`, mỗi mood chỉ đổi đường SVG của mắt và miệng. Câu trả lời soạn sẵn ghi mood trong dữ liệu; AI trả `mood` trong JSON có schema (chọn trong danh sách, không nhận chữ tự do).
2. **Miệng nhép theo lúc nói.** `Mascot` đã có `talking`. Thêm: khi người chơi bật đọc to bằng `speechSynthesis` (giọng có sẵn trong máy, không tải file), miệng nhép theo sự kiện `boundary`. Mặc định tắt tiếng, nhớ lựa chọn.

Tải thêm: khoảng 1 kB SVG/CSS. Ước lượng **3 giờ**. Chíp 3D (dùng three.js đã có của hành tinh) để sau, chỉ khi có số liệu người chơi thích.

### 5b. "Hỏi Chíp về game": MVP nhỏ nhất

**Ý tưởng:** mỗi game có một nút "Hỏi Chíp" ở trang game (không phải lúc đang chơi: nút Chíp đã ẩn ở `/play/*`), và một thẻ "Hỏi về game vừa chơi" trong khung chat. Chíp trả lời: chơi thế nào, mẹo cho người mới, game luyện kỹ năng gì, game nào tương tự, và "khoa học trong game" (với game tự làm có sẵn câu Chíp kể, ví dụ `src/lib/story/chip-lines.ts`).

**Ba mức, theo tuổi đã biết ở máy chủ:**

| Ai | Cách hỏi | Ai trả lời | Gửi ra ngoài? |
| --- | --- | --- | --- |
| Trẻ em (`isMinor`), khách chưa đăng nhập, người đăng nhập chưa khai năm sinh | **Chỉ bấm câu hỏi chọn sẵn** (5–6 nút mỗi game). Không có ô gõ chữ. | Luật trong máy: ghép từ dữ liệu sẵn có (danh mục, mô tả, `skills` trong `GameCuration`, game tương tự từ `finder.ts`, câu Chíp viết tay cho game tự làm). | **Không** |
| Người lớn đã đăng nhập, đã khai năm sinh ≥ 18 | Câu chọn sẵn, **cộng ô gõ chữ** (tối đa 200 ký tự) | Lớp AI đang có (Groq/Claude) với prompt "nói chuyện về game", rơi về câu chọn sẵn khi lỗi | Có, chỉ câu hỏi và tên game; không gửi tên, email hay id người dùng |
| (Giai đoạn 2) Dưới 18 mà phụ huynh đã bật trong `/family` | Như người lớn | Như người lớn, prompt chặt hơn | Có, sau khi phụ huynh đồng ý. **Cần migration** (một cột cờ đồng ý). |

**Tắt bằng biến môi trường:** `CHIP_TALK=off` (ẩn hết) / `rules` (chỉ câu chọn sẵn cho mọi người) / `ai` (mặc định, như bảng trên). Vẫn tôn trọng `FINDER_AI=off` và giới hạn lượt theo IP sẵn có. Không thêm khoá mới, không đổi Vercel.

### Luồng an toàn cho trẻ

```
Bấm "Hỏi Chíp" ─► máy chủ đọc phiên đăng nhập
   ├─ chưa đăng nhập / chưa khai năm sinh / dưới 18 ─► chỉ nút câu hỏi soạn sẵn ─► trả lời theo luật (không mạng ngoài)
   └─ người lớn ≥ 18 ─► có ô gõ chữ
          ├─ lọc vào: số điện thoại VN, email, địa chỉ, tên trường, "ảnh của mình",
          │           link, yêu cầu ngoài chủ đề game ─► Chíp từ chối nhẹ nhàng, không gửi AI
          ├─ AI (ai-reader, JSON có schema: reply ≤ 280 ký tự, mood, gameIds từ kho)
          └─ lọc ra: danh sách từ cấm A1–A8 (dùng chung với test chip-phone),
                     không nhắc game ngoài kho, không xin thông tin, không câu giục chơi thêm
                     ─► lỗi bất kỳ ─► câu trả lời soạn sẵn
```

Luật prompt (cũng là luật kiểm thử):

- Chỉ nói về game trong kho Game9K và việc học qua chơi. Ngoài chủ đề thì nói "Chíp chỉ biết chuyện game thôi" và đưa nút câu hỏi.
- Không bao giờ hỏi hay nhắc lại tên, tuổi, trường, địa chỉ, số điện thoại, ảnh. Người chơi tự kể thì không nhắc lại, khuyên không chia sẻ.
- Chíp là robot hoa tiêu, không nói mình là người, không đóng vai người thật hay người nổi tiếng, không nói "nhớ cậu", "chỉ có Chíp hiểu cậu" (không tạo gắn bó hay phụ thuộc).
- Không giục chơi thêm, không đếm ngược, không "đừng bỏ đi" (P6, skill `game9k-player-delight`). Khi người dưới 18 gần hết giờ theo `age.ts`, Chíp gợi ý nghỉ.
- Không cờ bạc, hộp quà ngẫu nhiên, crypto, máu me, chuyện tôn giáo, người ngoài hành tinh hay chuyện kỳ bí (A1–A8).

**Lưu trữ:** lời nhắn chỉ ở `sessionStorage` như khung chat hiện nay. Máy chủ **không lưu nội dung**, chỉ đếm số lượt hỏi theo id câu hỏi chọn sẵn (không có chữ người dùng) để biết câu nào hữu ích. Thêm một đoạn vào Chính sách quyền riêng tư (vi/en): câu gõ của người lớn được gửi tới Groq/Anthropic để trả lời, không lưu, trẻ em không gõ chữ.

**Mục cho phụ huynh** (trong `/family`, không cần migration ở MVP): giải thích Chíp nói gì, xem trước **toàn bộ** câu hỏi và câu trả lời soạn sẵn (vì trẻ chỉ thấy đúng những câu đó, phụ huynh xem được hết mà không cần lưu nhật ký chat), và công tắc "Tắt Hỏi Chíp trên máy này" (lưu `localStorage`). Công tắc theo tài khoản con thì để giai đoạn 2, cùng migration đồng ý.

### So với chuẩn ngành

| Nền tảng | Cách làm | Game9K học gì |
| --- | --- | --- |
| Khan Academy Khanmigo | Dưới 18 chỉ dùng khi thuộc trường đối tác hoặc phụ huynh cấp quyền qua tài khoản con. Phụ huynh xem được toàn bộ lịch sử chat, tin bị đánh dấu thì báo email cho người lớn ([Khan Academy hỗ trợ](https://support.khanacademy.org/hc/vi/articles/14394569357069), [xem lịch sử chat của con](https://support.khanacademy.org/hc/bg/articles/14394854880909)). | Dưới 18 cần phụ huynh mới được gõ tự do (giai đoạn 2). Game9K chọn **không lưu** chat; thay vào đó phụ huynh xem trước được hết câu trả lời có thể có, vì trẻ chỉ bấm câu soạn sẵn. |
| Roblox | Từ 12/2025 phải kiểm tra tuổi mới được chat; chia nhóm tuổi; dưới 13 bị lọc chặt cả nội dung xấu lẫn thông tin cá nhân; dưới 9 tắt chat mặc định, trừ khi phụ huynh đồng ý ([Roblox, 11/2025](https://about.roblox.com/newsroom/2025/11/roblox-requires-age-checks-limits-minor-and-adult-chat)). | Chưa rõ tuổi thì coi là nhỏ nhất; lọc thông tin cá nhân ở cả chiều vào; mặc định tắt chữ tự do với trẻ. Game9K đi xa hơn: không hề có chat giữa người với người. |
| Minecraft Education | Chat chỉ diễn ra trong thế giới lớp học khép kín, giáo viên điều khiển bằng Classroom Mode và có thể đẩy người chơi ra; nguồn chủ yếu là diễn đàn hỗ trợ, chưa thấy tài liệu chính thức ([diễn đàn Minecraft Education](https://edusupport.minecraft.net/hc/en-us/community/posts/360072470372-Stopping-students-from-hosting-and-multiplayer)). | Người lớn (phụ huynh) nắm công tắc. |

## 6. Việc cần làm (ước lượng)

| # | Việc | Giờ | Migration? |
| --- | --- | --- | --- |
| 1 | `src/lib/chip/talk.ts`: câu hỏi soạn sẵn và trả lời theo luật từ dữ liệu sẵn có; test dò từ cấm (dùng lại danh sách của `tests/player/chip-phone.test.ts`) | 6 | Không |
| 2 | Giao diện: nút "Hỏi Chíp" ở trang game, thẻ "Hỏi về game vừa chơi" trong `chat-panel.tsx`, nút câu hỏi, chạm ≥ 44 px, trên bàn phím ảo | 5 | Không |
| 3 | `Mascot` thêm `mood` và nhép miệng khi đọc to (mục 5a) | 3 | Không |
| 4 | `POST /api/chip/talk`: xét tuổi ở máy chủ, lọc vào/ra, tách hàm gọi nhà cung cấp khỏi `ai-reader.ts` để dùng chung, biến `CHIP_TALK`, giới hạn lượt; test | 8 | Không |
| 5 | Mục phụ huynh trong `/family` (xem trước, công tắc trên máy), đoạn Chính sách quyền riêng tư vi/en | 4 | Không |
| 6 | Kiểm tra điện thoại và màn hình (skill `game9k-mobile-check`, `game9k-screen-check`, 390x844 và 1440x900) | 3 | Không |
| | **MVP** | **29** | **Không** |
| 7 | Giai đoạn 2: phụ huynh cho phép con dưới 18 gõ chữ (cột cờ đồng ý trên thành viên nhóm gia đình, API, giao diện, test PGlite) | 8 | **Có**, một migration |

## 7. Rủi ro

| Rủi ro | Cách giảm |
| --- | --- |
| Trẻ khai năm sinh giả là người lớn để được gõ chữ | Năm sinh chỉ đổi được mỗi 30 ngày (`BIRTH_YEAR_CHANGE_DAYS`); lọc vào/ra vẫn chạy với người lớn; AI chỉ nói chuyện game. |
| AI bịa hay nói sai về game | JSON có schema, `gameIds` phải có trong kho, câu ngắn; lỗi thì rơi về câu soạn sẵn. |
| Lọc thông tin cá nhân bằng regex bị lọt | Chặn cả hai chiều; prompt cấm nhắc lại; không lưu nội dung nên lọt cũng không đọng lại trên máy chủ. |
| Chi phí AI | Dùng lại giới hạn 20 lượt/10 phút mỗi IP; trẻ em không tốn lượt AI. |
| `/api/finder` hiện đã gửi câu gõ của trẻ em/khách ra AI (mục 4) | Việc riêng: chỉ cho AI đọc khi phiên là người lớn đã khai tuổi, hoặc cập nhật Chính sách quyền riêng tư. Cần chủ dự án chọn. |
| Trông như "bạn ảo" làm trẻ gắn bó | Chíp là robot hành tinh, nói ngắn, không câu tình cảm, không giục chơi; có test câu chữ. |

## Việc tiếp theo

1. Chủ dự án duyệt phương án 5b (ba mức theo tuổi, MVP không migration) và chọn cách xử lý rủi ro hiện có ở `/api/finder`.
2. Nếu duyệt: một phiên làm các việc 1–6 trong một PR, chụp ảnh hai cỡ màn hình.
3. Không đưa CoworkingPartner lên kệ. Nếu muốn chuyển mã nào từ repo này, cần tác giả thêm file LICENSE trước.

## Bản xuankhanh1612 (19/12/2026)

Chủ dự án gửi thêm [`xuankhanh1612/CoworkingPartner`](https://github.com/xuankhanh1612/CoworkingPartner) (commit `e7f9bc8`). Mục này chỉ ghi phần khác với bản `khanhlx6/CoworkingPartner` (commit `925f88e`) đã đánh giá ở trên.

### Quan hệ giữa hai bản

- **Không phải fork theo lịch sử git, cũng không phải bản sao y nguyên.** Hai repo không có commit nào chung (bản xuankhanh1612 có 4 commit, bản khanhlx6 có 9 commit, cùng ngày 19/12). Bản xuankhanh1612 được đẩy lên lại thành 3 khối lớn từ cùng mẫu Google AI Studio "Remix Co-working Partner".
- **Mã đi ra từ bản khanhlx6.** `src/lib/freeAi.ts:5` ghi "adapted from khanhlx6/CoworkingPartner & aituber-onair". Mô hình `LeafBoy.vrm`, `Midori.inx` giống từng byte. Vậy chủ dự án **không phải tác giả duy nhất** của phần mã này.
- Các file chung khác nhau chủ yếu ở phần đa ngôn ngữ: `i18n.ts` (vi/ja/en) đổi thành `i18n.js` + `languages.js` (24 ngôn ngữ), và có thêm test.

### Bảng khác biệt

| Điểm xét | Bản khanhlx6 (đã đánh giá) | Bản xuankhanh1612 | Có đổi kết luận? |
| --- | --- | --- | --- |
| File LICENSE | Không có. Đầu file ghi `SPDX-License-Identifier: Apache-2.0` (45/49 file) nhưng không ghi chủ bản quyền | **Vẫn không có.** Commit đầu chỉ có README mẫu AI Studio, sau đó bị xoá. SPDX Apache-2.0 ở 55/60 file, cũng không ghi chủ bản quyền | Không |
| Pollinations (gửi chữ người dùng ra ngoài) | Có (`freeAi.ts`) | **Vẫn có**, `FREE_AI_ENDPOINT = 'https://text.pollinations.ai'` (`src/lib/freeAi.ts:14`), CSP mở `connect-src https://text.pollinations.ai` (`server.js:195`). Bảng Co-Creator mới cũng gửi chữ gõ qua `freeAiComplete` (`src/lib/coCreator.ts:649`) | Không |
| Gemini, khoá API | `@google/genai` ở máy chủ, cần `GEMINI_API_KEY` cho chế độ Live | **Vẫn như cũ**: `server.js` dùng `GoogleGenAI`, `ApiKeyModal.tsx` vẫn hướng dẫn đặt `GEMINI_API_KEY` | Không |
| Dung lượng `public/` | 96 MB | **93 MB** (chỉ bớt ảnh chụp `public/assets/aistudio/` 2,7 MB). Aka vẫn 17,7 + 5,1 MB, VRM nam 18,5 MB, Midori 20,6 MB, MediaPipe ~29 MB | Không |
| Giấy phép tài nguyên avatar | Aka, Midori CC BY 4.0; LeafBoy, HairSample_Male CC0; `miko.mavatar` điều khoản riêng | **Y hệt** (cùng file ATTRIBUTION, cùng tài nguyên) | Không |
| Phần giống game (lượt chơi, điểm) | Không có | **Vẫn không.** Có "điểm 0–100" trong cổng chất lượng ở bảng Game Portal Ops, nhưng đó là máy tính tỷ lệ crash/giữ chân cho nhà làm game, không phải lượt chơi | Không |
| Tính năng mới | — | (1) **Proactive Co-Creator** (`CoCreatorPanel.tsx`, `coCreator.ts`): người dùng gõ ý tưởng ảnh/truyện/video, máy dựng "belief graph" và hỏi lại 2–4 câu **có sẵn lựa chọn** (`ClarificationItem { question, options[] }`), có bản dự phòng chạy không cần AI (`buildLocalClarifications`, `buildLocalAdvice`). (2) **Game Portal Ops** (`GamePortalPanel.tsx`): sổ đơn hàng mẫu (dữ liệu giả, thẻ/chuyển khoản), máy tính giá B2B trả tiền cho người thử game, và "Voodoo gate" (crash ≤ 1,5 %, hoàn thành ≥ 65 %, D1 ≥ 32 %, phiên ≥ 4,5 phút). Có lọc từ crypto (`sanitizeNoCryptoText`). (3) Test `node:test`: 10 ca Co-Creator, 4 ca freeAi, 5 ca i18n | Không đổi kết luận kệ; xem gợi ý cho Hỏi Chíp bên dưới |
| Chat người với người, WebRTC, chia sẻ camera/mic | WebRTC chỉ nối **người với Gemini** (máy chủ làm tín hiệu tới `generativelanguage.googleapis.com`); camera chỉ dùng trong máy cho MediaPipe | **Như cũ.** `RTCPeerConnection` trong `browserGemini.ts:270` chỉ nối tới Gemini Live qua `/api/live/webrtc/start`; STUN Google; không có phòng, không có người dùng khác, không có WebSocket giữa người với người. Màn hình, mic vẫn **được gửi lên Gemini** ở chế độ Live | Không. Không có rủi ro người lạ, nhưng vẫn có rủi ro gửi hình/tiếng của trẻ ra dịch vụ ngoài |

### Kết luận cho 3 câu hỏi

1. **Đưa lên kệ như game? Không đổi: không.** Vẫn không có lượt chơi, vẫn không có file LICENSE, vẫn cần `GEMINI_API_KEY`, vẫn gửi chữ người dùng sang Pollinations, `public/` 93 MB. Hai bảng mới là công cụ cho người lớn (sáng tác nội dung, vận hành cổng game, giá B2B), không phải game cho trẻ em.
2. **Avatar cho Chíp? Không đổi: chỉ mượn ý tưởng.** Tài nguyên avatar không thay đổi gì so với bản trước.
3. **Hỏi Chíp về game? Không đổi: làm được, chỉ người với Chíp, theo phương án đã duyệt.** Bản này không thêm chat người với người. Có một ý đáng mượn (bên dưới).

**Về chuyển mã:** chưa chuyển được. Chưa có file LICENSE, và mã ghi rõ chuyển thể từ khanhlx6/CoworkingPartner và khanhlx6/aituber-onair, nên chủ dự án chưa phải tác giả duy nhất. Dòng SPDX Apache-2.0 đến từ mẫu AI Studio, không ghi ai giữ bản quyền. Muốn chuyển mã hợp lệ thì cần: (a) thêm file LICENSE (ví dụ Apache-2.0, ghi chủ bản quyền) ở **cả hai** repo, hoặc khanhlx6 xác nhận bằng văn bản; (b) khi chuyển vẫn phải bỏ Pollinations, Gemini Live, camera/màn hình, dữ liệu đơn hàng giả. Phần đáng chuyển nhất (`buildLocalClarifications`) chỉ là một bảng câu hỏi tĩnh cộng vòng lặp, tự viết lại cho Chíp khoảng 1–2 giờ, nên **khuyên tự viết lại** thay vì chờ giấy phép.

### Gợi ý chuyển cho phiên "Hỏi Chíp"

Chỉ mượn ý tưởng, không chép mã:

- **Câu hỏi lại có sẵn lựa chọn.** Co-Creator không bắt người dùng gõ mà hỏi lại 2–4 câu, mỗi câu 3 nút lựa chọn, có nút bỏ qua (`ClarificationItem { id, question, options[], answer?, skipped? }`). Hợp đúng mức trẻ em của Hỏi Chíp (chỉ bấm câu soạn sẵn): ví dụ "Bạn thích game nhanh hay game nghĩ?", rồi "Chơi một mình hay với bạn cùng máy?", rồi Chíp gợi ý game có trong kho. Phụ huynh vẫn xem trước được toàn bộ cây câu hỏi.
- **Luôn có bản không cần AI.** Mỗi bước có hàm `buildLocal…` chạy khi AI lỗi hoặc tắt. Nên giữ nguyên tắc này: câu trả lời theo luật là mặc định, AI chỉ là phần thêm cho người lớn.
- **Test dò từ cấm trên mọi chuỗi giao diện và dữ liệu mẫu** (`coCreator.test.ts` quét mọi ngôn ngữ bằng regex). Hỏi Chíp đã có kế hoạch test này (việc 1, mục 6); có thể làm theo cách quét toàn bộ bảng câu hỏi × ngôn ngữ.
- **Không mượn:** Pollinations, belief graph gửi lên AI, lịch sử lưu `localStorage` rồi xuất JSON (Hỏi Chíp chọn không lưu chat), bảng Game Portal Ops.

Ghi chú bên lề cho skill `game9k-own-game-quality`: ngưỡng "Voodoo gate" (crash ≤ 1,5 %, hoàn thành ≥ 65 %, D1 ≥ 32 %, phiên ≥ 4,5 phút) là con số trong repo, chưa có nguồn; nếu muốn dùng làm thước chấm sau ra mắt thì cần kiểm nguồn trước.

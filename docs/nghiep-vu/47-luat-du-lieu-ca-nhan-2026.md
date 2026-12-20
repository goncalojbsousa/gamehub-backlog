# 47 · Luật Bảo vệ dữ liệu cá nhân 2026 áp vào Game9K

> **Tài liệu này không thay cho tư vấn pháp lý.** Đây là ghi chép nội bộ để PM và chủ dự án biết cần hỏi luật sư điều gì. Mọi kết luận về nghĩa vụ pháp lý phải do luật sư đọc văn bản gốc rồi xác nhận.

Ngày lập: 19/12/2026. Nhánh: `claude/data-law-2026`.

## 1. Nguồn và mức kiểm chứng

Trích dẫn dưới đây lấy từ **bản OCR** của các PDF có chữ ký số đăng trên Cổng văn bản Chính phủ. PM lấy các PDF này ngày 19/12/2026 và lưu bản OCR ở nhánh `claude/inspiring-clarke-b2ar3q`, thư mục `docs/research/law-sources/`. OCR có thể sai dấu hoặc sai chữ. **Mọi số điều và khoản ở đây là theo bản OCR; cần đối chiếu PDF gốc** trước khi dùng ra ngoài. Câu trong ngoặc kép là chép từ bản OCR, đã sửa lỗi dấu hiển nhiên.

| Văn bản | Ban hành | Hiệu lực | Trang văn bản | PDF gốc |
|---|---|---|---|---|
| Luật Bảo vệ dữ liệu cá nhân số **91/2025/QH15** | Quốc hội thông qua 26/6/2025 | 01/01/2026 (Điều 38 khoản 1) | [vanban.chinhphu.vn docid 214590](https://vanban.chinhphu.vn/?pageid=27160&docid=214590) | [91qh.signed.pdf](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/91qh.signed.pdf) |
| Nghị định **356/2025/NĐ-CP**, quy định chi tiết Luật | 31/12/2025 | 01/01/2026 (Điều 42 khoản 1) | [docid 216387](https://vanban.chinhphu.vn/?pageid=27160&docid=216387) | [356-nd.signed.pdf](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf) |
| Nghị định **330/2026/NĐ-CP**, xử phạt vi phạm hành chính trong lĩnh vực an ninh mạng và bảo vệ dữ liệu cá nhân | 19/8/2026 | 19/8/2026 (Điều 80) | [docid 219266](https://vanban.chinhphu.vn/?pageid=27160&docid=219266) | [330_2026_nd-cp...signed.pdf](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/330_2026_nd-cp_19082026-signed.signed.pdf) |
| Nghị định **147/2024/NĐ-CP**, quản lý, cung cấp, sử dụng dịch vụ internet và thông tin trên mạng | 09/11/2024 | Chưa đọc nội dung (chưa OCR) | [docid 211654](https://vanban.chinhphu.vn/?pageid=27160&docid=211654) | [147-nd.signed.pdf](https://datafiles.chinhphu.vn/cpp/files/vbpq/2024/11/147-nd.signed.pdf) |

**NĐ 13/2023/NĐ-CP đã hết hiệu lực.** NĐ 356, Điều 42 khoản 2: "Nghị định số 13/2023/NĐ-CP ngày 17 tháng 4 năm 2023 của Chính phủ về bảo vệ dữ liệu cá nhân hết hiệu lực kể từ ngày Nghị định này có hiệu lực thi hành", tức 01/01/2026. Luật 91, Điều 39 khoản 1 cho phép tiếp tục mà không phải xin đồng ý lại với hoạt động xử lý "đã được chủ thể dữ liệu cá nhân đồng ý … theo quy định của Nghị định số 13/2023/NĐ-CP" trước ngày Luật có hiệu lực.

**NĐ 147/2024:** vẫn đăng trên Cổng văn bản Chính phủ, nhưng chưa đọc được tình trạng hiệu lực hay văn bản sửa đổi. Coi là **chưa kiểm được**, nên giữ nguyên các trích dẫn.

### Điều khoản liên quan tới Game9K (theo bản OCR)

| Chủ đề | Luật 91/2025/QH15 | NĐ 356/2025/NĐ-CP | NĐ 330/2026/NĐ-CP (phạt, mức cho tổ chức) |
|---|---|---|---|
| **Trẻ em** | Điều 24 khoản 2: người đại diện theo pháp luật thay mặt trẻ thực hiện các quyền của chủ thể dữ liệu. Xử lý dữ liệu "nhằm công bố, tiết lộ thông tin về đời sống riêng tư, bí mật cá nhân của trẻ em từ đủ 07 tuổi trở lên thì phải có sự đồng ý của trẻ em và người đại diện theo pháp luật". Điều 24 khoản 3: ngừng xử lý khi người đã đồng ý rút lại | Không thấy điều riêng về trẻ em | Điều 60 khoản 1, phạt **30–50 triệu đồng**: (a) "không thực hiện quy trình xác minh tuổi của trẻ em trước khi xử lý dữ liệu cá nhân của trẻ em"; (b) xử lý dữ liệu của trẻ **dưới 07 tuổi** mà không có đồng ý của người đại diện; (c) xử lý dữ liệu của trẻ **từ đủ 07 tuổi** "mà không có đồng thời sự đồng ý của trẻ em và người đại diện theo pháp luật". Khoản 3, phạt **100–200 triệu**: không xoá dữ liệu trẻ em khi cha mẹ rút lại đồng ý |
| **Dữ liệu nhạy cảm** | Điều 2 khoản 3: định nghĩa, danh mục do Chính phủ ban hành | Điều 4 khoản 1, gồm cả điểm l: "Dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ viễn thông, mạng xã hội, dịch vụ truyền thông trực tuyến và các dịch vụ khác trên không gian mạng"; điểm c: đời sống riêng tư, bí mật cá nhân. Điều 6 khoản 4: phải báo cho người dùng rằng dữ liệu cần xử lý là dữ liệu nhạy cảm | Điều 43 khoản 1 điểm h: không báo cho chủ thể khi đang xử lý dữ liệu nhạy cảm (30–50 triệu) |
| **Sự đồng ý** | Điều 9: tự nguyện, biết rõ loại dữ liệu, mục đích, bên kiểm soát, quyền; đồng ý theo từng mục đích; "sự im lặng hoặc không phản hồi không được coi là sự đồng ý" (khoản 4 điểm đ). Điều 10: quyền rút lại | Điều 6: phải kiểm chứng được ai đồng ý, lúc nào, đồng ý gì; phải lưu lại sự đồng ý (khoản 2); không đặt mặc định là đồng ý (khoản 3) | Điều 43 khoản 1, 30–50 triệu: mặc định đồng ý (c), không kiểm chứng được (d), không lưu nhật ký đồng ý (g). Khoản 2 điểm b, 50–70 triệu: coi im lặng là đồng ý |
| **Quyền xoá** | Điều 4 khoản 1 điểm d: yêu cầu xoá. Điều 14: các trường hợp xoá; nếu không xoá được phải báo cho người yêu cầu (khoản 5) | Điều 5 khoản 4: phản hồi trong **02 ngày làm việc**, xoá trong **20 ngày**; nếu bên xử lý hoặc bên thứ ba phải xoá thì **30 ngày**; gia hạn tối đa một lần, không quá 20 ngày. Điều 5 khoản 1: phải có quy trình và biểu mẫu rõ ràng | Điều 44 khoản 1, 10–20 triệu: không có quy trình hoặc biểu mẫu, không phản hồi trong 02 ngày làm việc. Điều 51 khoản 2, 30–50 triệu: không xoá trong các trường hợp luật quy định |
| **Chuyển dữ liệu ra nước ngoài** | Điều 20 khoản 1: gồm cả việc "sử dụng nền tảng ở ngoài lãnh thổ" để xử lý dữ liệu thu thập tại Việt Nam. Khoản 2: lập hồ sơ đánh giá tác động chuyển dữ liệu xuyên biên giới và gửi bản chính cho cơ quan chuyên trách **trong 60 ngày** kể từ ngày đầu tiên chuyển. Khoản 3: lập một lần, cập nhật theo Điều 22 (định kỳ 06 tháng khi có thay đổi). Điều 8 khoản 4: phạt tối đa **5% doanh thu năm trước** | Điều 17 khoản 1 điểm a: gồm cả lưu trên "dịch vụ điện toán đám mây của nhà cung cấp dịch vụ ở nước ngoài". Khoản 3: các trường hợp không phải lập hồ sơ, không có trường hợp nào giống Game9K. Điều 18: thành phần hồ sơ (Mẫu số 09, hợp đồng với bên nhận, chính sách bảo vệ dữ liệu) | Điều 56 khoản 1, 30–50 triệu: không lập hoặc không nộp hồ sơ trong 60 ngày. Khoản 2 điểm b, 50–100 triệu: không bảo đảm đồng ý hoặc không báo cho chủ thể rằng dữ liệu được chuyển ra nước ngoài, tới tổ chức nào, để làm gì. Điều 7 khoản 4 điểm b: tối đa 5% doanh thu |
| **Đánh giá tác động xử lý** | Điều 21: lập hồ sơ, gửi bản chính trong **60 ngày** kể từ ngày đầu tiên xử lý; Điều 22: cập nhật | Điều 19 và Điều 20: thủ tục và cập nhật | Điều 55 khoản 1, 20–30 triệu; khoản 3 điểm b: có thể bị **buộc dừng xử lý** cho tới khi nộp xong hồ sơ |
| **Miễn và giãn cho doanh nghiệp nhỏ** | Điều 38 khoản 2: doanh nghiệp nhỏ và khởi nghiệp được chọn không làm Điều 21, Điều 22 (đánh giá tác động xử lý) và khoản 2 Điều 33 (chỉ định nhân sự bảo vệ dữ liệu) trong **05 năm**. Khoản 3: hộ kinh doanh và doanh nghiệp siêu nhỏ không phải làm các điều đó. **Không được miễn** nếu "trực tiếp xử lý dữ liệu cá nhân nhạy cảm" hoặc xử lý dữ liệu của số lượng lớn chủ thể. **Không miễn Điều 20** (chuyển ra nước ngoài) | Điều 41: "số lượng lớn" là từ **100 nghìn chủ thể** trở lên, tính cộng dồn. (Bản OCR của Điều 41 khoản 1 ghi "khoản 2 Điều 39", khác với "khoản 2 Điều 33" ở Luật: cần đối chiếu PDF) | — |
| **AI** | Điều 30: xử lý đúng mục đích, trong phạm vi cần thiết; khoản 4: phân loại theo mức rủi ro | Điều 10 khoản 3: báo cho chủ thể về xử lý tự động, giải thích nguyên tắc của thuật toán, cho lựa chọn không tham gia. Khoản 5 điểm đ: đánh giá tuân thủ mỗi năm một lần | Điều 67 khoản 1, 20–50 triệu: không đánh giá tuân thủ hằng năm. Khoản 2, 50–70 triệu: không giải thích thuật toán, không cho từ chối, không phân loại rủi ro |
| **Điện toán đám mây** | Điều 30 | Điều 12 khoản 2: hợp đồng với nhà cung cấp đám mây phải nêu việc tuân thủ luật Việt Nam, luồng dữ liệu, vai trò các bên. Khoản 4: mã hoá dữ liệu khi lưu và khi truyền | Điều 69 (chưa đọc kỹ) |
| **Mức phạt tối đa** | Điều 8: 3 tỷ đồng cho phần lớn vi phạm; 5% doanh thu với vi phạm chuyển ra nước ngoài; cá nhân bằng một nửa tổ chức | — | Điều 7 khoản 4: giống Luật |

**Định nghĩa "trẻ em" (dưới bao nhiêu tuổi) không có trong ba văn bản trên.** Cần luật sư xác nhận văn bản nào áp dụng.

## 2. Áp vào Game9K (cần luật sư xác nhận)

Game9K xử lý dữ liệu cá nhân ở những chỗ sau. Dữ liệu trẻ em và dữ liệu chuyển ra nước ngoài là hai phần rủi ro nhất.

| Dữ liệu | Ở đâu | Ai |
|---|---|---|
| Tài khoản (email, tên, ảnh từ Google/Discord/Steam), năm sinh tự khai, tiến trình, giờ chơi | Supabase Postgres, vùng Singapore (`docs/nghiep-vu/01-kien-truc-du-lieu.md`) | Mọi người, kể cả trẻ em |
| Trang web, log máy chủ | Vercel | Mọi người |
| Câu gõ vào trợ lý tìm game và "Hỏi Chip" | Groq hoặc Anthropic (ngoài Việt Nam) | Chỉ người lớn đã đăng nhập và đã khai năm sinh (`src/lib/search/ai-gate.ts`) |
| Đo cách dùng trang | Microsoft Clarity | Chỉ người lớn đã đăng nhập và tự bấm đồng ý (`docs/nghiep-vu/37-do-cach-dung-clarity.md`) |
| Nhóm gia đình: vai ba mẹ, giờ chơi của con | Supabase | Con tự bật "Cho ba mẹ đồng hành" (`docs/nghiep-vu/06-nhom-gia-dinh.md`) |

## 3. Chỗ đã sửa

Chỉ sửa **trích dẫn**. Không đổi hành vi sản phẩm.

| File | Trước | Sau |
|---|---|---|
| `src/components/clarity/copy.ts` (vi, en) | "Nghị định 13/2023/NĐ-CP" / "Decree 13/2023/ND-CP" | "Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15" / "Personal Data Protection Law No. 91/2025/QH15" |
| `src/components/clarity/copy-locales/{ar,es,fr,hi,it,ja,ko,pt,ru,zh}.ts` | Nghị định 13/2023 (10 ngôn ngữ) | Luật 91/2025/QH15, mỗi ngôn ngữ giữ cách xưng hô sẵn có. Câu "đồng ý rõ ràng, tự nguyện, rút lại được" nay mô tả cách Game9K làm, không quy cho điều luật cụ thể |
| `src/lib/search/ai-gate.ts` (chú thích) | `NĐ 13/2023` | Luật 91/2025/QH15, trỏ tới tài liệu này |
| `docs/nghiep-vu/37-do-cach-dung-clarity.md`, mục Pháp lý | Nghị định 13/2023/NĐ-CP | Luật 91/2025/QH15 (thay khung NĐ 13 từ 01/01/2026), kèm Luật 91 Điều 9 và NĐ 356 Điều 6 (theo bản OCR) |
| `docs/quy-tac/02-noi-dung-an-toan.md`, luật A7 | Không nêu luật dữ liệu nào | Thêm một câu: khung luật là Luật 91/2025/QH15 và NĐ 356/2025/NĐ-CP, trỏ tới tài liệu này |

Kết quả rà toàn repo (`grep -rniE "13/2023|nghị định 13|NĐ 13|ND13|decree 13"`):

- Luật A7 và tài liệu 39 (`39-hoi-chip-ve-game.md`) **không** trích NĐ 13. A7 chỉ nêu NĐ 147/2024; tài liệu 39 chỉ nêu "NĐ 147".
- Trang Quyền riêng tư (`privacy.tsx`, `privacy-vi.tsx`), Điều khoản (`terms*.tsx`, `studio-terms.ts`) và `/parents` không trích NĐ 13. Chúng chỉ nêu NĐ 147/2024 và NĐ 17/2023, nên giữ nguyên.
- `docs/nghiep-vu/01-kien-truc-du-lieu.md` và `docs/north-star-charter.md` đã nêu Luật 91/2025/QH15, nên không sửa. Riêng hiến chương ghi "đồng ý kép 7–15 tuổi": con số này chưa kiểm được, nằm trong câu hỏi cho luật sư.
- `research_notes/`, `reports/` và `docs/research/` là bản lưu của các đợt nghiên cứu cũ, giữ nguyên để không sửa lịch sử. Chính các ghi chú đó cũng đã nói phải kiểm lại theo Luật 91 và NĐ 356.


## 4. Khoảng cách cần quyết

Code hiện tại **chưa đổi**. Điều khoản ghi theo bản OCR, cần đối chiếu PDF. Mỗi dòng vẫn **cần luật sư xác nhận**.

| # | Yêu cầu của luật | Điều khoản | Mức phạt theo NĐ 330 (tổ chức) | Game9K hiện tại | Đề xuất |
|---|---|---|---|---|---|
| K1 | Trẻ **dưới 7 tuổi**: cần đồng ý của người đại diện theo pháp luật. Trẻ **từ đủ 7 tuổi**: cần **đồng thời** đồng ý của trẻ và người đại diện | Luật 91 Điều 24 khoản 2 chỉ nói đồng ý kép khi xử lý "nhằm công bố, tiết lộ" đời tư. NĐ 330 Điều 60 khoản 1 điểm b, c phạt mọi việc "xử lý dữ liệu cá nhân của trẻ em" thiếu đồng ý | 30–50 triệu (Điều 60 khoản 1). 50–100 triệu nếu công bố đời tư (khoản 2 điểm a) | Trẻ tự đăng nhập bằng Google/Discord/Steam/email và tự khai năm sinh. Bộ chọn năm sinh có từ 4 tuổi. Không có bước cha mẹ đồng ý; "Cho ba mẹ đồng hành" do con tự bật | (a) Người khai **dưới 16 tuổi** chỉ dùng chế độ khách: không email, không tên, không lưu định danh trên máy chủ cho tới khi có đồng ý kép; hoặc (b) thêm luồng: con xin, người lớn trong nhóm gia đình xác nhận, lưu nhật ký đồng ý (NĐ 356 Điều 6 khoản 2) rồi mới tạo tài khoản. Phải quyết trước khi có thêm người dùng trẻ em |
| K2 | **Xác minh tuổi** của trẻ trước khi xử lý dữ liệu | NĐ 330 Điều 60 khoản 1 điểm a. Luật 91 và NĐ 356 không mô tả cách xác minh (theo bản OCR) | 30–50 triệu | Năm sinh tự khai, đổi được 30 ngày một lần. Không xác minh | Hỏi luật sư mức xác minh nào đủ. Tránh thu ảnh căn cước, vì đó là dữ liệu nhạy cảm (NĐ 356 Điều 4 khoản 1 điểm i). Có thể để cha mẹ xác nhận tuổi trong cùng luồng K1 |
| K3 | Lập **hồ sơ đánh giá tác động chuyển dữ liệu xuyên biên giới** (Mẫu số 09), gửi bản chính cho cơ quan chuyên trách trong 60 ngày kể từ lần chuyển đầu tiên; cập nhật khi thay đổi. Báo cho người dùng dữ liệu đi đâu, cho ai, để làm gì | Luật 91 Điều 20 khoản 1, 2, 3; Điều 22. NĐ 356 Điều 17 khoản 1 điểm a; Điều 18. **Không có miễn cho doanh nghiệp nhỏ** (Luật Điều 38 chỉ miễn Điều 21, 22 và khoản 2 Điều 33) | 30–50 triệu (Điều 56 khoản 1). 50–100 triệu khi không báo hoặc không có đồng ý cho việc chuyển (khoản 2 điểm b). Tối đa 5% doanh thu (Điều 7 khoản 4 điểm b) | Supabase (Singapore), Vercel, Groq và Anthropic (câu hỏi của người lớn), Microsoft Clarity (người lớn đã đồng ý), các nhà cung cấp đăng nhập. Repo không có hồ sơ nào. Chính sách quyền riêng tư nêu Groq, Anthropic, Clarity, nhưng chưa nói rõ dữ liệu được lưu ngoài Việt Nam | **Việc của chủ dự án, ưu tiên cao**: lập bảng kê luồng dữ liệu ra nước ngoài, ký hoặc lưu hợp đồng xử lý dữ liệu (DPA) với từng nhà cung cấp, nhờ luật sư lập hồ sơ theo Mẫu 09. Thời hạn 60 ngày có thể đã qua, nên hỏi luật sư cách nộp muộn. Về code: thêm vào chính sách quyền riêng tư danh sách nơi lưu và nước nhận dữ liệu |
| K4 | Lập **hồ sơ đánh giá tác động xử lý dữ liệu**, gửi trong 60 ngày; chỉ định nhân sự bảo vệ dữ liệu | Luật 91 Điều 21, 22, Điều 33 khoản 2. Có thể được miễn hoặc giãn 05 năm theo Luật Điều 38 khoản 2, 3 và NĐ 356 Điều 41, **trừ khi** "trực tiếp xử lý dữ liệu cá nhân nhạy cảm" hoặc từ 100 nghìn chủ thể | 20–30 triệu, có thể **buộc dừng xử lý** (Điều 55 khoản 1, khoản 3 điểm b). Nhân sự bảo vệ dữ liệu: Điều 57 | Chưa có hồ sơ. Chưa rõ Game9K đăng ký là loại hình nào (hộ kinh doanh, doanh nghiệp siêu nhỏ, doanh nghiệp nhỏ) | Luật sư xác định loại hình và Game9K có xử lý dữ liệu nhạy cảm không (xem K8). Nếu không được miễn: lập hồ sơ; tài liệu 01, 06, 37, 39 làm phần mô tả kỹ thuật. Theo dõi số người dùng so với ngưỡng 100 nghìn |
| K5 | Có **quy trình và biểu mẫu** cho quyền xem, sửa, xoá, rút đồng ý. Phản hồi trong 02 ngày làm việc; xoá trong 20 ngày, hoặc 30 ngày nếu bên xử lý cũng phải xoá | Luật 91 Điều 4 khoản 1 điểm d, khoản 5; Điều 14. NĐ 356 Điều 5 khoản 1, 4 | 10–20 triệu nếu không có quy trình hoặc không phản hồi trong 02 ngày (Điều 44 khoản 1). 30–50 triệu nếu không xoá (Điều 51 khoản 2). **100–200 triệu** nếu không xoá dữ liệu trẻ em khi cha mẹ rút đồng ý (Điều 60 khoản 3) | Khách tự xoá được tiến trình. Người có tài khoản phải gửi email (`privacy-vi.tsx` mục 9). Chưa có nút tự xoá, chưa có biểu mẫu, chưa có cam kết thời hạn. Đánh giá game được giữ lại ở dạng ẩn danh | Thêm nút "Xoá tài khoản" trong `/me`, gồm xoá ở Supabase và yêu cầu Clarity xoá. Ghi thời hạn 02 ngày làm việc và 20 ngày vào chính sách. Lập quy trình nội bộ cho yêu cầu qua email. Hỏi luật sư: đánh giá đã khử nhận dạng có còn là dữ liệu cá nhân không (Luật Điều 2 khoản 1) |
| K6 | Xử lý bằng AI: báo cho người dùng, giải thích nguyên tắc, **cho lựa chọn không tham gia**, phân loại rủi ro, đánh giá tuân thủ mỗi năm. Thêm nữa, gửi dữ liệu tới Groq hoặc Anthropic là chuyển ra nước ngoài (K3) | Luật 91 Điều 30 khoản 4. NĐ 356 Điều 10 khoản 3, khoản 5 điểm đ | 20–50 triệu nếu không đánh giá hằng năm (Điều 67 khoản 1). 50–70 triệu nếu không giải thích, không cho từ chối, không phân loại rủi ro (khoản 2) | Chỉ người lớn đã đăng nhập; câu dài có thể được gửi tới Groq hoặc Claude, không kèm tên, email hay mã người chơi; có ghi trong chính sách. Không có ô đồng ý riêng, không có nút tắt AI | Thêm công tắc "Không dùng AI, chỉ dùng bộ đọc từ khoá" (mặc định do luật sư chọn), kèm một dòng giải thích cách AI được dùng. Ghi phân loại rủi ro (thấp: gợi ý game, không ra quyết định về người dùng) và lịch đánh giá hằng năm |
| K7 | Đồng ý phải biết rõ loại dữ liệu, mục đích, bên kiểm soát, quyền; kiểm chứng được và **lưu nhật ký** | Luật 91 Điều 9 khoản 2, 3, 4. NĐ 356 Điều 6 khoản 1, 2, 3 | 30–50 triệu nếu không lưu nhật ký đồng ý hoặc thông tin không minh bạch (Điều 43 khoản 1 điểm d, đ, g) | Trang Quyền riêng tư chưa nêu căn cứ pháp lý. Ô đồng ý Clarity không có mặc định (đạt khoản 3), nhưng chưa rõ có lưu nhật ký ai đồng ý, lúc nào, với nội dung nào | Lưu nhật ký đồng ý (mã người chơi, thời điểm, phiên bản câu chữ) cho Clarity và cho các đồng ý mới ở K1, K6. Thêm vào chính sách: căn cứ pháp lý, bên kiểm soát dữ liệu, danh sách quyền. Một migration riêng nếu cần bảng mới |
| K8 | Báo cho người dùng khi xử lý **dữ liệu nhạy cảm**. Danh mục gồm "dữ liệu theo dõi hành vi, hoạt động sử dụng … các dịch vụ khác trên không gian mạng" | NĐ 356 Điều 4 khoản 1 điểm l; Điều 6 khoản 4 | 30–50 triệu (Điều 43 khoản 1 điểm h). Hệ quả lớn hơn: có thể **mất quyền miễn** của K4 | Game9K lưu tiến trình, giờ chơi theo game, `TrackEvent` (13 tháng), Clarity cho người lớn đã đồng ý | **Câu hỏi quan trọng nhất cho luật sư**: giờ chơi, lịch sử chơi và Clarity có thuộc điểm l không. Nếu có: báo rõ khi xin đồng ý, thu hẹp `TrackEvent`, và có thể phải lập hồ sơ K4 |

## 5. Câu hỏi nên nhờ luật sư đọc lại

Một số câu đã có câu trả lời một phần từ văn bản. Câu trả lời đó vẫn **cần luật sư xác nhận**.

**Dữ liệu trẻ em**

1. "Trẻ em" trong Luật 91 là dưới bao nhiêu tuổi, theo văn bản nào? Ba văn bản đã đọc không định nghĩa.
2. Luật 91 Điều 24 khoản 2 chỉ đòi đồng ý kép khi xử lý "nhằm công bố, tiết lộ" đời tư, nhưng NĐ 330 Điều 60 khoản 1 điểm c phạt mọi việc xử lý dữ liệu trẻ từ đủ 7 tuổi thiếu đồng ý kép. Game9K phải theo phạm vi nào? *(Đã rõ từ văn bản: ngưỡng là 7 tuổi; dưới 7 tuổi chỉ cần người đại diện đồng ý. Hiến chương ghi "7–15 tuổi": mốc 7 khớp, mốc 15 chưa thấy trong văn bản.)*
3. Hình thức đồng ý của cha mẹ nào hợp lệ trên web? NĐ 356 Điều 6 khoản 1 điểm d cho phép đồng ý "trên trang thông tin điện tử, nền tảng, ứng dụng có thiết lập kỹ thuật xin sự đồng ý", nhưng làm sao chứng minh người bấm là cha mẹ?
4. "Quy trình xác minh tuổi" (NĐ 330 Điều 60 khoản 1 điểm a) cần tới mức nào? Năm sinh tự khai có đủ không?
5. Tài khoản trẻ em tạo trước 01/01/2026 hoặc trước 19/8/2026 xử lý thế nào? *(Luật Điều 39 khoản 1 chỉ giữ hiệu lực cho đồng ý đã lấy theo NĐ 13. Game9K chưa từng lấy đồng ý của cha mẹ.)*
6. Chế độ khách (UUID ngẫu nhiên và tiến trình chơi, không email hay tên) có còn là dữ liệu cá nhân của trẻ không?

**AI và dịch vụ ở nước ngoài**

7. Gửi câu hỏi của người lớn tới Groq hoặc Anthropic: có phải đồng ý riêng không, hay chỉ cần báo? *(Đã rõ từ văn bản: đây là chuyển dữ liệu xuyên biên giới theo Luật Điều 20 khoản 1 và cần hồ sơ; NĐ 356 Điều 10 khoản 3 đòi cho lựa chọn không tham gia xử lý tự động.)*
8. Supabase (Singapore) và Vercel: thời hạn nộp hồ sơ 60 ngày đã qua thì làm gì? Cần hợp đồng gì với từng nhà cung cấp (NĐ 356 Điều 12 khoản 2, Điều 18 khoản 2 điểm b)?
9. Clarity (người lớn đã đồng ý, chữ gõ bị che): có phải là "dữ liệu theo dõi hành vi" nhạy cảm theo NĐ 356 Điều 4 khoản 1 điểm l không?
10. Trợ lý tìm game nên được phân loại rủi ro ở mức nào? Đánh giá tuân thủ hằng năm (NĐ 356 Điều 10 khoản 5 điểm đ) gồm những gì?

**Chung**

11. Game9K đăng ký là loại hình gì? Có được miễn Điều 21, 22 và khoản 2 Điều 33 theo Luật Điều 38 không? Lưu giờ chơi và lịch sử chơi có làm mất quyền miễn vì "trực tiếp xử lý dữ liệu cá nhân nhạy cảm" không?
12. *(Đã rõ từ văn bản: xoá trong 20 ngày, phản hồi trong 02 ngày làm việc, theo NĐ 356 Điều 5 khoản 4.)* Giữ đánh giá game ở dạng ẩn danh sau khi xoá tài khoản có được không?
13. NĐ 147/2024/NĐ-CP về trò chơi điện tử (giới hạn giờ chơi) còn hiệu lực nguyên vẹn không, hay đã bị sửa?
14. NĐ 356 Điều 41 khoản 1 (bản OCR) dẫn "khoản 2 Điều 39" còn Luật Điều 38 dẫn "khoản 2 Điều 33". Đây là lỗi OCR hay khác biệt thật?

**Hỏi tuổi khách (thêm 19/12/2026, `50-hoi-tuoi-khach.md`)**

15. Khách chưa đăng nhập tự chọn khoảng tuổi (Dưới 13 / 13–15 / 16–17 / 18+). Khoảng tuổi chỉ lưu trong trình duyệt của khách (`localStorage`), Game9K không thu về máy chủ, không gắn với mã người chơi, không gửi cho bên nào, và chỉ dùng trên chính máy đó để áp giới hạn giờ theo NĐ 147. Việc này có phải là "xử lý dữ liệu cá nhân của trẻ em" theo Luật 91 và NĐ 330 Điều 60 không? Nếu có, có cần đồng ý của cha mẹ (với trẻ dưới 7 tuổi) hoặc đồng ý kép (từ đủ 7 tuổi) trước khi hỏi không? Một dòng "Chỉ lưu trên máy này, không gửi đi đâu." ngay dưới câu hỏi đã đủ là thông báo chưa?
16. Áp giới hạn giờ theo tuổi **tự khai** của khách (không xác minh) có đủ cho NĐ 147 không, hay phải có bước xác minh như câu 4? Chủ dự án đã chốt tạm giữ cách tự khai.

**Link riêng của studio (thêm 20/12/2026, `57-ho-so-ra-mat-va-link-studio.md`)**

17. Khi người chơi mở `/play/<game>?via=<mã studio>`, máy chủ cộng vào số tổng theo ngày (lượt mở; phiên và phút chơi đọc từ header `Referer` lúc đồng bộ sự kiện vốn đã ghi cho dịch vụ). Không cookie, không ghi lên máy, không lưu người nào đến từ link nào; bỏ qua trình duyệt bật GPC/DNT. Việc này có cần căn cứ hay đồng ý riêng theo Luật 91 không? Nếu muốn đếm số người khác nhau hay D1/D7 của nhóm này thì cần mục đồng ý riêng nào?

## 6. Việc tiếp theo

1. Đối chiếu các điều khoản đã dẫn ở mục 1 với PDF gốc.
2. Gửi mục 4 và mục 5 cho luật sư. Ưu tiên K1, K2, K3 và K8.
3. Mỗi khoảng cách được duyệt thì làm thành một việc riêng, đúng quy trình: một tính năng, một migration nếu có đổi database.
4. Kiểm tình trạng hiệu lực của NĐ 147/2024 (OCR bản PDF và tìm văn bản sửa đổi).

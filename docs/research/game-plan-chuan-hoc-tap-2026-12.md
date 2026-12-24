# Game Plan đúng chuẩn học tập: mã nguồn mở và chuẩn công khai

Ngày 23/12/2026. **Trạng thái: đã áp dụng đề xuất A ở nhánh `claude/chip-search-learning-plan`, chờ chủ dự án duyệt ảnh.** Yêu cầu: "Hãy tìm các open source code trên thế giới để tạo game plan cho đúng chuẩn học tập và kết hợp với sổ tay học tập với Chip".

## 1. Kết luận

- **Không thêm thư viện nào.** Điều Game Plan thiếu là cách dạy đúng: mục tiêu tự kiểm được, chặng ngắn, tự nhớ lại, ôn cách quãng. Những việc này viết gọn trong dưới 100 dòng của mình.
- **Lịch ôn dùng hộp Leitner với các mốc 1, 3, 7, 16, 35 ngày.** Dễ giải thích cho trẻ và phụ huynh, chỉ cần hai nút "Nhớ rồi" và "Cần xem thêm".
- **Khi có đủ dữ liệu ôn thì cân nhắc `ts-fsrs`** (MIT, không gọi mạng). Hiện mới có một game có mục trong sổ, chưa đủ để thuật toán này hơn các mốc cố định.
- **Khung ngoại ngữ đã đổi trong năm 2026.** Thông tư 33/2026/TT-BGDĐT thay Thông tư 01/2014. Đề bài ban đầu nhắc khung cũ.

## 2. Cách đọc bảng

| Ký hiệu | Nghĩa |
| --- | --- |
| **[Gốc]** | Đã tải file LICENSE hoặc gói npm và đọc ngày 23/12/2026 |
| **[Trích]** | Chỉ đọc qua trích đoạn tìm kiếm. Mạng của phiên không mở được trang gốc |

Kích thước là bản nén gzip của tệp phải tải, tự đo.

## 3. Mã nguồn mở

### Dùng được

| Dự án | Giấy phép [Gốc] | Dùng được gì | Kích thước | Gọi mạng |
| --- | --- | --- | --- | --- |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) 6.0.1 | MIT | Lịch ôn theo từng người, khi có đủ dữ liệu | 10,6 kB, cộng gói phụ `@open-spaced-repetition/srs-kit` chưa đo | Không thấy lệnh gọi mạng trong mã |
| [femto-fsrs](https://www.npmjs.com/package/femto-fsrs) 2.0.0 | MIT (LICENSE nằm trong gói npm) | FSRS 5 rút gọn, không phụ thuộc gói nào | 1,5 kB | Không |
| [supermemo](https://github.com/VienDinhCom/supermemo) 2.0.23 | MIT | SM-2 trong một hàm | 13 kB cả gói, chưa nén | Không |
| [py-fsrs](https://github.com/open-spaced-repetition/py-fsrs) | MIT | Tham khảo cách kiểm thử | Python, không chạy trên trang | – |
| [fsrs-rs](https://github.com/open-spaced-repetition/fsrs-rs) | BSD-3-Clause | Tối ưu tham số ở máy chủ, chưa cần | Rust | – |
| [OATutor](https://github.com/CAHLR/OATutor) (Berkeley) | MIT | Ý tưởng: mỗi bước gắn một kỹ năng, gợi ý tăng dần. Cả ứng dụng quá lớn để nhúng | Không đo | Có thể ghi log qua Firebase [Trích] |
| [pyBKT](https://github.com/CAHLR/pyBKT) | MIT | Mô hình BKT: đoán xác suất đã nắm kỹ năng. Cần nhiều lượt trả lời đúng sai | Python | – |
| [Perseus](https://github.com/Khan/perseus) (Khan Academy) | MIT (nguyên văn, không có tên ở đầu tệp) | Bộ hiển thị bài tập. Không hợp: Game9K không có bài kiểm tra (luật P8) | 4,3 MB cả gói, 18 gói phụ | Không kiểm |
| [Kolibri](https://github.com/learningequality/kolibri) | MIT | Tham khảo cách xếp bài học ngoại tuyến | Cả hệ thống | – |
| [xAPIWrapper](https://github.com/adlnet/xAPIWrapper), [TinCanJS](https://github.com/RusticiSoftware/TinCanJS) | Apache-2.0 | Gửi bản ghi học tập tới máy chủ LRS | Không đo | **Có**, đó là mục đích của nó |
| [xapijs/xapi](https://github.com/xapijs/xapi) 3.0.4 | MIT | Như trên | 487 kB cả gói | **Có** |

### Không dùng

| Dự án | Lý do |
| --- | --- |
| [Anki](https://github.com/ankitects/anki) | AGPL-3.0 [Gốc] |
| [thyagoluciano/sm2](https://github.com/thyagoluciano/sm2) | GPL-3.0 [Gốc] |
| [OATutor-Content](https://github.com/CAHLR/OATutor-Content), [khan-exercises](https://github.com/Khan/khan-exercises) | Không thấy tệp LICENSE ở gốc kho [Gốc]. Một bài báo nói nội dung OATutor là CC BY 4.0 [Trích], nhưng chưa có tệp xác nhận |

## 4. Chuẩn và khung chương trình

| Chuẩn | Dùng gì | Trạng thái và lưu ý |
| --- | --- | --- |
| Ôn cách quãng, tự nhớ lại | Lịch ôn và chặng "Tự nhớ lại" | Dunlosky 2013 xếp hai cách này ở mức hữu ích cao, còn đọc lại ở mức thấp. Cepeda 2008: khoảng nghỉ tốt nhất dài ra theo thời gian muốn nhớ, khoảng 20–40% khi muốn nhớ một tuần và 5–10% khi muốn nhớ một năm [Trích] |
| Thang Bloom | Ba chặng đi từ biết, vận dụng tới tự nhớ và nói lại | Chưa mở được nguồn gốc để trích tên từng mức |
| Mục tiêu đo được | "Sau 20 phút, bạn tự nói được nghĩa của 5 từ…": có thời gian, việc làm, số lượng | Người chơi tự kiểm, không chấm điểm |
| [Khung năng lực ngoại ngữ, Thông tư 33/2026](https://luatvietnam.vn/giao-duc/thong-tu-33-2026-tt-bgddt-khung-nang-luc-ngoai-ngu-cho-viet-nam-hieu-luc-2025-432162-d1.html) | Tham khảo khi gắn trình độ cho game tiếng Anh | Ban hành 15/4/2026, hiệu lực 31/5/2026, vẫn 6 bậc và thêm mức Tiền bậc 1 [Trích] |
| [Chương trình phổ thông 2018, Thông tư 32/2018](https://thuvienphapluat.vn/van-ban/Giao-duc/Circular-32-2018-TT-BGDDT-promulgating-generaleducation-program-519827.aspx) | Tên môn học. Tiếng Anh: hết tiểu học bậc 1, hết THCS bậc 2, hết THPT bậc 3 | [Trích], cần đối chiếu văn bản gốc trước khi in ra trang |
| [CSTA 2026](https://csteachers.org/2026-csta-pk-12-computer-science-standards/) (tin học) | Chỉ đọc để tham khảo | **CC BY-NC-SA 4.0, phi thương mại**: không chép câu chữ vào sản phẩm [Trích] |
| [xAPI](https://github.com/adlnet/xAPI-Spec), [cmi5](https://github.com/AICC/CMI-5_Spec_Current) | Cách đặt tên "ai, làm gì, với cái gì" cho sự kiện | Apache-2.0 [Gốc]. Chưa cần gửi ra hệ thống ngoài |
| [Open Badges 3.0](https://www.imsglobal.org/spec/ob/v3p0) | Huy hiệu mang đi nơi khác được | Bản 3.0 ra 5/2024. Điều khoản nằm ở trang giấy phép 1EdTech, chưa đọc được [Trích]. Bộ kiểm tra là Apache-2.0 [Gốc] |

## 5. Đề xuất

**A. Đã làm trong PR này** (chi tiết ở [tài liệu 100](../nghiep-vu/100-chip-huong-dan-hoc.md))

1. Mỗi lộ trình có một mục tiêu tự kiểm được.
2. Lộ trình theo môn có ba chặng: Làm quen 5 phút, Luyện 10 phút, Tự nhớ lại 5 phút, chỉ dùng game đúng môn.
3. Mục trong Sổ tay học tập quay lại sau 1, 3, 7, 16, 35 ngày, mỗi lần tối đa ba mục.
4. Môn chưa có game thì nói thật và gợi ý game gần nhất.

**B. Nên làm tiếp, chờ quyết**

1. Thêm mục sổ tay cho các game khác. Hiện chỉ Chip Ghép Phân Tử có, nên môn khác chưa có gì để ôn.
2. Thử `ts-fsrs` khi có vài trăm lượt ôn thật, so với mốc cố định rồi mới đổi.
3. Nhờ giáo viên xem tám câu mục tiêu và gắn cấp học theo chương trình 2018.

**C. Không nên làm**

- Đoán trình độ từng trẻ bằng BKT. Cần theo dõi từng câu đúng sai, trái tinh thần luật A7.
- Gửi dữ liệu học tập ra máy chủ xAPI ngoài.
- Ghi "đạt chuẩn Bộ GD&ĐT" hay "đạt chuẩn CEFR" trên trang. Chưa có ai thẩm định.

## 6. Nguồn

- Dunlosky và cộng sự, 2013: [tóm tắt của Đại học Kent State](https://www.kent.edu/kent/news/success/all-study-strategies-not-created-equal-according-kent-state-researchers), [bản đầy đủ](https://www.unb.ca/fredericton/cetl/_assets/documents/teaching-tips/instructional-methods/effectivelearningtechniquescogedpsychology.pdf)
- Cepeda và cộng sự: [2006](https://pubmed.ncbi.nlm.nih.gov/16719566/), [2008](https://pubmed.ncbi.nlm.nih.gov/19076480/)
- SM-2, khoảng đầu 1 ngày rồi 6 ngày: [tài liệu Anki](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm)
- Bậc tiếng Anh theo cấp học: [chương trình môn Tiếng Anh](https://hoatieu.vn/tai-lieu/chuong-trinh-giao-duc-pho-thong-mon-tieng-anh-1399)

## 7. Chưa kiểm được

- Chưa mở toàn văn các thông tư, trang SM-2, điều khoản Open Badges và nguồn thang Bloom.
- Các mốc 1, 3, 7, 16, 35 là lựa chọn của mình trong khoảng nghiên cứu gợi ý, chưa đo trên người chơi Game9K.

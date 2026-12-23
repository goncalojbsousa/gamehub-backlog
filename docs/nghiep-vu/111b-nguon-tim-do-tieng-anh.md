# 111b · Nguồn của Chip Tìm Đồ Bằng Tiếng Anh

Ngày 23/12/2026. Đi cùng [tài liệu 111](111-chip-tim-do-tieng-anh.md).

## 1. Danh sách từ: chưa đối chiếu được với chương trình

**Danh sách do Game9K tự chọn**, theo các chủ đề quen thuộc của trẻ tiểu học: đồ ăn và bếp, đồ dùng học tập, công viên và con vật, chợ, phòng ngủ và đồ chơi, bãi biển.

Hai nguồn dưới đây là nơi cần đối chiếu. Phiên này **không mở được** cả hai vì mạng chặn, nên chưa từ nào được xác nhận là có trong chương trình. Không được viết "theo chương trình của Bộ" hay "theo Cambridge" ở bất kỳ đâu cho tới khi đối chiếu xong.

| Nguồn cần đối chiếu | Địa chỉ tìm thấy qua tìm kiếm, chưa mở được |
| --- | --- |
| Chương trình giáo dục phổ thông môn Tiếng Anh, Thông tư 32/2018/TT-BGDĐT ngày 26/12/2018, và các thông tư sửa đổi | https://vbpl.vn/bogiaoducdaotao/Pages/vbpq-luocdo.aspx?ItemID=146721 |
| Cambridge English, Pre A1 Starters, A1 Movers and A2 Flyers Word List, bản 2018 | https://www.cambridgeenglish.org/Images/506166-starters-movers-flyers-word-list-2018.pdf |

## 2. Phiên âm

Phiên âm IPA giọng Anh (British), viết theo lối từ điển cho người học: `e` thay cho `ɛ`, `r` thay cho `ɹ`.

Đã so từng từ với hai nguồn ngày 23/12/2026:

- [ipa-dict](https://github.com/open-dict-data/ipa-dict), tệp `en_UK.txt`, giấy phép MIT.
- Bộ phiên âm espeak-ng đi kèm Piper, giọng `en-gb-x-rp`. ipa-dict và espeak-ng cho kết quả gần như trùng nhau, nên có lẽ cùng gốc; đừng coi là hai nguồn độc lập.

Hai chỗ khác, và cách chọn:

| Từ | ipa-dict / espeak-ng | Trong game | Vì sao |
| --- | --- | --- | --- |
| scissors | ˈsɪsəz | ˈsɪzəz | Bản máy sai: giữa từ là âm z. Giọng đọc cũng đã được sửa bằng cách đưa thẳng phiên âm vào |
| plant | plænt (chỉ ipa-dict) | plɑːnt | Giọng miền nam nước Anh, khớp với giọng đọc |

Các từ flower, teddy bear, T-shirt và ice cream không có trong tệp ipa-dict, chỉ so được với espeak-ng. Chưa so với từ điển Oxford hay Cambridge.

Game dùng tiếng Anh kiểu Anh, nên cục tẩy là *rubber*, không phải *eraser*.

## 3. Giọng đọc

| | |
| --- | --- |
| Giọng | Piper `en_GB-cori-medium` |
| Người đọc | Cori Samuel, tình nguyện viên LibriVox |
| Dữ liệu | Hi-Fi Multi-Speaker English TTS Dataset, NVIDIA Corporation (Bakhturina và cộng sự, Interspeech 2021, https://arxiv.org/abs/2104.01497) |
| Giấy phép | **CC BY 4.0**, đọc trong `MODEL_CARD` của đúng giọng này ngày 23/12/2026: https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/cori/medium/MODEL_CARD |
| Huấn luyện | Tinh chỉnh từ `hifi_tts_92`, cùng các bản thu của Cori Samuel. Không dính dữ liệu có giấy phép khác |
| Thay đổi | Đọc 210 từ và câu của game, chậm hơn 15–20%, cắt khoảng lặng, chỉnh âm lượng, nén MP3 40 kbps |
| Ghi công | Cuối trang Sổ từ trong game, đầu tệp `voice.js`, và ở đây |

**Công cụ:** `piper-tts` 1.9.2 mang giấy phép GPL-3.0. Công cụ chỉ chạy trên máy làm game để tạo tệp MP3. Không có dòng mã nào của nó trong game hay trong kho mã.

**Giọng đã loại:** `hfc_female` và `semaine` (phi thương mại), `northern_english_male` (CC BY-SA), `libritts_r` (tinh chỉnh từ giọng lessac, chưa rõ giấy phép gốc), `amy` và `jenny_dioco` (thẻ mô hình không ghi rõ).

**Kiểm bằng máy:** bộ nhận dạng PocketSphinx nghe lại 210 đoạn, chọn trong danh sách câu của game. Khớp 170. 40 đoạn không khớp, phần lớn là từ đơn rất ngắn (egg, bag, door) hoặc từ có âm r kiểu Anh (bird, turtle), trong khi mô hình của PocketSphinx là giọng Mỹ. Kết quả này cho thấy đoạn cắt đúng chỗ, **không chứng minh từng từ nghe rõ**. Cần người nghe thử.

## 4. Kiến thức trong câu đố

Câu đố chỉ dùng điều hiển nhiên với trẻ. Hai câu nói về con số đã được vẽ đúng và có test: bạch tuộc tám tay, đàn ghi ta sáu dây. Cá heo dịch là "cá heo" theo tên quen dùng; nó là thú, không phải cá, và game không gọi nó là *fish*.

Tấm bản đồ trong lớp học là bản đồ một hòn đảo tưởng tượng, không phải bản đồ nước nào.

## 5. Toàn bộ từ

### Căn bếp

| Từ | Phiên âm | Nghĩa |
| --- | --- | --- |
| cup | /kʌp/ | cái cốc |
| bowl | /bəʊl/ | cái bát |
| plate | /pleɪt/ | cái đĩa |
| spoon | /spuːn/ | cái thìa |
| chopsticks | /ˈtʃɒpstɪks/ | đôi đũa |
| apple | /ˈæpl/ | quả táo |
| egg | /eɡ/ | quả trứng |
| bread | /bred/ | bánh mì |
| milk | /mɪlk/ | sữa |
| cat | /kæt/ | con mèo |
| clock | /klɒk/ | đồng hồ |
| chair | /tʃeə/ | cái ghế |
| fridge | /frɪdʒ/ | tủ lạnh |
| table | /ˈteɪbl/ | cái bàn |
| window | /ˈwɪndəʊ/ | cửa sổ |

### Lớp học

| Từ | Phiên âm | Nghĩa |
| --- | --- | --- |
| book | /bʊk/ | quyển sách |
| pencil | /ˈpensl/ | bút chì |
| ruler | /ˈruːlə/ | cái thước kẻ |
| rubber | /ˈrʌbə/ | cục tẩy |
| bag | /bæɡ/ | cái cặp |
| computer | /kəmˈpjuːtə/ | máy tính |
| scissors | /ˈsɪzəz/ | cái kéo |
| glue | /ɡluː/ | lọ keo dán |
| plant | /plɑːnt/ | cây trồng |
| crayon | /ˈkreɪɒn/ | bút sáp màu |
| board | /bɔːd/ | cái bảng |
| desk | /desk/ | bàn học |
| map | /mæp/ | bản đồ |
| door | /dɔː/ | cánh cửa |

### Công viên

| Từ | Phiên âm | Nghĩa |
| --- | --- | --- |
| kite | /kaɪt/ | con diều |
| balloon | /bəˈluːn/ | bóng bay |
| bird | /bɜːd/ | con chim |
| dog | /dɒɡ/ | con chó |
| duck | /dʌk/ | con vịt |
| flower | /ˈflaʊə/ | bông hoa |
| bike | /baɪk/ | xe đạp |
| frog | /frɒɡ/ | con ếch |
| butterfly | /ˈbʌtəflaɪ/ | con bướm |
| ball | /bɔːl/ | quả bóng |
| tree | /triː/ | cái cây |
| lake | /leɪk/ | cái hồ |
| sun | /sʌn/ | mặt trời |
| cloud | /klaʊd/ | đám mây |
| bench | /bentʃ/ | ghế dài |

### Chợ quê

| Từ | Phiên âm | Nghĩa |
| --- | --- | --- |
| banana | /bəˈnɑːnə/ | quả chuối |
| mango | /ˈmæŋɡəʊ/ | quả xoài |
| pineapple | /ˈpaɪnæpl/ | quả dứa |
| watermelon | /ˈwɔːtəmelən/ | quả dưa hấu |
| coconut | /ˈkəʊkənʌt/ | quả dừa |
| fish | /fɪʃ/ | con cá |
| chicken | /ˈtʃɪkɪn/ | con gà |
| hat | /hæt/ | cái nón |
| basket | /ˈbɑːskɪt/ | cái giỏ |
| carrot | /ˈkærət/ | củ cà rốt |
| tomato | /təˈmɑːtəʊ/ | quả cà chua |
| motorbike | /ˈməʊtəbaɪk/ | xe máy |
| box | /bɒks/ | cái hộp |

### Phòng ngủ

| Từ | Phiên âm | Nghĩa |
| --- | --- | --- |
| lamp | /læmp/ | cái đèn |
| doll | /dɒl/ | búp bê |
| robot | /ˈrəʊbɒt/ | người máy |
| car | /kɑː/ | ô tô |
| shoe | /ʃuː/ | chiếc giày |
| guitar | /ɡɪˈtɑː/ | đàn ghi ta |
| teddy bear | /ˈtedi beə/ | gấu bông |
| train | /treɪn/ | tàu hoả |
| T-shirt | /ˈtiː ʃɜːt/ | áo phông |
| sock | /sɒk/ | chiếc tất |
| phone | /fəʊn/ | điện thoại |
| drum | /drʌm/ | cái trống |
| bed | /bed/ | cái giường |
| mirror | /ˈmɪrə/ | cái gương |

### Bãi biển

| Từ | Phiên âm | Nghĩa |
| --- | --- | --- |
| boat | /bəʊt/ | cái thuyền |
| shell | /ʃel/ | vỏ sò |
| crab | /kræb/ | con cua |
| turtle | /ˈtɜːtl/ | con rùa biển |
| dolphin | /ˈdɒlfɪn/ | cá heo |
| sunglasses | /ˈsʌnɡlɑːsɪz/ | kính râm |
| camera | /ˈkæmrə/ | máy ảnh |
| ice cream | /ˌaɪs ˈkriːm/ | kem |
| octopus | /ˈɒktəpəs/ | con bạch tuộc |
| starfish | /ˈstɑːfɪʃ/ | sao biển |
| island | /ˈaɪlənd/ | hòn đảo |
| umbrella | /ʌmˈbrelə/ | cái ô |
| towel | /ˈtaʊəl/ | cái khăn tắm |
| castle | /ˈkɑːsl/ | lâu đài |
| bucket | /ˈbʌkɪt/ | cái xô |

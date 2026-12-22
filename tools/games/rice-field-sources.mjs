// Viết docs/nghiep-vu/85b-nguon-khoa-hoc-cay-lua.md từ chính các câu trong game, để tài liệu và game không lệch nhau.
//   node tools/games/rice-field-sources.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const X = createRequire(import.meta.url)('../../public/g/rice-field/text.js');
const L = (name, url) => `[${name}](${url})`, pmc = (n) => `https://pmc.ncbi.nlm.nih.gov/articles/${n}/`, SGK = 'Sách giáo khoa Sinh học 11';
const SRC = {
    'stage.germ': [L('Nảy mầm thiếu oxygen', pmc('PMC7465159')) + ', ' + L('PMC2707302', pmc('PMC2707302')), ''],
    'stage.seedling': [SGK + ', bài 2 và 4', ''],
    'stage.tillering': [L('UC Rice Blog', 'https://ucanr.edu/node/159542'), 'Nơi khác ghi giai đoạn 3–4 lá hoặc 5 lá. Không phải nhánh nào cũng có bông'],
    'stage.booting': ['Kiến thức phổ thông về cây lúa', 'Cách tả làm đòng'],
    'stage.flowering': [L('Jagadish 2007', 'https://doi.org/10.1093/jxb/erm003') + '; nước khi trổ: ' + L('AfricaRice', 'https://www.africarice.org/_files/ugd/0839e4_7a6da55c59ab413fb88a0ffbbce126de.pdf'), ''],
    'stage.ripening': [L('Tài liệu dựa trên IRRI', 'https://rkbassam.aau.ac.in/uploads/factsheets/pdf/66576da6e47e2.pdf'), ''],
    'organ.leaf': [L('Nghiên cứu 13C', 'https://www.publish.csiro.au/FP/FP03177'), 'Tuỳ giống: có giống lá thứ hai góp ngang lá đòng. Đã bỏ con số "một nửa" vì chưa tìm được bài gốc'],
    'organ.root': [L('Nishiuchi 2012', 'https://link.springer.com/article/10.1186/1939-8433-5-2') + ', ' + L('PMC3550533', pmc('PMC3550533')), ''],
    'organ.stem': [SGK + ', bài 2', ''],
    'organ.tiller': [L('Umehara 2008', 'https://www.nature.com/articles/nature07272') + ', ' + L('PMC2900823', pmc('PMC2900823')), 'Chữ "thấp" là theo tên đột biến lùn, nhiều nhánh'],
    'organ.panicle': [L('Bao phấn mở cùng hoa', pmc('PMC3501943')) + ', ' + L('PMC12251616', pmc('PMC12251616')), 'Có thể hơn 1% khi trồng hai giống khác nhau sát cạnh'],
    'hormone.auxin': [L('CRL1', 'https://pubmed.ncbi.nlm.nih.gov/15829602/') + ', ' + L('PMC3685011', pmc('PMC3685011')), ''],
    'hormone.cytokinin': [SGK + ', bài 20', 'Trong game, cytokinin giúp nhánh; chưa tìm được bài riêng cho lúa'],
    'hormone.ethylene': [L('Lúa nổi, ABA và GA', pmc('PMC1064412')) + ', ' + L('SNORKEL', 'https://www.nature.com/articles/nature08258'), 'Khóm lúa trong game không phải lúa nổi'],
    'hormone.gibberellin': [L('Spielmeyer 2002', 'https://pubmed.ncbi.nlm.nih.gov/12077303/') + ', ' + L('SD1 ở lúa nổi', 'https://pubmed.ncbi.nlm.nih.gov/30002253/'), ''],
    'hormone.florigen': [L('Tamaki 2007', 'https://doi.org/10.1126/science.1141753'), 'Florigen là protein tín hiệu; game xếp chung tab Hormone. Lúa còn có RFT1'],
    'hormone.aba': [L('OsASR1 và khí khổng', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7033646/'), ''],
    'sign.N': [L('Cornell CCA', 'https://nrcca.cals.cornell.edu/nutrient/CA1/CA0104.php'), ''],
    'sign.P': [L('Vai trò', 'https://ask.ifas.ufl.edu/ag462') + ', ' + L('dấu hiệu ở lúa', 'https://www.slideshare.net/ZahidIslam12/rice-nutrient'), 'Dấu hiệu ở lúa mới có nguồn là bản trình chiếu dựa trên IRRI'],
    'sign.K': ['Khí khổng: ' + SGK + '; ' + L('dấu hiệu ở lúa', 'https://www.slideshare.net/ZahidIslam12/rice-nutrient'), 'Như trên'],
    'lens.hair': [L('Lông hút của 15 giống', pmc('PMC4905936')), 'Đo ở rễ mọc từ đốt thân, trồng trong cát'],
    'lens.stoma': [L('IR64, bảng 3', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5853379/table/T3'), 'Mặt trên 621,0 và mặt dưới 732,7 mỗi mm²; diện tích 172,1 và 186,7 µm². Phiên kiểm chứng đã xem bảng'],
    'lens.vessel': [SGK + ', bài 2; ' + L('Lịch sử thuyết lực liên kết', 'https://arxiv.org/pdf/1404.3066') + '; ' + L('áp suất rễ ở lúa', pmc('PMC167106')), ''],
    'lens.flower': ['Kiến thức phổ thông về hoa lúa', ''],
    'acted.hair': [SGK + ', bài 2', ''], 'acted.stoma': [SGK + ', bài 2', ''], 'acted.vessel': [SGK + ', bài 2', ''], 'acted.flower': [SGK + ', bài 20; ' + L('thụ phấn', pmc('PMC3501943')), ''],
    'tool.chart': [L('IRRI Rice Today', 'https://ricetoday.irri.org/?p=2773'), 'Bảng trong game đo cả lân, kali; màn hình có ghi'],
    'tool.tube': [L('Every drop counts', 'https://ricetoday.irri.org/every-drop-counts/'), 'Các nguồn khác ghi tới 30%, hoặc 20–50%; một nghiên cứu ngoài đồng chỉ 8–13%'],
    'tool.azolla': [L('Azolla ở Việt Nam', 'https://dx.doi.org/10.1007/978-94-009-6201-9_12') + ', ' + L('PMC4522727', pmc('PMC4522727')), 'Phiên kiểm chứng: dùng ở Việt Nam từ khoảng thế kỷ 11 (tài liệu IRD)'],
    'general.0': [L('IRRI Rice Today', 'https://ricetoday.irri.org/?p=3037'), 'Có nguồn khác ghi 2.000 hoặc 3.333 lít'],
    'general.1': [L('Đại học Nebraska', 'https://passel2.unl.edu/view/lesson/c242ac4fbaaf/5'), ''],
    'general.2': [SGK + ', bài 6', ''],
    'general.3': [L('Tài liệu dựa trên IRRI', 'https://rkbassam.aau.ac.in/uploads/factsheets/pdf/66576da6e47e2.pdf'), '55 ngày là 120 − 35 − 30. Trong thí nghiệm ở An Giang, giống OM5451 mất khoảng 95 ngày'],
    'lab.c4': [L('PMC4883725', pmc('PMC4883725')), 'Độ cao của cột là minh hoạ. Vế "trời nóng thì mất nhiều hơn" chưa có nguồn riêng'],
    'lab.day': [L('Itoh 2010', 'https://www.nature.com/articles/ng.606') + ', ' + L('PMC3252176', pmc('PMC3252176')), ''],
    helmont: [L('Encyclopedia.com', 'https://www.encyclopedia.com/science/news-wires-white-papers-and-books/physiology-history'), 'In sau khi ông mất, do con trai công bố'],
    hales: [L('Taiz, Plant Physiology', 'https://learninglink.oup.com/access/content/taiz-plant-physiology-6e-student-resources/taiz-plant-physiology-6e-essay-4-2-a-brief-history-of-the-study-of-water-movement-in-the-xylem'), ''],
    dixon: [L('Trinity College Dublin', 'https://www.tcd.ie/botany/about/tercentenary/300-years/henry-horatio-dixon/'), 'Có nguồn chỉ ghi 1895'],
    nawaschin: [L('Double fertilization', 'https://link.springer.com/content/pdf/10.1007/s004970050113.pdf'), ''],
    photoperiod: [L('USDA ARS', 'https://www.ars.usda.gov/oc/timeline/light'), 'Thí nghiệm bắt đầu 1918, bài in 1920'],
    kurosawa: [L('A Century of Gibberellin Research', pmc('PMC4622167')), ''],
    genome: [L('Nature 2005', 'https://doi.org/10.1038/NATURE03895'), 'Trình tự phủ 95% bộ gen; số gen là số dự đoán'],
    florigen: [L('Tamaki 2007', 'https://doi.org/10.1126/science.1141753'), ''],
};
const row = (key, name, text) => { const s = SRC[key]; if (!s) throw new Error('thiếu nguồn: ' + key); return `| ${name} | ${text} | ${s[0]} | ${s[1]} |`; };
const table = (title, rows) => `### ${title}\n\n| Mục | Câu trong game | Nguồn | Cần xem kỹ |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n`;
const facts = (kind, box) => Object.entries(box).map(([id, f]) => row(`${kind}.${id}`, f.name[0], f.fact[0]));
writeFileSync('docs/nghiep-vu/85b-nguon-khoa-hoc-cay-lua.md', `# 85b · Nguồn khoa học của Chip Chăm Ruộng Lúa

File này do \`node tools/games/rice-field-sources.mjs\` viết từ chính các câu trong game. Muốn sửa thì sửa câu ở \`public/g/rice-field/text.js\` hoặc nguồn ở file lệnh rồi chạy lại. Test chặn câu trong game khác câu ở đây.

**Chờ tiến sĩ xác nhận toàn bộ.** Các nguồn mới đọc qua **phần tóm tắt của công cụ tìm kiếm** ngày 22/12/2026, chưa đọc toàn văn, vì mạng của phiên chặn trang gốc. Chỗ ghi "Kiến thức phổ thông" và "Sách giáo khoa" là chưa tra lại từng câu. Các câu quan trọng đã gửi phiên kiểm chứng; trả lời ghi ở cuối file.

## Phạm vi trong sách Sinh học 11

Theo bộ Kết nối tri thức (đọc qua kết quả tìm kiếm, chưa mở được mục lục gốc; cần đối chiếu với sách): ${L('Bài 2', 'https://loigiaihay.com/ly-thuyet-trao-doi-nuoc-va-khoang-o-thuc-vat-sinh-hoc-11-ket-noi-tri-thuc-a141737.html')} Trao đổi nước và khoáng ở thực vật; Bài 4 Quang hợp ở thực vật; Bài 6 Hô hấp ở thực vật; ${L('Bài 20', 'https://loigiaihay.com/ly-thuyet-sinh-truong-va-phat-trien-o-thuc-vat-sinh-hoc-11-ket-noi-tri-thuc-a142105.html')} Sinh trưởng và phát triển ở thực vật. Game không nói về bào quan và ATP ở cấp tế bào vì đó là phần của game khác (tài liệu 82).

## Từng câu và nguồn

${[table('Giai đoạn', facts('stage', X.STAGES)), table('Bộ phận', facts('organ', X.ORGANS)), table('Hormone', facts('hormone', X.HORMONES)), table('Dấu hiệu thiếu khoáng', facts('sign', X.MINERALS)), table('Dưới kính', [...facts('lens', X.LENSES), ...Object.entries(X.LENSES).map(([id, f]) => row('acted.' + id, f.name[0] + ', sau thao tác', f.acted[0]))]), table('Dụng cụ', facts('tool', X.TOOLS)), table('Bạn có biết', X.GENERAL.map((f, i) => row('general.' + i, String(i + 1), f[0]))), table('Thí nghiệm', facts('lab', X.LABS)), table('Lịch sử', Object.entries(X.HISTORY).map(([id, h]) => row(id, `${h.year}, ${typeof h.who === 'string' ? h.who : h.who[0]}`, h.did[0] + ' ' + h.means[0])))].join('\n')}
## Chỗ game đơn giản hoá

- **Rễ, thân, lá là một chuỗi, khâu yếu nhất quyết định.** Chỉ mượn ý của định luật Liebig; định luật đó nói về chất dinh dưỡng, không phải rễ, thân, lá. Ngoài đời các bộ phận ảnh hưởng lẫn nhau, và nuôi khâu khác vẫn có ích phần nào.
- **Số đường, các bậc, mức ×2, ×1,5, ×1,25** là luật của game.
- **Mốc ngày 5, 20 và 82** là của game. Nguồn chỉ cho ba khoảng 55, 35 và 30 ngày.
- **Mực nước:** 2–5 cm lúc trổ và 15 cm dưới mặt đất có nguồn. Vùng của mầm, mạ và lúc làm đòng là của game. Nước vơi nhanh hơn ngoài đời rất nhiều.
- **Lúc nảy mầm** game vẫn gọi là "lá bậc 1" và có đường; ngoài đời cây đang dùng tinh bột của hạt.
- **Người chơi "bật" hormone.** Ngoài đời cây tự tạo hormone, và các hormone tác động lẫn nhau.
- **ABA làm nước cạn vẫn khoẻ, ethylene làm ngập sâu vẫn khoẻ:** ngoài đời cây chỉ chịu được phần nào.
- **Thiếu khoáng chỉ hiện từng chất một**, và cây hồi ngay khi chọn đúng. Ngoài đời lá đã vàng thường không xanh lại nhanh như vậy.
- **Bón thừa đạm làm cây ngả** trong 15 giây. Ngoài đời, bón quá nhiều đạm làm cây cao và dễ đổ (${L('PMC6937289', pmc('PMC6937289'))}).
- **Vùng trồng** chỉ khác cảnh nền và mức ×1,25. Đó không phải số liệu về từng vùng.
- **Hạt giống ×1,08** là luật chơi; câu về chọn hạt chắc làm giống là kiến thức phổ thông.
- **Kính soi:** khí khổng vẽ theo mật độ và diện tích ở trên; hình dạng và cách xếp hàng là minh hoạ. Trên cây, chấm nước và chấm đường to hơn thật rất nhiều.

## Trả lời của phiên kiểm chứng

Phiên kiểm chứng trả lời ngày 22/12/2026 cho 23 mục: **21 đúng, 2 cần sửa, 0 sai**. Phiên đó chỉ soát các câu gửi trong tin, chưa xem game, và phần lớn cũng đọc qua tóm tắt hoặc trích đoạn. Đây **không** thay cho xác nhận của tiến sĩ.

- **Đã sửa hai câu:** lá đòng (bỏ con số "một nửa" vì nguồn dẫn sai bài) và thụ phấn chéo ("gần như luôn" thành "thường").
- **Đã thêm cho chặt:** "khoảng" ở lúc đẻ nhánh; "hai giống lúa" ở giờ nở hoa; "lúa nhạy với độ dài ngày" ở florigen; "hơn 5.000 lít"; bảng so màu lá ghi ngay trên thẻ là bảng thật chỉ đo đạm.
- **Đã đổi nguồn:** lá đòng, thụ phấn chéo, CRL1, SD1, lông hút, C3 và C4.
- **Phiên kiểm chứng chưa tra được nguồn, chỉ dựa vào kiến thức nền:** khoang khí trong rễ lúa; đột biến thiếu strigolactone thấp và nhiều nhánh; cytokinin ở đỉnh rễ; 6 nhị và nội nhũ; trời nóng làm quang hô hấp mạnh hơn; mốc Dixon và Joly, Garner và Allard.
- **Chưa gửi kiểm chứng:** các câu dẫn "Sách giáo khoa" về mạch gỗ, mạch rây, khí khổng, ABA, hô hấp, và câu "phần lớn nước thoát ra qua lá".
`);

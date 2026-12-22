/** Chip and the Pea Garden · words, Vietnamese then English. Every fact has its source in docs/nghiep-vu/84b-pea-garden-sources.md. Game9K's own text. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.PeaText = make(); })(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /** Each gene: the letters, what it changes, and its looks (1 dominant, M one copy of a semidominant gene, 0 recessive). */
    var LOCI = {
        A: { up: 'A', low: 'a', what: ['Màu hoa', 'Flower colour'], 1: ['hoa tím', 'purple flowers'], 0: ['hoa trắng', 'white flowers'] },
        Le: { up: 'Le', low: 'le', what: ['Chiều cao', 'Height'], 1: ['cây cao', 'tall'], 0: ['cây thấp', 'short'] },
        R: { up: 'R', low: 'r', what: ['Hình hạt', 'Seed shape'], 1: ['hạt trơn', 'round seeds'], 0: ['hạt nhăn', 'wrinkled seeds'] },
        I: { up: 'I', low: 'i', what: ['Màu hạt', 'Seed colour'], 1: ['hạt vàng', 'yellow seeds'], 0: ['hạt xanh', 'green seeds'] },
        Gp: { up: 'Gp', low: 'gp', what: ['Màu quả non', 'Pod colour'], 1: ['quả lục', 'green pods'], 0: ['quả vàng', 'yellow pods'] },
        V: { up: 'V', low: 'v', what: ['Hình quả', 'Pod shape'], 1: ['quả đầy', 'full pods'], 0: ['quả thắt', 'pinched pods'] },
        Tl: { up: 'Tl', low: 'tl', what: ['Đầu lá', 'Leaf tip'], 1: ['có tua cuốn', 'tendrils'], M: ['lá hẹp thay tua', 'narrow leaflets'], 0: ['không tua', 'no tendrils'] },
    };
    var SEASONS = {
        first: { name: ['Luống đầu tiên', 'First Beds'], about: ['Một tính trạng', 'One trait'] },
        seeds: { name: ['Hạt vàng hạt xanh', 'Yellow and Green'], about: ['Hai tính trạng', 'Two traits'] },
        mystery: { name: ['Ba cây bí mật', 'Three Mystery Plants'], about: ['Lai phân tích', 'The test cross'] },
        linked: { name: ['Đi cùng nhau', 'Travelling Together'], about: ['Liên kết gene', 'Linked genes'] },
        field: { name: ['Cánh đồng lớn', 'The Big Field'], about: ['Di truyền quần thể', 'Population genetics'] },
    };
    var TOOLS = {
        trellis: { name: ['Giàn leo', 'Trellis'], why: ['Tua cuốn bám vào giàn, cây đứng thẳng.', 'Tendrils hold on, so plants stand up.'] },
        soil: { name: ['Đất có Rhizobium', 'Rhizobium soil'], why: ['Vi khuẩn trong nốt sần ở rễ lấy đạm từ không khí cho cây.', 'Bacteria in the root nodules take nitrogen from the air for the plant.'] },
        house: { name: ['Nhà kính', 'Greenhouse'], why: ['Che gió, giữ ấm cho luống đậu.', 'Keeps wind out and warmth in.'] },
    };
    /** What to do; how: shown after "Go to". {n} is the number of the task. */
    var TASKS = {
        first: {
            water: { t: ['Chạm vào cây để tưới', 'Tap plants to water them'], how: ['Chạm vào cây nào cũng được', 'Any plant will do'] },
            tool: { t: ['Nâng cấp vườn một lần', 'Improve the garden once'], how: ['Giàn leo là món rẻ nhất', 'The trellis is the cheapest'] },
            cross: { t: ['Lai cây hoa tím với cây hoa trắng', 'Cross purple with white'], how: ['Chạm cây tím, rồi chạm cây trắng', 'Tap the purple plant, then the white one'] },
            keep: { t: ['Trồng một cây con Aa', 'Plant an Aa youngster'], how: ['Lai tím với trắng, rồi chọn cây con đem trồng', 'Cross purple with white, then plant a youngster'] },
            self: { t: ['Cho cây Aa tự thụ phấn: hoa trắng có trở lại không?', 'Let the Aa plant self: does white come back?'], how: ['Chạm hai lần vào cây có nhãn Aa', 'Tap the plant marked Aa twice'] },
            guess: { t: ['Đoán đúng tỉ lệ 2 phép lai khác nhau', 'Predict 2 different crosses'], how: ['Trước khi gieo, chọn tỉ lệ bạn nghĩ là đúng', 'Pick a share before you sow'] },
            supply: { t: ['Thu hạt giống hoa trắng', 'Harvest seed for white flowers'], how: ['Cây aa cho toàn hạt hoa trắng. Trồng thêm từ Kho hạt', 'aa plants give only white. Plant more from the Seed store'] },
            pure: { t: ['Tìm cây tím thuần chủng AA trong đời con', 'Find a pure AA purple plant among the young'], how: ['Cho Aa tự thụ phấn, mở nhóm hoa tím, bấm "Gieo thử đời con"', 'Self Aa, open the purple group, press “Test their young”'] },
            plots: { t: ['Mở 5 luống', 'Open 5 beds'], how: ['Chạm vào ô đất trống có giá', 'Tap an empty spot with a price'] },
            code: { t: ['Nhân đôi một đoạn DNA', 'Copy a piece of DNA'], how: ['A ghép với T, G ghép với C', 'A pairs with T, G with C'] },
            name: { t: ['Tạo cây thấp, hoa trắng', 'Breed a short plant with white flowers'], how: ['Kho hạt vừa có giống cây thấp. Lai với hoa trắng, rồi cho con tự thụ phấn', 'A short line is now in the Seed store. Cross it with white, then self the young'] },
            supply2: { t: ['Thu hạt giống thấp, hoa trắng', 'Harvest seed for short, white plants'], how: ['Trồng cây aa lele vào nhiều luống', 'Fill more beds with aa lele'] },
        },
        seeds: {
            cross: { t: ['Lai hạt vàng trơn với hạt xanh nhăn', 'Cross yellow round with green wrinkled'], how: ['Chạm hai cây khác nhau', 'Tap the two different plants'] },
            keep: { t: ['Trồng cây con Rr Ii', 'Plant an Rr Ii youngster'], how: ['Lai hai giống ban đầu, rồi trồng cây con', 'Cross the first two lines, then plant a youngster'] },
            four: { t: ['Tự thụ phấn để thấy đủ 4 loại hạt', 'Self it and see all 4 kinds of seeds'], how: ['Chạm hai lần vào cây Rr Ii', 'Tap the Rr Ii plant twice'] },
            guess: { t: ['Đoán đúng tỉ lệ 3 lần', 'Predict 3 shares'], how: ['Nhân xác suất của từng gene: 3/4 × 1/4 = 3/16', 'Multiply the chances of each gene: 3/4 × 1/4 = 3/16'] },
            tools: { t: ['Nâng cấp vườn tổng cộng 4 bậc', 'Improve the garden 4 levels'], how: ['Món nào cũng tính', 'Any of them counts'] },
            have: { t: ['Trồng cây từ hạt vàng nhăn', 'Plant a yellow wrinkled seed'], how: ['Có 3/16 trong đời con của Rr Ii', '3/16 of the young of Rr Ii'] },
            pure: { t: ['Có giống vàng nhăn thuần chủng', 'Get a pure yellow wrinkled line'], how: ['Mở nhóm vàng nhăn, bấm "Gieo thử đời con" để tìm rr II', 'Open that group and press “Test their young” to find rr II'] },
            pure2: { t: ['Có giống xanh trơn thuần chủng', 'Get a pure green round line'], how: ['Tìm RR ii trong nhóm xanh trơn', 'Find RR ii in the green round group'] },
            supply: { t: ['Thu hạt xanh trơn', 'Harvest green round seeds'], how: ['Giống thuần chủng cho toàn hạt đúng loại', 'A pure line gives only that kind'] },
            code: { t: ['Phiên mã DNA thành mRNA', 'Transcribe DNA into mRNA'], how: ['Trong RNA, U thay cho T', 'RNA has U in place of T'] },
            supply2: { t: ['Thu hạt vàng nhăn', 'Harvest yellow wrinkled seeds'], how: ['Đổi các luống sang giống rr II', 'Switch the beds to rr II'] },
        },
        mystery: {
            test: { t: ['Lai một cây bí mật với cây quả vàng thắt', 'Cross a mystery plant with the yellow pinched one'], how: ['Cây lặn gpgp vv để lộ mọi allele của cây kia', 'The recessive gpgp vv plant lets every allele of the other show'] },
            one: { t: ['Tìm ra kiểu gene của 1 cây bí mật', 'Work out 1 mystery plant'], how: ['Xem đời con có quả vàng hay quả thắt không', 'See if yellow or pinched pods turn up'] },
            three: { t: ['Tìm ra kiểu gene của cả 3 cây', 'Work out all 3 plants'], how: ['Lai từng cây còn dấu ? với cây gpgp vv', 'Cross each plant that has a ? with gpgp vv'] },
            guess: { t: ['Đoán đúng tỉ lệ 3 lần', 'Predict 3 shares'], how: ['Lai phân tích cây dị hợp một gene cho 1/2 và 1/2', 'A test cross of one mixed gene gives 1/2 and 1/2'] },
            plots: { t: ['Mở 6 luống', 'Open 6 beds'], how: ['Chạm vào ô đất trống có giá', 'Tap an empty spot with a price'] },
            pure: { t: ['Có giống quả vàng, đầy, thuần chủng', 'Get a pure yellow, full-podded line'], how: ['Tìm gpgp VV trong đời con', 'Find gpgp VV among the young'] },
            code: { t: ['Dịch mã mRNA thành chuỗi amino acid', 'Translate mRNA into amino acids'], how: ['Dò từng bộ ba trong bảng mã di truyền', 'Look up each triplet in the table'] },
            supply: { t: ['Thu hạt giống quả vàng, đầy', 'Harvest seed for yellow, full pods'], how: ['Trồng nhiều cây gpgp VV', 'Plant more gpgp VV'] },
            pure2: { t: ['Có giống quả lục, thắt, thuần chủng', 'Get a pure green, pinched line'], how: ['Tìm GpGp vv trong đời con', 'Find GpGp vv among the young'] },
        },
        linked: {
            cross: { t: ['Lai hạt trơn, có tua với hạt nhăn, không tua', 'Cross round with tendrils and wrinkled without'], how: ['Chạm hai cây khác nhau', 'Tap the two different plants'] },
            keep: { t: ['Trồng cây con Rr Tltl', 'Plant an Rr Tltl youngster'], how: ['Cây này có lá hẹp thay cho tua', 'This one has narrow leaflets for tendrils'] },
            test: { t: ['Lai phân tích cây Rr Tltl', 'Test cross the Rr Tltl plant'], how: ['Lai nó với cây rr tltl', 'Cross it with rr tltl'] },
            why: { t: ['Xem vì sao không phải 1 : 1 : 1 : 1', 'See why it is not 1 : 1 : 1 : 1'], how: ['Sau khi lai phân tích, bấm "Vì sao?"', 'After the test cross, press “Why?”'] },
            new1: { t: ['Trồng cây hạt trơn, không tua', 'Plant a round one without tendrils'], how: ['Đây là tổ hợp mới, do hoán vị gene tạo ra', 'A new mix made by crossing over'] },
            new2: { t: ['Trồng cây hạt nhăn, lá hẹp', 'Plant a wrinkled one with narrow leaflets'], how: ['Tổ hợp mới còn lại của phép lai phân tích', 'The other new mix of the test cross'] },
            guess: { t: ['Đoán đúng tỉ lệ 3 lần', 'Predict 3 shares'], how: ['Hai loại giống bố mẹ nhiều hơn hẳn hai loại mới', 'The two parental kinds are far commoner than the new ones'] },
            pure: { t: ['Có giống trơn, không tua, thuần chủng', 'Get a pure round line without tendrils'], how: ['Cho cây trơn không tua tự thụ phấn, rồi tìm RR', 'Self the round one without tendrils, then find RR'] },
            tools: { t: ['Nâng cấp vườn tổng cộng 8 bậc', 'Improve the garden 8 levels'], how: ['Món nào cũng tính', 'Any of them counts'] },
            code: { t: ['Tìm đột biến làm cây đậu lùn', 'Find the mutation that makes peas short'], how: ['So hai bộ ba, tìm chữ đã đổi', 'Compare two triplets and find the changed letter'] },
            supply: { t: ['Thu hạt trơn, không tua', 'Harvest round seed without tendrils'], how: ['Trồng nhiều cây RR tltl', 'Plant more RR tltl'] },
        },
        field: {
            field1: { t: ['Ra cánh đồng: tự thụ phấn một đời', 'Go to the field: one generation of selfing'], how: ['Mở tab Cánh đồng', 'Open the Field tab'] },
            field2: { t: ['Tự thụ phấn thêm hai đời', 'Two more generations of selfing'], how: ['Xem số cây Aa giảm thế nào', 'Watch the Aa plants go down'] },
            field3: { t: ['Tính tần số allele a', 'Work out the frequency of allele a'], how: ['Mỗi cây có hai bản. Đếm số bản a', 'Every plant has two copies. Count the a'] },
            plots: { t: ['Mở 5 luống', 'Open 5 beds'], how: ['Chạm vào ô đất trống có giá', 'Tap an empty spot with a price'] },
            field4: { t: ['Thử cho cả đồng giao phấn ngẫu nhiên', 'Let the whole field cross at random'], how: ['Mở tab Cánh đồng', 'Open the Field tab'] },
            have: { t: ['Có giống tím, quả thắt, thuần chủng', 'Get a pure purple, pinched line'], how: ['Lai hai giống, tự thụ phấn, rồi tìm AA vv', 'Cross the two lines, self, then find AA vv'] },
            field5: { t: ['Tìm tần số a ở cánh đồng khác', 'Find the frequency of a in another field'], how: ['Cây trắng chiếm q², lấy căn bậc hai', 'White plants are q², take the square root'] },
            field6: { t: ['Tính số cây Aa ở cánh đồng đó', 'Work out the Aa plants in that field'], how: ['Cây Aa chiếm 2pq', 'Aa plants are 2pq'] },
            supply: { t: ['Thu hạt giống tím, quả thắt', 'Harvest seed for purple, pinched pods'], how: ['Trồng nhiều cây AA vv', 'Plant more AA vv'] },
        },
    };
    var FIELD = {
        half: { do: ['Mọi cây đều là Aa. Đậu Hà Lan tự thụ phấn: gieo thử một đời.', 'Every plant is Aa. Peas pollinate themselves: sow one generation.'], ask: ['Bây giờ còn bao nhiêu phần là cây Aa?', 'What share is still Aa?'], why: ['Mỗi cây Aa cho 1/4 AA, 2/4 Aa, 1/4 aa. Vậy cây Aa còn một nửa.', 'Each Aa gives 1/4 AA, 2/4 Aa and 1/4 aa. So half are still Aa.'] },
        eighth: { do: ['Gieo thêm hai đời nữa.', 'Sow two more generations.'], ask: ['Sau ba đời, cây Aa còn bao nhiêu phần?', 'After three generations, what share is Aa?'], why: ['Mỗi đời còn một nửa: 1/2 × 1/2 × 1/2 = 1/8.', 'It halves each time: 1/2 × 1/2 × 1/2 = 1/8.'] },
        allele: { do: ['Nhìn lại cả đồng: số cây Aa giảm, còn số cây AA và aa tăng bằng nhau.', 'Look again: Aa went down, AA and aa went up by the same amount.'], ask: ['Tần số allele a trong cả đồng là bao nhiêu?', 'What is the frequency of allele a in the field?'], why: ['Vẫn là 1/2. Tự thụ phấn chia lại các allele, không làm mất allele nào.', 'Still 1/2. Selfing deals the alleles out differently and loses none.'] },
        mix: { do: ['Giờ người trồng giao phấn bằng tay, chọn cây ngẫu nhiên.', 'Now growers pollinate by hand, picking plants at random.'], ask: ['Cây hoa trắng chiếm bao nhiêu phần?', 'What share has white flowers?'], why: ['a gặp a: 1/2 × 1/2 = 1/4. Quần thể về lại 1 : 2 : 1 chỉ sau một đời.', 'a meets a: 1/2 × 1/2 = 1/4. One generation brings back 1 : 2 : 1.'] },
        root: { do: ['Sang một cánh đồng khác, cũng giao phấn ngẫu nhiên. Ở đó 16% số cây có hoa trắng.', 'On to another field that also crosses at random. There 16% of plants are white.'], ask: ['Tần số q của allele a là bao nhiêu?', 'What is q, the frequency of a?'], why: ['q² = 0,16 nên q = 0,4.', 'q² = 0.16, so q = 0.4.'] },
        carry: { do: ['Ở cánh đồng này p = 0,6 và q = 0,4.', 'In this field p = 0.6 and q = 0.4.'], ask: ['Bao nhiêu phần trăm số cây là Aa?', 'What percentage is Aa?'], why: ['2pq = 2 × 0,6 × 0,4 = 0,48. Gần một nửa số cây mang a mà vẫn có hoa tím.', '2pq = 2 × 0.6 × 0.4 = 0.48. Nearly half carry a and still have purple flowers.'] },
    };
    var AMINO = { F: ['Phe', 'Phe'], L: ['Leu', 'Leu'], S: ['Ser', 'Ser'], Y: ['Tyr', 'Tyr'], '*': ['Kết thúc', 'Stop'], C: ['Cys', 'Cys'], W: ['Trp', 'Trp'], P: ['Pro', 'Pro'], H: ['His', 'His'], Q: ['Gln', 'Gln'], R: ['Arg', 'Arg'], I: ['Ile', 'Ile'], M: ['Met', 'Met'], T: ['Thr', 'Thr'], N: ['Asn', 'Asn'], K: ['Lys', 'Lys'], V: ['Val', 'Val'], A: ['Ala', 'Ala'], D: ['Asp', 'Asp'], E: ['Glu', 'Glu'], G: ['Gly', 'Gly'] };
    var CODES = {
        copy: { title: ['Nhân đôi DNA', 'Copying DNA'], lead: ['Hai mạch vừa tách ra. Ghép mạch mới vào mạch cũ.', 'The two strands have come apart. Build a new strand on the old one.'], end: ['Mỗi DNA con có một mạch cũ và một mạch mới. Đó là nguyên tắc bán bảo toàn.', 'Each new DNA has one old strand and one new strand. This is semiconservative copying.'] },
        write: { title: ['Phiên mã', 'Transcription'], lead: ['Đọc mạch khuôn của gene để viết ra mRNA. Trong RNA, U thay cho T.', 'Read the template strand to write mRNA. RNA uses U in place of T.'], end: ['mRNA mang bản chép của gene tới ribosome, nơi tạo ra protein.', 'mRNA takes the copy of the gene to a ribosome, where proteins are made.'] },
        read: { title: ['Dịch mã', 'Translation'], lead: ['Ribosome đọc từng bộ ba. Dò bảng để chọn amino acid đúng.', 'A ribosome reads one triplet at a time. Use the table to pick the amino acid.'], end: ['AUG mở đầu; UAA, UAG và UGA kết thúc. Hầu hết sinh vật dùng chung bảng mã này.', 'AUG starts; UAA, UAG and UGA stop. Almost all living things share this table.'] },
        change: { title: ['Đột biến gene', 'A gene mutation'], lead: ['Gene Le giúp cây đậu tạo gibberellin, chất làm thân dài ra. Ở cây thấp của Mendel, một chữ trong gene đã đổi.', 'The Le gene helps peas make gibberellin, which lengthens the stem. In Mendel\'s short peas one letter has changed.'], end: ['Chỉ một chữ đổi, enzyme làm việc kém hẳn, cây có ít gibberellin và thấp.', 'One changed letter, a much weaker enzyme, less gibberellin, a short plant.'] },
    };
    var CODE_NOTE = ['Đoạn mã này chỉ để minh hoạ, không phải gene thật.', 'This piece of code is an example, not a real gene.'];
    /** Shown on still screens only. */
    var FACTS = [
        { id: 'A', t: ['Cây hoa trắng của Mendel có đột biến ở một gene điều khiển việc tạo sắc tố anthocyanin.', 'Mendel\'s white peas have a mutation in a gene that controls the making of anthocyanin pigment.'], src: 'Feng 2025, Nature' },
        { id: 'R', t: ['Hạt nhăn vì thiếu một enzyme tạo tinh bột. Hạt có nhiều đường hơn, hút nhiều nước, rồi nhăn lại khi khô.', 'Wrinkled seeds lack a starch-making enzyme. They hold more sugar, take up more water, then wrinkle as they dry.'], src: 'Bhattacharyya 1990; Reid & Ross 2011' },
        { id: 'I', t: ['Hạt xanh vẫn xanh vì chất diệp lục không bị phân huỷ khi hạt chín.', 'Green seeds stay green because their chlorophyll is not broken down as they ripen.'], src: 'Armstead 2007; Sato 2007' },
        { id: 'Le', t: ['Cây đậu thấp có ít gibberellin hoạt động, một hormone giúp thân dài ra.', 'Short peas have less active gibberellin, a hormone that lengthens the stem.'], src: 'Lester 1997, Plant Cell' },
        { id: 'Tl', t: ['Tua cuốn của đậu là lá chét đã biến đổi. Khi gene Tl hỏng, tua lại thành lá chét.', 'A pea tendril is a changed leaflet. When the Tl gene fails, tendrils become leaflets again.'], src: 'Hofer 2009, Plant Cell' },
        { id: 'Gp', t: ['Mendel đếm được 428 cây quả lục và 152 cây quả vàng, tỉ lệ 2,82 : 1.', 'Mendel counted 428 plants with green pods and 152 with yellow: 2.82 to 1.'], src: 'Mendel 1866' },
        { id: 'V', t: ['Quả thắt ôm sát từng hạt vì vỏ quả thiếu một lớp mô cứng bên trong. Có hai gene cho dạng quả này, P và V; chưa rõ Mendel dùng gene nào.', 'Pinched pods hug each seed because their wall lacks a stiff inner layer. Two genes can cause this, P and V; it is not known which one Mendel had.'], src: 'Feng 2025, Nature' },
        { id: '', t: ['Cây đậu Hà Lan có 14 nhiễm sắc thể, xếp thành 7 cặp.', 'A garden pea has 14 chromosomes in 7 pairs.'], src: 'Pisum sativum, 2n = 14' },
    ];
    /** Mendel's own counts in the second generation. */
    var COUNTS = [
        { k: ['Hạt trơn : nhăn', 'Round : wrinkled seeds'], n: [5474, 1850] }, { k: ['Hạt vàng : xanh', 'Yellow : green seeds'], n: [6022, 2001] }, { k: ['Hoa tím : trắng', 'Purple : white flowers'], n: [705, 224] },
        { k: ['Quả đầy : thắt', 'Full : pinched pods'], n: [882, 299] }, { k: ['Quả lục : vàng', 'Green : yellow pods'], n: [428, 152] }, { k: ['Hoa dọc thân : ở ngọn', 'Flowers along the stem : at the tip'], n: [651, 207] }, { k: ['Cây cao : thấp', 'Tall : short'], n: [787, 277] },
    ];
    var HISTORY = [
        { year: '1866', who: 'Gregor Mendel', did: ['In kết quả lai đậu Hà Lan qua nhiều năm. Ông đếm từng hạt, từng cây.', 'Printed years of pea crosses. He counted every seed and every plant.'], src: 'Mendel 1866' },
        { year: '1900', who: 'Hugo de Vries, Carl Correns', did: ['Công bố kết quả tương tự trong cùng một năm, và bài của Mendel được chú ý trở lại.', 'Published similar results in the same year, and Mendel\'s paper came back to notice.'], src: 'NHGRI' },
        { year: '1911', who: 'Philippe de Vilmorin, William Bateson', did: ['Thấy hình hạt và tua cuốn của đậu hay di truyền cùng nhau.', 'Saw that seed shape and tendrils of peas tend to be inherited together.'], src: 'Proc. R. Soc. B 84' },
        { year: '1944', who: 'Oswald Avery, Colin MacLeod, Maclyn McCarty', did: ['Cho thấy DNA mang thông tin di truyền ở vi khuẩn.', 'Showed that DNA carries hereditary information in bacteria.'], src: 'NHGRI' },
        { year: '1961', who: 'Marshall Nirenberg, Heinrich Matthaei', did: ['Dùng RNA chỉ có U, tạo ra chuỗi toàn phenylalanine: từ đầu tiên của mã di truyền.', 'RNA made only of U gave a chain of phenylalanine: the first word of the genetic code.'], src: 'NIH, National Library of Medicine' },
        { year: '1990', who: 'Madan Bhattacharyya và cộng sự', whoEn: 'Madan Bhattacharyya and colleagues', did: ['Tìm ra gene làm hạt đậu nhăn, hơn 120 năm sau Mendel.', 'Found the gene behind wrinkled peas, over 120 years after Mendel.'], src: 'Reid & Ross 2011' },
        { year: '2025', who: 'Cong Feng và cộng sự', whoEn: 'Cong Feng and colleagues', did: ['Tìm ra gene hoặc gene ứng viên cho ba tính trạng còn lại của Mendel.', 'Found the genes, or strong candidates, for Mendel\'s last three traits.'], src: 'Nature 642' },
    ];
    var SIMPLE = [
        ['Hình cây là cách điệu. Cây trong game lớn rất nhanh; cây thật cần vài tháng.', 'The plants are stylised. Here they grow in seconds; real ones take months.'],
        ['Game cho mỗi tính trạng một gene, và mỗi phép lai 160 cây.', 'The game gives each trait one gene, and each cross 160 plants.'],
        ['Game đặt 10% hoán vị giữa R và Tl để dễ thấy. Ngoài đời hai gene này nằm rất gần nhau: số đếm năm 1911 cho khoảng 1,6%.', 'The game sets crossing over between R and Tl at 10% so it is easy to see. The real genes are very close: counts from 1911 give about 1.6%.'],
        ['Cây nào cũng cho số hạt như nhau. Ngoài đời, mỗi giống cho nhiều ít khác nhau.', 'All plants give the same amount of seed. Real lines differ.'],
    ];
    /** "Cây Rr Tltl" to ['Cây ', 'Rr Tltl', '']: every second part is a run of gene symbols. */
    var ONE = '(?:(?:A|Le|R|I|Gp|V)\\?|AA|Aa|aa|LeLe|Lele|lele|RR|Rr|rr|II|Ii|ii|GpGp|Gpgp|gpgp|VV|Vv|vv|TlTl|Tltl|tltl|Tl|tl|Le|le|Gp|gp|R(?= (?:và|and) Tl))';
    // No lookbehind here: Safari before iOS 16.4 stops at it and the whole game would not start.
    var GENES = new RegExp('(^|[^\\p{L}\\d])(' + ONE + '(?: ' + ONE + ')*)(?![\\p{L}\\d])', 'gu');
    function splitGenes(text) {
        var out = [], at = 0, m; GENES.lastIndex = 0;
        while ((m = GENES.exec(text))) { out.push(text.slice(at, m.index + m[1].length), m[2]); at = m.index + m[0].length; }
        out.push(text.slice(at)); return out;
    }
    var EXPERT = ['Đơn giản hoá, chờ tiến sĩ xác nhận', 'Simplified, awaiting review by a scientist'];
    return { LOCI: LOCI, SEASONS: SEASONS, TOOLS: TOOLS, TASKS: TASKS, FIELD: FIELD, AMINO: AMINO, CODES: CODES, CODE_NOTE: CODE_NOTE, FACTS: FACTS, COUNTS: COUNTS, HISTORY: HISTORY, SIMPLE: SIMPLE, splitGenes: splitGenes, EXPERT: EXPERT };
});

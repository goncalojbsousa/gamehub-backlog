/** Chip Thăm Tế Bào Lá · every sentence of knowledge, Vietnamese and English. Sources: docs/nghiep-vu/82b-nguon-te-bao-la.md. */
(function (root) {
    'use strict';
    var PARTS = {
        ribosome: {
            name: ['Ribosome', 'Ribosome'], unit: ['cụm', 'clusters'], role: ['Nối axit amin thành protein', 'Joins amino acids into protein'],
            fact: ['Ribosome đọc RNA thông tin rồi nối axit amin thành chuỗi protein. Nó không có màng bao, rộng khoảng 25–30 nanômét.', 'A ribosome reads messenger RNA and joins amino acids into a protein chain. It has no membrane and is about 25–30 nanometres wide.'],
            work: ['Nối mỗi axit amin tốn ít nhất 4 liên kết phosphate giàu năng lượng, tương đương khoảng 4 ATP.', 'Each amino acid joined costs at least 4 high-energy phosphate bonds, about the same as 4 ATP.'],
            many: ['Các phần của ribosome được làm trong nhân con, ở bên trong nhân, rồi ra ngoài làm việc.', 'The parts of a ribosome are made in the nucleolus, inside the nucleus, and go out to work.'],
            enzyme: ['Lõi RNA', 'RNA core'], enzymeFact: ['Chỗ nối axit amin trong ribosome làm bằng RNA, không phải protein. RNA biết xúc tác như vậy gọi là ribozyme.', 'The place in a ribosome that joins amino acids is made of RNA, not protein. RNA that speeds up a reaction is called a ribozyme.'],
        },
        mitochondrion: {
            name: ['Ty thể', 'Mitochondrion'], unit: ['', ''], role: ['Hô hấp: đường thành ATP', 'Respiration: sugar to ATP'],
            fact: ['Ty thể có hai lớp màng. Màng trong gấp nếp, nhờ vậy có thêm chỗ để tạo ATP.', 'A mitochondrion has two membranes. The inner one is folded, which gives more room for making ATP.'],
            work: ['Tế bào cây hô hấp cả ngày lẫn đêm. Ban ngày cây vừa quang hợp vừa hô hấp.', 'Plant cells respire day and night. By day they photosynthesise and respire at the same time.'],
            many: ['Ty thể có DNA riêng và sinh thêm bằng cách phân đôi. Phần lớn protein của nó vẫn do gen trong nhân quy định.', 'Mitochondria have their own DNA and become more by dividing. Most of their proteins still come from genes in the nucleus.'],
            enzyme: ['ATP synthase', 'ATP synthase'], enzymeFact: ['ATP synthase có một phần quay được. Ion H⁺ chảy qua làm nó quay, và nó gắn phosphate vào ADP để tạo ATP.', 'ATP synthase has a part that turns. H⁺ ions flowing through make it turn, and it adds phosphate to ADP to make ATP.'],
        },
        chloroplast: {
            name: ['Lục lạp', 'Chloroplast'], unit: ['', ''], role: ['Quang hợp: ánh sáng thành đường', 'Photosynthesis: light to sugar'],
            fact: ['Lục lạp chứa diệp lục màu xanh. Các túi dẹt xếp chồng bên trong là nơi bắt ánh sáng.', 'A chloroplast holds green chlorophyll. The stacks of flat sacs inside are where light is caught.'],
            work: ['Ban ngày lục lạp cất một phần đường thành tinh bột. Ban đêm, cây Arabidopsis dùng dần và đến sáng thì hết khoảng 95%.', 'By day chloroplasts keep part of the sugar as starch. At night Arabidopsis uses it steadily, and about 95% is gone by dawn.'],
            many: ['Lục lạp sinh thêm bằng cách phân đôi. Tế bào lá non có khoảng hai mươi lục lạp, tế bào trưởng thành có thể có khoảng một trăm.', 'Chloroplasts become more by dividing. A young leaf cell has about twenty of them; a grown one can have about a hundred.'],
            enzyme: ['Rubisco', 'Rubisco'], enzymeFact: ['Rubisco là enzyme gắn CO₂ để làm đường. Nó thuộc nhóm protein nhiều nhất trên Trái Đất.', 'Rubisco is the enzyme that fixes CO₂ to make sugar. It is among the most abundant proteins on Earth.'],
        },
        golgi: {
            name: ['Bộ máy Golgi', 'Golgi'], unit: ['chồng', 'stacks'], role: ['Hoàn thiện, đóng gói, gửi đi', 'Finishes, packs, ships'],
            fact: ['Bộ máy Golgi là chồng túi dẹt. Nó sửa, phân loại protein rồi đóng vào túi nhỏ để gửi đi.', 'The Golgi is a stack of flat sacs. It finishes and sorts proteins and packs them into small bags to send out.'],
            work: ['Ở tế bào thực vật, Golgi còn làm pectin cho thành tế bào. Cellulose thì được làm ngay ở màng sinh chất.', 'In plant cells the Golgi also makes pectin for the cell wall. Cellulose is made at the plasma membrane itself.'],
            many: ['Tế bào thực vật có nhiều chồng Golgi nằm rời nhau và di chuyển khắp tế bào.', 'A plant cell has many separate Golgi stacks that move all over the cell.'],
            enzyme: ['Enzyme làm pectin', 'Pectin enzymes'], enzymeFact: ['Nhiều enzyme trong Golgi nối các phân tử đường thành pectin. Pectin giúp các tế bào cây dính vào nhau.', 'Many enzymes in the Golgi join sugars into pectin. Pectin helps plant cells stick together.'],
        },
        membrane: {
            name: ['Màng sinh chất', 'Plasma membrane'], unit: ['kênh', 'channels'], role: ['Cho chất ra vào có chọn lọc', 'Lets things in and out, selectively'],
            fact: ['Màng sinh chất gồm hai lớp phospholipid có gắn protein, dày chưa tới một phần trăm micrômét.', 'The plasma membrane is two layers of phospholipid with proteins in it, less than a hundredth of a micrometre thick.'],
            work: ['CO₂ và O₂ khuếch tán thẳng qua màng. Nước thẩm thấu qua màng, và đi nhanh hơn nhiều nhờ kênh aquaporin. Hai cách này không tốn ATP.', 'CO₂ and O₂ diffuse straight through the membrane. Water crosses by osmosis, much faster through aquaporin channels. Neither costs ATP.'],
            many: ['Màng rộng thêm nhờ các túi nhỏ từ Golgi tới nhập vào.', 'The membrane grows when small bags from the Golgi join it.'],
            enzyme: ['Bơm proton', 'Proton pump'], enzymeFact: ['Bơm này dùng ATP đẩy H⁺ ra ngoài. H⁺ chảy ngược vào kéo theo nitrate. Đó là vận chuyển chủ động.', 'This pump uses ATP to push H⁺ out. As H⁺ flows back in, it brings nitrate along. That is active transport.'],
        },
        er: {
            name: ['Lưới nội chất hạt', 'Rough ER'], unit: ['tấm', 'sheets'], role: ['Gấp protein, chuyển tới Golgi', 'Folds protein, passes it to the Golgi'],
            fact: ['Lưới nội chất là hệ thống túi dẹt và ống thông với nhau. Phần có ribosome bám vào gọi là lưới nội chất hạt.', 'The endoplasmic reticulum is a network of joined sacs and tubes. The part with ribosomes on it is the rough ER.'],
            work: ['Protein cần gửi ra ngoài đi vào lưới nội chất, được gấp đúng dạng rồi sang Golgi.', 'Protein to be sent out enters the ER, folds into shape and moves on to the Golgi.'],
            many: ['Lưới nội chất nối liền với màng ngoài của nhân.', 'The ER is joined to the outer membrane of the nucleus.'],
            enzyme: ['BiP', 'BiP'], enzymeFact: ['BiP là protein trong lưới nội chất. Nó dùng ATP để giúp các protein mới gấp đúng dạng.', 'BiP is a protein inside the ER. It uses ATP to help new proteins fold into the right shape.'],
        },
        nucleus: {
            name: ['Nhân', 'Nucleus'], unit: ['bản RNA', 'RNA copies'], role: ['Giữ DNA, gửi bản sao RNA', 'Keeps DNA, sends RNA copies'],
            fact: ['Nhân giữ DNA trong 10 nhiễm sắc thể ở cây Arabidopsis. Vỏ nhân có nhiều lỗ nhỏ cho RNA đi ra.', 'The nucleus keeps the DNA, in 10 chromosomes in Arabidopsis. Its envelope has many small pores where RNA leaves.'],
            work: ['Tế bào chỉ có một nhân. Nâng cấp ở đây nghĩa là nhân gửi thêm bản sao RNA của các gen cần dùng.', 'The cell has only one nucleus. To upgrade it here means it sends out more RNA copies of the genes in use.'],
            many: ['Trước khi chia, toàn bộ DNA được nhân đôi ở pha S. Mỗi tế bào con nhận một bộ như nhau.', 'Before dividing, all the DNA is copied in S phase. Each daughter cell gets the same set.'],
            enzyme: ['RNA polymerase II', 'RNA polymerase II'], enzymeFact: ['Enzyme này đọc gen trong nhân và viết thành RNA thông tin cho ribosome.', 'This enzyme reads genes in the nucleus and writes them as messenger RNA for the ribosomes.'],
        },
        vacuole: {
            name: ['Không bào', 'Vacuole'], unit: ['phần nước', 'parts of water'], role: ['Chứa nước, giúp tế bào lớn lên', 'Holds water, lets the cell grow'],
            fact: ['Không bào trung tâm chứa nước, ion và nhiều chất khác. Ở tế bào lá non nó chiếm khoảng một phần ba; ở tế bào trưởng thành có thể tới 90%.', 'The central vacuole holds water, ions and much else. In a young leaf cell it takes about a third of the space; in a grown one up to 90%.'],
            work: ['Nước trong không bào ép ra thành tế bào làm lá cứng cáp. Thiếu nước thì lá héo.', 'Water in the vacuole presses on the cell wall and keeps the leaf firm. Short of water, the leaf wilts.'],
            many: ['Tế bào cây lớn lên chủ yếu nhờ không bào hút nước và phồng to.', 'A plant cell grows mostly because its vacuole takes in water and swells.'],
            enzyme: ['Bơm của không bào', 'Vacuole pump'], enzymeFact: ['Một loại bơm trên màng không bào dùng ATP đưa H⁺ vào trong. Nhờ vậy không bào kéo thêm được nhiều chất vào.', 'One kind of pump on the vacuole membrane uses ATP to bring H⁺ in. This lets the vacuole draw in many other things.'],
        },
    };
    var IONS = {
        co2: { name: ['CO₂', 'CO₂'], how: ['khuếch tán thẳng qua màng, không tốn ATP', 'diffuses straight through the membrane, no ATP needed'] },
        water: { name: ['Nước', 'Water'], how: ['thẩm thấu, nhanh hơn nhiều nhờ kênh aquaporin, không tốn ATP', 'crosses by osmosis, much faster through aquaporins, no ATP needed'] },
        nitrate: { name: ['Nitrate', 'Nitrate'], how: ['vận chuyển chủ động, tế bào phải tốn ATP', 'active transport, the cell spends ATP'] },
    };
    var PLACES = {
        window: { name: ['Bậu cửa sổ', 'Window sill'], text: ['12 giờ sáng, 12 giờ tối', '12 hours of light, 12 of dark'] },
        long: { name: ['Ngày dài', 'Long days'], text: ['16 giờ sáng. Lục lạp ×1,5', '16 hours of light. Chloroplasts ×1.5'] },
        short: { name: ['Ngày ngắn', 'Short days'], text: ['8 giờ sáng, cần nhiều tinh bột. Ty thể, lục lạp ×1,5', '8 hours of light, starch matters. Mitochondria, chloroplasts ×1.5'] },
        bright: { name: ['Nắng gắt', 'Strong sun'], text: ['Lục lạp nép vào vách bên. Ribosome, Golgi ×1,5', 'Chloroplasts move to the side walls. Ribosomes, Golgi ×1.5'] },
        shade: { name: ['Dưới tán cây', 'Under the trees'], text: ['Lục lạp trải ra đón sáng. Golgi ×2, ty thể ×1,5', 'Chloroplasts spread out to the light. Golgi ×2, mitochondria ×1.5'] },
    };
    var TASKS = {
        tap: ['Chạm vào tế bào để đưa chất vào', 'Tap the cell to bring things in'],
        ribosome: ['Có đủ 8 cụm ribosome', 'Have 8 clusters of ribosomes'],
        power: ['Có 8 ty thể để đủ ATP', 'Have 8 mitochondria for enough ATP'],
        sugar: ['Có 10 lục lạp để đủ đường', 'Have 10 chloroplasts for enough sugar'],
        ion: ['Chạm vào 2 phân tử chờ ngoài màng', 'Tap 2 molecules waiting outside'],
        night: ['Sống 20 giây ban đêm nhờ tinh bột', 'Live 20 seconds of night on starch'],
        enzyme: ['Nâng cấp một enzyme', 'Upgrade one enzyme'],
        ship: ['10 chồng Golgi và 2 tấm lưới nội chất', '10 Golgi stacks and 2 sheets of ER'],
        flow: ['Giữ dây chuyền thông suốt 60 giây', 'Keep the chain flowing for 60 seconds'],
        enzymes: ['Nâng cấp 4 enzyme', 'Upgrade 4 enzymes'],
        parts: ['Cả 8 bộ phận đều đạt từ 5 trở lên', 'All 8 parts at 5 or more'],
        ready: ['Đi hết G1, S, G2 để sẵn sàng chia', 'Pass G1, S and G2, ready to divide'],
    };
    var PLACE_TASKS = {
        window: ['Lục lạp, ty thể, ribosome: mỗi loại 25', '25 each: chloroplasts, mitochondria, ribosomes'], long: ['Ngày dài: 40 lục lạp', 'Long days: 40 chloroplasts'],
        short: ['Ngày ngắn: 35 lục lạp và 35 ty thể', 'Short days: 35 chloroplasts, 35 mitochondria'], bright: ['Nắng gắt: 40 chồng Golgi', 'Strong sun: 40 Golgi stacks'], shade: ['Dưới tán cây: 60 lục lạp', 'Under the trees: 60 chloroplasts'],
    };
    var HOW = {
        tap: ['Chạm bất cứ đâu trong tế bào', 'Tap anywhere in the cell'], ribosome: ['Bấm nút vàng ở dòng Ribosome', 'Press the yellow button in the Ribosome row'], power: ['Bấm nút vàng ở dòng Ty thể', 'Press the yellow button in the Mitochondrion row'],
        sugar: ['Bấm nút vàng ở dòng Lục lạp', 'Press the yellow button in the Chloroplast row'], ion: ['Phân tử sáng viền, bên phải tế bào', 'The glowing molecule, right side of the cell'], night: ['Thêm lục lạp để ngày cất nhiều tinh bột', 'More chloroplasts keep more starch by day'],
        enzyme: ['Bộ phận đủ số lượng thì mở enzyme', 'Enough of one part opens its enzyme'], ship: ['Golgi và lưới nội chất cùng gửi protein', 'The Golgi and ER ship protein together'], flow: ['Nới chỗ có chữ "Nghẽn"', 'Widen the step marked "Stuck"'],
        enzymes: ['Mỗi bộ phận có một enzyme riêng', 'Each part has its own enzyme'], place: ['Xem dòng được tô sáng', 'See the row that lights up'], parts: ['Xem dòng được tô sáng', 'See the row that lights up'], ready: ['Tạo protein để tế bào lớn lên', 'Make protein so that the cell grows'],
    };
    var PHASES = {
        g1: { name: ['G1', 'G1'], text: ['Tế bào lớn lên và làm thêm protein', 'The cell grows and makes more protein'] },
        s: { name: ['S', 'S'], text: ['DNA nhân đôi: mỗi nhiễm sắc thể thành hai chromatid', 'DNA is copied: each chromosome becomes two chromatids'] },
        g2: { name: ['G2', 'G2'], text: ['Tế bào lớn thêm và chuẩn bị chia', 'The cell grows more and gets ready'] },
        ready: { name: ['M', 'M'], text: ['Sẵn sàng nguyên phân', 'Ready for mitosis'] },
    };
    var MITOSIS = {
        pro: { name: ['Kì đầu', 'Prophase'], ask: ['Chạm vào nhân 3 lần', 'Tap the nucleus 3 times'], fact: ['Nhiễm sắc thể co xoắn, dày lên. Vỏ nhân tan dần, thoi phân bào hình thành.', 'The chromosomes coil up and thicken. The nuclear envelope breaks up and the spindle forms.'] },
        meta: { name: ['Kì giữa', 'Metaphase'], ask: ['Chạm từng nhiễm sắc thể để xếp hàng', 'Tap each chromosome to line it up'], fact: ['Tế bào chờ tới khi mọi nhiễm sắc thể đã gắn vào thoi phân bào rồi mới tách.', 'The cell waits until every chromosome is attached to the spindle before it pulls them apart.'] },
        ana: { name: ['Kì sau', 'Anaphase'], ask: ['Chạm để tách chromatid', 'Tap to part the chromatids'], fact: ['Hai chromatid của mỗi nhiễm sắc thể tách ra, đi về hai cực.', 'The two chromatids of each chromosome part and move to opposite poles.'] },
        telo: { name: ['Kì cuối', 'Telophase'], ask: ['Chạm 5 lần để xây vách từ giữa ra', 'Tap 5 times to build the wall from the middle'], fact: ['Vỏ nhân hình thành lại. Túi nhỏ từ Golgi nhập vào nhau, xây vách ngăn từ giữa ra hai bên.', 'New nuclear envelopes form. Small bags from the Golgi join up and build a wall from the middle outwards.'] },
        done: { name: ['Hai tế bào con', 'Two daughter cells'], ask: ['', ''], fact: ['Mỗi tế bào con có đủ 10 nhiễm sắc thể, giống tế bào mẹ.', 'Each daughter cell has all 10 chromosomes, like the mother cell.'] },
    };
    var ENERGY = {
        light: ['Quang hợp: ánh sáng + nước + CO₂ → đường + O₂', 'Photosynthesis: light + water + CO₂ → sugar + O₂'],
        breathe: ['Hô hấp: đường + O₂ → CO₂ + nước + ATP', 'Respiration: sugar + O₂ → CO₂ + water + ATP'],
        atp: ['Một phân tử glucose cho khoảng 30–32 ATP theo cách tính hiện nay. Nhiều sách ghi 36–38, vì tính 3 ATP cho mỗi NADH và 2 cho mỗi FADH₂; cách tính nay là khoảng 2,5 và 1,5. Game dùng 30.', 'One glucose gives about 30–32 ATP by today’s count. Many books say 36–38, counting 3 ATP for each NADH and 2 for each FADH₂; today it is about 2.5 and 1.5. The game uses 30.'],
        link: ['Nối một axit amin tốn khoảng 4 ATP, nên 1 glucose đủ nối khoảng 7 axit amin.', 'Joining one amino acid costs about 4 ATP, so 1 glucose is enough for about 7.'],
        night: ['Không có ánh sáng thì lục lạp không làm đường. Tế bào dùng tinh bột đã cất ban ngày.', 'Without light the chloroplasts make no sugar. The cell uses the starch kept by day.'],
        simple: ['Đơn giản hoá, chờ tiến sĩ xác nhận: trong game mọi ATP đều dùng để dựng protein, và đường được tính thành glucose. Tế bào thật còn dùng ATP cho nhiều việc khác.', 'Simplified, awaiting an expert’s check: in the game all ATP goes into protein, and sugar is counted as glucose. A real cell spends ATP on much else.'],
    };
    var GENERAL = [
        ['Arabidopsis thaliana là một loài cây nhỏ họ Cải. Nhà khoa học dùng nó nhiều để tìm hiểu cây có hoa.', 'Arabidopsis thaliana is a small plant of the cabbage family. Scientists use it widely to learn about flowering plants.'],
        ['Tế bào nhân sơ như vi khuẩn không có nhân và không có bào quan có màng. Tế bào lá là tế bào nhân thực.', 'Prokaryotic cells such as bacteria have no nucleus and no organelles with membranes. A leaf cell is eukaryotic.'],
        ['Khi nắng gắt, lục lạp Arabidopsis nép vào vách bên để bớt bị hại. Khi ánh sáng yếu, chúng trải ra để đón sáng.', 'In strong light the chloroplasts of Arabidopsis move to the side walls and are harmed less. In weak light they spread out to catch it.'],
        ['Tế bào ở lá non chia nhiều lần. Sau đó phần lớn ngừng chia và to ra.', 'Cells in a young leaf divide many times. Later most of them stop dividing and grow larger.'],
        ['Enzyme giúp phản ứng xảy ra nhanh hơn và không bị dùng hết sau phản ứng.', 'Enzymes make reactions go faster and are not used up by them.'],
    ];
    var HISTORY = {
        hooke: { year: '1665', who: 'Robert Hooke', did: ['Nhìn lát bần qua kính hiển vi và gọi các ô nhỏ là "cell"', 'Looked at a slice of cork through a microscope and called its small boxes "cells"'], means: ['Ông thấy vách của tế bào đã chết. Từ "tế bào" bắt đầu từ đó.', 'He saw the walls of dead cells. The word "cell" began there.'] },
        brown: { year: '1831', who: 'Robert Brown', did: ['Mô tả và đặt tên nhân tế bào khi xem các loài lan', 'Described and named the nucleus while studying orchids'], means: ['Tế bào không rỗng: bên trong có một trung tâm.', 'Cells are not empty: there is a centre inside.'] },
        flemming: { year: '1882', who: 'Walther Flemming', did: ['Xuất bản sách mô tả nhiễm sắc thể khi tế bào chia', 'Published a book describing chromosomes as a cell divides'], means: ['Người ta thấy rõ các bước của nguyên phân.', 'The steps of mitosis became clear.'] },
        golgi: { year: '1898', who: 'Camillo Golgi', did: ['Thấy một mạng lưới trong tế bào thần kinh', 'Saw a network inside nerve cells'], means: ['Nay ta gọi nó là bộ máy Golgi, và tế bào cây cũng có.', 'Today it is called the Golgi apparatus, and plant cells have it too.'] },
        calvin: { year: '1954', who: ['James Bassham, Andrew Benson, Melvin Calvin và cộng sự', 'James Bassham, Andrew Benson, Melvin Calvin and others'], did: ['Công bố chu trình biến CO₂ thành đường, tìm ra nhờ nuôi tảo', 'Published the cycle that turns CO₂ into sugar, found by growing algae'], means: ['Ta biết đường trong lá được làm qua những bước nào.', 'We know the steps by which a leaf makes sugar.'] },
        palade: { year: '1955', who: 'George Palade', did: ['Dùng kính hiển vi điện tử thấy các hạt rất nhỏ trong tế bào', 'Saw very small particles in cells with an electron microscope'], means: ['Các hạt đó sau này được gọi là ribosome.', 'They were later called ribosomes.'] },
        mitchell: { year: '1961', who: 'Peter Mitchell', did: ['Đề xuất rằng dòng H⁺ qua màng là nguồn năng lượng tạo ATP', 'Proposed that H⁺ flowing across a membrane gives the energy to make ATP'], means: ['Ý này đúng cho cả ty thể và lục lạp.', 'This holds for both mitochondria and chloroplasts.'] },
        genome: { year: '2000', who: ['Nhóm Arabidopsis Genome Initiative', 'The Arabidopsis Genome Initiative'], did: ['Công bố bộ gen của Arabidopsis, cây đầu tiên được giải trình tự', 'Published the genome of Arabidopsis, the first plant to be sequenced'], means: ['Bài báo năm 2000 đếm được khoảng 25.500 gen.', 'The paper of 2000 counted about 25,500 genes.'] },
    };
    // Real sizes in micrometres, as drawn in the true-to-scale view. shown: 1 = a source gives it, 0 = an estimate.
    var SIZES = { cell: [15, 1], chloroplast: [5, 1], nucleus: [4.5, 0], mitochondrion: [0.5, 1], golgi: [0.7, 1], ribosome: [0.027, 1], membrane: [0.008, 1], er: [0.08, 1] };
    var SCALES = [
        { id: 'cell', field: 19, bar: 5, name: ['Cả tế bào', 'Whole cell'], note: ['Tế bào lá non rộng khoảng 13–17 µm nếu coi là hình cầu. Lục lạp dài khoảng 5 µm. Cỡ nhân là ước lượng.', 'A young leaf cell is about 13–17 µm across if taken as a ball. Chloroplasts are about 5 µm long. The size of the nucleus is an estimate.'] },
        { id: 'middle', field: 2.4, bar: 0.5, name: ['Gần hơn', 'Closer'], note: ['Ty thể rộng 0,4–0,6 µm. Chồng Golgi dài khoảng 0,7 µm. Chấm tím bé xíu là ribosome.', 'Mitochondria are 0.4–0.6 µm wide. A Golgi stack is about 0.7 µm long. The tiny violet dots are ribosomes.'] },
        { id: 'near', field: 0.13, bar: 0.02, name: ['Rất gần', 'Very close'], note: ['Ribosome rộng 25–30 nm, màng dày khoảng 7–8 nm. 1 µm bằng 1.000 nm. Muốn thấy phải dùng kính hiển vi điện tử.', 'A ribosome is 25–30 nm wide, a membrane about 7–8 nm thick. 1 µm is 1,000 nm. Seeing them takes an electron microscope.'] },
    ];
    var FINE = ['Hình vẽ cách điệu: bào quan thật không có khuôn mặt, và cảnh chơi không theo tỉ lệ. Luật chơi là mô hình đơn giản, chờ tiến sĩ xác nhận.', 'The drawings are stylised: real organelles have no faces, and the play view is not to scale. The rules are a simple model, awaiting an expert’s check.'];
    var api = { PARTS: PARTS, IONS: IONS, PLACES: PLACES, TASKS: TASKS, PLACE_TASKS: PLACE_TASKS, HOW: HOW, PHASES: PHASES, MITOSIS: MITOSIS, ENERGY: ENERGY, GENERAL: GENERAL, HISTORY: HISTORY, SIZES: SIZES, SCALES: SCALES, FINE: FINE };
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.CellText = api;
})(typeof window === 'object' ? window : globalThis);

/**
 * Giọt Nước Ao · names and facts. Every fact has its source in docs/nghiep-vu/74-pond-drop.md; facts
 * are shown only on the pause, welcome-back and result screens, never while playing.
 * Vietnamese first, English second: T() from shell.js picks one.
 */
(function (root) {
    'use strict';
    var SPECIES = {
        bacteria: { name: ['Vi khuẩn', 'Bacteria'], latin: 'Pseudomonas fluorescens', role: ['Cùng nấm phân huỷ lá mục', 'Breaks down dead leaves, with fungi'],
            fact: ['Pseudomonas fluorescens sống phổ biến trong đất và nước. Vi khuẩn sinh sôi rất nhanh: trong phòng thí nghiệm, E. coli có thể nhân đôi sau khoảng 20 phút.', 'Pseudomonas fluorescens is common in soil and water. Bacteria multiply fast: in the lab, E. coli can double in about 20 minutes.'],
            born: ['Phân đôi: một tế bào tách thành hai.', 'By splitting: one cell becomes two.'],
            trait: ['Màng sinh học', 'Biofilm'], traitFact: ['Vi khuẩn có thể dính vào nhau trong lớp chất nhầy tự tạo, gọi là màng sinh học. Mảng bám trên răng là một ví dụ.', 'Bacteria can stick together in a slime they make themselves, called a biofilm. Plaque on teeth is one example.'] },
        algae: { name: ['Tảo lục', 'Green algae'], latin: 'Chlamydomonas', role: ['Quang hợp nhờ ánh sáng', 'Lives on sunlight'],
            fact: ['Tảo lục Chlamydomonas chỉ có một tế bào và bơi bằng hai roi, trông giống người bơi ếch.', 'The green alga Chlamydomonas is a single cell that swims with two flagella, much like a breaststroke.'],
            born: ['Tế bào mẹ thường chia thành 4 hoặc 8 tế bào con bên trong vỏ rồi mới tách ra.', 'The mother cell often divides into 4 or 8 daughters inside its wall before they leave.'],
            trait: ['Sống thành cụm', 'Living in clusters'], traitFact: ['Trong một thí nghiệm công bố năm 2019, 2 trong 5 quần thể tảo đơn bào sống cùng trùng giày săn mồi đã tiến hoá thành dạng nhiều tế bào đơn giản sau khoảng 750 thế hệ.', 'In an experiment published in 2019, 2 of 5 single-celled algae populations living with a hunting ciliate evolved simple many-celled forms after about 750 generations.'] },
        paramecium: { name: ['Trùng giày', 'Paramecium'], latin: 'Paramecium caudatum', role: ['Lọc ăn vi khuẩn', 'Filters bacteria'],
            fact: ['Trùng giày thuộc nhóm trùng cỏ. Nó chỉ là một tế bào nhưng có hàng nghìn lông bơi, và không bào co bóp bơm nước thừa ra ngoài.', 'A paramecium is one cell with thousands of cilia. Its contractile vacuoles pump extra water out.'],
            born: ['Phân đôi theo chiều ngang thân.', 'By splitting across the middle of the body.'],
            trait: ['Rãnh miệng', 'Oral groove'], traitFact: ['Lông bơi quanh rãnh miệng của trùng giày tạo ra dòng nước, cuốn thức ăn vào tế bào.', 'Cilia along the oral groove of a paramecium make a current that sweeps food into the cell.'] },
        cyano: { name: ['Vi khuẩn lam', 'Cyanobacteria'], latin: 'Anabaena cylindrica', role: ['Quang hợp thành chuỗi', 'Chains that live on sunlight'],
            fact: ['Vi khuẩn lam cổ đại quang hợp và thải ra oxy. Nhờ chúng, oxy bắt đầu tích tụ trong khí quyển Trái Đất khoảng 2,4 tỷ năm trước.', 'Ancient cyanobacteria released oxygen as they lived on sunlight. Thanks to them, oxygen began to build up in the air about 2.4 billion years ago.'],
            born: ['Tế bào phân đôi làm chuỗi dài ra, rồi chuỗi đứt thành các đoạn mới.', 'Cells split and the chain grows, then breaks into new chains.'],
            trait: ['Tế bào dị hình', 'Heterocysts'], traitFact: ['Khi nước thiếu đạm, chuỗi Anabaena tạo ra vài tế bào dị hình để lấy nitơ từ không khí. Nông dân trồng lúa dùng bèo hoa dâu có vi khuẩn lam sống bên trong làm phân xanh.', 'When water is short of nitrogen compounds, an Anabaena chain grows a few heterocysts that take nitrogen from the air. Rice farmers use Azolla ferns, which house such cyanobacteria, as green manure.'] },
        phage: { name: ['Thể thực khuẩn', 'Bacteriophage'], latin: 'Caudoviricetes', role: ['Virus lây vào vi khuẩn', 'A virus of bacteria'],
            fact: ['Thể thực khuẩn là virus lây nhiễm vi khuẩn. Nó không có tế bào và chỉ nhân lên được khi ở bên trong vi khuẩn, nên không được đếm cùng chín nhóm sinh vật.', 'A bacteriophage is a virus that infects bacteria. It has no cell and can only multiply inside a bacterium, so this notebook does not count it with the other nine.'],
            born: ['Nhân lên bên trong vi khuẩn, rồi vi khuẩn vỡ ra và thả chúng.', 'It multiplies inside a bacterium, which then bursts and sets them free.'],
            trait: ['Sợi đuôi nhận chủ', 'Tail fibres'], traitFact: ['Ví dụ T4, phage lây E. coli: sợi đuôi của nó nhận ra bề mặt của vi khuẩn chủ. Mỗi loại thường chỉ lây được cho một số chủng vi khuẩn.', 'Take T4, a phage of E. coli: its tail fibres recognise the surface of the host. Each kind can usually infect only certain strains of bacteria.'] },
        euglena: { name: ['Trùng roi xanh', 'Euglena'], latin: 'Euglena gracilis', role: ['Vừa quang hợp vừa hút chất hữu cơ', 'Sunlight and dissolved food'],
            fact: ['Trùng roi xanh quang hợp khi có ánh sáng. Khi tối, nhiều loài sống được bằng chất hữu cơ hoà tan trong nước.', 'Euglena lives on sunlight when there is light. In the dark, many species can live on organic matter dissolved in water.'],
            born: ['Phân đôi theo chiều dọc thân.', 'By splitting along the length of the body.'],
            trait: ['Điểm mắt', 'Eyespot'], traitFact: ['Điểm mắt màu đỏ của trùng roi che bớt ánh sáng cho phần cảm nhận sáng ở gần gốc roi. Nhờ vậy nó tìm được hướng có ánh sáng.', 'The red eyespot of Euglena shades the light sensor near the base of its flagellum. That is how it finds where the light is.'] },
        amoeba: { name: ['Amip', 'Amoeba'], latin: 'Amoeba proteus', role: ['Bọc lấy trùng giày', 'Wraps around paramecia'],
            fact: ['Amip lớn Amoeba proteus bọc lấy con mồi rồi tiêu hoá bên trong tế bào. Thực đơn của nó có vi khuẩn, trùng roi nhỏ và trùng giày.', 'The large Amoeba proteus wraps around its prey and digests it inside the cell. It eats bacteria, small flagellates and ciliates.'],
            born: ['Phân đôi: nhân chia trước, rồi tế bào thắt lại làm hai.', 'By splitting: the nucleus divides first, then the cell pinches in two.'],
            trait: ['Chân giả', 'Pseudopods'], traitFact: ['Amip không có hình dạng cố định. Nó dồn chất bên trong tế bào thành chân giả để bò đi và bắt mồi.', 'An amoeba has no fixed shape. It pushes the inside of its cell out into pseudopods to crawl and to catch food.'] },
        rotifer: { name: ['Luân trùng', 'Rotifer'], latin: 'Philodina roseola', role: ['Hút tảo lục', 'Sweeps in algae'],
            fact: ['Luân trùng là động vật có nhiều tế bào, dù phần lớn chỉ dài dưới nửa milimét. Có trùng đơn bào còn to hơn chúng.', 'Rotifers are true many-celled animals, though most are under half a millimetre long. Some single cells are bigger.'],
            born: ['Ở nhiều loài, con cái đẻ trứng nở thành con cái mà không cần con đực.', 'In many species females lay eggs that hatch into females, without males.'],
            trait: ['Vành lông', 'Corona'], traitFact: ['Lông trên đầu luân trùng đập nối tiếp nhau nên trông như bánh xe đang quay. Thật ra không có bộ phận nào quay cả.', 'The cilia on the head of a rotifer beat one after another, so they look like turning wheels. In fact nothing turns.'] },
        didinium: { name: ['Didinium', 'Didinium'], latin: 'Didinium nasutum', role: ['Săn trùng giày', 'Hunts paramecia'],
            fact: ['Didinium săn được trùng giày to hơn chính nó. Năm 1934, nhà sinh học G. F. Gause nuôi hai loài này cùng nhau để nghiên cứu số thợ săn và con mồi tăng giảm ra sao.', 'Didinium can catch paramecia bigger than itself. In 1934 the biologist G. F. Gause raised the two together to study how hunters and prey rise and fall.'],
            born: ['Phân đôi theo chiều ngang thân.', 'By splitting across the middle of the body.'],
            trait: ['Sợi bắt mồi', 'Toxicysts'], traitFact: ['Didinium phóng những sợi cực nhỏ từ mõm để giữ và làm tê liệt con mồi. Khi hết mồi, nó có thể kết bào nang để chờ.', 'Didinium shoots tiny threads from its snout to hold and stun its prey. When food runs out it can turn into a cyst and wait.'] },
        tardigrade: { name: ['Gấu nước', 'Water bear'], latin: 'Hypsibius exemplaris', role: ['Hút chất trong tế bào tảo', 'Sucks the juice of algae'],
            fact: ['Gấu nước có tám chân và thường dài dưới một milimét. Hypsibius exemplaris sống trong cát mịn và bùn ao, ăn tảo, cần nước có oxy. Một số họ hàng của nó, như Milnesium, săn cả luân trùng.', 'Water bears have eight legs and are usually under a millimetre long. Hypsibius exemplaris lives in the fine sand and mud of ponds, eats algae and needs oxygen. Some relatives, such as Milnesium, even hunt rotifers.'],
            born: ['Đẻ trứng. Một số loài đẻ trứng trong lớp vỏ vừa lột.', 'It lays eggs. Some species lay them inside the skin they have just shed.'],
            trait: ['Ngủ khô', 'Dry sleep'], traitFact: ['Khi môi trường khô dần, nhiều loài gấu nước co lại, mất gần hết nước và gần như ngừng mọi hoạt động sống. Có nước trở lại, chúng có thể tỉnh dậy. Hypsibius exemplaris chỉ làm được khi khô thật chậm.', 'As their home dries out, many water bears curl up, lose nearly all their water and almost stop living processes. When water returns they can wake up. Hypsibius exemplaris manages it only if it dries very slowly.'] },
    };
    var GENERAL = [
        ['Đột biến xảy ra ngẫu nhiên, không theo ý sinh vật. Ở E. coli, trung bình khoảng 1.000 lần sao chép bộ gen mới có một đột biến.', 'Mutations happen at random, not because a living thing wants them. In E. coli there is about one for every 1,000 copies of the genome.'],
        ['Chọn lọc tự nhiên không tạo ra đột biến. Môi trường chỉ khiến những cá thể hợp với nó sống sót và sinh sôi nhiều hơn.', 'Natural selection does not make mutations. The environment only lets those that suit it survive and multiply more.'],
        ['Vi khuẩn dùng chất hữu cơ hoà tan trong nước, sinh vật đơn bào ăn vi khuẩn, rồi con lớn hơn ăn chúng. Đường đi này gọi là vòng vi sinh vật. Nó cũng trả một phần dưỡng chất lại cho nước.', 'Bacteria use organic matter dissolved in water, single-celled grazers eat the bacteria, and bigger ones eat the grazers. This path is called the microbial loop. It also returns part of the nutrients to the water.'],
        ['Tính trung bình, chỉ khoảng một phần mười năng lượng ở một bậc thức ăn lên được bậc kế tiếp. Vì vậy một bậc thợ săn cần nhiều con mồi mới đủ ăn.', 'On average only about a tenth of the energy at one feeding level reaches the next. That is why a level of hunters needs a lot of prey.'],
        ['Năm 2021, các nhà khoa học công bố đã làm sống lại một con luân trùng nằm trong đất đóng băng ở Siberia khoảng 24.000 năm.', 'In 2021 scientists reported reviving a rotifer that had been frozen in Siberian soil for about 24,000 years.'],
    ];
    var HABITATS = {
        pond: { name: ['Ao sen', 'Lotus pond'], text: ['Nước yên, nhóm nào cũng sống được', 'Calm water, a home for all'] },
        paddy: { name: ['Ruộng lúa', 'Rice paddy'], text: ['Vi khuẩn lam ×2,5 · tảo lục ×1,5', 'Cyanobacteria ×2.5 · green algae ×1.5'] },
        puddle: { name: ['Vũng mưa', 'Rain puddle'], text: ['Trùng roi xanh ×2,5 · tảo lục ×2', 'Euglena ×2.5 · green algae ×2'] },
        moss: { name: ['Rêu ẩm', 'Wet moss'], text: ['Nhiều loài gấu nước sống trong rêu ẩm. Gấu nước ×2,5 · luân trùng ×2', 'Many water bears live in wet moss. Water bears ×2.5 · rotifers ×2'] },
        lake: { name: ['Hồ lớn', 'Big lake'], text: ['Thể thực khuẩn ×2,5 · vi khuẩn ×2 · trùng giày ×1,5', 'Phages ×2.5 · bacteria ×2 · paramecia ×1.5'] },
    };
    var ENVS = {
        sun: { name: ['Nắng', 'Sunlight'], who: ['Quang hợp', 'Sun-lovers'] },
        leaf: { name: ['Lá mục', 'Dead leaves'], who: ['Vi khuẩn', 'Bacteria'] },
        air: { name: ['Nhiều oxy', 'Oxygen'], who: ['Thợ săn', 'Big hunters'] },
    };
    // The odds in core.js are far kinder than nature: said on every pause card and in the notebook.
    var ODDS_NOTE = ['Trong game, đột biến có lợi được tăng lên cho dễ chơi. Ngoài đời, phần lớn đột biến là trung tính hoặc có hại, đột biến có lợi rất hiếm.', 'In this game helpful mutations are made more common so that it is fun to play. In nature most mutations are neutral or harmful, and helpful ones are very rare.'];
    // Tasks: what to do, in one short line. The place decides the text of 'home'.
    var TASKS = {
        tap: ['Chạm vào giọt nước để cho ăn', 'Tap the drop to feed it'],
        colony: ['Nuôi đủ 5 đàn vi khuẩn', 'Raise 5 groups of bacteria'],
        water: ['Đổi điều kiện nước một lần', 'Change the water once'],
        hunter: ['Nuôi 3 đàn trùng giày, đủ vi khuẩn làm mồi', 'Raise 3 groups of paramecia with enough bacteria to eat'],
        mutations: ['Quan sát 3 đột biến', 'Watch 3 mutations'],
        leaf: ['Chạm vào 2 chiếc lá rơi', 'Tap 2 sinking leaves'],
        trait: ['Tiến hoá một đặc điểm', 'Evolve one trait'],
        kinds: ['Có 5 nhóm sinh vật trong giọt nước', 'Have 5 kinds of living things in the drop'],
        balance: ['Giữ mọi thợ săn đủ mồi 60 giây', 'Keep all hunters well fed for 60 seconds'],
        traits: ['Tiến hoá 4 đặc điểm', 'Evolve 4 traits'],
        chain: ['Chuỗi ba bậc: 3 đàn amip đủ trùng giày, trùng giày đủ vi khuẩn', 'Three levels: 3 groups of amoebas, all hunters below them well fed'],
        web: ['Lưới thức ăn có 7 nhóm sinh vật', 'A food web of 7 kinds of living things'],
    };
    // One line on how, shown when the player presses "go to".
    var HOW = {
        tap: ['Chạm vào chỗ nào trong nước cũng được', 'Tap anywhere in the water'],
        colony: ['Bấm nút vàng cạnh vi khuẩn để nuôi thêm', 'Press the yellow button next to bacteria'],
        water: ['Chọn Lá mục hoặc Nhiều oxy, rồi xem nhóm nào khoẻ hơn', 'Pick another water and see which kinds do better'],
        hunter: ['Mỗi đàn trùng giày cần 2 đàn vi khuẩn', 'Each group of paramecia needs 2 groups of bacteria'],
        mutations: ['Thanh tím đầy là có một đột biến', 'A mutation comes when the purple bar is full'],
        leaf: ['Cứ 45 giây có một chiếc lá rơi vào nước', 'A leaf sinks into the water every 45 seconds'],
        trait: ['Nhóm có đủ 10 đàn thì tiến hoá được', 'A kind with 10 groups can evolve'],
        kinds: ['Thả nhóm mới đang sáng viền', 'Release the new kind that is lit up'],
        balance: ['Có 2 nhóm ăn mồi trở lên, kể cả thể thực khuẩn, và nhóm nào cũng đủ mồi', 'Have 2 or more groups that need prey, phages included, all well fed'],
        traits: ['Nhóm có đủ 10 đàn thì tiến hoá được', 'A kind with 10 groups can evolve'],
        home: ['Nuôi thêm nhóm đang sáng viền', 'Raise more of the kind that is lit up'],
        chain: ['Amip ăn trùng giày, trùng giày ăn vi khuẩn', 'Amoebas eat paramecia, paramecia eat bacteria'],
        web: ['Thả nhóm mới đang sáng viền', 'Release the new kind that is lit up'],
    };
    var HOME_TASKS = {
        pond: ['Ao sen: tảo lục, vi khuẩn lam, trùng roi xanh, mỗi nhóm 10 đàn', 'Lotus pond: 10 groups each of green algae, cyanobacteria, Euglena'],
        paddy: ['Ruộng lúa: nuôi 40 đàn vi khuẩn lam', 'Rice paddy: raise 40 groups of cyanobacteria'],
        puddle: ['Vũng mưa: nuôi 20 đàn trùng roi xanh', 'Rain puddle: raise 20 groups of Euglena'],
        moss: ['Rêu ẩm: nuôi 5 đàn luân trùng', 'Wet moss: raise 5 groups of rotifers'],
        lake: ['Hồ lớn: nuôi 25 đàn thể thực khuẩn', 'Big lake: raise 25 groups of phages'],
    };
    // Real moments of science. No prize or title: a moment opens by what the player has seen. Links are in doc 74.
    var HISTORY = {
        leeuwenhoek: { year: '1676', who: 'Antonie van Leeuwenhoek', id: 'bacteria', did: ['Thấy những sinh vật tí hon trong nước mưa và nước giếng, qua kính tự mài. Ông viết thư gửi Hội Hoàng gia Anh; thư được dịch và in năm 1677.', 'Saw tiny living things in rain and well water, through lenses he ground himself. He wrote to the Royal Society in England, which had the letter translated and printed in 1677.'], means: ['Thư này tả cả những sinh vật nhỏ tới mức ngày nay được cho là vi khuẩn. Hai năm trước, ông đã thấy sinh vật tí hon trong nước hồ.', 'The letter describes living things so small that today they are thought to be bacteria. Two years earlier he had seen tiny living things in lake water.'], src: 'Philosophical Transactions, 1677' },
        pasteur: { year: '1862', who: 'Louis Pasteur', id: 'bacteria', did: ['Đun sôi nước dùng trong bình cổ cong. Bụi mắc lại ở cổ bình nên nước dùng vẫn trong.', 'Boiled broth in flasks with curved necks. Dust was caught in the neck, so the broth stayed clear.'], means: ['Vi sinh vật sinh ra từ vi sinh vật khác, không tự sinh ra từ nước dùng.', 'Microbes come from other microbes, not from the broth itself.'], src: 'Institut Pasteur' },
        mendel: { year: '1866', who: 'Gregor Mendel', did: ['Công bố kết quả lai đậu Hà Lan trên tập san của Hội Khoa học Tự nhiên Brünn, sau khi trình bày năm 1865.', 'Published his crosses of garden peas in the proceedings of the natural history society of Brünn, after presenting them in 1865.'], means: ['Các đặc điểm được truyền theo tỉ lệ đếm được. Đậu có hai bản mỗi gen: lai AaBb với AaBb, hai gen độc lập, trội hoàn toàn, thì 9 phần trong 16 mang cả hai đặc điểm trội.', 'Traits are passed on in ratios one can count. Peas have two copies of each gene: crossing AaBb with AaBb, two independent genes with full dominance, 9 parts in 16 show both dominant traits.'], src: 'Verhandlungen des naturforschenden Vereines in Brünn, 4, 1866' },
        koch: { year: '1876', who: 'Robert Koch', id: 'bacteria', did: ['Theo dõi vòng đời của vi khuẩn bệnh than và chỉ ra nó gây ra bệnh này.', 'Followed the life cycle of the anthrax bacterium and showed that it causes the disease.'], means: ['Một loài vi khuẩn cụ thể có thể gây ra một bệnh cụ thể. Phần lớn vi khuẩn khác không gây bệnh.', 'One kind of bacterium can cause one disease. Most other bacteria cause none.'], src: 'Beiträge zur Biologie der Pflanzen, 1876' },
        winogradsky: { year: '1887', who: 'Sergei Winogradsky', id: 'bacteria', did: ['Phát hiện vi khuẩn Beggiatoa lấy năng lượng từ khí hydro sunfua trong nước.', 'Found that Beggiatoa bacteria get energy from hydrogen sulfide in the water.'], means: ['Có sinh vật sống nhờ năng lượng của chất vô cơ, không phải của ánh nắng hay thức ăn.', 'Some living things run on the energy of inorganic chemicals, not of sunlight or food.'], src: 'Botanische Zeitung, 1887' },
        phage: { year: '1917', who: 'Félix d’Herelle', id: 'phage', did: ['Mô tả một thứ vô hình làm tan vi khuẩn và đặt tên là bacteriophage. Frederick Twort đã thấy hiện tượng tương tự năm 1915.', 'Described something invisible that dissolves bacteria and named it bacteriophage. Frederick Twort had seen the like in 1915.'], means: ['Vi khuẩn cũng bị virus lây.', 'Bacteria catch viruses too.'], src: 'Comptes rendus, 1917' },
        gause: { year: '1934', who: 'Georgy Gause', id: 'didinium', did: ['Nuôi Didinium chung với trùng giày rồi theo dõi số lượng theo thời gian.', 'Raised Didinium together with paramecia and followed their numbers over time.'], means: ['Nuôi chung thì Didinium ăn hết trùng giày rồi chết đói. Muốn số lượng lên xuống theo nhịp lâu hơn, ông phải thỉnh thoảng thả thêm cả hai loài.', 'Kept together, Didinium ate all the paramecia and then starved. To keep the numbers rising and falling for longer, he had to add some of both now and then.'], src: 'The Struggle for Existence, 1934' },
        luria: { year: '1943', who: 'Salvador Luria, Max Delbrück', id: 'phage', did: ['Nuôi nhiều ống vi khuẩn riêng rẽ, rồi đếm số vi khuẩn chống được thể thực khuẩn trong từng ống.', 'Grew many separate tubes of bacteria, then counted those that resisted a phage in each tube.'], means: ['Đột biến kháng thể thực khuẩn đã có từ trước khi vi khuẩn gặp nó, chứ không phải do gặp nó mà sinh ra.', 'The mutations were there before the bacteria met the phage; meeting it did not cause them.'], src: 'Genetics, 1943' },
        margulis: { year: '1967', who: 'Lynn Margulis', id: 'algae', did: ['Lập luận rằng ti thể và lục lạp từng là vi khuẩn sống tự do. Khi đó bà ký tên Lynn Sagan.', 'Argued that mitochondria and chloroplasts were once free-living bacteria. She then signed as Lynn Sagan.'], means: ['Tế bào của cây và của chúng ta mang bên trong dấu vết của vi khuẩn cổ đại.', 'The cells of plants, and ours, carry traces of ancient bacteria inside.'], src: 'Journal of Theoretical Biology, 1967' },
        herron: { year: '2019', who: 'Matthew Herron', id: 'algae', did: ['Cùng cộng sự nuôi tảo đơn bào chung với trùng giày săn mồi trong khoảng 750 thế hệ. Hai trong năm quần thể thành dạng nhiều tế bào.', 'With colleagues, kept single-celled algae with hunting paramecia for about 750 generations. Two of five populations became many-celled.'], means: ['Bị săn có thể là một lý do khiến sinh vật nhiều tế bào ra đời.', 'Being hunted may be one reason many-celled life began.'], src: 'Scientific Reports, 2019' },
    };
    // Breeding page. The four genes are the game's own names; which kinds can mate is checked in doc 74b, section 20.
    var BREED = {
        genes: [['Roi khoẻ', 'Strong flagella'], ['Điểm mắt nhạy', 'Keen eyespot'], ['Lục lạp tốt', 'Good chloroplast'], ['Vỏ chắc', 'Sturdy wall']],
        algae: ['Tảo lục bình thường chỉ có một bản của mỗi gen. Hai giống hợp lại, rồi mỗi hợp tử cho bốn con. Với mỗi gen, con nhận ngẫu nhiên bản của một trong hai bên.', 'Green algae normally have just one copy of each gene. Two lines join, then each zygote gives four young. For each gene a young gets, at random, the copy of one side.'],
        chosen: ['Bạn chọn con nào được lai tiếp: đó là chọn lọc nhân tạo. Ngoài tự nhiên không có ai chọn. Chọn lọc không tạo ra gen mới, và đời sau không phải lúc nào cũng tốt hơn.', 'You choose who breeds on: that is artificial selection. In nature nobody chooses. Selection makes no new genes, and the next generation is not always better.'],
        paramecium: ['Hai con trùng giày cùng loài, khác kiểu bắt cặp, áp vào nhau và trao đổi nhân. Tiếp hợp không tạo thêm con: số con tăng nhờ phân đôi sau đó.', 'Two paramecia of the same species but different mating types press together and trade nuclei. Conjugation makes no young: their number grows later, by splitting.'],
        joined: ['Hai tế bào đã tách ra, cùng mang một bộ gen mới. Trong game, đàn trùng giày khoẻ hơn cho tới hết giọt.', 'The two cells have parted, both with the same new set of genes. In this game the paramecia are stronger until the drop ends.'],
        chip: ['Khác loài thì không thể sinh con chung. Còn những nhóm này thì mình không ghép, và đây là lý do:', 'Different species cannot have young together. These kinds I do not pair at all, and here is why:'],
        why: {
            bacteria: ['Phân đôi. Chúng có thể chuyển gen cho nhau, nhưng đó không phải là sinh con.', 'It splits in two. Bacteria can pass genes to each other, but that is not having young.'],
            cyano: ['Phân đôi rồi chuỗi đứt ra, không cần ghép.', 'Cells split and the chain breaks, with no pairing.'],
            euglena: ['Chưa ai quan sát thấy nó sinh sản hữu tính.', 'Nobody has ever seen it reproduce sexually.'],
            amoeba: ['Các nhà khoa học chưa thống nhất, nên game để trống.', 'Scientists do not agree yet, so the game leaves it open.'],
            rotifer: ['Loài này chỉ có con cái. Trứng nở ra con cái mà không cần con đực.', 'This species has only females. Their eggs hatch into females, with no males.'],
            didinium: ['Có tiếp hợp như trùng giày, nhưng game chưa làm phần này.', 'It conjugates as Paramecium does, but this game does not show it yet.'],
            tardigrade: ['Loài này sinh sản không cần con đực.', 'This species reproduces without males.'],
            phage: ['Là virus, chỉ nhân lên bên trong vi khuẩn.', 'It is a virus and only multiplies inside bacteria.'],
        },
    };
    // Papers. Each sentence restates a fact of the notebook above, with no new claim; doc 74, section 3g lists them for the doctor.
    var NOTES = {
        'algae.seen': ['Tảo lục chỉ có một tế bào, quang hợp và bơi bằng hai roi.', 'A green alga is a single cell. It lives on sunlight and swims with two flagella.'],
        'algae.many': ['Tế bào tảo mẹ thường chia thành 4 hoặc 8 tế bào con.', 'A mother algal cell often divides into 4 or 8 daughters.'],
        'paramecium.seen': ['Trùng giày chỉ là một tế bào nhưng có hàng nghìn lông bơi.', 'A paramecium is one cell with thousands of cilia.'],
        'paramecium.many': ['Trùng giày phân đôi theo chiều ngang thân.', 'A paramecium splits across the middle of its body.'],
        'paramecium.trait': ['Lông bơi quanh rãnh miệng của trùng giày cuốn thức ăn vào tế bào.', 'Cilia along its oral groove sweep food into a paramecium.'],
        'bacteria.many': ['Vi khuẩn phân đôi: một tế bào tách thành hai.', 'A bacterium splits: one cell becomes two.'],
        'bacteria.trait': ['Vi khuẩn có thể dính vào nhau trong lớp chất nhầy gọi là màng sinh học.', 'Bacteria can stick together in a slime called a biofilm.'],
        'cyano.seen': ['Vi khuẩn lam sống thành chuỗi và quang hợp.', 'Cyanobacteria live in chains and use sunlight.'],
        'cyano.many': ['Chuỗi vi khuẩn lam dài ra rồi đứt thành các đoạn mới.', 'The chain of cyanobacteria grows, then breaks into new chains.'],
        'cyano.trait': ['Khi nước thiếu đạm, vài tế bào dị hình trong chuỗi lấy nitơ từ không khí.', 'When water is short of nitrogen compounds, a few heterocysts in the chain take nitrogen from the air.'],
        'phage.seen': ['Thể thực khuẩn là virus lây nhiễm vi khuẩn, không có tế bào.', 'A bacteriophage is a virus that infects bacteria. It has no cell.'],
        'phage.many': ['Thể thực khuẩn nhân lên bên trong vi khuẩn, rồi vi khuẩn vỡ ra.', 'A phage multiplies inside a bacterium, which then bursts.'],
        'phage.trait': ['Sợi đuôi của phage T4 nhận ra bề mặt của vi khuẩn chủ.', 'The tail fibres of phage T4 recognise the surface of its host.'],
        'euglena.seen': ['Trùng roi xanh quang hợp khi có ánh sáng.', 'Euglena lives on sunlight when there is light.'],
        'euglena.many': ['Trùng roi xanh phân đôi theo chiều dọc thân.', 'Euglena splits along the length of its body.'],
        'euglena.trait': ['Điểm mắt che bớt ánh sáng cho phần cảm nhận sáng ở gần gốc roi.', 'The eyespot shades the light sensor near the base of the flagellum.'],
        'amoeba.seen': ['Amip bọc lấy trùng giày rồi tiêu hoá bên trong tế bào.', 'An amoeba wraps around a paramecium and digests it inside the cell.'],
        'amoeba.many': ['Amip phân đôi: nhân chia trước, rồi tế bào thắt lại làm hai.', 'An amoeba splits: the nucleus divides first, then the cell pinches in two.'],
        'amoeba.trait': ['Amip dồn chất bên trong tế bào thành chân giả để bò.', 'An amoeba pushes out pseudopods to crawl.'],
        'amoeba.size': ['Amip chỉ có một tế bào, dài khoảng 500 µm khi đang bò.', 'An amoeba is a single cell, about 500 µm long when crawling.'],
        'rotifer.seen': ['Luân trùng là động vật có nhiều tế bào.', 'A rotifer is a many-celled animal.'],
        'rotifer.many': ['Ở nhiều loài luân trùng, con cái đẻ trứng nở thành con cái mà không cần con đực.', 'In many rotifer species females lay eggs that hatch into females, without males.'],
        'rotifer.trait': ['Lông trên đầu luân trùng đập nối tiếp nhau, trông như bánh xe quay.', 'Cilia on the head of a rotifer beat one after another, like turning wheels.'],
        'rotifer.size': ['Luân trùng Philodina có nhiều tế bào, dài 350–400 µm khi duỗi thẳng.', 'The rotifer Philodina has many cells and is 350–400 µm long when stretched out.'],
        'didinium.seen': ['Didinium săn trùng giày, kể cả con to hơn chính nó.', 'Didinium hunts paramecia, even bigger than itself.'],
        'didinium.trait': ['Didinium phóng sợi cực nhỏ làm tê liệt con mồi. Hết mồi, nó có thể kết bào nang để chờ.', 'Didinium shoots tiny threads that stun its prey. When food runs out it can turn into a cyst and wait.'],
        'tardigrade.seen': ['Gấu nước Hypsibius exemplaris sống trong cát mịn và bùn ao.', 'The water bear Hypsibius exemplaris lives in the fine sand and mud of ponds.'],
        'tardigrade.trait': ['Khi khô dần, nhiều loài gấu nước co lại, mất gần hết nước và gần như ngừng hoạt động sống.', 'As they dry out, many water bears curl up, lose nearly all their water and almost stop living processes.'],
        breed: ['Lai hai giống tảo: với mỗi gen, con nhận bản của một trong hai bên.', 'Crossing two lines of algae: for each gene a young gets the copy of one side.'],
        mutation: ['Đột biến xảy ra ngẫu nhiên khi bộ gen được sao chép.', 'Mutations happen at random when the genome is copied.'],
    };
    // ends: 'full' says exactly what the pages show, 'short' is right but vague, 'wrong' comes with Chip's one-line hint. a and b: what is still missing.
    var PAPERS = {
        move: { ask: ['Không có chân, tảo lục và trùng giày di chuyển bằng gì?', 'Without legs, how do green algae and paramecia move?'],
            ends: { short: ['Chúng tự bơi được trong nước.', 'They can swim in water by themselves.'], wrong: ['Chúng chỉ trôi theo dòng nước.', 'They only drift with the water.'], full: ['Tảo lục bơi bằng hai roi, còn trùng giày bơi bằng hàng nghìn lông bơi.', 'Green algae swim with two flagella, paramecia with thousands of cilia.'] },
            hint: ['Trang tảo lục và trang trùng giày có nhắc tới một bộ phận để bơi.', 'The pages on green algae and paramecia both name a part used to swim.'],
            a: ['Cần một trang nói tảo lục bơi bằng gì.', 'It needs a page on what green algae swim with.'], b: ['Cần một trang nói trùng giày bơi bằng gì.', 'It needs a page on what paramecia swim with.'] },
        pairs: { ask: ['Có phải lúc nào cũng cần hai con mới có con mới không?', 'Does it always take two to have young?'],
            ends: { wrong: ['Có, luôn cần một con đực và một con cái.', 'Yes, always a male and a female.'], full: ['Không. Có nhóm phân đôi, và ở nhiều loài luân trùng, con cái đẻ trứng nở ra con cái mà không cần con đực.', 'No. Some kinds split in two, and in many rotifers females lay eggs that hatch into females, without males.'], short: ['Không phải lúc nào cũng cần.', 'Not always.'] },
            hint: ['Trang luân trùng kể về những loài sinh sản mà không cần con đực.', 'The page on rotifers tells of kinds that have young without males.'],
            a: ['Cần một trang về nhóm sinh sản bằng cách phân đôi.', 'It needs a page on a kind that splits in two.'], b: ['Cần thêm trang về cách luân trùng sinh sản.', 'It needs the page on how rotifers have young.'] },
        eye: { ask: ['Điểm mắt giúp gì cho trùng roi xanh?', 'What does the eyespot do for Euglena?'],
            ends: { full: ['Điểm mắt giúp nó tìm hướng có ánh sáng, và nó dùng ánh sáng để quang hợp.', 'The eyespot helps it find where the light is, and it lives on that light.'], wrong: ['Nó nhìn rõ hình con mồi như mắt người.', 'It sees its prey clearly, like a human eye.'], short: ['Điểm mắt có ích cho nó.', 'The eyespot is useful to it.'] },
            hint: ['Sổ chỉ ghi điểm mắt che bớt ánh sáng, không ghi nó nhìn thấy hình.', 'The notebook says the eyespot shades light, not that it sees shapes.'],
            a: ['Cần một trang nói điểm mắt làm gì.', 'It needs a page on what the eyespot does.'], b: ['Cần một trang nói trùng roi xanh dùng ánh sáng để làm gì.', 'It needs a page on what Euglena does with light.'] },
        nitrogen: { ask: ['Vì sao vi khuẩn lam Anabaena sống được ở nước thiếu đạm?', 'How can Anabaena live in water short of nitrogen compounds?'],
            ends: { wrong: ['Vì nó không cần nitơ.', 'Because it needs no nitrogen.'], short: ['Vì nó tự kiếm được thứ nó cần.', 'Because it can get what it needs.'], full: ['Vài tế bào dị hình lấy nitơ từ không khí cho chuỗi, còn các tế bào khác quang hợp.', 'A few heterocysts take nitrogen from the air for the chain, while the other cells use sunlight.'] },
            hint: ['Nếu không cần nitơ thì chuỗi tạo ra tế bào dị hình để làm gì?', 'If it needed no nitrogen, why would the chain make heterocysts?'],
            a: ['Cần một trang nói chuỗi lấy nitơ bằng cách nào.', 'It needs a page on how the chain gets nitrogen.'], b: ['Cần thêm trang về cách vi khuẩn lam sống và quang hợp.', 'It needs the page on how cyanobacteria live on sunlight.'] },
        phage: { ask: ['Thể thực khuẩn có tự nhân lên một mình được không?', 'Can a phage multiply on its own?'],
            ends: { short: ['Không, nó không làm một mình được.', 'No, it cannot do it alone.'], full: ['Không. Nó phải nhận ra vi khuẩn chủ rồi nhân lên ở bên trong.', 'No. It has to recognise a host bacterium and multiply inside it.'], wrong: ['Có, nó phân đôi như vi khuẩn.', 'Yes, it splits in two like a bacterium.'] },
            hint: ['Trang thể thực khuẩn ghi nó nhân lên ở đâu, và nó không có tế bào để phân đôi.', 'The page on phages says where they multiply, and that they have no cell to split.'],
            a: ['Cần một trang nói thể thực khuẩn nhân lên ở đâu.', 'It needs a page on where phages multiply.'], b: ['Cần một trang nói nó nhận ra vi khuẩn chủ bằng gì.', 'It needs a page on how a phage recognises its host.'] },
        hunt: { ask: ['Vì sao trùng giày ít đi khi có Didinium?', 'Why are there fewer paramecia when Didinium is around?'],
            ends: { wrong: ['Vì Didinium ăn hết vi khuẩn của trùng giày.', 'Because Didinium eats all the bacteria paramecia live on.'], short: ['Vì Didinium có hại cho trùng giày.', 'Because Didinium is bad for paramecia.'], full: ['Didinium làm tê liệt và ăn trùng giày. Bị ăn nhanh hơn sinh ra thì trùng giày ít đi.', 'Didinium stuns and eats paramecia. When they are eaten faster than they multiply, there are fewer.'] },
            hint: ['Xem lại trang Didinium: con mồi của nó là ai?', 'Look at the page on Didinium again: what is its prey?'],
            a: ['Cần một trang nói Didinium săn gì.', 'It needs a page on what Didinium hunts.'], b: ['Cần một trang nói Didinium bắt mồi bằng cách nào.', 'It needs a page on how Didinium catches its prey.'] },
        size: { ask: ['Sinh vật nhiều tế bào có luôn dài hơn sinh vật một tế bào không?', 'Are many-celled creatures always longer than single cells?'],
            ends: { full: ['Không. Amip chỉ có một tế bào mà khi bò có thể dài khoảng 500 µm, hơn luân trùng Philodina có nhiều tế bào (350–400 µm).', 'No. An amoeba is one cell, yet it can be about 500 µm long when crawling, longer than the many-celled rotifer Philodina (350–400 µm).'], short: ['Không phải luôn luôn.', 'Not always.'], wrong: ['Có, càng nhiều tế bào thì luôn càng dài.', 'Yes, more cells always means longer.'] },
            hint: ['So lại hai số đo dưới kính hiển vi: con nào dài hơn?', 'Compare the two lengths from the microscope: which one is longer?'],
            a: ['Cần số đo của luân trùng.', 'It needs the length of a rotifer.'], b: ['Cần số đo của amip.', 'It needs the length of an amoeba.'] },
        rest: { ask: ['Khi hết nước hoặc hết mồi, sinh vật tí hon có luôn chết ngay không?', 'When water or prey runs out, do tiny creatures always die at once?'],
            ends: { short: ['Không phải luôn luôn.', 'Not always.'], wrong: ['Có, chúng luôn chết ngay.', 'Yes, they always die at once.'], full: ['Không. Nhiều loài gấu nước co lại khi khô dần, và Didinium có thể kết bào nang khi hết mồi.', 'No. Many water bears curl up as they dry out, and Didinium can turn into a cyst when prey runs out.'] },
            hint: ['Trang gấu nước và trang Didinium đều kể về một cách để chờ.', 'The pages on water bears and Didinium both tell of a way to wait.'],
            a: ['Cần một trang nói gấu nước làm gì khi khô dần.', 'It needs a page on what water bears do as they dry out.'], b: ['Cần một trang nói Didinium làm gì khi hết mồi.', 'It needs a page on what Didinium does when prey runs out.'] },
        genes: { ask: ['Lai hai giống tảo có tạo ra bản gen mới không?', 'Does crossing two lines of algae make new versions of genes?'],
            ends: { wrong: ['Có, mỗi lần lai lại tạo ra gen tốt hơn.', 'Yes, every cross makes better genes.'], full: ['Lai chủ yếu trộn lại các bản gen đã có. Bản gen mới phần lớn bắt đầu từ đột biến.', 'A cross mostly reshuffles versions that already exist. New versions mostly begin with mutation.'], short: ['Không hẳn.', 'Not really.'] },
            hint: ['Trong phòng lai, mỗi con nhận bản gen từ đâu?', 'On the breeding page, where does each young get its genes from?'],
            a: ['Cần một trang nói con lai nhận gen từ đâu.', 'It needs a page on where the young get their genes.'], b: ['Cần một trang nói đột biến xảy ra khi nào.', 'It needs a page on when mutations happen.'] },
    };
    // The lab bench. fact and src: doc 74b, section 21; rule: what is only this game's own arithmetic.
    var LAB = {
        scope: { name: ['Kính hiển vi', 'Microscope'], short: ['Kính', 'Lens'], steps: [['thấy những con lớn nhất', 'the biggest ones'], ['thấy trùng giày thật rõ', 'paramecia up close'], ['thấy cả vi khuẩn', 'even bacteria']],
            fact: ['Kính hiển vi quang học dùng thấu kính để phóng to hình. ×400 nghĩa là hình trông dài gấp 400 lần.', 'A light microscope uses lenses to enlarge the picture. ×400 means it looks 400 times longer.'], src: 'OpenStax Microbiology 2.3', rule: ['Nấc phóng đã mở được giữ qua các giọt.', 'Powers once opened stay from drop to drop.'] },
        heat: { name: ['Tủ ấm', 'Incubator'], short: ['Tủ ấm', 'Heat'],
            fact: ['Mỗi loài lớn nhanh nhất trong một khoảng nhiệt. Lạnh hơn thì lớn chậm. Nóng quá thì protein hỏng, tế bào ngừng lớn rồi có thể chết.', 'Each species grows fastest in one range of heat. Colder, it grows slowly. Too hot, its proteins break, cells stop growing and may die.'], src: 'OpenStax Microbiology 9.4',
            rule: ['Khoảng nhiệt lấy từ nhiều thí nghiệm khác nhau nên chỉ gần đúng; của amip, luân trùng, Didinium và gấu nước, nguồn chỉ cho một số nên game lấy cộng trừ 2 °C. Ngoài đời, nóng quá thì có loài ngừng lớn, có loài ngừng chia, có loài chết. Trong game, cả ba đều làm đàn vơi dần. Tốc độ lớn là số của game. Nhóm nào chưa có nguồn về mức quá nóng thì trong game chỉ lớn chậm lại. Phage tính theo vi khuẩn chủ.', 'The ranges come from different experiments, so they are rough; for amoebas, rotifers, Didinium and water bears the source gives one number and the game takes 2 °C on each side. In real life, too much heat makes some species stop growing, some stop dividing and some die. In this game all three make the groups dwindle. Growth speeds are numbers of the game. A kind with no source for "too hot" only slows down. Phages follow their host.'] },
        uv: { name: ['Đèn UV', 'UV lamp'], short: ['Đèn UV', 'UV'], safe: ['Đèn UV thật hại mắt và da, chỉ người lớn được dùng.', 'A real UV lamp harms eyes and skin. Only for adults.'],
            fact: ['Tia UV làm hỏng ADN. Chiếu nhiều thì phần lớn tế bào chết. Trong số còn sống có thêm đột biến: đa số không có tác dụng hoặc có hại, rất ít cái có lợi.', 'UV light damages DNA. With a lot of it most cells die. Those that live have more mutations: most do nothing or do harm, very few help.'], src: 'OpenStax Microbiology 13.2',
            rule: ['Số đàn mất và số đột biến là của game. Trong game, đột biến có lợi được tăng lên cho dễ chơi.', 'Groups lost and mutations gained are numbers of the game, where helpful mutations are made more common.'] },
        spin: { name: ['Máy ly tâm', 'Centrifuge'], short: ['Ly tâm', 'Spin'],
            fact: ['Quay nhanh thì hạt to hơn hoặc đặc hơn lắng xuống đáy trước. Nhờ vậy người ta tách được trùng giày khỏi vi khuẩn, dù không sạch hoàn toàn.', 'In a fast spin, bigger or denser particles reach the bottom first. That is how paramecia are parted from bacteria, though never perfectly.'], src: 'PMC10709023, PMC10029143',
            rule: ['Máy chỉ tách các loài khác nhau, không chọn được con tốt hơn. Trong game, tảo sạch cho nhiều con hơn ở lần lai sau.', 'It parts different species and cannot pick better ones. In this game, clean algae give more young in the next cross.'] },
        drip: { name: ['Pipet tự động', 'Automatic pipette'], short: ['Pipet', 'Pipette'],
            fact: ['Pipet hút và nhả một lượng nước rất nhỏ, gần như giống nhau mỗi lần.', 'A pipette takes up and lets out a tiny amount of water, almost the same every time.'], src: 'CDC, micropipette',
            rule: ['Trong game, mỗi giọt nhỏ bằng vài lần chạm.', 'In this game each drop is worth a few taps.'] },
    };
    // Experiments: say compares with something a child knows ("giống như", never "là"), act is the one thing to do, got is what the bench shows.
    var CHAPTERS = [['Làm quen', 'First tools'], ['Nóng và lạnh', 'Hot and cold'], ['Nhìn kỹ, tách riêng', 'Look closer, set apart'], ['Đột biến', 'Mutations']];
    var TRIALS = {
        lens: { say: ['Kính hiển vi giống như nhiều kính lúp xếp nối nhau.', 'A microscope is like several magnifying glasses in a row.'], act: ['Lắp kính rồi bấm ×40.', 'Set it up, then press ×40.'], got: ['Thấy ngay con to, con nhỏ. Thước bên dưới dài 500 µm, tức nửa milimét.', 'Now you see who is big and who is small. The bar is 500 µm, half a millimetre.'] },
        drop: { say: ['Pipet giống như ống hút, nhưng hút bằng nút bấm, không bao giờ bằng miệng: giữ nước lại rồi nhả ra từng chút.', 'A pipette is like a straw, but worked by a button and never by mouth: it holds water and lets it out bit by bit.'], act: ['Lắp pipet rồi nhìn giọt rơi.', 'Set it up and watch it drip.'], got: ['Mỗi giọt gần như bằng nhau, nên lần nào cũng cho ăn gần như nhau.', 'Each drop is almost the same, so each feeding is too.'] },
        warm: { say: ['Nhiệt độ với sinh vật giống như nước tắm: có một khoảng vừa nhất. Lạnh quá hay nóng quá thì đều lớn chậm.', 'Heat is to living things like bath water: one range is just right. Too cold or too hot, and they grow slowly.'], act: ['Kéo nhiệt độ tới khi tảo lục có viền xanh.', 'Slide the heat until green algae get a green edge.'], got: ['Tảo lục lớn nhanh nhất ở khoảng 25–28 °C. Mức hợp nhất gọi là nhiệt độ tối ưu.', 'Green algae grow fastest at about 25–28 °C. The best heat is called the optimum.'] },
        both: { say: ['Mỗi loài hợp một khoảng riêng, giống như người thích phòng mát, người thích phòng ấm.', 'Each species has its own range, like people who prefer a cool or a warm room.'], act: ['Tìm mức làm cả tảo lục và trùng giày có viền xanh.', 'Find a heat that gives both algae and paramecia a green edge.'], got: ['Trong game, hai khoảng gặp nhau ở 28 °C. Nóng hơn nữa thì tảo lục lớn chậm lại, còn trùng giày vẫn lớn nhanh.', 'In this game the two ranges meet at 28 °C. A little hotter, algae slow down while paramecia still grow fast.'] },
        closer: { say: ['Tăng nấc kính giống như phóng to bản đồ: rõ hơn, nhưng thấy ít chỗ hơn.', 'More power is like zooming in on a map: clearer, but you see less of it.'], act: ['Mở nấc ×400 rồi so vi khuẩn với tảo lục.', 'Open ×400 and compare bacteria with green algae.'], got: ['Vi khuẩn dài khoảng 3 µm, nhỏ hơn tảo lục vài lần.', 'Bacteria are about 3 µm long, a few times smaller than green algae.'] },
        sink: { say: ['Giống như cát và bụi trong cốc nước: cát to lắng trước. Máy quay làm việc đó nhanh hơn, gọi là ly tâm.', 'It is like sand and dust in a glass: the sand sinks first. Spinning makes it faster, and is called centrifuging.'], act: ['Lắp máy rồi quay tách tảo lục.', 'Set it up and spin the algae out.'], got: ['Con to xuống trước, rồi tới tảo lục và chuỗi vi khuẩn lam. Vi khuẩn nhỏ hơn nên phần lớn còn trong nước.', 'The big ones go down first, then algae and chains of cyanobacteria. Smaller bacteria mostly stay in the water.'] },
        flash: { say: ['Bộ gen giống như một cuốn sách công thức. Tia UV làm hỏng vài chữ. Tế bào sửa lại được nhiều chỗ; chỗ nào thành chữ khác thì gọi là đột biến.', 'A genome is like a recipe book. UV spoils a few letters. The cell repairs many of them; one that ends up as another letter is called a mutation.'], act: ['Lắp đèn rồi chiếu ít một lần.', 'Set it up and give one short flash.'], got: ['Có thêm một đột biến, và phần lớn các đàn vẫn sống.', 'One more mutation, and most groups live on.'] },
        more: { say: ['Đổi một chữ, sách thường vẫn đọc được. Hỏng quá nhiều trang thì không dùng được nữa.', 'Change one letter and the book still reads. Spoil too many pages and it is of no use.'], act: ['Chiếu nhiều một lần, rồi so số đàn mất với lần trước.', 'Give one long flash and compare the losses.'], got: ['Nhiều đột biến hơn, nhưng mất nhiều đàn hơn hẳn.', 'More mutations, but far more groups are lost.'] },
    };
    var RANKS = [['Thư gửi Hội', 'Letter to the Society'], ['Bài báo', 'Article'], ['Bài được chọn lên bìa', 'Cover story']];
    var SIZE_NOTE = {
        phage: ['khoảng 0,2 µm (200 nm). Kính hiển vi quang học thường không thấy rõ hình, phải dùng kính hiển vi điện tử.', 'about 0.2 µm (200 nm). An ordinary light microscope cannot show its shape; it takes an electron microscope.'],
        cyano: ['mỗi tế bào khoảng 4–6 µm, chuỗi dài hơn nhiều', 'each cell about 4–6 µm, the chain much longer'],
        bacteria: ['khoảng 2–4 µm', 'about 2–4 µm'],
        amoeba: ['khoảng 500 µm khi đang bò', 'about 500 µm when crawling'],
        rotifer: ['350–400 µm khi duỗi thẳng', '350–400 µm when stretched out'],
        tardigrade: ['khoảng 125 µm khi mới nở, 240 µm khi trưởng thành', 'about 125 µm when hatched, 240 µm as an adult'],
    };
    root.PondText = { CHAPTERS: CHAPTERS, TRIALS: TRIALS, LAB: LAB, NOTES: NOTES, PAPERS: PAPERS, RANKS: RANKS, BREED: BREED, SIZE_NOTE: SIZE_NOTE, HOW: HOW, HISTORY: HISTORY, TASKS: TASKS, HOME_TASKS: HOME_TASKS, ODDS_NOTE: ODDS_NOTE, SPECIES: SPECIES, GENERAL: GENERAL, HABITATS: HABITATS, ENVS: ENVS };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.PondText;
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * Giọt Nước Ao · names and facts. Every fact has its source in docs/nghiep-vu/74-pond-drop.md; facts
 * are shown only on the pause, welcome-back and result screens, never while playing.
 * Vietnamese first, English second: T() from shell.js picks one.
 */
(function (root) {
    'use strict';
    var SPECIES = {
        bacteria: { name: ['Vi khuẩn', 'Bacteria'], latin: 'Bacteria', role: ['Phân huỷ lá mục', 'Breaks down dead leaves'],
            fact: ['Trong phòng thí nghiệm, vi khuẩn E. coli có thể nhân đôi sau khoảng 20 phút. Ngoài tự nhiên chúng thường chậm hơn nhiều.', 'In the lab, E. coli bacteria can double in about 20 minutes. In nature they are usually much slower.'],
            trait: ['Màng sinh học', 'Biofilm'], traitFact: ['Vi khuẩn có thể dính vào nhau trong lớp chất nhầy tự tạo, gọi là màng sinh học. Mảng bám trên răng là một ví dụ.', 'Bacteria can stick together in a slime they make themselves, called a biofilm. Plaque on teeth is one example.'] },
        algae: { name: ['Tảo lục', 'Green algae'], latin: 'Chlamydomonas', role: ['Quang hợp nhờ ánh sáng', 'Lives on sunlight'],
            fact: ['Tảo lục Chlamydomonas chỉ có một tế bào và bơi bằng hai roi, trông giống người bơi ếch.', 'The green alga Chlamydomonas is a single cell that swims with two flagella, much like a breaststroke.'],
            trait: ['Sống thành cụm', 'Living in clusters'], traitFact: ['Trong một thí nghiệm công bố năm 2019, 2 trong 5 quần thể tảo đơn bào sống cùng trùng giày săn mồi đã tiến hoá thành dạng nhiều tế bào đơn giản sau khoảng 750 thế hệ.', 'In an experiment published in 2019, 2 of 5 single-celled algae populations living with a hunting ciliate evolved simple many-celled forms after about 750 generations.'] },
        paramecium: { name: ['Trùng giày', 'Paramecium'], latin: 'Paramecium', role: ['Lọc ăn vi khuẩn', 'Filters bacteria'],
            fact: ['Trùng giày thuộc nhóm trùng cỏ. Nó chỉ là một tế bào nhưng có hàng nghìn lông bơi, và không bào co bóp bơm nước thừa ra ngoài.', 'A paramecium is one cell with thousands of cilia. Its contractile vacuoles pump extra water out.'],
            trait: ['Rãnh miệng', 'Oral groove'], traitFact: ['Lông bơi quanh rãnh miệng của trùng giày tạo ra dòng nước, cuốn thức ăn vào tế bào.', 'Cilia along the oral groove of a paramecium make a current that sweeps food into the cell.'] },
        cyano: { name: ['Vi khuẩn lam', 'Cyanobacteria'], latin: 'Anabaena', role: ['Quang hợp thành chuỗi', 'Chains that live on sunlight'],
            fact: ['Vi khuẩn lam cổ đại quang hợp và thải ra oxy. Nhờ chúng, oxy bắt đầu tích tụ trong khí quyển Trái Đất khoảng 2,4 tỷ năm trước.', 'Ancient cyanobacteria released oxygen as they lived on sunlight. Thanks to them, oxygen began to build up in the air about 2.4 billion years ago.'],
            trait: ['Tế bào dị hình', 'Heterocysts'], traitFact: ['Khi nước thiếu đạm, chuỗi Anabaena tạo ra vài tế bào dị hình để lấy nitơ từ không khí. Nông dân trồng lúa dùng bèo hoa dâu có vi khuẩn lam sống bên trong làm phân xanh.', 'When water is short of nitrogen compounds, an Anabaena chain grows a few heterocysts that take nitrogen from the air. Rice farmers use Azolla ferns, which house such cyanobacteria, as green manure.'] },
        phage: { name: ['Thể thực khuẩn', 'Bacteriophage'], latin: 'Virus T4', role: ['Virus lây vào vi khuẩn', 'A virus of bacteria'],
            fact: ['Thể thực khuẩn là virus lây nhiễm vi khuẩn. Nó không phải là tế bào và chỉ nhân lên được khi ở bên trong vi khuẩn.', 'A bacteriophage is a virus that infects bacteria. It is not a cell and can only multiply inside a bacterium.'],
            trait: ['Sợi đuôi nhận chủ', 'Tail fibres'], traitFact: ['Sợi đuôi của thể thực khuẩn T4 nhận ra bề mặt của vi khuẩn chủ. Mỗi loại thường chỉ lây được cho một số chủng vi khuẩn.', 'The tail fibres of phage T4 recognise the surface of its host. Each kind can usually infect only certain strains of bacteria.'] },
        euglena: { name: ['Trùng roi xanh', 'Euglena'], latin: 'Euglena', role: ['Vừa quang hợp vừa hút chất hữu cơ', 'Sunlight and dissolved food'],
            fact: ['Trùng roi xanh quang hợp khi có ánh sáng. Khi tối, nhiều loài sống được bằng chất hữu cơ hoà tan trong nước.', 'Euglena lives on sunlight when there is light. In the dark, many species can live on organic matter dissolved in water.'],
            trait: ['Điểm mắt', 'Eyespot'], traitFact: ['Điểm mắt màu đỏ của trùng roi che bớt ánh sáng cho phần cảm nhận sáng ở gần gốc roi. Nhờ vậy nó tìm được hướng có ánh sáng.', 'The red eyespot of Euglena shades the light sensor near the base of its flagellum. That is how it finds where the light is.'] },
        amoeba: { name: ['Amip', 'Amoeba'], latin: 'Amoeba proteus', role: ['Bọc lấy trùng giày', 'Wraps around paramecia'],
            fact: ['Amip lớn Amoeba proteus bọc lấy con mồi rồi tiêu hoá bên trong tế bào. Thực đơn của nó có vi khuẩn, trùng roi nhỏ và trùng giày.', 'The large Amoeba proteus wraps around its prey and digests it inside the cell. It eats bacteria, small flagellates and ciliates.'],
            trait: ['Chân giả', 'Pseudopods'], traitFact: ['Amip không có hình dạng cố định. Nó dồn chất bên trong tế bào thành chân giả để bò đi và bắt mồi.', 'An amoeba has no fixed shape. It pushes the inside of its cell out into pseudopods to crawl and to catch food.'] },
        rotifer: { name: ['Luân trùng', 'Rotifer'], latin: 'Rotifera', role: ['Hút tảo lục', 'Sweeps in algae'],
            fact: ['Luân trùng là động vật có nhiều tế bào, dù phần lớn chỉ dài dưới nửa milimét. Có trùng đơn bào còn to hơn chúng.', 'Rotifers are true many-celled animals, though most are under half a millimetre long. Some single cells are bigger.'],
            trait: ['Vành lông', 'Corona'], traitFact: ['Lông trên đầu luân trùng đập nối tiếp nhau nên trông như bánh xe đang quay. Thật ra không có bộ phận nào quay cả.', 'The cilia on the head of a rotifer beat one after another, so they look like turning wheels. In fact nothing turns.'] },
        didinium: { name: ['Didinium', 'Didinium'], latin: 'Didinium nasutum', role: ['Săn trùng giày', 'Hunts paramecia'],
            fact: ['Didinium săn được trùng giày to hơn chính nó. Năm 1934, nhà sinh học G. F. Gause nuôi hai loài này cùng nhau để nghiên cứu số thợ săn và con mồi tăng giảm ra sao.', 'Didinium can catch paramecia bigger than itself. In 1934 the biologist G. F. Gause raised the two together to study how hunters and prey rise and fall.'],
            trait: ['Sợi bắt mồi', 'Toxicysts'], traitFact: ['Didinium phóng những sợi cực nhỏ từ mõm để giữ và làm tê liệt con mồi. Khi hết mồi, nó có thể kết bào nang để chờ.', 'Didinium shoots tiny threads from its snout to hold and stun its prey. When food runs out it can turn into a cyst and wait.'] },
        tardigrade: { name: ['Gấu nước', 'Water bear'], latin: 'Tardigrada', role: ['Săn luân trùng', 'Hunts rotifers'],
            fact: ['Gấu nước có tám chân và thường dài dưới một milimét. Nhiều loài hút chất trong tế bào rêu và tảo, còn Milnesium săn cả luân trùng.', 'Water bears have eight legs and are usually under a millimetre long. Many suck the juice of moss and algae cells, while Milnesium hunts rotifers.'],
            trait: ['Ngủ khô', 'Dry sleep'], traitFact: ['Khi môi trường khô dần, nhiều loài gấu nước co lại, mất gần hết nước và gần như ngừng mọi hoạt động sống. Có nước trở lại, chúng có thể tỉnh dậy.', 'As their home dries out, many water bears curl up, lose nearly all their water and almost stop living processes. When water returns they can wake up.'] },
    };
    var GENERAL = [
        ['Đột biến xảy ra ngẫu nhiên, không theo ý sinh vật. Ở E. coli, trung bình khoảng 1.000 lần sao chép bộ gen mới có một đột biến.', 'Mutations happen at random, not because a living thing wants them. In E. coli there is about one for every 1,000 copies of the genome.'],
        ['Chọn lọc tự nhiên không tạo ra đột biến. Môi trường chỉ khiến những cá thể hợp với nó sống sót và sinh sôi nhiều hơn.', 'Natural selection does not make mutations. The environment only lets those that suit it survive and multiply more.'],
        ['Khi sinh vật đơn bào ăn vi khuẩn, một phần dưỡng chất được trả lại vào nước cho sinh vật khác dùng. Các nhà khoa học gọi đường đi này là vòng vi sinh vật.', 'When single-celled grazers eat bacteria, part of the nutrients goes back into the water for others to use. Scientists call this pathway the microbial loop.'],
        ['Tính trung bình, chỉ khoảng một phần mười năng lượng ở một bậc thức ăn lên được bậc kế tiếp. Vì vậy một bậc thợ săn cần nhiều con mồi mới đủ ăn.', 'On average only about a tenth of the energy at one feeding level reaches the next. That is why a level of hunters needs a lot of prey.'],
        ['Năm 2021, các nhà khoa học công bố đã làm sống lại một con luân trùng nằm trong đất đóng băng ở Siberia khoảng 24.000 năm.', 'In 2021 scientists reported reviving a rotifer that had been frozen in Siberian soil for about 24,000 years.'],
    ];
    var HABITATS = {
        pond: { name: ['Ao sen', 'Lotus pond'], text: ['Nước yên, loài nào cũng sống được', 'Calm water, a home for all'] },
        paddy: { name: ['Ruộng lúa', 'Rice paddy'], text: ['Vi khuẩn lam ×2,5 · tảo lục ×1,5', 'Cyanobacteria ×2.5 · green algae ×1.5'] },
        puddle: { name: ['Vũng mưa', 'Rain puddle'], text: ['Trùng roi xanh ×2,5 · tảo lục ×2', 'Euglena ×2.5 · green algae ×2'] },
        moss: { name: ['Rêu ẩm', 'Wet moss'], text: ['Gấu nước ×2,5 · luân trùng ×2', 'Water bears ×2.5 · rotifers ×2'] },
        lake: { name: ['Hồ lớn', 'Big lake'], text: ['Thể thực khuẩn ×2,5 · vi khuẩn ×2 · trùng giày ×1,5', 'Phages ×2.5 · bacteria ×2 · paramecia ×1.5'] },
    };
    var ENVS = {
        sun: { name: ['Nắng', 'Sunlight'], who: ['Quang hợp', 'Sun-lovers'] },
        leaf: { name: ['Lá mục', 'Dead leaves'], who: ['Vi khuẩn', 'Bacteria'] },
        air: { name: ['Nhiều oxy', 'Oxygen'], who: ['Thợ săn', 'Big hunters'] },
    };
    // The odds in core.js are far kinder than nature: said on every pause card and in the notebook.
    var ODDS_NOTE = ['Trong game, đột biến có lợi được tăng lên cho dễ chơi. Ngoài đời, phần lớn đột biến là trung tính hoặc có hại, đột biến có lợi rất hiếm.', 'In this game helpful mutations are made more common so that it is fun to play. In nature most mutations are neutral or harmful, and helpful ones are very rare.'];
    root.PondText = { ODDS_NOTE: ODDS_NOTE, SPECIES: SPECIES, GENERAL: GENERAL, HABITATS: HABITATS, ENVS: ENVS };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.PondText;
})(typeof window !== 'undefined' ? window : globalThis);

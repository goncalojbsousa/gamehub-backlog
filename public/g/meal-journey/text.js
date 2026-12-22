/** Chip Theo Chân Bữa Cơm · names and facts, [Vietnamese, English]. Every fact has its source in docs/nghiep-vu/86b-nguon-meal-journey.md. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.MealText = make(); })(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    var NAME = ['Chip Theo Chân Bữa Cơm', 'Chip and the Meal’s Journey'];
    /** What each kind is called at each step. */
    var KINDS = {
        starch: { name: ['Tinh bột', 'Starch'], steps: [['tinh bột', 'starch'], ['đường maltose', 'maltose'], ['đường glucose', 'glucose']] },
        protein: { name: ['Protein', 'Protein'], steps: [['protein', 'protein'], ['peptide', 'peptides'], ['peptide ngắn', 'short peptides'], ['amino acid', 'amino acids']] },
        fat: { name: ['Chất béo', 'Fat'], steps: [['giọt mỡ to', 'a big fat drop'], ['giọt mỡ nhỏ li ti', 'tiny fat droplets'], ['acid béo', 'fatty acids']] },
        fibre: { name: ['Chất xơ', 'Fibre'], steps: [['chất xơ', 'fibre'], ['acid béo chuỗi ngắn', 'short-chain fatty acids']] },
        vitamin: { name: ['Vitamin, nước', 'Vitamins, water'], steps: [['vitamin và nước', 'vitamins and water']] },
    };
    var ZONES = { mouth: ['Miệng', 'Mouth'], gullet: ['Thực quản', 'Oesophagus'], stomach: ['Dạ dày', 'Stomach'], duodenum: ['Đầu ruột non', 'Start of the small intestine'], small: ['Ruột non', 'Small intestine'], large: ['Ruột già', 'Large intestine'] };
    /** job: one line on the card. fact, how, size: the three pages of the notebook. */
    var HELPERS = {
        teeth: { name: ['Răng và lưỡi', 'Teeth and tongue'], short: ['Răng', 'Teeth'], job: ['Nhai nhỏ mọi món', 'Chew every dish'],
            fact: ['Răng cắt, xé, nghiền; lưỡi đảo thức ăn cho thấm nước bọt. Đây là tiêu hoá cơ học: thức ăn nhỏ đi nhưng chưa đổi thành chất khác.', 'Teeth cut, tear and grind; the tongue mixes food with saliva. This is mechanical digestion: pieces get smaller but do not turn into something else.'],
            how: ['Miếng nhỏ có nhiều mặt ngoài hơn, nên enzyme chạm vào được nhiều chỗ hơn.', 'Smaller pieces have more surface, so enzymes can reach more of the food.'],
            size: ['Nuốt xong, thực quản đẩy miếng thức ăn đặc xuống dạ dày trong khoảng 10 giây.', 'Once swallowed, a solid bite is pushed down to the stomach in about 10 seconds.'] },
        amylase: { name: ['Amylase', 'Amylase'], short: ['Amylase', 'Amylase'], job: ['Cắt tinh bột thành maltose', 'Cuts starch into maltose'],
            fact: ['Amylase trong nước bọt cắt một phần tinh bột chín thành đường maltose. Vì vậy nhai cơm lâu sẽ thấy hơi ngọt.', 'Amylase in saliva cuts part of cooked starch into maltose, a sugar. That is why rice tastes a little sweet when chewed for long.'],
            how: ['Acid dạ dày dần làm amylase nước bọt ngừng hoạt động. Xuống đầu ruột non, amylase của tuyến tuỵ cắt tiếp phần tinh bột còn lại.', 'Stomach acid gradually stops the amylase of saliva. In the small intestine, amylase from the pancreas cuts the starch that is left.'],
            size: ['Mỗi enzyme chỉ hợp với một số chất nhất định: amylase cắt tinh bột, không cắt protein hay chất béo.', 'Each enzyme suits only certain substances: amylase cuts starch, not protein or fat.'] },
        brush: { name: ['Enzyme thành ruột', 'Lining enzymes'], short: ['Thành ruột', 'Lining'], job: ['Cắt lần cuối: ra glucose, amino acid', 'Last cut: glucose, amino acids'],
            fact: ['Trên bề mặt tế bào ruột non có sẵn enzyme. Maltase cắt maltose thành hai phân tử glucose, peptidase cắt các peptide ngắn.', 'The cells lining the small intestine carry enzymes on their surface. Maltase cuts maltose into two glucose; peptidases cut short peptides.'],
            how: ['Lactase cũng nằm ở đây, cắt đường của sữa. Ở nhiều người, lactase giảm dần khi lớn lên.', 'Lactase, which cuts the sugar of milk, sits here too. In many people there is less of it as they grow up.'],
            size: ['Enzyme nằm trên các vi nhung mao, những sợi nhỏ li ti trên mặt tế bào ruột. Chúng dày như lông bàn chải.', 'The enzymes sit on microvilli, tiny threads on the surface of each lining cell, packed like the hairs of a brush.'] },
        villi: { name: ['Lông ruột', 'Villi'], short: ['Lông ruột', 'Villi'], job: ['Hấp thụ chất đã cắt xong', 'Take in what is fully cut'],
            fact: ['Lông ruột là những nếp nhỏ hình ngón tay phủ mặt trong ruột non. Phần lớn chất dinh dưỡng được hấp thụ ở đây.', 'Villi are tiny finger-shaped folds covering the inside of the small intestine. Most nutrients are absorbed here.'],
            how: ['Glucose và amino acid vào máu trong mao mạch. Phần lớn chất béo vào mạch bạch huyết trước, rồi mới tới máu.', 'Glucose and amino acids go into the blood in tiny vessels. Most fat goes into the lymph first, and reaches the blood later.'],
            size: ['Nếp gấp, lông ruột và vi nhung mao làm mặt trong ruột non rộng khoảng 30 m², nhỏ hơn nửa sân cầu lông một chút.', 'Folds, villi and microvilli give the small intestine about 30 m² of inner surface, a little less than half a badminton court.'] },
        pepsin: { name: ['Dạ dày và pepsin', 'Stomach and pepsin'], short: ['Pepsin', 'Pepsin'], job: ['Cắt protein thành peptide', 'Cuts protein into peptides'],
            fact: ['Dạ dày co bóp, trộn thức ăn với dịch vị có acid và pepsin. Pepsin bắt đầu cắt protein thành những đoạn ngắn hơn.', 'The stomach squeezes and mixes food with acid and pepsin. Pepsin starts cutting protein into shorter pieces.'],
            how: ['Lớp chất nhầy có bicarbonate phủ mặt trong, nên bình thường acid và pepsin không làm hại dạ dày.', 'A layer of mucus with bicarbonate covers the inside, so acid and pepsin normally do not harm the stomach.'],
            size: ['Pepsin làm việc tốt nhất ở nơi rất acid, pH khoảng 1,5–2, và gần như ngừng khi pH lên trên 6.', 'Pepsin works best where it is very acidic, around pH 1.5–2, and almost stops above pH 6.'] },
        trypsin: { name: ['Trypsin của tuyến tuỵ', 'Trypsin of the pancreas'], short: ['Trypsin', 'Trypsin'], job: ['Cắt protein và peptide ngắn thêm', 'Cuts protein and peptides shorter'],
            fact: ['Tuyến tuỵ tiết dịch tuỵ vào đầu ruột non. Trong đó có trypsin cắt protein, amylase cắt tinh bột và lipase cắt chất béo.', 'The pancreas sends its juice to the start of the small intestine. It holds trypsin for protein, amylase for starch and lipase for fat.'],
            how: ['Dịch tuỵ có bicarbonate, làm bớt acid từ dạ dày xuống. Nhờ vậy enzyme ở ruột non làm việc được.', 'Pancreatic juice has bicarbonate, which neutralises the acid from the stomach so that enzymes in the intestine can work.'],
            size: ['Tuyến tuỵ tiết trypsin ở dạng chưa hoạt động. Tới ruột non, một enzyme trên thành ruột mới bật nó lên.', 'The pancreas releases trypsin in a form that is switched off. An enzyme on the lining of the small intestine switches it on.'] },
        bile: { name: ['Gan, túi mật và dịch mật', 'Liver, gallbladder and bile'], short: ['Mật', 'Bile'], job: ['Chia giọt mỡ to thành giọt nhỏ', 'Breaks big fat drops into tiny ones'],
            fact: ['Gan tạo ra dịch mật, túi mật giữ mật giữa các bữa ăn. Mật chia giọt mỡ to thành nhiều giọt nhỏ li ti.', 'The liver makes bile and the gallbladder keeps it between meals. Bile breaks big drops of fat into many tiny droplets.'],
            how: ['Muối mật không phải enzyme. Nó không cắt chất béo, mà giúp lipase có nhiều chỗ để cắt hơn.', 'Bile salts are not enzymes. They do not cut fat; they give lipase much more surface to work on.'],
            size: ['Một giọt mỡ chia thành 1.000 giọt nhỏ bằng nhau thì tổng mặt ngoài tăng gấp 10 lần.', 'Split one drop of fat into 1,000 equal droplets and its total surface grows 10 times.'] },
        lipase: { name: ['Lipase', 'Lipase'], short: ['Lipase', 'Lipase'], job: ['Cắt giọt mỡ nhỏ ra acid béo', 'Cuts tiny fat droplets into fatty acids'],
            fact: ['Lipase của tuyến tuỵ cắt chất béo thành acid béo và monoglyceride, đủ nhỏ để tế bào ruột nhận vào.', 'Lipase from the pancreas cuts fat into fatty acids and monoglycerides, small enough for the lining cells to take in.'],
            how: ['Lipase chỉ cắt được ở mặt ngoài giọt mỡ. Giọt càng nhỏ thì mặt ngoài càng nhiều, cắt càng nhanh.', 'Lipase works only on the surface of a fat drop. The smaller the drops, the more surface, the faster the work.'],
            size: ['Vào trong tế bào ruột, các mảnh được ghép lại thành chất béo rồi đi vào mạch bạch huyết.', 'Inside the lining cells the parts are joined into fat again and sent into the lymph.'] },
        bacteria: { name: ['Vi khuẩn có lợi', 'Helpful bacteria'], short: ['Vi khuẩn', 'Bacteria'], job: ['Lên men chất xơ ở ruột già', 'Ferment fibre in the large intestine'],
            fact: ['Enzyme của người không cắt được chất xơ. Vi khuẩn ở ruột già lên men một phần chất xơ, tạo ra acid béo chuỗi ngắn.', 'Human enzymes can not cut fibre. Bacteria in the large intestine ferment part of it and make short-chain fatty acids.'],
            how: ['Bifidobacterium adolescentis tạo ra acetate. Faecalibacterium prausnitzii dùng acetate đó và tạo ra butyrate, nguồn năng lượng cho tế bào ruột già.', 'Bifidobacterium adolescentis makes acetate. Faecalibacterium prausnitzii uses it and makes butyrate, a source of energy for the cells of the large intestine.'],
            size: ['Vi khuẩn ở ruột già còn tạo ra vitamin K.', 'Bacteria in the large intestine also make vitamin K.'] },
        muscle: { name: ['Cơ thành ống', 'Muscle of the wall'], short: ['Cơ', 'Muscle'], job: ['Đẩy và trộn, cho thức ăn đi tiếp', 'Push and mix, keep food moving'],
            fact: ['Cơ ở thành ống co bóp thành từng đợt sóng, đẩy thức ăn đi tới. Đó là nhu động.', 'Muscle in the wall squeezes in waves that push food along. This is called peristalsis.'],
            how: ['Thức ăn thường ở dạ dày khoảng 2–5 giờ, ở ruột non khoảng 2–6 giờ, ở ruột già khoảng 10–59 giờ. Mỗi người mỗi khác.', 'Food usually spends about 2–5 hours in the stomach, 2–6 in the small intestine and 10–59 in the large one. Everyone is different.'],
            size: ['Thực quản dài khoảng 25 cm. Ruột non của người lớn khoảng 3–5 m, ruột già khoảng 1,5 m.', 'The oesophagus is about 25 cm long. An adult’s small intestine is about 3–5 m, the large one about 1.5 m.'] },
    };
    var DISHES = {
        rice: ['Cơm', 'Rice'], fish: ['Cá kho', 'Braised fish'], greens: ['Rau muống', 'Greens'], peanut: ['Đậu phộng', 'Peanuts'],
        noodle: ['Bánh phở', 'Rice noodles'], chicken: ['Thịt gà', 'Chicken'], herbs: ['Rau thơm', 'Herbs'], broth: ['Nước dùng', 'Broth'],
        baguette: ['Bánh mì', 'Bread'], egg: ['Trứng', 'Egg'], carrot: ['Cà rốt', 'Carrot'], avocado: ['Quả bơ', 'Avocado'],
        stickyrice: ['Xôi', 'Sticky rice'], mungbean: ['Đậu xanh', 'Mung beans'], sesame: ['Muối vừng', 'Sesame'], orange: ['Quả cam', 'Orange'],
        chungcake: ['Bánh chưng', 'Chung cake'], giolua: ['Giò lụa', 'Pork roll'], bamboo: ['Canh măng', 'Bamboo soup'], nem: ['Nem rán', 'Spring rolls'],
    };
    var MEALS = {
        home: { name: ['Cơm nhà', 'Home meal'], task: ['Hấp thụ 30 phần protein', 'Take in 30 pieces of protein'] },
        pho: { name: ['Phở gà', 'Chicken pho'], task: ['Hấp thụ 60 phần tinh bột', 'Take in 60 pieces of starch'] },
        bread: { name: ['Bánh mì trứng', 'Bread and egg'], task: ['Hấp thụ 45 phần chất béo', 'Take in 45 pieces of fat'] },
        sticky: { name: ['Xôi đậu xanh', 'Sticky rice'], task: ['Cho vi khuẩn lên men 45 phần chất xơ', 'Let bacteria ferment 45 pieces of fibre'] },
        tet: { name: ['Mâm Tết', 'Tet feast'], task: ['Hấp thụ mỗi nhóm 25 phần', 'Take in 25 pieces of every kind'] },
    };
    var TASKS = {
        bites: ['Chạm vào món ăn, gắp 5 miếng', 'Tap a dish: eat 5 bites'], absorb: ['Đưa 10 phần vào cơ thể qua lông ruột', 'Bring 10 pieces into the body'],
        amylase: ['Nâng amylase lên bậc 5', 'Bring amylase to level 5'], pepsin: ['Đánh thức dạ dày, cắt 8 phần protein', 'Wake the stomach, cut 8 pieces of protein'],
        right: ['Nhỏ enzyme đúng chỗ 8 lần', 'Drop the right enzyme 8 times'], sticks: ['Lắp đũa tự gắp', 'Get the auto chopsticks'],
        fat: ['Hấp thụ 8 phần chất béo', 'Take in 8 pieces of fat'], stretch: ['Xem ống tiêu hoá khi duỗi thẳng', 'See the whole way stretched out'],
        fibre: ['Cho vi khuẩn lên men 10 phần chất xơ', 'Let bacteria ferment 10 pieces of fibre'], balance: ['Giữ đủ năm nhóm chất 45 giây, tính cộng dồn', 'Keep all five kinds for 45 seconds in all'],
        awake: ['Đánh thức đủ mười trợ thủ', 'Wake all ten helpers'], skilled: ['Đưa 8 trợ thủ lên bậc 25', 'Bring 8 helpers to level 25'],
    };
    var HOW = {
        bites: ['Chạm vào đĩa cơm hoặc món nào cũng được', 'Tap the rice, or any other dish'], absorb: ['Gắp thêm cơm, rồi nhìn chúng tới ruột non', 'Eat more rice and watch it reach the small intestine'],
        amylase: ['Bấm nút vàng ở thẻ Amylase', 'Press the yellow button on the Amylase card'], pepsin: ['Có pepsin rồi thì ăn món nhiều protein', 'Once you have pepsin, eat a dish with protein'],
        right: ['Lọ nào sáng lên thì chạm: ở đó có chất nó cắt được', 'Tap a dropper when it lights up: it has something to cut'], sticks: ['Đũa tự gắp nằm trên cùng', 'The chopsticks are at the top'],
        fat: ['Cần mật trước, rồi lipase', 'Bile first, then lipase'], stretch: ['Chạm nút thước ở góc', 'Tap the ruler button in the corner'],
        fibre: ['Ăn thêm món rau', 'Eat more of the vegetable dish'], balance: ['Đổi món để cả năm cánh hoa đều sáng', 'Change dishes until all five petals light up'],
        awake: ['Đánh thức trợ thủ còn ngủ', 'Wake the helper that still sleeps'], meal: ['Chọn món có nhiều chất đang cần', 'Pick the dish with most of what is needed'], skilled: ['Trợ thủ này gần tới bậc 25 nhất', 'This one is closest to level 25'],
    };
    /** Still screens only. */
    var FACTS = [
        ['Thức ăn không đi qua gan, túi mật hay tuyến tuỵ. Các cơ quan này đưa dịch của mình vào ruột non.', 'Food never passes through the liver, gallbladder or pancreas. They send their juices into the small intestine.'],
        ['Ruột non hấp thụ phần lớn nước. Ruột già hút tiếp phần còn lại.', 'The small intestine takes in most of the water. The large intestine takes in more of what is left.'],
        ['Khi acid từ dạ dày xuống tới ruột non, ruột tiết hormone secretin. Secretin báo tuyến tuỵ tiết dịch có bicarbonate.', 'When acid from the stomach reaches the small intestine, the intestine releases the hormone secretin. It tells the pancreas to send juice with bicarbonate.'],
        ['Tiêu hoá cơ học làm thức ăn nhỏ đi. Tiêu hoá hoá học nhờ enzyme, đổi thức ăn thành những chất đơn giản hơn.', 'Mechanical digestion makes food smaller. Chemical digestion uses enzymes to turn food into simpler substances.'],
        ['Không món nào có đủ mọi chất, nên bữa ăn thường gồm nhiều món khác nhau.', 'No single dish has everything, so a meal usually has several different dishes.'],
    ];
    var HISTORY = {
        1833: { who: 'Anselme Payen, Jean-François Persoz', what: ['Tách được diastase từ mạch nha, enzyme đầu tiên được tìm ra. Diastase cắt tinh bột, cùng nhóm việc với amylase.', 'Separated diastase from malt, the first enzyme ever found. It cuts starch, the same kind of work as amylase.'] },
        1836: { who: 'Theodor Schwann', what: ['Tìm ra pepsin, chất trong dịch vị giúp tiêu hoá protein, và đặt tên cho nó.', 'Found and named pepsin, the substance in stomach juice that digests protein.'] },
        1849: { who: 'Claude Bernard', what: ['Báo cáo rằng dịch tuỵ chia nhỏ chất béo rồi tách thành acid béo và glycerine.', 'Reported that pancreatic juice breaks up fat, then splits it into fatty acid and glycerine.'] },
        1899: { who: 'Henry Tissier', what: ['Tìm thấy một vi khuẩn hình chữ Y ở trẻ bú mẹ. Ngày nay chi này tên là Bifidobacterium.', 'Found a Y-shaped bacterium in breast-fed babies. Its genus is now called Bifidobacterium.'] },
        1902: { who: 'William Bayliss, Ernest Starling', what: ['Tìm ra secretin, chất ruột non tiết vào máu để báo tuyến tuỵ làm việc. Đó là hormone đầu tiên được tìm ra.', 'Found secretin, which the small intestine releases into the blood to call the pancreas to work: the first hormone found.'] },
    };
    /** One sentence, one action, a result at once. */
    var LABS = {
        ph: { name: ['Pepsin thích nơi nào?', 'Where does pepsin work?'], like: ['Enzyme giống như chiếc kéo chỉ mở được ở đúng chỗ, và chỉ cắt đúng loại chất của nó. Kéo thanh pH để tìm chỗ của pepsin.', 'An enzyme is like scissors that open only in the right place and cut only one kind of thing. Drag the pH to find where pepsin works.'],
            got: ['Pepsin làm việc tốt nhất ở pH 1,5–2, như trong dạ dày. Trên pH 6, như ở ruột non, nó gần như ngừng.', 'Pepsin works best at pH 1.5–2, as in the stomach. Above pH 6, as in the small intestine, it almost stops.'] },
        drops: { name: ['Mật giúp lipase thế nào?', 'How does bile help lipase?'], like: ['Giống như nước rửa bát chia lớp mỡ thành giọt nhỏ. Bấm nhỏ mật ba lần.', 'Like dish soap breaking up a layer of fat. Drop bile three times.'],
            got: ['Vẫn chừng ấy mỡ, nhưng mặt ngoài rộng gấp 10. Lipase có nhiều chỗ để cắt hơn hẳn.', 'The same amount of fat, but 10 times the surface. Lipase has far more room to work.'] },
        folds: { name: ['Vì sao ruột có nhiều nếp?', 'Why so many folds?'], like: ['Giống như khăn bông có nhiều sợi thì thấm nước nhanh hơn. Kéo để thêm lông ruột.', 'Like a towel with many loops drying you faster. Drag to add villi.'],
            got: ['Cùng một đoạn ruột, thêm nếp thì thêm chỗ cho chất dinh dưỡng đi vào cơ thể.', 'In the same length of intestine, more folds give nutrients more places to enter the body.'] },
    };
    /** One line at a time while following a piece of food. {0} is what it is now. */
    var STORY = {
        gullet: ['Nuốt! Cơ thực quản đẩy {0} đi xuống', 'Gulp! The oesophagus pushes the {0} down'],
        stomach: ['Dạ dày trộn {0} với dịch vị', 'The stomach mixes the {0} with its juice'],
        duodenum: ['Tới ruột non: mật và dịch tuỵ đổ vào đây', 'The small intestine: bile and pancreatic juice arrive here'],
        small: ['Lông ruột đang chờ những phần đã cắt xong', 'Villi are waiting for pieces that are fully cut'],
        large: ['Chưa được hấp thụ, {0} đi tiếp xuống ruột già', 'Not absorbed, the {0} moves on to the large intestine'],
        cut: ['{1}: ra {0}', '{1}: now it is {0}'], blood: ['Lông ruột đưa {0} vào máu', 'Villi pass the {0} into the blood'], lymph: ['Lông ruột đưa {0} vào bạch huyết', 'Villi pass the {0} into the lymph'], colon: ['Ruột già nhận {0}', 'The large intestine takes in {0}'], out: ['Phần còn lại ra khỏi cơ thể', 'What is left leaves the body'],
    };
    /** Tapping an organ: what it does, in one line. */
    var ORGANS = {
        mouth: ['Miệng: răng nghiền nhỏ, amylase bắt đầu cắt tinh bột', 'Mouth: teeth grind, amylase starts on starch'], stomach: ['Dạ dày: co bóp, pepsin cắt protein trong acid', 'Stomach: squeezes; pepsin cuts protein in acid'],
        bile: ['Gan tạo mật, túi mật giữ mật để chia nhỏ chất béo', 'The liver makes bile, the gallbladder keeps it'], pancreas: ['Tuyến tuỵ: tiết trypsin, amylase và lipase', 'Pancreas: sends trypsin, amylase and lipase'],
        small: ['Ruột non: cắt lần cuối và hấp thụ qua lông ruột', 'Small intestine: the last cuts, then villi absorb'], large: ['Ruột già: hút thêm nước, vi khuẩn lên men chất xơ', 'Large intestine: takes in water, bacteria ferment fibre'],
    };
    var LABELS = { gullet: ZONES.gullet, liver: ['Gan', 'Liver'], stomach: ZONES.stomach, pancreas: ['Tuyến tuỵ', 'Pancreas'], small: ZONES.small, large: ['Ruột già', 'Large int.'] };
    var SIMPLE = ['Hình vẽ và luật chơi đã đơn giản hoá, chờ tiến sĩ xác nhận. Game là kiến thức phổ thông, không phải lời khuyên y tế.', 'Pictures and rules are simplified and await an expert’s review. This is general knowledge, not medical advice.'];
    /** What the rules leave out; shown at the end of the notebook. */
    var LEFT_OUT = [
        ['Tuyến tuỵ còn vài enzyme cắt protein khác. Game chỉ vẽ trypsin.', 'The pancreas has a few more enzymes for protein. The game draws only trypsin.'],
        ['Mật giúp lipase cắt nhanh hơn nhiều, không phải cổng bắt buộc như trong game.', 'Bile makes lipase much faster; it is not a gate that must be passed, as it is in the game.'],
        ['Ruột non cũng nhận peptide rất ngắn rồi cắt nốt bên trong tế bào.', 'The small intestine also takes in very short peptides and finishes them inside its cells.'],
        ['Hình nhỏ trên mỗi món cho biết món đó có chất gì là chính, không phải khẩu phần thật.', 'The little pictures on a dish show what it is mostly made of, not real portions.'],
    ];
    return { LEFT_OUT: LEFT_OUT, NAME: NAME, KINDS: KINDS, ZONES: ZONES, HELPERS: HELPERS, DISHES: DISHES, MEALS: MEALS, TASKS: TASKS, HOW: HOW, FACTS: FACTS, HISTORY: HISTORY, LABS: LABS, STORY: STORY, ORGANS: ORGANS, LABELS: LABELS, SIMPLE: SIMPLE };
});

/** Chip run-and-gun · every word, Vietnamese then English (sources: docs/nghiep-vu/93b-chip-runner-sources.md). */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Khám Phá Cơ Thể', 'Chip Explores the Body'],
        HELLO: ['Chip thu nhỏ, chạy và nhảy qua sáu cơ quan, bắn kháng thể vào vi khuẩn và virus.', 'Chip has shrunk! Run and jump through six organs and shoot antibodies at bacteria and viruses.'],
        SHORT: ['Ống bắn và khiên là tưởng tượng. Game là kiến thức phổ thông, không phải lời khuyên y tế.', 'The launcher and the shield are make-believe. This is general knowledge, not medical advice.'],
        FINE: ['Game đơn giản hoá: Chip thu nhỏ, ống bắn và khiên là tưởng tượng; vi khuẩn, virus và tế bào thật không có mặt, cỡ và tốc độ không theo tỉ lệ. Virus thật nhỏ hơn vi khuẩn rất nhiều. Game là kiến thức phổ thông, không phải lời khuyên y tế.', 'The game simplifies: a tiny Chip, the launcher and the shield are make-believe; real bacteria, viruses and cells have no faces, and sizes and speeds are not to scale. Real viruses are far smaller than bacteria. This is general knowledge, not medical advice.'],
        ORGANS: {
            lungs: { name: ['Phổi', 'Lungs'], sys: ['Hệ hô hấp', 'Respiratory system'], fact: ['Lớp nhầy trong đường thở giữ bụi và vi khuẩn lại. Những sợi lông mao li ti quét lớp nhầy đó ngược lên phía họng.', 'Mucus in the airways traps dust and germs. Tiny hairs called cilia sweep that mucus back up towards the throat.'], game: ['Trong game: dải lông mao đẩy Chip chạy nhanh hơn, phế nang nảy như đệm nhún.', 'In the game: cilia push Chip along, and air sacs bounce like a trampoline.'] },
            stomach: { name: ['Dạ dày và ruột', 'Stomach and gut'], sys: ['Hệ tiêu hoá', 'Digestive system'], fact: ['Nếp gấp, nhung mao và vi nhung mao làm diện tích hấp thu của ruột non rộng thêm hơn 600 lần.', 'Folds, villi and microvilli make the absorbing surface of the small intestine more than 600 times larger.'], game: ['Trong game: hồ màu vàng xanh là axit dạ dày, đừng để rơi xuống.', 'In the game: the yellow-green pools are stomach acid. Do not fall in.'] },
            kidneys: { name: ['Thận', 'Kidneys'], sys: ['Hệ tiết niệu', 'Urinary system'], fact: ['Mỗi quả thận có khoảng một triệu đơn vị lọc. Một ngày hai quả lọc khoảng 140 lít máu, chỉ 1 đến 2 lít thành nước tiểu.', 'Each kidney has about a million filtering units. In a day they filter about 140 litres of blood, and only 1 to 2 litres become urine.'], game: ['Trong game: dòng chảy dưới chân đẩy Chip đi nhanh hơn.', 'In the game: the stream under Chip’s feet carries it along.'] },
            liver: { name: ['Gan', 'Liver'], sys: ['Hệ gan mật', 'Liver and bile'], fact: ['Gan có đại thực bào riêng, tên là tế bào Kupffer. Chúng đón vi khuẩn đi từ ruột tới theo tĩnh mạch cửa.', 'The liver has its own macrophages, called Kupffer cells. They meet bacteria that arrive from the gut through the portal vein.'], game: ['Trong game: hồ màu xanh lá là dịch mật.', 'In the game: the green pools are bile.'] },
            heart: { name: ['Tim và mạch', 'Heart and vessels'], sys: ['Hệ tuần hoàn', 'Circulatory system'], fact: ['Hồng cầu trưởng thành không có nhân, nên có thêm chỗ chở oxy. Mỗi hồng cầu rộng khoảng 7 đến 8 micromet và sống chừng bốn tháng.', 'Grown red cells have no nucleus, which leaves more room to carry oxygen. Each is about 7 to 8 micrometres wide and lives for about four months.'], game: ['Trong game: hồng cầu là bệ nhảy, lên xuống theo nhịp tim.', 'In the game: red cells are platforms that rise and fall with the heartbeat.'] },
            brain: { name: ['Não', 'Brain'], sys: ['Hệ thần kinh', 'Nervous system'], fact: ['Tế bào ở thành mạch máu của não nối với nhau rất kín. Phần lớn chất phải đi qua cổng riêng mới vào được não.', 'The cells that line the brain’s blood vessels are joined very tightly. Most substances need a special gate to get in.'], game: ['Trong game: bệ sáng lên theo tín hiệu thần kinh rồi tắt.', 'In the game: some platforms light up with a nerve signal, then fade.'] },
        },
        GERMS: {
            pneumo: { name: ['Phế cầu', 'Pneumococcus'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Streptococcus pneumoniae. Hình cầu, hay đi từng đôi, bên ngoài có lớp vỏ trơn.', 'Streptococcus pneumoniae. Round cells, often in pairs, inside a slippery capsule.'] },
            flu: { name: ['Virus cúm', 'Influenza virus'], kind: ['Virus', 'Virus'], text: ['Trên vỏ có hai loại protein, viết tắt là H và N. Tên như H1N1 lấy từ đó.', 'Its surface carries two proteins, H and N for short. Names such as H1N1 come from them.'] },
            hpylori: { name: ['H. pylori', 'H. pylori'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Helicobacter pylori. Thân xoắn, sống được trong dạ dày vì biết làm vùng quanh mình bớt chua.', 'Helicobacter pylori. A spiral that can live in the stomach by making the space around it less acid.'] },
            salmonella: { name: ['Salmonella', 'Salmonella'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Một nguyên nhân thường gặp của ngộ độc thức ăn. Rửa tay và nấu chín kỹ giúp phòng tránh.', 'A common cause of food poisoning. Washing hands and cooking food well help to avoid it.'] },
            ecoli: { name: ['E. coli', 'E. coli'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Escherichia coli. Một số chủng bám được vào đường tiết niệu bằng những sợi lông rất nhỏ.', 'Escherichia coli. Some strains hold on to the urinary tract with very fine hairs.'] },
            proteus: { name: ['Proteus mirabilis', 'Proteus mirabilis'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Hay di chuyển thành từng đàn. Nó làm nước tiểu bớt chua, nên khoáng chất dễ kết lại thành sỏi.', 'It likes to move in swarms. It makes urine less acid, so minerals settle into stones more easily.'] },
            hbv: { name: ['Virus viêm gan B', 'Hepatitis B virus'], kind: ['Virus', 'Virus'], text: ['Rộng khoảng 42 nanomet: xếp chừng 24 nghìn hạt mới dài 1 milimet.', 'About 42 nanometres wide: some 24 thousand of them in a row make 1 millimetre.'] },
            klebsiella: { name: ['Klebsiella pneumoniae', 'Klebsiella pneumoniae'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Mặc lớp vỏ đường rất dày, giúp nó lẩn tránh hệ miễn dịch. Có thể gặp ở gan, nhất là tại Đông Á và Đông Nam Á.', 'It wears a very thick sugar capsule that helps it hide from the immune system. It can turn up in the liver, mostly in East and Southeast Asia.'] },
            staph: { name: ['Tụ cầu vàng', 'Golden staph'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Staphylococcus aureus. Hình cầu, dính nhau như chùm nho.', 'Staphylococcus aureus. Round cells that stay together like grapes.'] },
            dengue: { name: ['Virus sốt xuất huyết Dengue', 'Dengue virus'], kind: ['Virus', 'Virus'], text: ['Lây qua muỗi vằn. Đậy kín chum vại và đổ bỏ nước đọng là cách phòng rất tốt.', 'Spread by Aedes mosquitoes. Covering water jars and emptying standing water is a very good way to prevent it.'] },
            meningo: { name: ['Não mô cầu', 'Meningococcus'], kind: ['Vi khuẩn', 'Bacterium'], text: ['Neisseria meningitidis. Hình cầu, đi từng đôi. Nhiều người khỏe mạnh mang nó trong họng mà không bị bệnh.', 'Neisseria meningitidis. Round cells in pairs. Many healthy people carry it in the throat without being ill.'] },
            jev: { name: ['Virus viêm não Nhật Bản', 'Japanese encephalitis virus'], kind: ['Virus', 'Virus'], text: ['Lây qua muỗi Culex ở vùng đồng ruộng. Đã có vắc xin an toàn và hiệu quả.', 'Spread by Culex mosquitoes, often near rice fields. Safe and effective vaccines exist.'] },
        },
        TEAM: {
            igg: { name: ['Kháng thể IgG', 'IgG antibody'], text: ['Protein hình chữ Y, loại chính trong máu và dịch quanh tế bào. Trong game: bắn nhanh, một tia.', 'A Y-shaped protein, the main kind in blood and the fluid around cells. In the game: one quick shot.'] },
            iga: { name: ['Kháng thể IgA', 'IgA antibody'], text: ['Hay đi thành đôi, có nhiều trong lớp nhầy của ruột và đường thở. Trong game: hai tia một lúc.', 'Often comes in twos, and is common in the mucus of the gut and airways. In the game: two shots at once.'] },
            igm: { name: ['Kháng thể IgM', 'IgM antibody'], text: ['Năm chữ Y ghép lại, là loại kháng thể ra đầu tiên khi gặp mầm bệnh mới. Trong game: năm tia toả ra.', 'Five Ys joined together, the first kind made when a new germ appears. In the game: five shots that spread.'] },
            plasma: { name: ['Tương bào', 'Plasma cell'], text: ['Tế bào B sau khi trưởng thành, chuyên làm kháng thể. Trong game: chạm vào để nhận kháng thể mới.', 'A grown-up B cell that makes antibodies. In the game: touch one to get a new kind.'] },
            neu: { name: ['Bạch cầu trung tính', 'Neutrophil'], text: ['Tung được tấm lưới bằng DNA để giữ vi khuẩn, được mô tả lần đầu năm 2004. Trong game: chạy theo và tung lưới giúp Chip.', 'It can cast a net made of DNA that holds bacteria, first described in 2004. In the game: it runs along and throws its net.'] },
            mac: { name: ['Đại thực bào', 'Macrophage'], text: ['Bạch cầu to, ăn vi khuẩn và dọn tế bào già. Trong game: chạy theo và ăn những con lại gần.', 'A big white cell that eats germs and clears old cells. In the game: it runs along and eats what comes close.'] },
        },
        HISTORY: [
            ['1881', ['Pasteur và Sternberg, mỗi người một nơi, cùng tìm ra phế cầu.', 'Pasteur and Sternberg, working apart, both find the pneumococcus.']],
            ['1882', ['Metchnikoff thấy tế bào của ấu trùng sao biển kéo tới vây quanh một chiếc gai nhỏ, và nghĩ ra ý tưởng về tế bào ăn vi khuẩn.', 'Metchnikoff sees cells of a starfish larva gather around a small thorn, and gets the idea of cells that eat microbes.']],
            ['1982', ['Marshall và Warren nuôi được H. pylori.', 'Marshall and Warren grow H. pylori in the lab.']],
            ['2004', ['Nhóm của Brinkmann và Zychlinsky mô tả tấm lưới DNA của bạch cầu trung tính.', 'The group of Brinkmann and Zychlinsky describes the DNA nets of neutrophils.']],
        ],
        GIFT: { igm: ['IgM: năm tia toả ra!', 'IgM: five shots spread out!'], iga: ['IgA: hai tia một lúc!', 'IgA: two shots at once!'], neu: ['Bạch cầu trung tính chạy cùng!', 'A neutrophil runs along!'], mac: ['Đại thực bào chạy cùng!', 'A macrophage runs along!'], glu: ['Glucose: thêm một tim', 'Glucose: one more heart'] },
        TIPS: {
            touch: ['Giữ ◀ ▶ để chạy. Kháng thể tự bắn khi thấy vi khuẩn', 'Hold ◀ ▶ to run. Antibodies fire by themselves when a germ is near'],
            keys: ['A D hoặc ← → để chạy, giữ J để bắn', 'A D or ← → to run, hold J to shoot'],
            jump: ['Nhảy, rồi nhảy thêm một lần nữa trên không!', 'Jump, then jump once more in the air!'],
            shield: ['Giữ khiên để đỡ bong bóng, nó sẽ bật ngược lại', 'Hold the shield: bubbles bounce back'],
            gift: ['Chạm vào tương bào để nhận kháng thể mới', 'Touch a plasma cell to get a new antibody'],
            boss: ['Đợi cả đàn rung lên thì né, rồi bắn trả', 'When the crowd shakes, dodge. Then shoot back'],
            fall: ['Rơi thì mất một tim, Chip quay lại ngay', 'A fall costs one heart, and Chip comes right back'],
        },
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RunnerText = X;
})(this);

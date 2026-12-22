/** Chip Hoà Cùng Nhịp Đập · names, facts and lines, [Vietnamese, English]. Sources: docs/nghiep-vu/87-heart-beat.md, section 5. */
(function (root) {
    'use strict';
    var PARTS = {
        lung: { name: ['Phổi', 'Lungs'], role: ['Nạp O₂, thải CO₂', 'Loads O₂, lets CO₂ out'],
            fact: ['Hai lá phổi của người lớn có khoảng 480 triệu phế nang, là những túi khí tí hon. O₂ đi qua thành phế nang vào máu.', 'An adult’s two lungs hold about 480 million alveoli, tiny air sacs. O₂ passes through their walls into the blood.'],
            many: ['Không khí đi qua mũi, họng, thanh quản, khí quản, phế quản rồi mới tới phế nang. Mũi làm ấm, làm ẩm và lọc bớt bụi.', 'Air goes through the nose, throat, larynx, trachea and bronchi before it reaches the alveoli. The nose warms, moistens and cleans it.'],
            trait: ['Thành phế nang mỏng', 'Thin alveolar walls'], traitFact: ['Thành phế nang và thành mao mạch rất mỏng và nằm sát nhau, nên O₂ và CO₂ khuếch tán qua nhanh.', 'The walls of alveoli and capillaries are very thin and lie side by side, so O₂ and CO₂ diffuse across quickly.'] },
        cell: { name: ['Hồng cầu', 'Red cells'], role: ['Chở O₂ tới cơ quan', 'Carry O₂ to the organs'],
            fact: ['Hồng cầu sống khoảng 120 ngày. Tuỷ xương làm ra hơn 2 triệu hồng cầu mới mỗi giây.', 'A red cell lives about 120 days. Bone marrow makes more than 2 million new ones every second.'],
            many: ['Mỗi hồng cầu có khoảng 300 triệu phân tử hemoglobin. Mỗi phân tử gắn được tối đa bốn phân tử O₂.', 'Each red cell holds about 300 million hemoglobin molecules. Each one can bind up to four O₂ molecules.'],
            trait: ['Hình đĩa lõm hai mặt', 'A disc, dimpled on both sides'], traitFact: ['Hồng cầu trưởng thành ở người không có nhân. Hình đĩa lõm hai mặt giúp O₂ ra vào nhanh.', 'A mature human red cell has no nucleus. Its dimpled disc shape helps O₂ get in and out quickly.'] },
        pump: { name: ['Tim', 'Heart'], role: ['Đẩy máu đi khắp nơi', 'Pushes blood everywhere'],
            fact: ['Tim có bốn ngăn. Nửa phải đẩy máu lên phổi, nửa trái đẩy máu đi khắp cơ thể.', 'The heart has four chambers. The right side sends blood to the lungs, the left side to the whole body.'],
            many: ['Người tập luyện sức bền đều đặn thường có tim đẩy được nhiều máu hơn mỗi nhịp, nên lúc nghỉ tim đập chậm hơn.', 'In people who train endurance regularly, the heart usually moves more blood per beat, so it beats more slowly at rest.'],
            trait: ['Van tim một chiều', 'One-way valves'], traitFact: ['Các van tim chỉ mở theo một chiều, giữ cho máu không chảy ngược.', 'Heart valves open one way only and keep blood from flowing back.'] },
        brain: { name: ['Não', 'Brain'], role: ['Lúc nào cũng cần O₂', 'Needs O₂ all the time'],
            fact: ['Não chỉ nặng khoảng 2% cơ thể nhưng dùng khoảng 20% lượng O₂ khi nghỉ.', 'The brain is only about 2% of the body’s weight but uses about 20% of its O₂ at rest.'],
            many: ['Theo bảng số liệu của người lớn khoẻ mạnh, não nhận 750 ml máu mỗi phút, cả khi nghỉ lẫn khi vận động hết sức.', 'In a table for healthy adults, the brain gets 750 ml of blood a minute, both at rest and at full effort.'],
            trait: ['Tự điều chỉnh mạch máu', 'Tunes its own vessels'], traitFact: ['Mạch máu trong não tự co lại hoặc giãn ra, giúp lượng máu tới não bớt thay đổi khi huyết áp đổi.', 'Blood vessels in the brain narrow or widen by themselves, which softens changes in its flow when blood pressure changes.'] },
        gut: { name: ['Ruột', 'Gut'], role: ['Bận nhất khi nghỉ', 'Busiest at rest'],
            fact: ['Khi nghỉ, các cơ quan tiêu hoá nhận khoảng 1,4 lít máu mỗi phút. Khi vận động hết sức còn khoảng 0,6 lít.', 'At rest the digestive organs get about 1.4 litres of blood a minute. At full effort it is about 0.6 litres.'],
            many: ['Máu ở ruột nhận chất dinh dưỡng rồi đi qua gan trước khi về tim.', 'Blood in the gut picks up nutrients and passes through the liver before it returns to the heart.'],
            trait: ['Lông ruột', 'Villi'], traitFact: ['Trong mỗi lông ruột ở ruột non có mạng mao mạch. Nhiều chất dinh dưỡng vào máu ở đó.', 'Every villus of the small intestine has a net of capillaries. Many nutrients enter the blood there.'] },
        muscle: { name: ['Cơ bắp', 'Muscles'], role: ['Cần gấp 10 khi đá bóng', 'Needs 10 times more in football'],
            fact: ['Khi vận động hết sức, máu tới cơ bắp có thể tăng từ 1,2 lít lên 12,5 lít mỗi phút, khoảng 10 lần.', 'At full effort, blood flow to the muscles can rise from 1.2 to 12.5 litres a minute, about 10 times.'],
            many: ['Tập luyện sức bền làm cơ bắp có thêm mao mạch.', 'Endurance training gives muscles more capillaries.'],
            trait: ['Myoglobin', 'Myoglobin'], traitFact: ['Cơ bắp có myoglobin, một chất đạm giữ sẵn một ít O₂ cho lúc cần.', 'Muscles have myoglobin, a protein that keeps a little O₂ ready for when it is needed.'] },
        skin: { name: ['Da', 'Skin'], role: ['Toả nhiệt khi vận động', 'Sheds heat when you move'],
            fact: ['Khi vận động, mạch máu dưới da giãn ra. Máu ấm chảy tới da nhiều hơn và toả bớt nhiệt.', 'When you exercise, blood vessels in the skin widen. More warm blood reaches the skin and gives off heat.'],
            many: ['Mặt đỏ lên khi chạy là vì có nhiều máu chảy gần bề mặt da hơn.', 'Your face goes red when you run because more blood flows near the skin’s surface.'],
            trait: ['Mạch dưới da giãn ra', 'Vessels that widen'], traitFact: ['Trời lạnh thì mạch máu dưới da co lại để giữ nhiệt. Trời nóng thì giãn ra.', 'In the cold, blood vessels in the skin narrow to keep heat in. In the heat they widen.'] },
        kidney: { name: ['Thận', 'Kidneys'], role: ['Nhận nhiều máu để lọc', 'Gets lots of blood to filter'],
            fact: ['Khi nghỉ, hai quả thận nhận khoảng một phần năm lượng máu tim đẩy đi. Phần lớn là để lọc máu, không phải vì thận cần nhiều O₂.', 'At rest the two kidneys get about one fifth of the blood the heart pumps. Most of it is there to be filtered, not because kidneys need much O₂.'],
            many: ['Khi máu thiếu O₂ lâu ngày, ví dụ sống trên núi cao, thận tiết erythropoietin để tuỷ xương làm thêm hồng cầu.', 'When blood is short of O₂ for a long time, as when living high in the mountains, kidneys release erythropoietin so the marrow makes more red cells.'],
            trait: ['Cầu thận', 'Glomeruli'], traitFact: ['Mỗi quả thận có khoảng một triệu nephron. Máu được lọc ở những búi mao mạch gọi là cầu thận.', 'Each kidney has about one million nephrons. Blood is filtered in tufts of capillaries called glomeruli.'] },
        coronary: { name: ['Cơ tim', 'Heart muscle'], role: ['Tim cũng cần O₂', 'The heart needs O₂ too'],
            fact: ['Cơ tim không lấy O₂ từ máu chảy trong các ngăn tim là chính. Nó có động mạch riêng, gọi là động mạch vành.', 'Heart muscle does not mainly use the blood inside its chambers. It has arteries of its own, the coronary arteries.'],
            many: ['Khi vận động hết sức, máu tới cơ tim tăng khoảng ba lần, từ 250 lên 750 ml mỗi phút.', 'At full effort, blood flow to the heart muscle rises about three times, from 250 to 750 ml a minute.'],
            trait: ['Động mạch vành', 'Coronary arteries'], traitFact: ['Động mạch vành tách ra từ gốc động mạch chủ và ôm quanh tim như vành mũ.', 'Coronary arteries branch off at the root of the aorta and wrap the heart like a crown.'] },
    };
    var EXTRA = {
        white: { name: ['Bạch cầu', 'White cells'], fact: ['Bạch cầu bảo vệ cơ thể. Đại thực bào, một loại tế bào bạch cầu ở lách, gan và tuỷ xương, dọn hồng cầu già và giữ lại sắt để dùng lại.', 'White cells protect the body. Macrophages, white cells in the spleen, liver and bone marrow, clear old red cells and save the iron for reuse.'], how: ['Đưa một hồng cầu già về lách', 'Bring an old red cell to the spleen'] },
        platelet: { name: ['Tiểu cầu', 'Platelets'], fact: ['Tiểu cầu là những mảnh tế bào rất nhỏ. Chúng dính lại với nhau để giúp máu đông.', 'Platelets are very small pieces of cells. They stick together to help blood clot.'], how: ['Đi hết một vòng cùng Bé Hồng', 'Go all the way round with Ruby'] },
        plasma: { name: ['Huyết tương', 'Plasma'], fact: ['Huyết tương là phần lỏng của máu, phần lớn là nước. Nó mang các tế bào máu, chất dinh dưỡng và phần lớn CO₂.', 'Plasma is the liquid part of blood, mostly water. It carries blood cells, nutrients and most of the CO₂.'], how: ['Nâng Hồng cầu lên cấp 6', 'Raise Red cells to level 6'] },
        medulla: { name: ['Hành não', 'Medulla'], fact: ['Hành não ở đáy não tự điều hoà nhịp thở và nhịp tim. Tim có bộ phận tự phát nhịp, hành não chỉ làm nó nhanh hay chậm lại.', 'The medulla at the base of the brain adjusts breathing and heart rate by itself. The heart makes its own beat; the medulla only speeds it up or slows it down.'], how: ['Mở Hành não ở mục Nâng cấp', 'Open the Medulla under Upgrades'] },
    };
    var GENERAL = [
        ['Máu người luôn màu đỏ. Máu nhiều O₂ đỏ tươi, máu ít O₂ đỏ sẫm. Mạch màu tím trong game chỉ để dễ phân biệt.', 'Human blood is always red: bright red with much O₂, dark red with little. The purple vessels in this game are only there to tell them apart.'],
        ['Bạn không cần nghĩ cũng thở được, vì hành não tự lo việc đó. Trong game bạn làm thay hành não cho vui.', 'You breathe without thinking because the medulla takes care of it. In this game you do its job for fun.'],
        ['Khi nghỉ, người lớn thở khoảng 15 lần mỗi phút. Khi vận động mạnh có thể lên 40–60 lần.', 'At rest an adult breathes about 15 times a minute. In hard exercise it can rise to 40–60.'],
        ['Khi nghỉ, tim của người từ 10 tuổi trở lên thường đập 60–100 lần mỗi phút.', 'At rest, the heart of people aged 10 and over usually beats 60–100 times a minute.'],
        ['Game chia O₂ theo lượng máu. Ngoài đời mỗi cơ quan lấy O₂ nhiều ít khác nhau: thận nhận nhiều máu nhưng dùng ít O₂.', 'This game shares O₂ by blood flow. In real life each organ takes a different amount: kidneys get much blood but use little O₂.'],
        ['Khi nghỉ, máu trở về tim vẫn còn giữ phần lớn O₂. Trong game, hồng cầu giao hết để dễ nhìn.', 'At rest, blood coming back to the heart still holds most of its O₂. In this game red cells hand over all of it, to make it easy to see.'],
        ['Khói thuốc làm hại phổi. Không khí sạch tốt cho phổi.', 'Smoke harms the lungs. Clean air is good for them.'],
    ];
    var NOTE = ['Đơn giản hoá, chờ tiến sĩ xác nhận: hình vẽ không theo tỉ lệ; nhịp tim, nhịp thở là số ước lượng để chơi, không dùng để tự đo sức khoẻ; số suất O₂ là luật của game. Đây là kiến thức phổ thông, không phải lời khuyên y tế.', 'Simplified, waiting for an expert’s check: drawings are not to scale; heart and breathing rates are estimates for play, not for checking your own health; O₂ portions are a rule of the game. This is general knowledge, not medical advice.'];
    var ACTS = { rest: ['Nghỉ', 'Rest'], walk: ['Đi nhanh', 'Brisk walk'], play: ['Đá bóng', 'Football'] };
    var ACT_SAY = {
        rest: ['Nghỉ ngơi: ruột và thận nhận nhiều máu, cơ bắp hồi sức.', 'Resting: gut and kidneys get much of the blood, muscles recover.'],
        walk: ['Đi bộ nhanh: tim và phổi làm việc nhanh hơn, cơ bắp cần nhiều O₂ hơn.', 'Walking briskly: heart and lungs speed up, muscles need more O₂.'],
        play: ['Đá bóng: cơ bắp cần O₂ gấp 10 lúc nghỉ. Thấm mệt thì nghỉ nhé.', 'Football: muscles need 10 times the O₂ they need at rest. Rest when tired.'],
    };
    var DAYS = {
        school: { name: ['Ngày đi học', 'School day'], text: ['Não làm ra gấp 2', 'Brain brings ×2'] },
        bike: { name: ['Ngày đạp xe', 'Bike day'], text: ['Cơ bắp làm ra gấp 2', 'Muscles bring ×2'] },
        feast: { name: ['Ngày sum họp', 'Family meal day'], text: ['Ruột làm ra gấp 3', 'Gut brings ×3'] },
        hill: { name: ['Ngày trên núi', 'Mountain day'], text: ['Không khí loãng, phổi nạp ít hơn. Ở lâu nhiều tuần, cơ thể có thêm hồng cầu', 'Thin air, lungs load less. After many weeks there, the body has more red cells'] },
    };
    var TASKS = {
        beat: ['Chạm vào tim để giúp tim đập', 'Tap the heart to help it beat'], brain: ['Mở 5 mạng mao mạch cho Não', 'Open 5 capillary nets for the Brain'],
        zone: ['Kéo nhịp tim và nhịp thở vào vùng xanh', 'Slide heart and breathing into the green'], gut: ['Mở 3 mạng cho Ruột, mọi nơi đủ O₂', 'Open 3 nets for the Gut, with O₂ for all'],
        old: ['Chạm hồng cầu già để đưa về lách', 'Tap old red cells to bring them to the spleen'], trip: ['Đi một vòng cùng Bé Hồng', 'Go all the way round with Ruby'],
        walk: ['Đi nhanh 20 giây, giữ hai nhịp trong vùng xanh', 'Walk 20 seconds with both dials in the green'], trait: ['Tìm hiểu một đặc điểm ở mục Nâng cấp', 'Discover one feature under Upgrades'],
        fed: ['Giữ mọi cơ quan đủ O₂ trong 90 giây', 'Keep every organ supplied for 90 seconds'], play: ['Đá bóng 30 giây, 5 mạng Cơ bắp đủ O₂', 'Play 30 seconds with 5 Muscle nets supplied'],
        traits: ['Tìm hiểu 5 đặc điểm', 'Discover 5 features'], all: ['Mở mạng cho cả sáu cơ quan', 'Open nets for all six organs'],
    };
    var DAY_TASKS = { school: ['Mở 50 mạng cho Não', 'Open 50 nets for the Brain'], bike: ['Mở 35 mạng cho Cơ bắp', 'Open 35 nets for the Muscles'], feast: ['Mở 50 mạng cho Ruột', 'Open 50 nets for the Gut'], hill: ['Nâng Phổi lên cấp 36', 'Raise the Lungs to level 36'] };
    var HOW = {
        beat: ['Chạm vào quả tim. Đúng nhịp thì được gấp đôi.', 'Tap the heart. In time with the beat counts double.'], brain: ['Bấm nút giá ở dòng đang sáng.', 'Press the price on the glowing row.'],
        zone: ['Kéo núm tròn vào khoảng màu xanh.', 'Drag the round knob into the green part.'], gut: ['Thiếu O₂ thì nâng phần đang nghẽn.', 'Short of O₂? Raise the narrowest part.'],
        old: ['Hồng cầu già có vòng sáng. Chạm vào nó.', 'The old cell has a glowing ring. Tap it.'], trip: ['Chọn ngăn mà Bé Hồng đi tới tiếp theo.', 'Choose where Ruby goes next.'],
        walk: ['Bấm Đi nhanh rồi kéo hai núm vào vùng xanh.', 'Press Brisk walk, then slide both into the green.'], trait: ['Đủ 10 thì mở được đặc điểm.', 'With 10 you can open its feature.'],
        fed: ['Phổi, hồng cầu và tim phải chở đủ cho mọi nơi.', 'Lungs, cells and heart must carry enough for all.'], play: ['Bấm Đá bóng, kéo hai núm vào vùng xanh.', 'Press Football, slide both into the green.'],
        traits: ['Mỗi phần có một đặc điểm riêng.', 'Every part has a feature of its own.'], day: ['Bấm nút giá ở dòng đang sáng.', 'Press the price on the glowing row.'], all: ['Mở mạng đầu tiên cho cơ quan đang sáng.', 'Open the first net of the glowing organ.'],
    };
    // The way of one red cell: where to go, the vessel on the way, what the cell says there.
    var TRIP = {
        lung: { name: ['Phổi', 'Lungs'], way: ['qua động mạch phổi', 'through the pulmonary artery'], say: ['Mình nhả CO₂ và nhận O₂. Đỏ tươi rồi này!', 'I drop my CO₂ and take on O₂. Bright red again!'] },
        la: { name: ['Tâm nhĩ trái', 'Left atrium'], way: ['qua tĩnh mạch phổi', 'through a pulmonary vein'], say: ['Mình mang đầy O₂ về tim, vào nửa bên trái.', 'I bring my O₂ to the heart, on the left side.'] },
        lv: { name: ['Tâm thất trái', 'Left ventricle'], way: ['qua van tim', 'through a valve'], say: ['Ngăn này có thành dày nhất, vì phải đẩy máu đi khắp cơ thể.', 'This chamber has the thickest wall: it pushes blood through the whole body.'] },
        organ: { name: ['Cơ quan', 'Organs'], way: ['qua động mạch chủ, tới mao mạch', 'through the aorta to the capillaries'], say: ['Mao mạch hẹp lắm! Mình giao O₂ ở đây.', 'Capillaries are so narrow! Here I hand over my O₂.'] },
        ra: { name: ['Tâm nhĩ phải', 'Right atrium'], way: ['qua tĩnh mạch', 'through the veins'], say: ['Hết vòng lớn. Mình về nửa bên phải của tim.', 'The big circuit is done. I am back on the heart’s right side.'] },
        rv: { name: ['Tâm thất phải', 'Right ventricle'], way: ['qua van tim', 'through a valve'], say: ['Từ đây là vòng nhỏ: tim đẩy mình lên phổi.', 'Now the small circuit: the heart sends me to the lungs.'] },
    };
    var TRIP_TEXT = { start: ['Mình là Bé Hồng. Đây là tim nhìn từ phía trước. Mình đang ở phổi và mang đầy O₂. Mình đi đâu tiếp nhỉ?', 'I am Ruby. This is the heart seen from the front. I am in the lungs with a full load of O₂. Where do I go next?'], next: ['Đi đâu tiếp nhỉ?', 'Where next?'], wrong: ['Van một chiều đóng rồi, không qua được. Thử ngăn khác nhé!', 'A one-way valve is shut, no way through. Try another door!'], far: ['Chỗ đó chưa nối với chỗ mình đang đứng. Nhìn theo mũi tên nhé!', 'That is not joined to where I am. Follow the arrows!'], done: ['Đủ hai vòng! Vòng lớn tới các cơ quan, vòng nhỏ tới phổi. Khi nghỉ, đi hết một vòng mất khoảng một phút.', 'Both circuits done! The big one to the organs, the small one to the lungs. At rest one full trip takes about a minute.'] };
    var HISTORY = {
        nafis: { year: '1242', who: 'Ibn al-Nafis', did: ['Khoảng năm 1242, viết rằng máu đi từ nửa phải của tim qua phổi rồi mới sang nửa trái.', 'Around 1242, wrote that blood goes from the right side of the heart through the lungs to the left side.'] },
        harvey: { year: '1628', who: 'William Harvey', did: ['Cho thấy máu chảy thành vòng kín, do tim đẩy đi.', 'Showed that blood runs in a closed circle, pushed by the heart.'] },
        malpighi: { year: '1661', who: 'Marcello Malpighi', did: ['Nhìn qua kính hiển vi và mô tả mao mạch, chỗ nối động mạch với tĩnh mạch.', 'Looked through a microscope and described capillaries, the link between arteries and veins.'] },
    };
    var api = { PARTS: PARTS, EXTRA: EXTRA, GENERAL: GENERAL, NOTE: NOTE, ACTS: ACTS, ACT_SAY: ACT_SAY, DAYS: DAYS, TASKS: TASKS, DAY_TASKS: DAY_TASKS, HOW: HOW, TRIP: TRIP, TRIP_TEXT: TRIP_TEXT, HISTORY: HISTORY };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BeatText = api;
})(this);

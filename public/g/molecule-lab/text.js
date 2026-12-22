/**
 * Chip Ghép Phân Tử · names and facts, [Vietnamese, English]. Every fact has a source in
 * docs/nghiep-vu/81b-nguon-khoa-hoc-ghep-phan-tu.md and waits for a chemist to confirm it.
 */
(function (root) {
    'use strict';
    var ELEMENTS = {
        H: ['Hydrogen', 'Hydrogen'], O: ['Oxygen', 'Oxygen'], C: ['Carbon', 'Carbon'], N: ['Nitrogen', 'Nitrogen'], Cl: ['Chlorine', 'Chlorine'],
    };
    /** name; fact shown in the notebook and on still cards. */
    var MOLECULES = {
        H2O: { name: ['Nước', 'Water'], fact: ['Một nguyên tử oxygen nối với hai nguyên tử hydrogen.', 'One oxygen atom joined to two hydrogen atoms.'] },
        H2: { name: ['Khí hydrogen', 'Hydrogen gas'], fact: ['Khí nhẹ nhất trong tất cả các chất khí.', 'The lightest of all gases.'] },
        O2: { name: ['Khí oxygen', 'Oxygen gas'], fact: ['Chiếm khoảng 21% thể tích không khí khô. Hai nguyên tử nối nhau bằng liên kết đôi.', 'About 21% of dry air by volume. The two atoms share a double bond.'] },
        CO2: { name: ['Carbon dioxide', 'Carbon dioxide'], fact: ['Có trong hơi thở ra và bọt nước có ga. Cây dùng nó để quang hợp.', 'In the breath you let out and in fizzy drinks. Plants use it for photosynthesis.'] },
        CH4: { name: ['Methane', 'Methane'], fact: ['Thành phần chính của khí thiên nhiên. Carbon có bốn tay nên giữ được bốn hydrogen.', 'The main part of natural gas. Carbon has four hands, so it holds four hydrogens.'] },
        HCl: { name: ['Hydrogen chloride', 'Hydrogen chloride'], fact: ['Tan trong nước thành hydrochloric acid. Dịch vị trong dạ dày có acid này.', 'Dissolved in water it becomes hydrochloric acid. The juice of your stomach has this acid.'] },
        N2: { name: ['Khí nitrogen', 'Nitrogen gas'], fact: ['Chiếm khoảng 78% thể tích không khí khô. Liên kết ba rất bền nên khí này ít phản ứng.', 'About 78% of dry air by volume. Its triple bond is very strong, so the gas seldom reacts.'] },
        NH3: { name: ['Ammonia', 'Ammonia'], fact: ['Mùi khai. Nhà máy dùng nó để làm phân đạm.', 'It has a sharp smell. Factories use it to make nitrogen fertiliser.'] },
    };
    /** name, what is seen, a fact, how it is made faster (boost), safety for those with heat, acid or base. */
    var ADULT = ['Hoá chất và lửa chỉ người lớn được dùng. Ở trường thì làm cùng thầy cô. Không làm ở nhà.', 'Chemicals and flames are for adults only. At school, work with your teacher. Do not do this at home.'];
    /** What can go wrong, said before the sentence above. */
    var BASE_RISK = ['Sodium hydroxide ăn mòn da và mắt.', 'Sodium hydroxide eats into skin and eyes.'], ACID_RISK = ['Acid có thể gây bỏng.', 'Acid can burn.'], HOT_RISK = ['Lửa và đồ vừa nung có thể gây bỏng.', 'Flames and hot glass or metal can burn.'];
    var RISK = {
        fes: ['Lưu huỳnh nóng cháy sinh ra khí độc.', 'Hot sulfur that catches fire makes a poisonous gas.'], electro: ['Khí hydrogen rất dễ cháy.', 'Hydrogen catches fire very easily.'], copper: HOT_RISK, zinc: ['Acid có thể gây bỏng, khí hydrogen rất dễ cháy.', 'Acid can burn, and hydrogen catches fire very easily.'], copperacid: ACID_RISK, lime: HOT_RISK,
        slake: ['Vôi sống gặp nước nóng dữ dội, có thể gây bỏng da và mắt.', 'Quicklime and water get violently hot and can burn skin and eyes.'], cuoh: BASE_RISK, limewater: ['Nước vôi trong hại mắt.', 'Limewater harms the eyes.'], feoh: BASE_RISK, alu: ['Cạnh lá nhôm sắc.', 'The edges of the sheet are sharp.'], ironcopper: ['Copper(II) sulfate có hại nếu nuốt phải và làm cay mắt.', 'Copper(II) sulfate is harmful if swallowed and stings the eyes.'],
    };
    var REACTIONS = {
        fes: { name: ['Sắt và lưu huỳnh', 'Iron and sulfur'], see: ['Bột sắt màu xám, lưu huỳnh màu vàng. Nung nóng thì thành chất rắn màu đen.', 'Grey iron powder and yellow sulfur. When heated they become a black solid.'],
            fact: ['Chất mới là iron(II) sulfide. Nó không còn là sắt, cũng không còn là lưu huỳnh.', 'The new substance is iron(II) sulfide. It is no longer iron, and no longer sulfur.'], boost: ['Trộn bột thật mịn', 'Mix finer powders'], why: ['Bột mịn có nhiều chỗ chạm nhau hơn.', 'Finer powders touch in more places.'] },
        electro: { name: ['Điện phân nước', 'Splitting water'], see: ['Dòng điện tách nước thành hai khí. Thể tích hydrogen gấp đôi oxygen.', 'An electric current splits water into two gases. There is twice as much hydrogen as oxygen by volume.'],
            fact: ['Đốt nóng nước chỉ làm nước bay hơi. Muốn tách phân tử nước thì phải làm đứt liên kết, ở đây nhờ dòng điện.', 'Heating water in a pot only makes steam. To split the molecule, bonds must break; here a current does it.'], boost: ['Thêm chất điện li', 'Add an electrolyte'], why: ['Nước tinh khiết dẫn điện rất kém. Phòng thí nghiệm thêm chất điện li, như acid sulfuric rất loãng, để dòng điện qua dễ hơn.', 'Pure water conducts very poorly. Laboratories add an electrolyte, such as very dilute sulfuric acid, to let the current pass.'] },
        copper: { name: ['Đồng gặp oxygen', 'Copper meets oxygen'], see: ['Lá đồng màu đỏ cam, nung nóng trong không khí thì bề mặt hoá đen.', 'An orange-red copper sheet turns black on the surface when heated in air.'],
            fact: ['Lớp đen là copper(II) oxide. Lá đồng nặng thêm vì có thêm oxygen từ không khí.', 'The black layer is copper(II) oxide. The sheet gets heavier because it takes oxygen from the air.'], boost: ['Nung nóng hơn', 'Heat it more'], why: ['Nhiệt độ cao thì phản ứng nhanh hơn.', 'Reactions go faster at a higher temperature.'] },
        zinc: { name: ['Kẽm và acid', 'Zinc and acid'], see: ['Viên kẽm sủi bọt khí hydrogen và nhỏ dần. Dung dịch không màu.', 'The zinc fizzes with hydrogen and slowly shrinks. The solution stays colourless.'],
            fact: ['Kẽm đứng trước hydrogen trong dãy hoạt động hoá học, nên đẩy được hydrogen ra khỏi dung dịch acid như HCl loãng.', 'Zinc stands before hydrogen in the reactivity series, so it pushes hydrogen out of an acid such as dilute HCl.'], boost: ['Dùng viên kẽm nhỏ hơn', 'Use smaller pieces'], why: ['Cùng khối lượng, viên nhỏ hơn có tổng diện tích bề mặt lớn hơn.', 'For the same mass, smaller pieces have more surface in total.'] },
        copperacid: { name: ['Oxide đen thành dung dịch xanh', 'Black oxide to blue solution'], see: ['Bột đen tan dần trong acid loãng ấm, dung dịch chuyển màu xanh lam.', 'The black powder dissolves in warm dilute acid and the solution turns blue.'],
            fact: ['Acid tác dụng với oxide kim loại cho ra muối và nước.', 'An acid and a metal oxide give a salt and water.'], boost: ['Đun ấm và khuấy', 'Warm and stir'], why: ['Ấm hơn và khuấy đều thì các hạt gặp nhau thường xuyên hơn.', 'Warmth and stirring make the particles meet more often.'] },
        lime: { name: ['Nung đá vôi', 'Heating limestone'], see: ['Đá vôi trắng nung rất nóng thì thành vôi sống trắng, và khí carbon dioxide bay ra.', 'White limestone, heated very strongly, becomes white quicklime and gives off carbon dioxide.'],
            fact: ['Vôi sống nhẹ hơn đá vôi ban đầu. Không có gì mất đi: phần còn lại là khí đã bay ra.', 'The quicklime is lighter than the limestone. Nothing is lost: the rest is the gas that left.'], boost: ['Đập nhỏ đá vôi', 'Break up the stone'], why: ['Viên nhỏ nóng đều nhanh hơn.', 'Small lumps heat through sooner.'] },
        alu: { name: ['Áo oxide của nhôm', 'The oxide coat of aluminium'], see: ['Bề mặt nhôm mới cắt sáng bóng, rồi mờ đi rất nhẹ trong không khí.', 'A freshly cut aluminium surface is shiny, then dulls very slightly in air.'],
            fact: ['Lớp aluminium oxide chỉ dày khoảng 2 đến 5 nanomet nhưng che kín, nên phần nhôm bên trong được bảo vệ.', 'The layer of aluminium oxide is only about 2 to 5 nanometres thick, but it seals the metal and protects it.'], boost: ['Cán thành lá mỏng', 'Roll into foil'], why: ['Lá mỏng có nhiều bề mặt gặp không khí hơn.', 'Thin foil has more surface meeting the air.'] },
        photo: { name: ['Quang hợp', 'Photosynthesis'], see: ['Lá xanh dưới ánh sáng, cây thuỷ sinh nhả những bọt khí oxygen nhỏ.', 'Green leaves in the light: the water plant gives off small bubbles of oxygen.'],
            fact: ['Cây dùng năng lượng ánh sáng để làm ra glucose. Phương trình này gộp rất nhiều bước nhỏ.', 'The plant uses the energy of light to make glucose. This equation sums up very many small steps.'], boost: ['Thêm ánh sáng', 'Give more light'], why: ['Khi đang thiếu sáng, thêm ánh sáng thì cây quang hợp nhanh hơn.', 'When light is short, more light makes photosynthesis faster.'], safe: true },
        ironcopper: { name: ['Sắt đẩy đồng', 'Iron pushes out copper'], see: ['Đinh sắt phủ một lớp đồng đỏ, màu xanh lam của dung dịch nhạt dần.', 'The iron nail gets a red coat of copper and the blue of the solution fades.'],
            fact: ['Sắt hoạt động mạnh hơn đồng nên thay chỗ đồng trong muối.', 'Iron is more reactive than copper, so it takes copper’s place in the salt.'], boost: ['Đánh sạch gỉ trên đinh', 'Clean the nail'], why: ['Sạch gỉ thì sắt chạm được vào dung dịch.', 'Without rust, the iron can touch the solution.'] },
        slake: { name: ['Tôi vôi', 'Slaking lime'], see: ['Vôi sống gặp nước thì nóng lên rất mạnh, bốc hơi, rồi nở ra thành vôi tôi trắng.', 'Quicklime meets water, gets very hot, steams, and swells into white slaked lime.'],
            fact: ['Phản ứng toả nhiệt rất mạnh. Tránh xa hố vôi đang tôi.', 'The reaction gives off a lot of heat. Stay away from a lime pit.'], boost: ['Dùng vôi xốp', 'Use porous lime'], why: ['Nước thấm vào vôi xốp nhanh hơn.', 'Water soaks into porous lime sooner.'] },
        cuoh: { name: ['Kết tủa xanh lam', 'A blue precipitate'], see: ['Hai dung dịch gặp nhau, chất rắn màu xanh lam hiện ra rồi lắng xuống.', 'Two solutions meet; a blue solid appears and settles.'],
            fact: ['Chất rắn đó là copper(II) hydroxide. Nó không tan nên tách ra khỏi nước.', 'The solid is copper(II) hydroxide. It does not dissolve, so it leaves the water.'], boost: ['Dung dịch đặc hơn', 'Stronger solutions'], why: ['Nhiều hạt hơn trong cùng thể tích nên gặp nhau nhiều hơn.', 'More particles in the same space meet more often.'] },
        limewater: { name: ['Nước vôi trong vẩn đục', 'Limewater turns cloudy'], see: ['Thổi khí carbon dioxide vào nước vôi trong, nước trong hoá đục trắng.', 'Carbon dioxide bubbles into clear limewater, which turns cloudy white.'],
            fact: ['Chất trắng là calcium carbonate, cùng chất với đá vôi. Đây là cách nhận ra khí carbon dioxide.', 'The white solid is calcium carbonate, the same substance as limestone. This is the test for carbon dioxide.'], boost: ['Bọt khí nhỏ hơn', 'Smaller bubbles'], why: ['Bọt nhỏ có nhiều bề mặt chạm nước hơn.', 'Small bubbles have more surface touching the water.'] },
        feoh: { name: ['Kết tủa nâu đỏ', 'A red-brown precipitate'], see: ['Dung dịch vàng nâu gặp dung dịch base, chất rắn nâu đỏ hiện ra.', 'A yellow-brown solution meets a base; a red-brown solid appears.'],
            fact: ['Sắt ở đây có hoá trị ba, nên giữ ba nhóm OH.', 'Iron has a valence of three here, so it holds three OH groups.'], boost: ['Dung dịch đặc hơn', 'Stronger solutions'], why: ['Nhiều hạt hơn trong cùng thể tích nên gặp nhau nhiều hơn.', 'More particles in the same space meet more often.'] },
    };
    var FORMULA_NAMES = {
        Fe: ['sắt', 'iron'], S: ['lưu huỳnh', 'sulfur'], FeS: ['iron(II) sulfide', 'iron(II) sulfide'], H2O: ['nước', 'water'], H2: ['hydrogen', 'hydrogen'], O2: ['oxygen', 'oxygen'], Cu: ['đồng', 'copper'], CuO: ['copper(II) oxide', 'copper(II) oxide'],
        Zn: ['kẽm', 'zinc'], HCl: ['hydrochloric acid', 'hydrochloric acid'], ZnCl2: ['zinc chloride', 'zinc chloride'], H2SO4: ['sulfuric acid', 'sulfuric acid'], CuSO4: ['copper(II) sulfate', 'copper(II) sulfate'], CaCO3: ['calcium carbonate', 'calcium carbonate'],
        CaO: ['vôi sống', 'quicklime'], CO2: ['carbon dioxide', 'carbon dioxide'], Al: ['nhôm', 'aluminium'], Al2O3: ['aluminium oxide', 'aluminium oxide'], C6H12O6: ['glucose', 'glucose'], FeSO4: ['iron(II) sulfate', 'iron(II) sulfate'], 'Ca(OH)2': ['calcium hydroxide', 'calcium hydroxide'],
        NaOH: ['sodium hydroxide', 'sodium hydroxide'], 'Cu(OH)2': ['copper(II) hydroxide', 'copper(II) hydroxide'], Na2SO4: ['sodium sulfate', 'sodium sulfate'], FeCl3: ['iron(III) chloride', 'iron(III) chloride'], 'Fe(OH)3': ['iron(III) hydroxide', 'iron(III) hydroxide'], NaCl: ['muối ăn', 'table salt'],
    };
    var LIQUIDS = { lemon: ['Nước chanh', 'Lemon juice'], vinegar: ['Giấm', 'Vinegar'], rain: ['Nước mưa sạch', 'Clean rain'], milk: ['Sữa', 'Milk'], water: ['Nước tinh khiết', 'Pure water'], soda: ['Nước baking soda', 'Baking soda water'], limewater: ['Nước vôi trong', 'Limewater'] };
    var METALS = { Mg: ['Magnesium', 'Magnesium'], Zn: ['Kẽm', 'Zinc'], Fe: ['Sắt', 'Iron'], Cu: ['Đồng', 'Copper'] };
    var HOMES = {
        class: { name: ['Phòng học', 'Classroom'], who: ['Sắt lưu huỳnh, điện phân, kẽm', 'Iron and sulfur, splitting water, zinc'] },
        stone: { name: ['Góc đá vôi', 'Limestone corner'], who: ['Nung vôi, tôi vôi, nước vôi trong', 'Heating, slaking, limewater'] },
        copper: { name: ['Góc đồng', 'Copper corner'], who: ['Mọi phản ứng có đồng', 'Every reaction with copper'] },
        garden: { name: ['Góc vườn', 'Garden corner'], who: ['Quang hợp, điện phân nước', 'Photosynthesis, splitting water'] },
    };
    var TASKS = {
        water: ['Ghép một phân tử nước', 'Build one water molecule'], first: ['Cân bằng phản ứng đầu tiên', 'Balance your first reaction'], stir: ['Chạm vào bình 10 lần', 'Tap the flask 10 times'], flasks: ['Có 5 bình sắt và lưu huỳnh', 'Have 5 flasks of iron and sulfur'],
        split: ['Cân bằng phản ứng tách nước', 'Balance the splitting of water'], five: ['Ghép đủ 5 chất khác nhau', 'Build 5 different substances'], ph: ['Đưa một cốc acid về pH 7', 'Bring a cup of acid to pH 7'], black: ['Có 3 bình đồng gặp oxygen', 'Have 3 flasks of copper and oxygen'],
        fed: ['Giữ mọi bình đủ nguyên liệu 40 giây', 'Keep every flask supplied for 40 seconds'], metals: ['Xếp 4 kim loại từ mạnh tới yếu', 'Rank 4 metals, strongest first'], blue: ['Có một bình dung dịch xanh lam', 'Have one flask of blue solution'],
        alu: ['Cân bằng áo oxide của nhôm', 'Balance the oxide coat of aluminium'], leaf: ['Cân bằng phương trình quang hợp', 'Balance photosynthesis'],
    };
    var HOME_TASKS = { class: ['Có 15 bình điện phân nước', 'Have 15 flasks splitting water'], stone: ['Có 15 bình nung đá vôi', 'Have 15 flasks of heated limestone'], copper: ['Có 15 bình dung dịch xanh lam', 'Have 15 flasks of blue solution'], garden: ['Có 5 bình quang hợp', 'Have 5 flasks of photosynthesis'] };
    var HOW = {
        water: ['Lấy 1 O và 2 H, rồi kéo từng H chạm vào O', 'Take 1 O and 2 H, then drag each H onto the O'], first: ['Bấm + tới khi hai đĩa cân có số nguyên tử bằng nhau', 'Press + until both pans hold the same atoms'], stir: ['Mỗi lần chạm được thêm mẫu', 'Every tap gives samples'], flasks: ['Bấm nút giá ở dòng đó để đặt thêm bình', 'Press the price to add a flask'],
        split: ['Ghép nước trước, rồi mở phản ứng này', 'Build water first, then open this one'], five: ['Nguyên tử mới có thêm khi bạn ghép được nhiều chất', 'New atoms arrive as you build more'], ph: ['Vào Thí nghiệm, thêm base tới gần rồi nhỏ từng giọt', 'In Experiments, add base, then go drop by drop'], black: ['Đồng cần oxygen từ bình điện phân nước', 'Copper needs oxygen from the water flasks'],
        fed: ['Bình nào thiếu thì đặt thêm bình cung cấp chất đó', 'If one is short, add flasks that make what it needs'], metals: ['Vào Thí nghiệm, xem ống nào sủi bọt mạnh hơn', 'In Experiments, see which tube fizzes most'], blue: ['Bình này dùng oxide đen từ bình đồng', 'It uses the black oxide from the copper flasks'], home: ['Đặt thêm bình ở dòng này', 'Add flasks in this row'],
        alu: ['Oxygen có 2 nguyên tử, oxide cần 3: tìm số chung', 'Oxygen comes in 2, the oxide needs 3: find a common number'], leaf: ['Glucose có 6 carbon: bắt đầu từ carbon', 'Glucose has 6 carbons: start with carbon'],
    };
    /** Shown only on still cards: pause, welcome back, result. */
    var FACTS = [
        ['Phản ứng hoá học không tạo thêm và không làm mất nguyên tử nào. Các nguyên tử chỉ đổi bạn nối.', 'A chemical reaction makes no new atoms and loses none. The atoms only change partners.'],
        ['Lavoisier cân các chất trước và sau phản ứng trong bình kín, và thấy tổng khối lượng không đổi.', 'Lavoisier weighed substances before and after reactions in closed vessels and found the total mass unchanged.'],
        ['Nguyên tử không có màu như trong hình. Các nhà khoa học tô màu để dễ phân biệt.', 'Atoms do not have the colours you see here. Scientists colour them to tell them apart.'],
        ['pH giảm 1 đơn vị thì nồng độ ion hydrogen tăng 10 lần.', 'When pH drops by 1, there are 10 times as many hydrogen ions in the same volume.'],
        ['Nước mưa sạch hơi chua, pH khoảng 5,6, vì có carbon dioxide tan vào.', 'Clean rain is slightly acidic, about pH 5.6, because carbon dioxide dissolves in it.'],
        ['Hệ số cho biết số phân tử. Chỉ số trong công thức cho biết số nguyên tử, và không được đổi khi cân bằng.', 'The number in front counts molecules. The small number inside a formula counts atoms, and never changes when you balance.'],
    ];
    var MODEL = ['Hình vẽ là mô hình: nguyên tử không có màu và không có tay, kích thước không theo tỉ lệ. Muối, base và oxide kim loại thật ra gồm các ion xếp cạnh nhau, không phải từng phân tử riêng. Đơn giản hoá, chờ tiến sĩ xác nhận.', 'The pictures are models: atoms have no colour and no hands, and sizes are not to scale. Salts, bases and metal oxides are really made of ions side by side, not of separate molecules. Simplified, waiting for an expert to confirm.'];
    /** Shown right beside the pictures of salts, bases and oxides. */
    var IONS = ['Mô hình: muối, base và oxide kim loại gồm các ion xếp cạnh nhau. Hình chỉ vẽ một cụm theo công thức, không phải một phân tử.', 'A model: salts, bases and metal oxides are ions side by side. The picture shows one group by its formula, not a molecule.'];
    var api = { RISK: RISK, IONS: IONS, ELEMENTS: ELEMENTS, MOLECULES: MOLECULES, REACTIONS: REACTIONS, ADULT: ADULT, FORMULA_NAMES: FORMULA_NAMES, LIQUIDS: LIQUIDS, METALS: METALS, HOMES: HOMES, TASKS: TASKS, HOME_TASKS: HOME_TASKS, HOW: HOW, FACTS: FACTS, MODEL: MODEL };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.LabText = api;
})(this);

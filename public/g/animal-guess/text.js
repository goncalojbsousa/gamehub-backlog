/** Chip Đoán Con Gì · every line, [Vietnamese, English]. Sources of each trait and fact: docs/nghiep-vu/99b-nguon-doan-con-gi.md */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Đoán Con Gì', 'Chip’s Animal Guess'],
        HELLO: ['Chip nghĩ tới một con vật có thật. Hỏi khéo để tìm ra!', 'Chip is thinking of a real animal. Ask well and find it!'],
        /** q: the question; yes, no: what is true of an animal, after its name. */
        ASK: {
            spine: { q: ['Có xương sống?', 'Has a backbone?'], yes: ['có xương sống', 'has a backbone'], no: ['không có xương sống', 'has no backbone'] },
            warm: { q: ['Tự giữ ấm cơ thể (máu nóng)?', 'Keeps its own body warm?'], yes: ['tự giữ ấm cơ thể', 'keeps its own body warm'], no: ['không tự giữ ấm cơ thể', 'does not keep its own body warm'] },
            milk: { q: ['Nuôi con bằng sữa?', 'Feeds its young with milk?'], yes: ['nuôi con bằng sữa', 'feeds its young with milk'], no: ['không nuôi con bằng sữa', 'does not make milk'] },
            feathers: { q: ['Có lông vũ?', 'Has feathers?'], yes: ['có lông vũ', 'has feathers'], no: ['không có lông vũ', 'has no feathers'] },
            fly: { q: ['Biết bay?', 'Can it fly?'], yes: ['biết bay', 'can fly'], no: ['không biết bay', 'cannot fly'] },
            hatch: { q: ['Trứng nở bên ngoài bố mẹ?', 'Eggs hatch outside the parents?'], yes: ['có trứng nở bên ngoài cơ thể bố mẹ', 'has eggs that hatch outside its parents'], no: ['không có trứng nở bên ngoài bố mẹ', 'has no eggs hatching outside its parents'] },
            gills: { q: ['Lớn rồi vẫn thở bằng mang?', 'Breathes with gills when grown?'], yes: ['thở bằng mang suốt đời', 'breathes with gills all its life'], no: ['khi lớn không thở bằng mang', 'has no gills when grown'] },
            sea: { q: ['Sống hẳn ở biển, cửa biển?', 'Lives in the sea or river mouths?'], yes: ['sống hẳn ở biển hay cửa biển', 'lives in the sea or at river mouths'], no: ['không sống hẳn ở biển', 'does not live in the sea all the time'] },
            legs6: { q: ['Có từ sáu chân trở lên?', 'Six legs or more?'], yes: ['có từ sáu chân trở lên', 'has six legs or more'], no: ['có ít hơn sáu chân (tay bạch tuộc không tính là chân)', 'has fewer than six legs (an octopus has arms, not legs)'] },
            hunts: { q: ['Khi lớn, ăn cả động vật khác?', 'Eats other animals when grown?'], yes: ['ăn cả động vật khác', 'eats other animals'], no: ['khi lớn không bắt động vật khác để ăn', 'does not catch other animals when grown'] },
            heavy: { q: ['Có thể nặng hơn 50 kg?', 'Can weigh over 50 kg?'], yes: ['có thể nặng hơn 50 kg', 'can weigh over 50 kg'], no: ['nhẹ hơn 50 kg', 'weighs less than 50 kg'] },
            tail: { q: ['Khi lớn có đuôi?', 'Has a tail when grown?'], yes: ['có đuôi', 'has a tail'], no: ['khi lớn không có đuôi', 'has no tail when grown'] },
            teeth: { q: ['Có răng?', 'Has teeth?'], yes: ['có răng', 'has teeth'], no: ['không có răng', 'has no teeth'] },
            venom: { q: ['Có nọc để cắn hoặc chích?', 'Has venom to bite or sting?'], yes: ['có nọc', 'has venom'], no: ['không có nọc để cắn hay chích', 'has no venom to bite or sting with'] },
            pupa: { q: ['Có thời kỳ làm nhộng?', 'Goes through a pupa stage?'], yes: ['có thời kỳ làm nhộng', 'goes through a pupa stage'], no: ['không có thời kỳ làm nhộng', 'has no pupa stage'] },
            fresh: { q: ['Đẻ trứng dưới nước ngọt?', 'Lays its eggs in fresh water?'], yes: ['đẻ trứng dưới nước ngọt', 'lays its eggs in fresh water'], no: ['không đẻ trứng dưới nước ngọt', 'does not lay eggs in fresh water'] },
            dad: { q: ['Bố ấp hoặc giữ trứng?', 'Does the father mind the eggs?'], yes: ['có bố ấp hoặc giữ trứng', 'has a father who minds the eggs'], no: ['không có bố ấp hay giữ trứng', 'has no father minding eggs'] },
            horns: { q: ['Có sừng?', 'Has horns?'], yes: ['có sừng', 'has horns'], no: ['không có sừng', 'has no horns'] },
        },
        KIN: { mammal: ['Thú', 'Mammals'], bird: ['Chim', 'Birds'], reptile: ['Bò sát', 'Reptiles'], amphibian: ['Lưỡng cư', 'Amphibians'], fish: ['Cá', 'Fish'], insect: ['Côn trùng', 'Insects'], spider: ['Lớp hình nhện', 'Arachnids'], crab: ['Giáp xác', 'Crustaceans'], mollusc: ['Thân mềm', 'Molluscs'] },
        /** name, scientific name, one fact. */
        WHO: {
            saola: [['Sao la', 'Saola'], 'Pseudoryx nghetinhensis', ['Chỉ sống ở dãy Trường Sơn, thuộc Việt Nam và Lào. Con đực và con cái đều có sừng.', 'Lives only in the Annamite mountains of Vietnam and Laos. Males and females both have horns.']],
            douc: [['Voọc chà vá chân nâu', 'Red-shanked douc'], 'Pygathrix nemaeus', ['Sống trên cây, khoảng tám phần mười thức ăn là lá. Đuôi dài giúp nó giữ thăng bằng.', 'Lives in trees, and about eight tenths of its food is leaves. The long tail helps it balance.']],
            pangolin: [['Tê tê Java', 'Sunda pangolin'], 'Manis javanica', ['Không có răng. Tê tê liếm kiến và mối bằng chiếc lưỡi dài và dính.', 'It has no teeth. It licks up ants and termites with a long, sticky tongue.']],
            elephant: [['Voi châu Á', 'Asian elephant'], 'Elephas maximus', ['Vòi voi không có xương, chỉ toàn cơ, vừa khoẻ vừa khéo.', 'The trunk has no bones, only muscle: strong and nimble at once.']],
            bat: [['Dơi ngựa lớn', 'Large flying fox'], 'Pteropus vampyrus', ['Là thú biết bay. Nó ăn quả, hoa và mật hoa chứ không hút máu.', 'A mammal that flies. It eats fruit, flowers and nectar, never blood.']],
            whale: [['Cá voi xanh', 'Blue whale'], 'Balaenoptera musculus', ['Là thú chứ không phải cá. Miệng không có răng mà có những tấm sừng để lọc mồi nhỏ.', 'A mammal, not a fish. Instead of teeth it has plates that sieve small prey from the water.']],
            crane: [['Sếu đầu đỏ', 'Sarus crane'], 'Antigone antigone', ['Loài chim bay cao lớn nhất: đứng thẳng có thể cao tới khoảng 1,8 m.', 'The tallest flying bird: standing up it can reach about 1.8 m.']],
            peafowl: [['Công lục', 'Green peafowl'], 'Pavo muticus', ['Chỉ chim mái ấp trứng, khoảng 26 đến 30 ngày.', 'Only the hen sits on the eggs, for about 26 to 30 days.']],
            penguin: [['Chim cánh cụt hoàng đế', 'Emperor penguin'], 'Aptenodytes forsteri', ['Chim bố giữ trứng trên bàn chân, ấp suốt khoảng hai tháng giữa mùa đông Nam Cực.', 'The father keeps the egg on his feet for about two months in the Antarctic winter.']],
            ostrich: [['Đà điểu châu Phi', 'Ostrich'], 'Struthio camelus', ['Loài chim lớn nhất thế giới. Ban ngày chim mái ấp trứng, ban đêm tới lượt chim trống.', 'The largest bird in the world. The hen sits on the eggs by day, the male by night.']],
            turtle: [['Rùa xanh', 'Green sea turtle'], 'Chelonia mydas', ['Khi lớn gần như chỉ ăn cỏ biển và tảo. Rùa mẹ lên bãi cát để đẻ trứng.', 'Adults eat almost only seagrass and algae. Mothers come ashore to lay eggs in the sand.']],
            crocodile: [['Cá sấu Xiêm', 'Siamese crocodile'], 'Crocodylus siamensis', ['Sống ở nước ngọt. Loài này đã được thả lại vào Vườn quốc gia Cát Tiên.', 'Lives in fresh water. It has been brought back to Cat Tien National Park.']],
            gecko: [['Tắc kè', 'Tokay gecko'], 'Gekko gecko', ['Cả bố lẫn mẹ cùng canh trứng cho tới khi nở.', 'Both parents guard the eggs until they hatch.']],
            cobra: [['Rắn hổ mang chúa', 'King cobra'], 'Ophiophagus hannah', ['Rắn độc dài nhất thế giới. Rắn mẹ gom lá làm tổ cho trứng.', 'The longest venomous snake. The mother gathers leaves into a nest for her eggs.']],
            newt: [['Cá cóc Tam Đảo', 'Tam Dao newt'], 'Paramesotriton deloustali', ['Là lưỡng cư chứ không phải cá, chỉ có ở Việt Nam. Người ta phát hiện nó trên núi Tam Đảo.', 'An amphibian, not a fish, found only in Vietnam. It was first described from Tam Dao mountain.']],
            frog: [['Ếch đồng', 'Rugose frog'], 'Hoplobatrachus rugulosus', ['Lúc nhỏ là nòng nọc có đuôi và thở bằng mang. Lớn lên đuôi biến mất.', 'It starts as a tadpole with a tail and gills. As it grows, the tail disappears.']],
            seahorse: [['Cá ngựa đen', 'Spotted seahorse'], 'Hippocampus kuda', ['Không răng, không dạ dày. Cá bố mang trứng trong túi cho tới lúc con chui ra.', 'No teeth and no stomach. The father carries the eggs in a pouch until the young come out.']],
            whaleshark: [['Cá mập voi', 'Whale shark'], 'Rhincodon typus', ['Loài cá lớn nhất. Trứng nở ngay trong bụng mẹ, rồi cá con mới ra ngoài.', 'The largest fish. Its eggs hatch inside the mother before the young swim out.']],
            clownfish: [['Cá hề', 'Clownfish'], 'Amphiprion ocellaris', ['Cá bố canh trứng và quạt nước cho trứng, khoảng 6 đến 10 ngày.', 'The father guards the eggs and fans them with water for about 6 to 10 days.']],
            bee: [['Ong mật châu Á', 'Asian honey bee'], 'Apis cerana', ['Ong thợ hút mật và lấy phấn hoa. Chúng làm tổ trong hốc cây.', 'Workers gather nectar and pollen. They nest in tree hollows.']],
            moth: [['Bướm khế', 'Atlas moth'], 'Attacus atlas', ['Bướm trưởng thành không ăn gì, sống nhờ phần mỡ sâu non đã để dành.', 'The adult never eats. It lives on fat saved up by the caterpillar.']],
            orbweaver: [['Nhện vàng khổng lồ', 'Giant golden orb weaver'], 'Nephila pilipes', ['Có tám chân nên không phải côn trùng. Tơ của nó chắc tới mức đôi khi giữ được cả chim nhỏ.', 'Eight legs, so not an insect. Its web is so strong that small birds are sometimes caught.']],
            crab: [['Cua biển', 'Mud crab'], 'Scylla paramamosain', ['Có mười chân, kể cả hai càng. Cua mẹ ôm trứng dưới bụng cho tới khi nở.', 'Ten legs, counting both claws. The mother carries her eggs under her body until they hatch.']],
            octopus: [['Bạch tuộc', 'Common octopus'], 'Octopus vulgaris', ['Có tám tay, ba quả tim và máu xanh lam. Nước bọt có nọc để hạ con mồi.', 'Eight arms, three hearts and blue blood. Its saliva carries venom for its prey.']],
        },
        FINE: ['Mỗi câu trả lời nói về con trưởng thành khoẻ mạnh, ngoài tự nhiên. Chip vẽ cho dễ nhận ra, kích thước không theo tỉ lệ.', 'Every answer is about healthy, wild adults. The drawings are simplified and not to scale.'],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.GuessText = X;
})(this);

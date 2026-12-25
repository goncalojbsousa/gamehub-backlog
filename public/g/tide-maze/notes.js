/**
 * Chip Và Con Nước · pages of the notebook, [Vietnamese, English] (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Sources: docs/nghiep-vu/130b-nguon-chip-va-con-nuoc.md. After a change run `node --import tsx tools/learn/build-notes.mts`.
 */
(function (root) {
    'use strict';
    var tips = {
        'two-tides': { title: ['Nước lên xuống hai lần', 'The sea rises twice'], text: ['Phần lớn bờ biển có hai lần nước lớn và hai lần nước ròng mỗi ngày. Nhờ có quy luật, người ta tính trước được giờ nước lên.', 'Most coasts have two high tides and two low tides each day. Because tides follow a pattern, people can work out in advance when the water will rise.'] },
    };
    var found = {
        'can-gio': { title: ['Rừng ngập mặn Cần Giờ', 'Can Gio mangrove forest'], text: ['Rừng nằm ở phía đông nam Thành phố Hồ Chí Minh, trên đất do sông Sài Gòn và sông Đồng Nai bồi đắp. UNESCO ghi nhận đây là khu dự trữ sinh quyển từ năm 2000, rộng 75.740 ha.', 'The forest lies south-east of Ho Chi Minh City, on soil laid down by the Saigon and Dong Nai rivers. UNESCO has listed it as a biosphere reserve since 2000, with 75,740 hectares.'] },
        'seed-on-tree': { title: ['Hạt nảy mầm ngay trên cây', 'Seeds that sprout on the tree'], text: ['Hạt đước mọc mầm khi còn ở trên cây mẹ. Khi rụng, cây con trôi theo nước cho tới lúc gặp chỗ hợp để bám rễ.', 'The seeds of this mangrove sprout while still on the parent tree. When a seedling drops, it drifts with the water until it finds a good place to take root.'] },
        'stilt-roots': { title: ['Đôi chân của cây', 'Trees on stilts'], text: ['Rễ chống mọc chằng chịt làm cây như đứng trên cà kheo. Rễ làm dòng nước chậm lại, nên bùn cát lắng xuống và bồi thành đất.', 'Tangled prop roots make the trees look as if they stand on stilts. The roots slow the water, so mud and sand settle and build up the ground.'] },
        'fish-on-land': { title: ['Con cá biết đi trên bùn', 'A fish that walks on mud'], text: ['Cá thòi lòi lên bờ được nhờ giữ nước trong mang và thở qua da ướt. Nó dùng vây ngực để nhảy trên bùn, có khi leo cả cành cây thấp.', 'Mudskippers can leave the water because they keep some in their gills and breathe through wet skin. They skip over mud on their front fins and even climb low branches.'] },
    };
    var api = { tips: tips, found: found }; root.GameNotes = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? this : window);

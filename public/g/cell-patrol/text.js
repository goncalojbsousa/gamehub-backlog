/** Tuần Tra Tế Bào · every line, [Vietnamese, English]. Sources of each fact: docs/nghiep-vu/90b-cell-patrol-sources.md
    On the field the game says "tế bào lạ" (strange cells); only the notebook uses the medical name (docs/nghiep-vu/90, "Chữ dùng"). */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Tuần Tra Tế Bào', 'Chip and the Cell Patrol'],
        HELLO: ['Ăn virus để gọi đội bạch cầu, rồi cử đúng bạn đi dọn khối tế bào lạ.', 'Eat viruses to call the white cells, then send the right one to clear the strange lump.'],
        BOSSES: {
            silly: { name: ['Cục Ngố', 'Goofy Lump'], fact: ['Tế bào bày ra ngoài những mảnh protein nhỏ, giống như đeo thẻ. Tế bào T đọc các mảnh ấy. Gặp mảnh lạ, nó chỉ dọn đúng tế bào đó.', 'Cells show small pieces of protein on the outside, a bit like wearing a card. T cells read those pieces. When one is strange, they clear that very cell.'] },
            masked: { name: ['Cục Đeo Mặt Nạ', 'Masked Lump'], fact: ['Có tế bào lạ cất thẻ đi, nên tế bào T không nhận ra. Nhưng tế bào NK lại để ý đúng chỗ thiếu thẻ. Các nhà khoa học nêu ý tưởng này trong thập niên 1980.', 'Some strange cells put their card away, so T cells cannot tell. NK cells notice exactly that: a missing card. Scientists proposed this idea in the 1980s.'] },
            stopper: { name: ['Cục Giơ Phanh', 'Brake Lump'], fact: ['Tế bào T có một chiếc phanh tên là PD-1, để không làm việc quá tay. Có tế bào lạ biết chạm vào phanh ấy bằng PD-L1, thế là tế bào T dừng lại.', 'T cells carry a brake called PD-1, so they do not overdo it. Some strange cells can press it with PD-L1, and the T cell stops.'] },
            copycat: { name: ['Cục Phân Thân', 'Copycat Lump'], fact: ['Tế bào khỏe mạnh chỉ chia đôi khi có tín hiệu. Tế bào lạ thì chia cả khi không ai gọi, nên dọn sớm sẽ nhẹ việc hơn trong game này.', 'Healthy cells divide when they get a signal. Strange cells divide even when nobody asks, so in this game it helps to clear them early.'] },
            tricks: { name: ['Cục Đủ Trò', 'Lump of All Tricks'], fact: ['Bạch cầu canh chừng tế bào lạ mỗi ngày. Việc ấy có tên là giám sát miễn dịch. Dọn xong, đại thực bào còn ăn hết những mảnh vụn.', 'White cells keep watch for strange cells. This is called immune surveillance. Afterwards, macrophages eat up the crumbs.'] },
        },
        TEAM: {
            macrophage: { name: ['Đại thực bào (là bạn)', 'Macrophage (that is you)'], text: ['Bạch cầu to, nuốt virus và dọn mảnh vụn của tế bào. Nó còn tiết ra tín hiệu như IL-12 để gọi tế bào NK và tế bào T.', 'A big white cell that swallows viruses and cleans up bits of cells. It also sends signals such as IL-12 that call NK cells and T cells.'] },
            t: { name: ['Tế bào T độc (CD8+)', 'Cytotoxic T cell (CD8+)'], text: ['Đọc mảnh protein trên phân tử MHC-I. Gặp mảnh lạ thì áp sát và thả perforin, granzyme vào đúng khe tiếp xúc, rồi đi tìm tế bào kế tiếp.', 'It reads protein pieces held by MHC-I. When a piece is strange it presses close, releases perforin and granzymes into the gap between them, then looks for the next one.'] },
            nk: { name: ['Tế bào NK', 'NK cell'], text: ['Tên đầy đủ là "tế bào giết tự nhiên". Nó không cần làm quen trước. Nó để ý tế bào thiếu MHC-I, và nhận ra tế bào đã có kháng thể bám vào.', 'Its full name is "natural killer cell". It needs no introduction first. It notices cells that lack MHC-I, and cells with antibodies on them.'] },
            antibody: { name: ['Kháng thể', 'Antibody'], text: ['Protein hình chữ Y, bám lên tế bào như một chiếc nhãn. Tế bào NK nắm phần chân của kháng thể bằng thụ thể CD16.', 'A Y-shaped protein that sticks to a cell like a label. NK cells grip its stem with a receptor called CD16.'] },
            virus: { name: ['Virus adeno', 'Adenovirus'], text: ['Vỏ hai mươi mặt, rộng khoảng 65 đến 90 nanomet, có sợi nhỏ ở các đỉnh. Đại thực bào trong phổi nuốt được nó. Virus không phải do khối tế bào lạ thả ra.', 'A twenty-sided shell about 65 to 90 nanometres wide, with thin fibres at its corners. Macrophages in the lungs can take it in. The strange lump does not make the viruses.'] },
        },
        TRICKS: {
            card: { name: ['Đeo thẻ lạ', 'Wears a strange card'], who: ['Cử tế bào T', 'Send T cells'], text: ['Tế bào ung thư có thể bày ra mảnh protein lạ trên MHC-I. Tế bào T CD8+ nhận ra và diệt nó.', 'Cancer cells can show strange protein pieces on MHC-I. CD8+ T cells recognise and destroy them.'] },
            hidden: { name: ['Giấu thẻ', 'Hides its card'], who: ['Cử tế bào NK', 'Send NK cells'], text: ['Nhiều loại ung thư làm mất một phần hay toàn bộ MHC-I để tránh tế bào T. Tế bào NK lại dễ nhận ra tế bào thiếu MHC-I hơn.', 'Many kinds of cancer lose some or all of their MHC-I, which hides them from T cells. NK cells find cells without MHC-I easier to notice.'] },
            brake: { name: ['Giơ phanh', 'Holds a brake'], who: ['Dán kháng thể, rồi cử NK', 'Add antibodies, then send NK cells'], text: ['PD-L1 trên tế bào ung thư gắn vào PD-1 của tế bào T, giữ cho tế bào T không tấn công.', 'PD-L1 on a cancer cell binds PD-1 on a T cell and keeps the T cell from attacking.'] },
            self: { name: ['Tế bào khỏe mạnh', 'Healthy cell'], who: ['Để yên', 'Leave it alone'], text: ['Có thẻ quen. Bạch cầu xem thẻ rồi đi tiếp.', 'It wears a familiar card. White cells check it and move on.'] },
            puff: { name: ['Bóng ru ngủ', 'Sleepy bubble'], who: ['Né đi', 'Dodge it'], text: ['Khối u có thể tiết ra TGF-β, một tín hiệu làm tế bào T và tế bào NK làm việc kém đi.', 'A tumour can release TGF-β, a signal that makes T cells and NK cells work less well.'] },
        },
        TIPS: {
            move: ['Kéo để đi. Ăn virus để gọi đội!', 'Drag to move. Eat viruses for help!'],
            moveKeys: ['Di chuột hoặc phím W\u00a0A\u00a0S\u00a0D. Ăn virus để gọi đội!', 'Mouse or W\u00a0A\u00a0S\u00a0D to move. Eat viruses for help!'],
            hidden: ['Giấu thẻ rồi! Chạm để cử tế bào NK', 'No cards! Tap to send NK cells'],
            hiddenKeys: ['Giấu thẻ rồi! Bấm Space để cử tế bào NK', 'No cards! Press Space for NK cells'],
            back: ['Có thẻ xanh! Đổi lại tế bào T', 'Blue cards! Back to T cells'],
            brake: ['Phanh làm tế bào T ngủ. Dán kháng thể đi!', 'Brakes stop T cells. Use antibodies!'],
            puff: ['Bóng tím gây buồn ngủ, né nhé', 'Purple bubbles bring sleep. Dodge!'],
            crumb: ['Mảnh vụn rơi kìa, dọn luôn!', 'Crumbs! Clean them up'],
            ready: ['Kháng thể xong rồi: bấm nút Y', 'Antibodies ready: press Y'],
            self: ['Bạn này khỏe, đội mình bỏ qua', 'A healthy cell. We let it be'],
        },
        TRICK: [['', ''], ['Khối tế bào lạ đổi chiêu!', 'The lump tries a new trick!'], ['Chiêu cuối rồi!', 'Its last trick!']],
        HISTORY: [
            ['1973', ['Steinman và Cohn mô tả tế bào tua, loại tế bào đem mảnh lạ tới cho tế bào T xem.', 'Steinman and Cohn describe dendritic cells, which bring strange pieces for T cells to see.']],
            ['1973', ['Doherty và Zinkernagel thấy tế bào T nhận ra tế bào nhiễm virus nhờ cả virus lẫn MHC.', 'Doherty and Zinkernagel find that T cells recognise an infected cell by both the virus and MHC.']],
            ['1975', ['Nhóm của Kiessling ở Thụy Điển đặt tên "tế bào giết tự nhiên", viết tắt là NK.', 'Kiessling\u2019s group in Sweden names the "natural killer" cell, or NK.']],
            ['1986', ['Kärre và cộng sự cho thấy ở chuột: tế bào NK loại bỏ tế bào u thiếu MHC.', 'Kärre and colleagues show in mice that NK cells reject tumour cells that lack MHC.']],
            ['1992', ['Nhóm của Honjo tìm ra PD-1. Về sau người ta mới biết đó là một chiếc phanh.', 'Honjo\u2019s group finds PD-1. Only later is it understood as a brake.']],
        ],
        TRUTH: ['Ung thư là tên chung của nhiều bệnh, khi tế bào chia không theo tín hiệu và lan ra. Hệ miễn dịch dọn được nhiều tế bào lạ, nhưng ngoài đời có tế bào ung thư vẫn trốn được. Vì vậy các nhà khoa học vẫn đang tìm hiểu.', 'Cancer is a name for many diseases in which cells divide without being asked and spread. The immune system clears many strange cells, but in real life some cancer cells still escape. That is why scientists keep studying them.'],
        FINE: ['Game đơn giản hoá: tế bào thật không có mặt, không đeo thẻ giấy; cỡ và tốc độ không theo tỉ lệ; còn nhiều loại tế bào khác cùng tham gia. Game là kiến thức phổ thông, không phải lời khuyên y tế.', 'The game simplifies: real cells have no faces and no paper cards, sizes and speeds are not to scale, and many other cells take part. This is general knowledge, not medical advice.'],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.PatrolText = X;
})(this);

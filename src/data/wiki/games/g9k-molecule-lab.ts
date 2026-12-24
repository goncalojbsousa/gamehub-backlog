import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-molecule-lab',
    text: {
        vi: {
            title: 'Chip Ghép Phân Tử',
            summary: 'Chip Ghép Phân Tử là game phòng thí nghiệm hoá học: kéo nguyên tử thành phân tử, cân bằng 13 phản ứng và cho các bình nuôi nhau.',
            body: `Chip Ghép Phân Tử là game phòng thí nghiệm hoá học. Bạn kéo các nguyên tử chạm nhau để ghép phân tử, cân bằng 13 phản ứng có thật trên cân hai đĩa, rồi đặt bình cho phản ứng tự chạy. Không có đồng hồ đếm giờ, làm lại bao nhiêu lần cũng được.

## Cách chơi

Mọi thao tác đều là bấm và kéo, trên máy tính hay điện thoại cũng vậy.

- Tab "Ghép chất": lấy nguyên tử ở khay rồi kéo chúng chạm nhau. Dấu + trên thanh nối giúp nối thêm một tay.
- Tab "Phản ứng": bấm + và − để hai bên có số nguyên tử bằng nhau. Cân bằng xong thì đặt được bình, và bình làm ra "mẫu" để mua thêm.
- Tab "Thí nghiệm": đưa cốc acid về pH 7, đo thử đồ quen thuộc, xếp bốn kim loại từ mạnh tới yếu.
- Tab "Buổi mới": khi đã cân bằng 4 phản ứng và có ít nhất một trang sổ mới, bạn kết thúc buổi và bắt đầu buổi khác.

Lúc đầu khay chỉ có H và O. Ghép được 2 chất thì có thêm C, được 4 chất thì có N và Cl. Các yêu cầu của một buổi cho tổng cộng 30 sao.

## Mẹo cho người mới

- **Đếm tay trước khi ghép.** H và Cl có 1 tay, O có 2, N có 3, C có 4. Phân tử xong khi không còn tay nào trống.
- **Cân bằng rồi thì thử chia nhỏ.** Game chỉ nhận bộ số nhỏ nhất. Ví dụ 2, 2, 2 phải rút thành 1, 1, 1.
- **Xem bình nào nuôi bình nào.** Một bình đồng cần O₂ từ một bình điện phân nước. Một bình nhôm cần tới ba. Thiếu nguyên liệu thì bình chạy chậm hẳn.
- **Gần pH 7 thì nhỏ từng giọt.** Ở sát điểm trung hoà, chỉ một giọt cũng đủ đưa cốc từ chua sang trung tính.

## Học được gì

Bạn tập đếm hoá trị, đọc phương trình và thấy số nguyên tử hai bên luôn bằng nhau. Đá vôi nung nhẹ đi không phải vì mất nguyên tử, mà vì khí CO₂ đã bay ra. Hình trong game là mô hình: nguyên tử thật không có màu và không có tay.

## Dành cho ai

Hợp nhất với bạn mới học hoá ở cấp hai. Người lớn đã quên cách cân bằng phương trình cũng thấy vui khi làm lại.

## Câu hỏi thường gặp

**Có nên làm các thí nghiệm này ở nhà không?** Không. Hoá chất và lửa chỉ người lớn được dùng. Ở trường thì làm cùng thầy cô.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Một buổi thí nghiệm, không tính giờ', 'Điểm': '0–30 sao mỗi buổi' },
        },
        en: {
            title: 'Chip Builds Molecules',
            summary: 'Chip Builds Molecules is a chemistry lab game: drag atoms into molecules, balance 13 real reactions and let one flask supply another.',
            body: `Chip Builds Molecules is a chemistry lab game. You drag atoms together to make molecules, balance 13 real reactions on a two-pan scale, then set up flasks that run on their own. There is no clock, and you can redo anything as often as you like.

## How to play

Everything is done by tapping and dragging, on a computer or a phone alike.

- "Build" tab: take atoms from the tray and drag them together. The + on a link joins one more hand.
- "Reactions" tab: press + and − until both sides hold the same atoms. A balanced reaction can have flasks, and flasks make "samples" that pay for more.
- "Experiments" tab: bring a cup of acid to pH 7, measure everyday liquids and rank four metals from strong to weak.
- "New day" tab: with 4 balanced reactions and at least one new notebook page, you can end the session and begin another.

At first the tray holds only H and O. Two finished substances add C, and four add N and Cl. The tasks of one session are worth 30 stars in all.

## Tips for new players

- **Count hands before you build.** H and Cl have 1, O has 2, N has 3 and C has 4. A molecule is finished when no hand is left free.
- **Once it balances, try smaller numbers.** The game accepts only the smallest set. For example, 2, 2, 2 has to become 1, 1, 1.
- **See which flask feeds which.** A copper flask needs O₂ from one water-splitting flask. An aluminium flask needs three. Short of supplies, a flask runs much slower.
- **Go drop by drop near pH 7.** Right beside the neutral point, a single drop can take the cup from acidic to neutral.

## What you can learn

You practise counting valence and reading equations, and see that both sides always hold the same number of atoms. Heated limestone gets lighter because CO₂ gas has flown off, not because atoms vanished. The pictures are models: real atoms have no colours and no hands.

## Who is it for?

Best for students starting chemistry in middle or secondary school. Adults who have forgotten how to balance an equation may enjoy a second go.

## Common questions

**Should I try these experiments at home?** No. Chemicals and fire are for adults only. At school, work with your teacher.
`,
            infobox: { Modes: '1 player', 'One round': 'One lab session, no time limit', Score: '0–30 stars per session' },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    newsSlugs: ['molecule-lab-guide'],
    related: ['chemistry/water-molecule'],
    sources: [
        { title: 'Thermal decomposition of calcium carbonate, Royal Society of Chemistry', url: 'https://edu.rsc.org/experiment/thermal-decomposition-of-calcium-carbonate/704.article', accessed: '2026-12-22' },
        { title: 'pH and Water, U.S. Geological Survey', url: 'https://www.usgs.gov/water-science-school/science/ph-and-water', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;

import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-chain-fold',
    text: {
        vi: {
            title: 'Gấp chuỗi',
            summary: 'Gấp chuỗi là game xếp hình: kéo và xoay một chuỗi hạt để các hạt cam sợ nước nằm cạnh nhau, giống cách protein gấp lại.',
            body: `Gấp chuỗi là game xếp hình với một chuỗi hạt hai màu. Hạt cam sợ nước, hạt xanh thì không. Việc của bạn là gấp chuỗi sao cho thật nhiều hạt cam nằm cạnh nhau.

## Cách chơi

Kéo một hạt thì cả chuỗi đi theo. Chạm vào một hạt để xoay một đầu chuỗi quanh nó; nhấn giữ rồi thả để xoay chiều ngược lại. Bấm chuột cũng làm y như vậy. Chuỗi không bao giờ đứt và không tự cắt qua nhau.

Hai hạt cam nằm cạnh nhau mà không nối liền trên chuỗi thì được −1 năng lượng. Năng lượng càng thấp càng tốt. Chạm mục tiêu ghi ở góc trên là xong màn với ba sao. Chưa tới mục tiêu, bạn vẫn có thể bấm "Xong" khi có ít nhất một cặp.

Game có 11 màn: năm màn khởi động từ 8 tới 14 hạt, rồi sáu chuỗi chuẩn từ 20 tới 50 hạt.

## Mẹo cho người mới

- **Đếm hạt nằm giữa.** Hai hạt cam chỉ chạm nhau được khi số hạt giữa chúng là số chẵn, ít nhất là 2. Số lẻ thì bỏ qua ngay.
- **Chạm gần đầu nào, đầu đó xoay.** Game thử xoay phần ngắn hơn trước, nên chạm gần đầu chuỗi chỉ làm thay đổi nhỏ.
- **Đừng chỉ dựa vào "Gợi ý".** Gợi ý chỉ tìm những nước giúp bạn ngay. Ở màn 5, đi theo nó có thể kẹt ở −4 trong khi mục tiêu là −6. Khi đó hãy tự mở một vòng ra.
- **Cứ thử "Làm lại".** Nút này duỗi thẳng cả chuỗi, còn "Hoàn tác" lấy lại nếp gấp cũ.

## Học được gì

Protein trong cơ thể là những chuỗi dài tự gấp lại, và phần kỵ nước thường gom vào lõi. Game chỉ giữ đúng ý đó: hai loại hạt trên một lưới phẳng. Protein thật phức tạp hơn nhiều. Sáu chuỗi chuẩn trong game là những bài mà giới khoa học dùng để so các thuật toán gấp trên máy tính.

## Dành cho ai

Game hợp với người thích gỡ rối và xếp hình. Năm màn đầu ngắn. Các chuỗi 48 và 50 hạt dành cho người thật kiên nhẫn.

## Câu hỏi thường gặp

**Chơi game này có giúp nghiên cứu thật không?** Không. Đây là một mô hình để chơi và hiểu ý chính.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '11', 'Điểm': '100 cho mỗi cặp hạt cam, thêm 300 khi đạt mục tiêu' },
        },
        en: {
            title: 'Chain Fold',
            summary: 'Chain Fold is a puzzle: drag and turn a chain of beads until the orange, water-shy ones sit side by side, a little like a protein folding.',
            body: `Chain Fold is a puzzle about a chain of beads in two colours. Orange beads fear water, teal ones do not mind it. Your job is to fold the chain so that as many orange beads as possible sit side by side.

## How to play

Drag a bead and the whole chain follows. Tap a bead to swing one end of the chain around it; press, hold and let go to swing the other way. A mouse works just the same. The chain never breaks and never crosses itself.

Two orange beads that sit next to each other without being linked in the chain give −1 energy. Lower is better. Reach the goal shown at the top and the level is done with three stars. If you fall short, you can still press "Done" once you have at least one pair.

There are 11 levels: five warm-ups with 8 to 14 beads, then six benchmark chains with 20 to 50 beads.

## Tips for new players

- **Count the beads in between.** Two orange beads can only touch if an even number of beads lies between them, at least 2. If it is odd, forget that pair.
- **Tap near an end to move that end.** The game tries to swing the shorter side first, so a tap close to the end makes only a small change.
- **Do not lean on "Hint" alone.** Hints look for moves that help right away. On level 5 they can leave you stuck at −4 when the goal is −6. That is the time to open a loop yourself.
- **Feel free to press "Reset".** It straightens the whole chain, and "Undo" brings your old fold back.

## What you can learn

Proteins in your body are long chains that fold up, and the parts that avoid water usually gather in the core. The game keeps just that one idea: two kinds of beads on a flat grid. Real proteins are far more complex. The six benchmark chains are ones scientists use to compare folding programs on computers.

## Who is it for?

Anyone who enjoys untangling things and fitting shapes together. The first five levels are short. The chains with 48 and 50 beads are for very patient players.

## Common questions

**Does playing help real research?** No. It is a model for playing with and for getting the main idea.
`,
            infobox: { Mode: '1 player', Levels: '11', Score: '100 per orange pair, plus 300 for reaching the goal' },
        },
    },
    gameIds: ['g9k-gap-chuoi'],
    newsSlugs: ['chain-fold-guide'],
    related: ['games/g9k-carbon-chain', 'games/g9k-molecule-lab'],
    sources: [
        { title: 'Unger & Moult 1993, Genetic algorithms for protein folding simulations, Journal of Molecular Biology', url: 'https://doi.org/10.1006/jmbi.1993.1258', accessed: '2026-12-17' },
        { title: 'Shmygelska & Hoos 2005, An ant colony optimisation algorithm for the 2D and 3D hydrophobic polar protein folding problem, BMC Bioinformatics', url: 'https://doi.org/10.1186/1471-2105-6-30', accessed: '2026-12-17' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;

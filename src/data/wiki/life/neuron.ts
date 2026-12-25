import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'neuron',
    text: {
        vi: {
            title: 'Neuron và phản xạ',
            summary: 'Neuron là tế bào thần kinh, chuyên nhận và truyền tin. Não người có khoảng 86 tỉ neuron, nối với nhau qua các synapse.',
            body: `Bạn chạm tay vào cốc nóng và rụt lại ngay. Trong chớp mắt đó, tin đã chạy từ ngón tay tới tuỷ sống rồi quay về cơ tay. Người đưa tin là các neuron.

## Ba phần của một neuron

- **Sợi nhánh** nhận tin, trông như cành cây.
- **Thân** có nhân, giữ cho tế bào sống.
- **Sợi trục** truyền tin đi. Sợi dài nhất có thể tới khoảng 1 mét.

Tin chạy dọc sợi trục dưới dạng tín hiệu điện.

## Myelin: lớp bọc giúp chạy nhanh

Nhiều sợi trục có bao myelin, giống lớp vỏ quanh dây điện. Sợi to có myelin truyền tin khoảng 80–120 mét mỗi giây. Sợi nhỏ không có myelin chỉ khoảng 0,5–2 mét mỗi giây.

## Synapse: nhảy qua khe

Giữa hai neuron thường có một khe rất hẹp, chỉ vài chục nanomet. Tới đây, tín hiệu điện được đổi thành chất hoá học. Chất đó sang bờ bên kia và báo cho neuron kế tiếp.

## Phản xạ

Khi rụt tay khỏi vật nóng, tuỷ sống ra lệnh luôn mà không đợi não. Tin vẫn chạy lên não, nên ta thường rụt tay rồi mới thấy đau.

Bắt một quả bóng thì khác: việc đó do não điều khiển, và càng tập càng giỏi.

## Ta chỉ dùng 10% bộ não?

Không đúng. Ta dùng cả bộ não. Các vùng luôn làm việc cùng nhau, kể cả khi ngủ.

## Chăm sóc não

Ngủ đủ giấc và đội mũ bảo hiểm khi đi xe là hai cách tốt để giữ gìn bộ não. Nếu bị va đầu mạnh, bạn hãy báo ngay cho người lớn và hỏi bác sĩ.

## Gặp neuron trong game

Chip Nối Đường Thần Kinh có 30 tình huống đời thường. Bạn vẽ đường cho tin chạy và bọc myelin đúng chỗ để kịp nhịp.
`,
            infobox: {
                'Loại': 'Tế bào',
                'Tên khác': 'Tế bào thần kinh',
                'Số lượng trong não người': 'Khoảng 86 tỉ',
                'Chiều dài': 'Từ dưới 1 milimet tới khoảng 1 mét',
                'Tốc độ truyền tin': 'Khoảng 0,5–120 mét mỗi giây, tuỳ loại sợi',
            },
        },
        en: {
            title: 'Neurons and reflexes',
            summary: 'A neuron is a nerve cell that receives and passes on messages. The human brain has about 86 billion, linked together at synapses.',
            body: `You touch a hot cup and pull your hand back at once. In that blink, a message ran from your finger to your spinal cord and back to the muscles of your arm. Neurons carried it.

## Three parts of a neuron

- **Dendrites** receive messages and look like branches.
- **The cell body** holds the nucleus and keeps the cell alive.
- **The axon** sends the message on. The longest can reach about 1 metre.

Messages run along the axon as an electrical signal.

## Myelin: a wrapping for speed

Many axons are wrapped in myelin, a bit like the coating on a wire. Thick fibres with myelin carry messages at about 80–120 metres a second. Thin fibres without it manage only about 0.5–2.

## Synapses: across the gap

Between two neurons there is usually a very narrow gap, just tens of nanometres wide. Here the electrical signal is turned into a chemical one. The chemical crosses over and tells the next neuron.

## Reflexes

When you pull away from something hot, the spinal cord gives the order without waiting for the brain. The message still goes up to the brain, so we usually move first and feel the pain afterwards.

Catching a ball is different. The brain is in charge, and practice makes you better at it.

## Do we use only 10% of our brain?

No. We use all of it. Its regions are always working together, even while we sleep.

## Looking after your brain

Getting enough sleep and wearing a helmet when you ride are two good ways to protect it. After a hard knock on the head, tell a grown-up straight away and ask a doctor.

## Neurons in our games

Chip and the Nerve Path has 30 everyday situations. You draw the route for the message and wrap myelin in the right places to keep the beat.
`,
            infobox: {
                Type: 'Cell',
                'Also called': 'Nerve cell',
                'Number in the human brain': 'About 86 billion',
                Length: 'From under 1 millimetre to about 1 metre',
                'Message speed': 'About 0.5–120 metres a second, depending on the fibre',
            },
        },
    },
    gameIds: ['g9k-nerve-path'],
    related: ['life/heart', 'life/cell', 'glossary/neuron', 'glossary/reflex'],
    newsSlugs: ['nerve-path-guide'],
    sources: [
        { title: 'OpenStax Biology 2e, 35.1 Neurons and Glial Cells', url: 'https://openstax.org/books/biology-2e/pages/35-1-neurons-and-glial-cells', accessed: '2026-12-24' },
        { title: 'Azevedo et al. 2009, Equal numbers of neuronal and nonneuronal cells', url: 'https://pubmed.ncbi.nlm.nih.gov/19226510/', accessed: '2026-12-24' },
        { title: 'StatPearls (NCBI Bookshelf), Physiology, Withdrawal Response', url: 'https://www.ncbi.nlm.nih.gov/books/NBK544292/', accessed: '2026-12-24' },
        { title: 'MIT McGovern Institute, Do we use only 10 percent of our brain?', url: 'https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;

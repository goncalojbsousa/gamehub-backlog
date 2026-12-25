import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'neuron',
    text: {
        vi: {
            title: 'Neuron',
            summary: 'Neuron, hay tế bào thần kinh, là tế bào nhận và truyền tín hiệu trong não và khắp cơ thể.',
            body: `Một neuron có nhiều nhánh ngắn để nhận tin và một sợi dài để gửi tin đi. Nhiều sợi được bọc một lớp myelin, giúp tín hiệu chạy nhanh hơn. Hai neuron gặp nhau ở một chỗ gọi là synapse. Não người có khoảng 86 tỉ neuron.

## Ví dụ

Bạn chạm vào chú mèo: neuron ở da gửi tin về não, và bạn nhận ra lông mèo mềm.
`,
            infobox: { 'Cách gọi khác': 'tế bào thần kinh, nơron' },
        },
        en: {
            title: 'Neuron',
            summary: 'A neuron, or nerve cell, is a cell that receives and passes on signals in the brain and all over the body.',
            body: `It has many short branches to receive messages and one long fibre to send them. Many fibres are wrapped in myelin, which lets the signal travel faster. Two neurons meet at a place called a synapse. A human brain has about 86 billion neurons.

## Example

You stroke a cat: neurons in your skin send a message to your brain, and you notice how soft the fur is.
`,
            infobox: { 'Also called': 'nerve cell' },
        },
    },
    gameIds: ['g9k-nerve-path'],
    related: ['life/neuron', 'glossary/reflex', 'glossary/cell'],
    newsSlugs: ['nerve-path-guide'],
    sources: [
        { title: 'OpenStax Biology 2e: 35.1 Neurons and Glial Cells', url: 'https://openstax.org/books/biology-2e/pages/35-1-neurons-and-glial-cells', accessed: '2026-12-24' },
        { title: 'Azevedo et al. 2009, PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/19226510/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;

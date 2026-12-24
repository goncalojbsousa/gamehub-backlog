import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'chemical-reaction',
    text: {
        vi: {
            title: 'Phản ứng hoá học',
            summary: 'Trong phản ứng hoá học, các nguyên tử nối lại theo cách mới để thành chất mới. Không nguyên tử nào sinh ra hay mất đi.',
            body: `Đinh sắt để ngoài mưa thì gỉ. Bánh nướng thì phồng và thơm. Lá xanh làm ra đường. Cả ba đều có phản ứng hoá học.

## Chất mới, nguyên tử cũ

Trong phản ứng, một số liên kết đứt ra và liên kết mới hình thành. Nguyên tử vẫn còn đủ, chỉ đổi bạn nối.

Sắt màu xám và lưu huỳnh màu vàng, khi nung trong phòng thí nghiệm, thành iron(II) sulfide màu đen: Fe + S → FeS. Chất mới không còn là sắt, cũng không còn là lưu huỳnh.

## Khác với đổi thể

Nước đá tan thành nước lỏng thì vẫn là H₂O. Đó là thay đổi vật lý, không phải phản ứng hoá học.

Những dấu hiệu thường gặp của phản ứng:

- Đổi màu.
- Sủi bọt khí.
- Có chất rắn lắng xuống.
- Nóng lên, lạnh đi hoặc phát sáng.

Một dấu hiệu thôi thì chưa chắc. Nước sôi cũng sủi bọt mà không có chất mới.

## Cân bằng phương trình

Hai bên mũi tên phải có cùng số nguyên tử mỗi loại. Hãy xem nước được tạo thành:

- H₂ + O₂ → H₂O: bên trái 2 O, bên phải 1 O, chưa cân.
- 2H₂ + O₂ → 2H₂O: mỗi bên 4 H và 2 O, đã cân.

Chỉ đổi số đứng trước, không đổi số nhỏ bên trong công thức.

## Làm phản ứng nhanh hơn

Nung nóng, nghiền nhỏ, khuấy đều hoặc thêm chất xúc tác thường giúp phản ứng nhanh hơn. Enzyme là chất xúc tác của cơ thể sống.

## An toàn

Các phản ứng trong game có thật nhưng chỉ làm ở phòng thí nghiệm, có giáo viên hướng dẫn. Đừng trộn hoá chất hay chất tẩy rửa ở nhà.

## Gặp phản ứng trong game

Chip Ghép Phân Tử có 13 phản ứng có thật để bạn cân bằng trên chiếc cân hai đĩa.
`,
            infobox: {
                'Loại': 'Quá trình biến đổi chất',
                'Chất ban đầu': 'Chất phản ứng',
                'Chất tạo thành': 'Sản phẩm',
                'Luật luôn đúng': 'Tổng khối lượng không đổi',
                'Ví dụ': '2H₂ + O₂ → 2H₂O',
            },
        },
        en: {
            title: 'Chemical reaction',
            summary: 'In a chemical reaction, atoms join up in new ways to make new substances. No atoms are created and none are lost.',
            body: `An iron nail left in the rain rusts. A cake in the oven rises and smells good. A green leaf makes sugar. All three involve chemical reactions.

## New substances, same atoms

In a reaction some bonds break and new ones form. All the atoms are still there. They have only changed partners.

Grey iron and yellow sulfur, heated in a laboratory, become black iron(II) sulfide: Fe + S → FeS. The new substance is no longer iron, and no longer sulfur.

## Not the same as melting

Ice that melts into water is still H₂O. That is a physical change, not a chemical reaction.

Common signs of a reaction:

- A change of colour.
- Bubbles of gas.
- A solid that settles out.
- Warming, cooling or giving off light.

One sign alone is not proof. Boiling water bubbles too, yet nothing new is made.

## Balancing an equation

Both sides of the arrow must have the same number of each kind of atom. Look at how water forms:

- H₂ + O₂ → H₂O: 2 O on the left, 1 O on the right, not balanced.
- 2H₂ + O₂ → 2H₂O: 4 H and 2 O on each side, balanced.

Change only the numbers in front, never the small numbers inside a formula.

## Making reactions faster

Heating, grinding, stirring or adding a catalyst usually speeds a reaction up. Enzymes are the catalysts of living things.

## Stay safe

The reactions in our game are real, but they belong in a laboratory with a teacher. Never mix chemicals or cleaning products at home.

## Reactions in our games

Chip Builds Molecules has 13 real reactions to balance on a two-pan scale.
`,
            infobox: {
                Type: 'Process that changes substances',
                'What you start with': 'Reactants',
                'What you get': 'Products',
                'Rule that always holds': 'Total mass stays the same',
                Example: '2H₂ + O₂ → 2H₂O',
            },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['chemistry/molecule', 'chemistry/acid-and-base', 'life/enzyme', 'life/photosynthesis', 'glossary/chemical-reaction', 'glossary/catalyst'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e, Chapter 4 Summary', url: 'https://openstax.org/books/chemistry-2e/pages/4-summary', accessed: '2026-12-24' },
        { title: 'Royal Society of Chemistry Education, Iron and sulfur reaction', url: 'https://edu.rsc.org/experiment/iron-and-sulfur-reaction/713.article', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;

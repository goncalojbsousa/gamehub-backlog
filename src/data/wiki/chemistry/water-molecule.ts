import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'water-molecule',
    text: {
        vi: {
            title: 'Phân tử nước',
            summary: 'Phân tử nước (H₂O) gồm hai nguyên tử hydrogen và một nguyên tử oxygen. Nhờ cách chúng hút nhau mà nước đá nổi.',
            body: `Một giọt nước chứa rất, rất nhiều phân tử nước. Mỗi phân tử chỉ có ba nguyên tử: hai **hydrogen** và một **oxygen**. Vì thế người ta viết nước là H₂O.

## Hai đầu khác nhau

Oxygen kéo electron về phía mình mạnh hơn hydrogen. Vì vậy phía oxygen hơi mang điện âm, còn phía hydrogen hơi mang điện dương. Phân tử như thế gọi là phân tử **phân cực**.

Điện âm và điện dương hút nhau, nên phía hydrogen của phân tử này hút phía oxygen của phân tử bên cạnh. Lực hút đó gọi là **liên kết hydrogen**.

## Vì sao nước đá nổi?

Khi nước đông lại, liên kết hydrogen giữ các phân tử thành một khung có trật tự và thưa hơn nước lỏng. Cùng một lượng nước, nước đá chiếm nhiều chỗ hơn, nên nó nhẹ hơn nước lỏng cùng thể tích khoảng 9% và nổi lên.

Chuyện này rất có ích. Ở xứ lạnh, mặt ao đóng băng trước. Lớp băng che cho phần nước bên dưới, nhờ vậy cá và cây dưới ao đỡ bị đông cứng.

## Thử ở nhà

Thả một viên đá vào cốc nước. Phần lớn viên đá chìm dưới mặt nước, chỉ một phần nhỏ nhô lên. Tảng băng trôi ngoài biển cũng thế.
`,
            infobox: { 'Công thức': 'H₂O', 'Gồm có': '2 hydrogen, 1 oxygen', 'Tính chất': 'Phân cực', 'Lực hút giữa các phân tử': 'Liên kết hydrogen' },
        },
        en: {
            title: 'The water molecule',
            summary: 'A water molecule (H₂O) is two hydrogen atoms joined to one oxygen atom. The way they attract is why ice floats.',
            body: `One drop of water holds a huge number of water molecules. Each has only three atoms: two **hydrogen** and one **oxygen**. That is why water is written H₂O.

## Two different ends

Oxygen pulls electrons towards itself more strongly than hydrogen does. So the oxygen side is slightly negative and the hydrogen side slightly positive. A molecule like this is called **polar**.

Negative and positive attract, so the hydrogen side of one molecule is drawn to the oxygen side of the next. That pull is called a **hydrogen bond**.

## Why does ice float?

When water freezes, hydrogen bonds hold the molecules in an orderly frame with more room in it than liquid water has. The same amount of water takes up more space as ice, so ice is about 9% less dense, and it floats.

That is good news for ponds in cold places. The surface freezes first, and the ice shelters the water below, which helps fish and plants get through the winter.

## Try it at home

Drop an ice cube into a glass of water. Most of it stays under the surface and only a small part sticks out. Icebergs at sea do the same.
`,
            infobox: { Formula: 'H₂O', 'Made of': '2 hydrogen, 1 oxygen', Property: 'Polar', 'Pull between molecules': 'Hydrogen bonds' },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['life/photosynthesis'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax, Biology 2e: 2.2 Water', url: 'https://openstax.org/books/biology-2e/pages/2-2-water', accessed: '2026-12-24' },
        { title: 'USGS Water Science School: Water Density', url: 'https://www.usgs.gov/water-science-school/science/water-density', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;

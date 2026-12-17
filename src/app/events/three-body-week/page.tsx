import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { WeekView } from '@/src/components/three-body/week-view';
import { weekSky } from '@/src/lib/events/three-body-week';

export const metadata: Metadata = {
    title: 'Tuần lễ Ba Vật Thể: bài toán Newton chưa giải xong — Game9K',
    description:
        'Từ 11 đến 17/01/2027: thử phòng thí nghiệm ba vật thể, xem ánh sáng từ các hành tinh đi bao lâu, trả lời câu hỏi của Chíp. Huy hiệu "Nhà quỹ đạo" cho ai làm đủ. Không phí, không giải thưởng, không cá cược.',
};

/** Tuần lễ Ba Vật Thể (docs/nghiep-vu/27-tuan-le-ba-vat-the.md). The sky of the week is worked out at build time. */
export default function ThreeBodyWeekPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <WeekView sky={weekSky()} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

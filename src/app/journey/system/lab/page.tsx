import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { LabView } from '@/src/components/three-body/lab-view';

export const metadata = {
    title: 'Phòng thí nghiệm ba vật thể — Game9K',
    description: 'Mặt Trời, Trái Đất, Mặt Trăng ở vị trí thật hôm nay; hệ sao gần nhất Alpha Centauri; quỹ đạo hình số 8. Kéo, đổi khối lượng, bấm chạy.',
};

/** Tuần lễ Ba Vật Thể · the three-body lab of the player's own ship (guest or account). */
export default function PlayerLabPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <LabView />
            <Footer />
        </main>
    );
}

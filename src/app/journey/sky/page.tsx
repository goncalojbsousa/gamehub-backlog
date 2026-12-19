import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ExoSkyView } from '@/src/components/exo-sky/exo-sky-view';

export const metadata = {
    title: 'Bầu trời hành tinh xa — Game9K',
    description: 'Mọi hành tinh ngoài Hệ Mặt Trời đã được xác nhận, theo năm con người tìm ra. Dữ liệu NASA Exoplanet Archive.',
};

/** Bầu trời hành tinh xa (docs/nghiep-vu/41-bau-troi-hanh-tinh-xa.md): after the Sun, the planets of other stars. */
export default function ExoSkyPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ExoSkyView />
            <Footer />
        </main>
    );
}

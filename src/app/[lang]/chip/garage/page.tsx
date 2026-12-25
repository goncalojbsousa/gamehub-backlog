import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { View3D } from '@/src/components/chip-3d/view-3d';
import { GarageView } from './garage-view';

export const metadata = {
    title: 'Garage của Chip — Game9K',
    description: 'Đồ cho Chip, tàu 9KShip và xe: nhận bằng cách chơi game và đi Hành trình, biết trước sẽ nhận gì. Không hộp quà may rủi, không bán bằng tiền.',
};

/** Garage của Chip (docs/nghiep-vu/44-he-vat-pham-chip.md): Chip's items, earned by play, cosmetic only. */
export default function GaragePage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/garage" />
            <View3D layout="garage" width="max-w-[1680px] px-4 lg:px-6 2xl:px-8">
                <GarageView />
            </View3D>
            <Footer />
        </main>
    );
}

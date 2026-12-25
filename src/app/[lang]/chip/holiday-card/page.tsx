import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { CardFrame } from './card-frame';

export const metadata: Metadata = {
    title: 'Thiệp Giáng Sinh của Chip | Game9K',
    description: 'Chọn một cảnh 3D của Chip, viết lời chúc và gửi link cho bạn bè.',
    alternates: { canonical: '/chip/holiday-card' },
};

export default function HolidayCardPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/holiday-card" />
            <CardFrame />
            <Footer />
        </main>
    );
}

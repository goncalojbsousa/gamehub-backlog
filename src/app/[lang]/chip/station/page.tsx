import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { View3D } from '@/src/components/chip-3d/view-3d';
import { publicEvents } from '@/src/lib/astro/challenge';
import { eventsAround } from '@/src/lib/astro/events';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { StationView } from './station-view';

/** Rebuilt every hour, so the telescope's next sky event stays right. */
export const revalidate = 3600;

export const generateMetadata = metadataFor((locale) => seoMetadata('chipStation', undefined, { locale }));

/** Trạm 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md): Chip's hangar, mended by the player's progress. */
export default function StationPage() {
    const now = Date.now();
    // Real events worked out from the JPL elements (src/lib/astro); three, so an open page never runs out.
    const sky = publicEvents(eventsAround(new Date(now)).filter((e) => Date.parse(e.at) >= now), new Date(now))
        .slice(0, 3)
        .map(({ id, kind, planets, at, week, vietnam }) => ({ id, kind, planets, at, week, vietnam }));
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/station" />
            <View3D layout="station" width="max-w-[1680px] px-4 lg:px-6 2xl:px-8">
                <StationView sky={sky} />
            </View3D>
            <Footer />
        </main>
    );
}

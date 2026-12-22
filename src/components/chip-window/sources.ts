import type { StageId } from '@/src/lib/journey/stages';

/** Where each "Ngoài đời" line comes from; the sources behind the drawings are in doc 78. Opened only when tapped. */
export const SCENE_SOURCES: Record<StageId, readonly { name: string; url: string }[]> = {
    earth: [{ name: 'NASA', url: 'https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/' }, { name: 'NASA', url: 'https://science.nasa.gov/universe/stories/quick-reads/discovering-the-universe-through-the-constellation-orion/' }],
    moon: [{ name: 'NASA', url: 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question58.html' }, { name: 'NASA', url: 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question52.html' }],
    mars: [{ name: 'NASA', url: 'https://science.nasa.gov/solar-system/planets/mars/what-does-a-sunrise-sunset-look-like-on-mars/' }],
    venus: [{ name: 'NASA', url: 'https://ntrs.nasa.gov/citations/19870039592' }, { name: 'NASA', url: 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v13_vg261_262.html' }],
    mercury: [{ name: 'NASA', url: 'https://www.nasa.gov/wp-content/uploads/2009/12/mercury_lithograph.pdf' }],
    jupiter: [{ name: 'ESA', url: 'https://sci.esa.int/web/juice/-/59906-juice-s-secondary-target-europa' }, { name: 'NASA', url: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/' }],
    saturn: [{ name: 'NASA', url: 'https://science.nasa.gov/mission/cassini/science/rings/' }],
    uranus: [{ name: 'NASA', url: 'https://science.nasa.gov/image-article/apod-2020-november-29-verona-rupes-tallest-known-cliff-in-the-solar-system/' }],
    neptune: [{ name: 'NASA', url: 'https://science.nasa.gov/photojournal/tritons-volcanic-plumes/' }],
    sun: [{ name: 'NASA', url: 'https://science.gsfc.nasa.gov/attic/eclipse2017.gsfc.nasa.gov/what-color-sun.html' }, { name: 'NASA', url: 'https://science.nasa.gov/sun/sunspots/' }],
};

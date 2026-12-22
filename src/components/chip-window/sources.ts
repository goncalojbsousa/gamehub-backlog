import type { StageId } from '@/src/lib/journey/stages';

/** Where each "Ngoài đời" line comes from; the sources behind the drawings are in doc 78. Opened only when tapped. */
export const SCENE_SOURCES: Record<StageId, readonly { name: string; url: string }[]> = {
    earth: [{ name: 'NASA', url: 'https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/' }],
    moon: [{ name: 'NASA', url: 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question58.html' }, { name: 'NASA', url: 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question52.html' }],
    mars: [{ name: 'NASA JPL', url: 'https://www.jpl.nasa.gov/news/nasas-curiosity-rover-views-serene-sundown-on-mars/' }],
    venus: [{ name: 'NASA', url: 'https://ntrs.nasa.gov/citations/19870039592' }, { name: 'NASA', url: 'https://nssdc.gsfc.nasa.gov/imgcat/html/mission_page/VN_Venera_13_Lander_page1.html' }],
    mercury: [{ name: 'NASA', url: 'https://www.nasa.gov/wp-content/uploads/2009/12/mercury_lithograph.pdf' }],
    jupiter: [{ name: 'ESA', url: 'https://sci.esa.int/web/juice/-/59906-juice-s-secondary-target-europa' }, { name: 'NASA', url: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/' }],
    saturn: [{ name: 'NASA', url: 'https://science.nasa.gov/mission/cassini/science/rings/' }],
    uranus: [{ name: 'NASA', url: 'https://science.nasa.gov/image-article/apod-2020-november-29-verona-rupes-tallest-known-cliff-in-the-solar-system/' }],
    neptune: [{ name: 'NASA JPL', url: 'https://www.jpl.nasa.gov/news/voyager-2-discovers-eruption-on-triton/' }],
    sun: [{ name: 'NASA', url: 'https://science.gsfc.nasa.gov/attic/eclipse2017.gsfc.nasa.gov/what-color-sun.html' }, { name: 'NASA', url: 'https://science.nasa.gov/sun/sunspots/' }],
};

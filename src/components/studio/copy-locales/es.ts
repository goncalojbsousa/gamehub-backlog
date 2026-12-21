import type { ScanCopy } from '../copy';
import type { RuleTexts } from '@/src/lib/studio/game-rules';

const es: ScanCopy = {
    title: 'Comprobación automática del enlace',
    running: 'Leyendo la página del juego…',
    failed: 'La comprobación no está disponible ahora. Aun así puedes enviar el juego.',
    clean: 'No se encontró nada mal. El equipo de Game9K igual lo juega antes de publicarlo.',
    must: 'Hay que arreglar',
    should: 'Conviene arreglar',
    seen: '{ok} de {n} comprobaciones superadas:',
    names: {
        open: 'La página del juego abre',
        frame: 'Se puede insertar en Game9K',
        safe: 'Sin anuncios para adultos ni emergentes',
        noAds: 'Sin red de anuncios',
        noTrackers: 'Sin rastreo de jugadores',
        noGambling: 'Sin palabras de apuestas',
        secure: 'Todos los archivos por https',
        mobile: 'Etiqueta viewport para móviles',
        rounds: 'Avisa de sus rondas (g9k.js)',
    },
    ok: 'Bien',
    skip: 'Omitido',
    again: 'Comprobar de nuevo',
    fix: {
        open: 'La página del juego no abre. Prueba el enlace en una ventana privada.',
        frame: 'El servidor del juego no permite insertarlo. Quita X-Frame-Options, o añade {site} a frame-ancestors.',
        safe: 'La página carga una red de anuncios para adultos o emergentes. Aquí juegan niños, así que hay que quitarla.',
        noAds: 'La página llama a una red de anuncios. Game9K no muestra anuncios propios del juego: quítalos, o usa el g9k.js automático.',
        noTrackers: 'La página rastrea a los jugadores. Quítalo de la versión que envías a Game9K.',
        noGambling: 'La página o el título mencionan apuestas. Game9K no acepta juegos de apuestas, de cartas ni de casino.',
        secure: 'La página carga archivos por http://. Los navegadores los bloquean; usa https://.',
        mobile: 'No hay etiqueta viewport, así que el juego se verá diminuto en los móviles.',
        rounds: 'Parece que el juego no avisa de sus rondas. Añade g9k.js para tener récords personales y desafíos.',
    },
    portal: 'El juego ya lleva el SDK de otro portal. Basta con una línea del g9k.js automático; no hay que escribir código.',
    ownDomain: 'Este enlace lleva al propio Game9K (directamente o con una redirección). El juego tiene que estar en tu propio dominio.',
};

export default es;

/** The G9K rules (src/lib/studio/game-rules.ts) in this language: one download with the link check. */
export const rules: RuleTexts = {
    'G9K-1': { title: 'Derechos sobre todo el juego', text: 'Gráficos, música, fuentes, personajes y código son obra del estudio, tienen licencia por escrito o son de código abierto con una licencia que permite el uso comercial, con la atribución que pida.' },
    'G9K-2': { title: 'Sin copias de otro juego', text: 'Nada de nombres, personajes, gráficos, niveles ni sonidos de un juego existente, aunque se cambie el nombre. El mismo género o la misma mecánica sí se permiten.' },
    'G9K-3': { title: 'Sin apuestas ni juegos de cartas', text: 'Nada de casinos, juegos de cartas, apuestas con dados, tragaperras, apuestas, ruletas de la suerte, cajas de botín ni ninguna mecánica que apueste algo al azar, aunque sea con dinero ficticio.' },
    'G9K-4': { title: 'Sin cripto, NFT ni tokens', text: 'Nada de monederos cripto, NFT, tokens, minería, "jugar para ganar" ni promoción de ninguno de ellos.' },
    'G9K-5': { title: 'Sin anuncios propios, enlaces externos ni promoción cruzada', text: 'Sin red de anuncios, sin enlaces a tiendas o redes sociales, sin botón de "más juegos", sin abrir páginas externas. El nombre del estudio en los créditos sí se permite.' },
    'G9K-6': { title: 'Sin rastreo ni chat con desconocidos', text: 'Sin scripts de analítica o rastreo, sin inicio de sesión propio, sin datos del jugador más allá de lo declarado. Sin chat abierto con desconocidos.' },
    'G9K-7': { title: 'Silencio bajo una capa superpuesta o al salir de la página', text: 'El sonido se detiene cuando Game9K muestra una capa superpuesta (resultado, pausa) o cuando cambia la pestaña o la aplicación, y solo vuelve cuando el jugador regresa.' },
    'G9K-8': { title: 'Una clasificación por edad honesta', text: 'Elige la clasificación que el contenido realmente requiere (Todas las edades, 12+, 16+, 18+; como PEGI). Nada de contenido adulto, violencia explícita ni lenguaje grosero en un juego para todas las edades.' },
    'G9K-9': { title: 'Jugable en el móvil', text: 'Totalmente jugable con el dedo, nada recortado en la orientación declarada, textos y botones lo bastante grandes, funciona en un móvil de gama media.' },
    'G9K-10': { title: 'Rápido, seguro e insertable', text: 'Un enlace https que Game9K pueda insertar, primera pantalla en 5 segundos con 4G, sin recursos http, y que no sea una página del propio Game9K.' },
    'G9K-11': { title: 'Sin fallos, rondas bien registradas', text: 'Sin bloqueos ni pantallas en blanco. Con g9k.js, el inicio y el fin de cada ronda se alternan y la puntuación es un número entero.' },
    'G9K-12': { title: 'Justo, sin manipulación', text: 'Sin esperar ni pagar para seguir jugando, sin cuentas atrás falsas, sin miedo a perder recompensas para retener a los jugadores, sin botones engañosos.' },
    'G9K-13': { title: 'La descripción y la portada coinciden con el juego', text: 'El título, la descripción y la portada muestran el juego que recibirán los jugadores, sin exagerar ni usar gráficos de otro juego.' },
    'G9K-14': { title: 'Sin extraterrestres ni misterios sin explicar', text: 'Nada de personajes, historias ni gráficos sobre extraterrestres, ovnis, lugares encantados o fenómenos misteriosos nunca verificados. Naves espaciales, planetas y robots sí se permiten.' },
};

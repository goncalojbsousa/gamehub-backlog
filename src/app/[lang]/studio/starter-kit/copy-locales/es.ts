import type { StarterKitCopy } from '../copy';

const es: StarterKitCopy = {
    title: 'Kit de inicio para estudios',
    lead: 'Un pequeño juego HTML5 con el SDK de Game9K ya integrado, listo para móvil y portátil. Descárgalo, conviértelo en tu propio juego y envíanoslo.',
    download: 'Descargar el kit (.zip)',
    source: 'Ver el código en GitHub',
    fileNote: 'Menos de 50 kB, licencia MIT, gratis. Sin iniciar sesión.',
    calls: [
        'Informa del progreso de carga',
        'La primera pantalla ya se puede jugar',
        'Empieza una partida',
        'Termina la partida, con su puntuación',
    ],
    stepsTitle: 'Del kit a tu propio juego',
    steps: [
        ['Descarga', 'Descomprime, ejecuta npx serve . en la carpeta y abre host.html para jugar.'],
        ['Hazlo tuyo', 'Cambia el arte, las reglas y el nombre. Conserva las cuatro llamadas al SDK. Puedes pedir ayuda a una IA: AGENTS.md ya le indica qué respetar.'],
        ['Envía', 'Repasa la lista de comprobación, sube el juego a tu propio servidor https y pega el enlace en la página de envío.'],
    ],
    tryTitle: 'Prueba el juego de ejemplo',
    tryLead: 'El juego funciona dentro de una página que simula Game9K. El panel muestra cada evento del SDK que envía el juego y cinco comprobaciones se ponen en verde solas.',
    sampleHow: 'Atrapa la fruta: arrastra la cesta para recoger la fruta que cae durante 60 segundos y esquiva las piedras.',
    play: 'Probar el juego',
    frameTitle: 'Juego de ejemplo y panel de eventos del SDK',
    insideTitle: 'Qué incluye el kit',
    inside: [
        'El juego de ejemplo Atrapa la fruta: tres archivos HTML, CSS y JavaScript, sin bibliotecas, con comentarios en vietnamita e inglés.',
        'g9k.js, la misma versión que usa Game9K.',
        'host.html: un Game9K simulado para comprobar tu juego en tu ordenador.',
        'CHECKLIST.md: qué revisar antes de enviar.',
        'AGENTS.md: instrucciones para asistentes de IA como Claude, Cursor o ChatGPT.',
    ],
    beforeTitle: 'Antes de enviar',
    before: [
        'Haz un juego propio: el ejemplo es solo una muestra y no se publica en Game9K.',
        'Guarda todas las imágenes, sonidos y fuentes en la carpeta del juego, sin llamadas a otros sitios.',
        'Juega una partida completa con el dedo en un móvil.',
    ],
    rules: 'Leer las reglas G9K',
    testGame: 'Probar un juego antes de enviarlo',
    submit: 'Enviar un juego',
};

export default es;

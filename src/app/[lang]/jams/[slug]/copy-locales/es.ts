import type { JamCopy } from '../copy';

const es: JamCopy = {
    kicker: "Game Jam para estudios",
    title: "Game Jam del Tết 2027",
    lead: "Estudios vietnamitas crean juegos con el tema \"Juntos\" para el Tết 2027 (Año de la Cabra). Cada juego pasa el control de calidad de Game9K antes de llegar al estante, y todos juegan gratis durante los 14 días del Tết.",
    themeLabel: "Tema",
    theme: "Juntos",
    themeIdeas: "Volver a casa, envolver pasteles de arroz, limpiar la casa para el Tết, el mercado de flores, felicitar a los abuelos, plantar un árbol en primavera. Cada estudio lo interpreta a su manera.",
    phase: {
        soon: "Inscripciones desde el 5 de enero de 2027",
        open: "Inscripciones abiertas · cierre 23:59 del 24 de enero",
        review: "En control de calidad · el estante abre el 30 de enero",
        play: "Juega ya · hasta el 12 de febrero",
        judging: "Calculando puntuaciones · resultados el 20 de febrero",
        results: "Resultados publicados",
    },
    full: "El jam está completo con {max} juegos. ¡Gracias, estudios!",
    places: "Quedan {left}/{max} plazas",
    submit: "Inscribir un juego",
    submitHint: "Necesitas una cuenta de estudio y tener 18 años o más. Un juego por estudio.",
    update: "Inscribir una edición de Tết de un juego del estante",
    scheduleTitle: "Calendario",
    schedule: [
        {
            when: "5 ene 2027",
            what: "Anuncio, se abren las inscripciones",
        },
        {
            when: "5 – 24 ene",
            what: "Los estudios crean sus juegos (20 días)",
        },
        {
            when: "24 ene, 23:59",
            what: "Fecha límite de inscripción",
        },
        {
            when: "25 – 29 ene",
            what: "Control de calidad de los 4 compromisos; un juego devuelto puede corregirse una vez, hasta el 28 ene",
        },
        {
            when: "30 ene – 12 feb",
            what: "Los juegos aprobados van al estante \"Jam del Tết\"; todos juegan gratis",
        },
        {
            when: "13 – 19 feb",
            what: "Cálculo de datos y valoración del jurado",
        },
        {
            when: "20 feb 2027",
            what: "Resultados (primera luna llena del año)",
        },
    ],
    whoTitle: "Quién puede participar",
    who: [
        "Estudios con cuenta en Game9K; quien envía debe tener 18 años o más.",
        "Un juego por estudio: uno nuevo hecho durante el jam, o una edición de Tết (capítulo, nivel o modo nuevo) de un juego que ya está en Game9K. Ambos compiten en la misma tabla.",
        "El juego funciona en móviles y tiene vietnamita. Se recomienda usar g9k.js (round_start, round_end); sin él también se puede participar.",
        "Máximo 40 juegos. Al llegar a 40, se cierra antes y esta página lo indica.",
        "Se permiten herramientas de IA, pero debes tener los derechos de cada imagen, sonido y línea de código, y declararlos en el formulario de derechos como en cualquier envío.",
    ],
    bannedTitle: "No se acepta, sobre todo en el Tết",
    banned: [
        "Bầu cua, lô tô, xóc đĩa, juegos de cartas del Tết o cualquier juego con apuestas.",
        "Sobres rojos aleatorios tipo caja de botín (al abrir toca mucho o poco). Un sobre fijo por terminar una tarea sí vale.",
        "Fantasmas y demonios, extraterrestres, lo oculto. Ningún ritual religioso como forma de ganar.",
        "Anuncios, conexiones a servidores desconocidos, recogida de datos de jugadores.",
        "Copias de juegos de marca, personajes de otros.",
    ],
    rulesNote: "Además de las 14 reglas G9K y el control de calidad de 4 compromisos de todo juego en Game9K.",
    rulesLink: "Leer las 14 reglas G9K",
    prizesTitle: "Premios",
    prizesLead: "Sin premios en dinero ni votación pública. Los premios son espacios en el sitio:",
    prizes: [
        {
            name: "Ganador del Jam del Tết",
            what: "Tarjeta destacada arriba en la portada durante 14 días, un día de reto diario, insignia de estudio y control de calidad prioritario en Launchpad.",
        },
        {
            name: "Favorito del público",
            what: "Mayor puntuación de datos: lo mismo, 7 días en la portada.",
        },
        {
            name: "Elección del jurado (2)",
            what: "El más bonito y el más fiel al espíritu de cariño: 30 días más en el estante \"Jam del Tết\" e insignia de estudio.",
        },
        {
            name: "Todo juego que pase el control",
            what: "Entra en la biblioteca de Game9K como cualquier juego de estudio, con un dossier de lanzamiento con sus datos de los 14 días del Tết.",
        },
    ],
    scoreTitle: "Puntuación",
    score: [
        "El jurado de Game9K pone el 30%: aspecto, primer minuto claro, tema y espíritu de cariño.",
        "Los datos ponen el 70%: tiempo medio de juego, jugadores que vuelven al día siguiente y a los 7 días, y la parte que abre el juego y juega de verdad. Se compara entre juegos del jam.",
        "Hacen falta 100 jugadores distintos para entrar en el ranking de datos. No cuentan las partidas del propio estudio, las cuentas con menos de 24 horas ni las partidas anómalas; cada jugador cuenta como máximo 60 minutos por juego.",
        "La puntuación del jam solo se muestra desde el día de resultados, para que los estudios hagan buenos juegos en lugar de perseguir números.",
    ],
    judges: "Jurado de Game9K",
    gridTitle: "Juegos del jam",
    gridLead: "Orden aleatorio que cambia cada día, para que todos los juegos tengan su turno arriba.",
    filterLabel: "Filtrar por género",
    filterAll: "Todos",
    by: "de {studio}",
    players: "{n} jugadores",
    avgTime: "media {n} min",
    play: "Jugar",
    empty: "Los juegos están en control de calidad. El estante abre el 30 de enero de 2027.",
    scoresHidden: "Las puntuaciones del jam se anuncian el 20 de febrero de 2027.",
    finalScore: "Puntuación {score}",
    badge: "Termina una ronda en 5 juegos distintos del jam para ganar la insignia \"Paseo por el mercado del Jam del Tết\".",
    rulesFold: "Calendario y reglas del jam",
    backEvent: "Evento del Tết 2027",
};

export default es;

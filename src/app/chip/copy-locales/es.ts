import type { ChipCopy } from '../copy';

const es: ChipCopy = {
    title: 'El teléfono de Chip',
    status: 'El navegante de tu nave',
    stage: 'Etapa Tierra',
    dayOf: 'Día {n}/{total}',
    typing: 'Chip está escribiendo…',
    you: 'Tú',
    missionLabel: 'Misión de hoy',
    play: 'Jugar',
    played: 'Ya jugaste',
    missionDone: '¡Jugaste a {game}! El cerebro navegante de nuestra nave practicó un poco más. ¡Gracias!',
    same: 'El {p} % de los astronautas eligió lo mismo que tú.',
    tomorrow: 'El próximo mensaje llega mañana.',
    noRush: 'Sin prisa: cuando pases por aquí, el mensaje te estará esperando.',
    finished: 'Ya pasaron los 7 días en la Tierra. Cuando tu nave llegue a la Luna, Chip te escribirá otra vez.',
    toJourney: 'Abrir el Viaje',
    sideTitle: '7 días en la Tierra',
    sideLocked: 'Todavía no',
    sideToday: 'Hoy',
    sideNote: 'Un mensaje al día. Perderte un día no cuesta nada: sigues desde donde lo dejaste.',
    restart: 'Leer otra vez desde el principio',
    restartConfirm: '¿Leer otra vez desde el día 1? Tus elecciones anteriores se borrarán en este dispositivo.',
    days: [
        {
            title: 'Chip se despierta',
            intro: [
                'Eh… ¿hay alguien ahí? 👋',
                'Soy Chip, el zorro navegante de tu nave. Me acabo de despertar.',
                'Nuestra nave está aparcada en una playa de Vietnam. Pero todos los relojes de a bordo están mal.',
                '¿Ahí donde estás es de día o de noche?',
            ],
            choices: [
                {
                    label: 'De día',
                    reply: ['Entonces tu mitad de la Tierra está mirando al Sol.', 'La Tierra da una vuelta sobre sí misma en unas 24 horas. La mitad que mira al Sol tiene día.'],
                },
                {
                    label: 'De noche',
                    reply: ['Entonces tu mitad de la Tierra le da la espalda al Sol.', 'La Tierra da una vuelta sobre sí misma en unas 24 horas. La mitad que le da la espalda tiene noche.'],
                },
            ],
            mission: ['Una cosa más: la computadora de la nave olvidó cómo hacer cálculo mental.', '¿Me ayudas a entrenarla durante 60 segundos?'],
            outro: [
                'Oh, la cámara de la nave grabó algo raro.',
                'De día, el viento sopla del mar hacia la orilla. ¡Por la tarde vuelve a soplar hacia el mar!',
                'Nadie encendió un ventilador. Mañana te cuento por qué.',
            ],
        },
        {
            title: 'El secreto del viento',
            intro: [
                '¡Hola! Encontré el secreto del viento.',
                'De día, el sol calienta la tierra más rápido que el mar.',
                'El aire caliente sobre la tierra es ligero y sube. El aire fresco del mar entra a ocupar su lugar. Eso es la brisa marina.',
                'De noche, al revés: la tierra se enfría más rápido que el mar y el viento sopla hacia el mar.',
                'Y tú, ¿qué viento te gusta?',
            ],
            choices: [
                {
                    label: 'Una brisa marina fresquita',
                    reply: ['¡A mí también! La brisa marina lleva vapor de agua, por eso suele ser fresca y húmeda.'],
                },
                {
                    label: 'Aire puro de montaña',
                    reply: ['¡Qué bien! De noche, el aire de la ladera se enfría, pesa más y baja hacia el valle.', 'Eso se llama brisa de montaña.'],
                },
            ],
            mission: ['Hoy quiero ver cómo el viento desvía las cosas.', 'Prueba Duelo de bolas de nieve: calcula el ángulo y la fuerza, ¡y no olvides el viento!'],
            outro: ['Oh, el radar dice que mañana vienen nubes.', 'Me sigo preguntando: ¿de dónde sale el agua de las nubes? Mañana lo averiguamos juntos.'],
        },
        {
            title: 'Adónde va una gota de lluvia',
            intro: [
                '¡Las nubes llegaron de verdad! Conté unas cien.',
                'Lo encontré: casi toda el agua de las nubes se evaporó de mares, ríos y lagos.',
                'El vapor de agua sube, se encuentra con aire frío y se junta en gotitas. Miles de millones de gotitas forman una nube.',
                'Cuando una gota se hace grande y pesada, cae como lluvia, llega a un río y vuelve al mar.',
                'El agua da vueltas así para siempre. Si fueras una gota de lluvia, ¿dónde te gustaría caer?',
            ],
            choices: [
                {
                    label: 'En un bosque',
                    reply: ['Un árbol te bebería por sus raíces y luego te soltaría como vapor por sus hojas.', '¡Y volverías a subir al cielo!'],
                },
                {
                    label: 'En un río',
                    reply: ['Pasarías flotando junto a pueblos y ciudades, hasta llegar al mar.', 'Ese viaje puede durar una semana entera.'],
                },
            ],
            mission: [
                'Cerca del 97 % del agua de la Tierra es agua salada de mar. El agua dulce es muy valiosa.',
                'Cada gota tiene que terminar en su lugar. ¿Practicas con Sudoku?',
            ],
            outro: ['Mmm, alguien me dijo que el invierno es frío porque la Tierra se aleja del Sol.', 'Suena lógico. Pero quiero comprobarlo. ¡Mañana te cuento!'],
        },
        {
            title: 'Por qué hay estaciones',
            intro: [
                'Lo comprobé, y… ¡era falso!',
                'A principios de enero, la Tierra está justo en su punto más cercano al Sol en todo el año. Justo cuando hace frío en el norte de Vietnam.',
                'El secreto está en el eje de la Tierra. Está inclinado unos 23,44 grados.',
                'La mitad inclinada hacia el Sol recibe luz más directa y días más largos. Esa mitad tiene verano.',
                'Y tú, ¿qué estación te gusta más?',
            ],
            choices: [
                {
                    label: 'Verano, días de playa',
                    reply: ['En verano, la mitad norte de la Tierra se inclina hacia el Sol.', 'El sol pega más fuerte, ¡no olvides tu gorra!'],
                },
                {
                    label: 'Invierno, abrigos calentitos',
                    reply: ['En invierno, la mitad norte se inclina lejos del Sol.', 'La luz llega inclinada, los días se acortan y las noches se alargan.'],
                },
            ],
            mission: ['Hoy quiero entender la inclinación y el equilibrio.', '¡Prueba Construye la torre: suelta un piso un poco torcido y la torre se inclina enseguida!'],
            outro: ['Mañana pienso aguantar la respiración para ver qué hay en el aire.', 'Espera, aguantar tanto la respiración cansa… ¿Me ayudas mañana?'],
        },
        {
            title: 'Qué hay en el aire',
            intro: [
                'Medí el aire con los sensores de la nave.',
                'Cerca del 78 % es nitrógeno. Cerca del 21 % es oxígeno, el gas que estás respirando.',
                'El resto es muy poquito, y el CO₂ es parte de él.',
                'Las plantas usan el CO₂ y la luz del sol para crecer, y luego sueltan oxígeno para que todos respiremos.',
                'Si pudieras plantar un árbol, ¿cuál sería?',
            ],
            choices: [
                {
                    label: 'Un árbol frutal',
                    reply: ['¡Genial! Oxígeno y además fruta dulce.', 'En muchos huertos de Vietnam crecen mangos, yacas y longanes.'],
                },
                {
                    label: 'Un árbol de sombra',
                    reply: ['¡Qué lindo! Un árbol grande tapa el sol y mantiene la calle más fresca en verano.'],
                },
            ],
            mission: ['Hace mucho tiempo, los niños solían jugar O An Quan a la sombra de un árbol.', '¿Juegas una partida conmigo? ¡Recuerda pensar unas jugadas por adelantado!'],
            outro: ['Oh, acabo de encontrar una foto muy vieja en la memoria de la nave.', 'Es casi negra, con un puntito brillante. Mañana te cuento qué es ese punto.'],
        },
        {
            title: 'Un puntito brillante',
            intro: [
                '¡Lo busqué! La foto la tomó la sonda Voyager 1 en 1990.',
                'La Voyager 1 estaba a unos 6000 millones de km de casa. Giró su cámara para mirar atrás.',
                'Ese puntito brillante… es la Tierra.',
                'Todas las personas que has conocido, cada bosque, cada río, están en ese punto.',
                'Al mirar la foto, ¿qué sientes?',
            ],
            choices: [
                {
                    label: 'La Tierra es muy pequeña',
                    reply: ['Lo es. Siendo tan pequeña, necesita todavía más cuidado.'],
                },
                {
                    label: 'Quiero protegerla',
                    reply: ['¡Yo también! Cuidar el mundo y cuidarnos entre todos es el trabajo de toda nuestra nave.'],
                },
            ],
            mission: ['Hoy entrenamos una vista aguda, como la cámara de la Voyager.', '¡Juega Disparos de estrellas en círculo conmigo!'],
            outro: ['Mañana es el día más importante de la semana.', 'La nave está casi lista para dejar la Tierra. ¡Necesito que elijas algo!'],
        },
        {
            title: 'Listos para dejar la Tierra',
            intro: [
                'Nuestra próxima parada es la Luna, a unos 384.400 km de la Tierra en promedio.',
                'La luz recorre esa distancia en poco más de 1 segundo. ¡Nuestra nave necesita mucha más energía!',
                'La nave vuela con XP. Cada partida que juegas le suma energía.',
                'Puedes ir solo, pero con compañía es mucho más divertido. ¿A quién te gustaría llevar?',
            ],
            choices: [
                {
                    label: 'A mis amigos',
                    reply: ['¡Genial! Cuando crees un grupo de amigos, todo el grupo comparte una nave.'],
                    link: 'Crear un grupo de amigos',
                },
                {
                    label: 'A mi familia',
                    reply: ['¡Qué lindo! Toda la familia en una nave, jugando juntos por las tardes.'],
                    link: 'Crear un grupo familiar',
                },
            ],
            mission: ['Antes de despegar, un navegante mantiene la calma y el cuidado.', 'El último juego de esta semana es Buscaminas. ¡Pruébalo!'],
            outro: [
                'Gracias por pasar estos 7 días conmigo. La Tierra es mucho más bonita de lo que pensaba.',
                'Nos vemos en la Luna. ¡Cuando la nave llegue, te escribo enseguida!',
            ],
        },
    ],
};

export default es;

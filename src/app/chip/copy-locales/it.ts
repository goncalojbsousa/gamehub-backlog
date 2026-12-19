import type { ChipCopy } from '../copy';

const it: ChipCopy = {
    title: 'Il telefono di Chíp',
    status: 'Il navigatore della tua nave',
    stage: 'Tappa Terra',
    dayOf: 'Giorno {n}/{total}',
    typing: 'Chíp sta scrivendo…',
    you: 'Tu',
    missionLabel: 'Missione di oggi',
    play: 'Gioca',
    played: 'Ci hai giocato',
    missionDone: 'Hai giocato a {game}! Il cervello navigatore della nostra nave si è allenato un altro po’. Grazie!',
    same: 'Il {p}% degli astronauti ha scelto come te.',
    tomorrow: 'Il prossimo messaggio arriva domani.',
    noRush: 'Nessuna fretta: quando passi, il messaggio ti aspetta qui.',
    finished: 'Ecco i 7 giorni sulla Terra. Quando la tua nave arriverà sulla Luna, Chíp ti scriverà di nuovo.',
    toJourney: 'Apri il Viaggio',
    sideTitle: '7 giorni sulla Terra',
    sideLocked: 'Non ancora',
    sideToday: 'Oggi',
    sideNote: 'Un messaggio al giorno. Saltare un giorno non costa niente: riprendi da dove eri rimasto.',
    restart: 'Rileggi dall’inizio',
    restartConfirm: 'Rileggere dal giorno 1? Le tue scelte precedenti verranno cancellate su questo dispositivo.',
    days: [
        {
            title: 'Chíp si sveglia',
            intro: [
                'Ehm… c’è qualcuno? 👋',
                'Sono Chíp, la volpe navigatrice della tua nave. Mi sono appena svegliato.',
                'La nostra nave è ferma su una spiaggia del Vietnam. Ma tutti gli orologi a bordo sono sbagliati.',
                'Lì da te è giorno o notte?',
            ],
            choices: [
                {
                    label: 'È giorno',
                    reply: ['Allora la tua metà della Terra è rivolta verso il Sole.', 'La Terra fa un giro su se stessa in circa 24 ore. La metà rivolta verso il Sole ha il giorno.'],
                },
                {
                    label: 'È notte',
                    reply: ['Allora la tua metà della Terra dà le spalle al Sole.', 'La Terra fa un giro su se stessa in circa 24 ore. La metà che dà le spalle ha la notte.'],
                },
            ],
            mission: ['Un’altra cosa: il computer della nave ha dimenticato come fare i calcoli a mente.', 'Mi aiuti ad allenarlo per 60 secondi?'],
            outro: [
                'Oh, la telecamera della nave ha ripreso una cosa strana.',
                'Di giorno il vento soffia dal mare verso la riva. La sera torna a soffiare verso il mare!',
                'Nessuno ha acceso un ventilatore. Domani ti spiego perché.',
            ],
        },
        {
            title: 'Il segreto del vento',
            intro: [
                'Ciao! Ho scoperto il segreto del vento.',
                'Di giorno il sole scalda la terra più in fretta del mare.',
                'L’aria calda sopra la terra è leggera e sale. L’aria fresca del mare arriva a prendere il suo posto. È la brezza di mare.',
                'Di notte è il contrario: la terra si raffredda più in fretta del mare e il vento soffia al largo.',
                'E tu, che vento ti piace?',
            ],
            choices: [
                {
                    label: 'Una fresca brezza di mare',
                    reply: ['Anche a me! La brezza di mare porta vapore acqueo, quindi di solito è fresca e umida.'],
                },
                {
                    label: 'Aria pulita di montagna',
                    reply: ['Bello! Di notte l’aria sul fianco della montagna si raffredda, diventa più pesante e scivola giù a valle.', 'Si chiama brezza di monte.'],
                },
            ],
            mission: ['Oggi voglio vedere come il vento fa deviare le cose.', 'Prova Duello a palle di neve: calcola l’angolo e la forza, e non dimenticare il vento!'],
            outro: ['Oh, il radar dice che domani arrivano le nuvole.', 'Continuo a chiedermelo: da dove viene l’acqua delle nuvole? Scopriamolo insieme domani.'],
        },
        {
            title: 'Dove va una goccia di pioggia',
            intro: [
                'Le nuvole sono arrivate davvero! Ne ho contate un centinaio.',
                'Ho scoperto: quasi tutta l’acqua delle nuvole è evaporata da mari, fiumi e laghi.',
                'Il vapore acqueo sale, incontra l’aria fredda e si raccoglie in goccioline minuscole. Miliardi di goccioline formano una nuvola.',
                'Quando una goccia diventa grande e pesante, cade come pioggia, scorre in un fiume e torna al mare.',
                'L’acqua continua a girare così per sempre. Se fossi una goccia di pioggia, dove vorresti cadere?',
            ],
            choices: [
                {
                    label: 'In un bosco',
                    reply: ['Un albero ti berrebbe con le radici, poi ti rilascerebbe come vapore dalle foglie.', 'E torneresti su nel cielo!'],
                },
                {
                    label: 'In un fiume',
                    reply: ['Passeresti accanto a paesi e città, fino ad arrivare al mare.', 'Quel viaggio può durare una settimana intera.'],
                },
            ],
            mission: [
                'Circa il 97% dell’acqua della Terra è acqua salata di mare. L’acqua dolce è preziosa.',
                'Ogni goccia deve finire al suo posto. Ti alleni con Sudoku?',
            ],
            outro: ['Mmh, qualcuno mi ha detto che d’inverno fa freddo perché la Terra si allontana dal Sole.', 'Sembra logico. Ma voglio controllare. Domani ti faccio sapere!'],
        },
        {
            title: 'Perché ci sono le stagioni',
            intro: [
                'Ho controllato, e… era sbagliato!',
                'A inizio gennaio la Terra è proprio nel punto più vicino al Sole di tutto l’anno. Proprio quando nel nord del Vietnam fa freddo.',
                'Il segreto è l’asse della Terra. È inclinato di circa 23,44 gradi.',
                'La metà inclinata verso il Sole riceve luce più diretta e giornate più lunghe. Quella metà ha l’estate.',
                'E tu, quale stagione ti piace di più?',
            ],
            choices: [
                {
                    label: 'L’estate, giornate al mare',
                    reply: ['D’estate la metà nord della Terra è inclinata verso il Sole.', 'Il sole picchia di più, quindi ricordati il cappello!'],
                },
                {
                    label: 'L’inverno, cappotti caldi',
                    reply: ['D’inverno la metà nord è inclinata lontano dal Sole.', 'La luce arriva obliqua, le giornate si accorciano e le notti si allungano.'],
                },
            ],
            mission: ['Oggi voglio capire l’inclinazione e l’equilibrio.', 'Prova Costruisci la torre: sgancia un piano un po’ storto e la torre pende subito!'],
            outro: ['Domani ho in mente di trattenere il respiro per vedere cosa c’è nell’aria.', 'Aspetta, trattenere il respiro così a lungo stanca… Mi aiuti domani?'],
        },
        {
            title: 'Cosa c’è nell’aria',
            intro: [
                'Ho misurato l’aria con i sensori della nave.',
                'Circa il 78% è azoto. Circa il 21% è ossigeno, il gas che stai respirando.',
                'Il resto è pochissimo, e la CO₂ ne fa parte.',
                'Le piante usano la CO₂ e la luce del sole per crescere, poi liberano ossigeno da respirare per tutti.',
                'Se potessi piantare un albero, quale sceglieresti?',
            ],
            choices: [
                {
                    label: 'Un albero da frutto',
                    reply: ['Fantastico! Ossigeno e pure frutta dolce.', 'In tanti giardini del Vietnam crescono manghi, jackfruit e longan.'],
                },
                {
                    label: 'Un albero da ombra',
                    reply: ['Che bello! Un grande albero ripara dal sole e tiene la strada più fresca d’estate.'],
                },
            ],
            mission: ['Tanto tempo fa, i bambini giocavano spesso a O An Quan all’ombra di un albero.', 'Facciamo una partita insieme? Ricordati di pensare qualche mossa in anticipo!'],
            outro: ['Oh, ho appena trovato una foto vecchissima nella memoria della nave.', 'È quasi nera, con un solo puntino luminoso. Domani ti dico cos’è quel puntino.'],
        },
        {
            title: 'Un puntino luminoso',
            intro: [
                'Ho cercato! La foto è stata scattata dalla sonda Voyager 1 nel 1990.',
                'Voyager 1 era a circa 6 miliardi di km da casa. Ha girato la telecamera per guardarsi indietro.',
                'Quel puntino luminoso… è la Terra.',
                'Tutte le persone che hai conosciuto, ogni bosco, ogni fiume, sono in quel puntino.',
                'Guardando la foto, cosa provi?',
            ],
            choices: [
                {
                    label: 'La Terra è così piccola',
                    reply: ['È vero. Così piccola, ha ancora più bisogno di cure.'],
                },
                {
                    label: 'Voglio proteggerla',
                    reply: ['Anch’io! Prendersi cura del mondo e gli uni degli altri è il lavoro di tutta la nostra nave.'],
                },
            ],
            mission: ['Oggi alleniamo uno sguardo acuto, come la telecamera di Voyager.', 'Gioca a Tiro alle stelle nel cerchio con me!'],
            outro: ['Domani è il giorno più importante della settimana.', 'La nave è quasi pronta a lasciare la Terra. Ho bisogno che tu scelga una cosa!'],
        },
        {
            title: 'Pronti a lasciare la Terra',
            intro: [
                'La nostra prossima tappa è la Luna, in media a circa 384.400 km dalla Terra.',
                'La luce percorre quella distanza in poco più di 1 secondo. La nostra nave ha bisogno di molta più energia!',
                'La nave vola con gli XP. Ogni partita che giochi aggiunge energia.',
                'Puoi andare da solo, ma in compagnia è molto più divertente. Chi vorresti portare?',
            ],
            choices: [
                {
                    label: 'I miei amici',
                    reply: ['Fantastico! Quando crei un gruppo di amici, tutto il gruppo condivide una nave.'],
                    link: 'Crea un gruppo di amici',
                },
                {
                    label: 'La mia famiglia',
                    reply: ['Che bello! Tutta la famiglia su una nave, a giocare insieme la sera.'],
                    link: 'Crea un gruppo famiglia',
                },
            ],
            mission: ['Prima del decollo, un navigatore resta calmo e attento.', 'L’ultimo gioco della settimana è Campo minato. Provalo!'],
            outro: [
                'Grazie per aver passato questi 7 giorni con me. La Terra è molto più bella di quanto pensassi.',
                'Ci vediamo sulla Luna. Appena la nave arriva, ti scrivo subito!',
            ],
        },
    ],
};

export default it;

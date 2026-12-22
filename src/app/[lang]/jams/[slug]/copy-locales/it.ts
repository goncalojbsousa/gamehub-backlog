import type { JamCopy } from '../copy';

const it: JamCopy = {
    kicker: "Game Jam per studi",
    title: "Game Jam del Tết 2027",
    lead: "Studi vietnamiti creano giochi sul tema \"Insieme\" per il Tết 2027 (anno della Capra). Ogni gioco supera il controllo qualità di Game9K prima di arrivare sullo scaffale, e tutti giocano gratis per i 14 giorni del Tết.",
    themeLabel: "Tema",
    theme: "Insieme",
    themeIdeas: "Tornare a casa, avvolgere dolci di riso, pulire la casa per il Tết, il mercato dei fiori, fare gli auguri ai nonni, piantare un albero in primavera. Ogni studio lo interpreta liberamente.",
    phase: {
        soon: "Iscrizioni dal 5 gennaio 2027",
        open: "Iscrizioni aperte · scadenza 23:59 del 24 gennaio",
        review: "Controllo qualità in corso · lo scaffale apre il 30 gennaio",
        play: "Gioca ora · fino al 12 febbraio",
        judging: "Calcolo dei punteggi · risultati il 20 febbraio",
        results: "Risultati pubblicati",
    },
    full: "Il jam è al completo con {max} giochi. Grazie, studi!",
    places: "Restano {left}/{max} posti",
    submit: "Iscrivi un gioco",
    submitHint: "Serve un account studio e avere almeno 18 anni. Un gioco per studio.",
    update: "Iscrivi un’edizione del Tết di un gioco già sullo scaffale",
    scheduleTitle: "Calendario",
    schedule: [
        {
            when: "5 gen 2027",
            what: "Annuncio, iscrizioni aperte",
        },
        {
            when: "5 – 24 gen",
            what: "Gli studi creano i giochi (20 giorni)",
        },
        {
            when: "24 gen, 23:59",
            what: "Scadenza delle iscrizioni",
        },
        {
            when: "25 – 29 gen",
            what: "Controllo dei 4 impegni; un gioco rimandato si può correggere una volta, entro il 28 gen",
        },
        {
            when: "30 gen – 12 feb",
            what: "I giochi approvati sullo scaffale \"Jam del Tết\"; tutti giocano gratis",
        },
        {
            when: "13 – 19 feb",
            what: "Calcolo dei punteggi dai dati, voti della giuria",
        },
        {
            when: "20 feb 2027",
            what: "Risultati (prima luna piena dell’anno)",
        },
    ],
    whoTitle: "Chi può partecipare",
    who: [
        "Studi con un account Game9K; chi invia deve avere almeno 18 anni.",
        "Un gioco per studio: un gioco nuovo fatto durante il jam, oppure un’edizione del Tết (nuovo capitolo, livello o modalità) di un gioco già su Game9K. Entrambi nella stessa classifica.",
        "Il gioco funziona sul telefono e ha il vietnamita. Si consiglia di usare g9k.js (round_start, round_end); senza si può comunque partecipare.",
        "Al massimo 40 giochi. Arrivati a 40, le iscrizioni chiudono prima e questa pagina lo dice.",
        "Gli strumenti di IA sono ammessi, ma devi avere i diritti su ogni immagine, suono e riga di codice, e dichiararli nel modulo dei diritti come per ogni gioco.",
    ],
    bannedTitle: "Non ammesso, soprattutto al Tết",
    banned: [
        "Bầu cua, lô tô, xóc đĩa, giochi di carte del Tết o qualsiasi gioco con scommesse.",
        "Buste rosse casuali tipo loot box (apri e vinci tanto o poco). Una busta fissa per un compito finito va bene.",
        "Fantasmi e demoni, alieni, occultismo. Nessun rito religioso come modo per vincere.",
        "Pubblicità, chiamate a server sconosciuti, raccolta di dati dei giocatori.",
        "Copie di giochi di marca, personaggi di altri.",
    ],
    rulesNote: "Oltre alle 14 regole G9K e al controllo dei 4 impegni di ogni gioco su Game9K.",
    rulesLink: "Leggi le 14 regole G9K",
    prizesTitle: "Premi",
    prizesLead: "Niente premi in denaro e niente voto pubblico. I premi sono spazi sul sito:",
    prizes: [
        {
            name: "Vincitore del Jam del Tết",
            what: "Scheda in evidenza in cima alla home per 14 giorni, un giorno di sfida quotidiana, badge dello studio, controllo qualità prioritario su Launchpad.",
        },
        {
            name: "Preferito dei giocatori",
            what: "Punteggio dati più alto: come sopra, 7 giorni in home.",
        },
        {
            name: "Scelta della giuria (2)",
            what: "Il più bello e il più fedele allo spirito di affetto: 30 giorni in più sullo scaffale \"Jam del Tết\", badge dello studio.",
        },
        {
            name: "Ogni gioco approvato",
            what: "Entra nella libreria di Game9K come ogni gioco di studio, con un dossier di lancio con i numeri dei 14 giorni del Tết.",
        },
    ],
    scoreTitle: "Punteggio",
    score: [
        "La giuria di Game9K vale il 30%: aspetto, primo minuto chiaro, tema, spirito di affetto.",
        "I dati valgono il 70%: tempo medio di gioco, giocatori che tornano dopo 1 giorno e dopo 7 giorni, quota di chi apre il gioco e gioca davvero. Confronto tra i giochi del jam.",
        "Servono 100 giocatori diversi per entrare nella classifica dei dati. Non contano le partite dello studio stesso, gli account con meno di 24 ore e le partite anomale; ogni giocatore conta al massimo 60 minuti per gioco.",
        "I punteggi del jam compaiono solo dal giorno dei risultati, perché gli studi facciano bei giochi invece di inseguire i numeri.",
    ],
    judges: "Giuria di Game9K",
    gridTitle: "Giochi del jam",
    gridLead: "Ordine casuale, nuovo ogni giorno, così ogni gioco ha il suo turno in cima.",
    filterLabel: "Filtra per genere",
    filterAll: "Tutti",
    by: "di {studio}",
    players: "{n} giocatori",
    avgTime: "media {n} min",
    play: "Gioca",
    empty: "I giochi sono in controllo qualità. Lo scaffale apre il 30 gennaio 2027.",
    scoresHidden: "I punteggi del jam saranno annunciati il 20 febbraio 2027.",
    finalScore: "Punteggio jam {score}",
    badge: "Completa un round in 5 giochi diversi del jam per ottenere il badge \"Passeggiata al mercato del Jam del Tết\".",
    rulesFold: "Calendario e regole del jam",
    backEvent: "Evento del Tết 2027",
};

export default it;

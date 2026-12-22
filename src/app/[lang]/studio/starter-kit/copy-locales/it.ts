import type { StarterKitCopy } from '../copy';

const it: StarterKitCopy = {
    title: 'Kit iniziale per gli studi',
    lead: 'Un piccolo gioco HTML5 già collegato all’SDK di Game9K, pronto per telefono e portatile. Scaricalo, trasformalo nel tuo gioco e inviacelo.',
    download: 'Scarica il kit (.zip)',
    source: 'Vedi il codice su GitHub',
    fileNote: 'Meno di 50 kB, licenza MIT, gratis. Nessun accesso richiesto.',
    calls: [
        'Comunica l’avanzamento del caricamento',
        'La prima schermata è giocabile',
        'Inizia una partita',
        'La partita è finita, con il punteggio',
    ],
    stepsTitle: 'Dal kit al tuo gioco',
    steps: [
        ['Scarica', 'Decomprimi, esegui npx serve . nella cartella e apri host.html per giocare.'],
        ['Fallo tuo', 'Cambia grafica, regole e nome. Mantieni le quattro chiamate all’SDK. Puoi farti aiutare da un’IA: AGENTS.md le spiega già cosa rispettare.'],
        ['Invia', 'Segui la lista di controllo, metti il gioco sul tuo server https e incolla il link nella pagina di invio.'],
    ],
    tryTitle: 'Prova il gioco di esempio',
    tryLead: 'Il gioco gira dentro una pagina che simula Game9K. Il pannello mostra ogni evento SDK inviato dal gioco e cinque controlli diventano verdi da soli.',
    sampleHow: 'Prendi la frutta: trascina il cesto per raccogliere la frutta che cade per 60 secondi ed evita i sassi.',
    play: 'Prova il gioco',
    frameTitle: 'Gioco di esempio e pannello degli eventi SDK',
    insideTitle: 'Cosa c’è nel kit',
    inside: [
        'Il gioco di esempio Prendi la frutta: tre file HTML, CSS e JavaScript, senza librerie, commentati in vietnamita e inglese.',
        'g9k.js, la stessa versione in uso su Game9K.',
        'host.html: un Game9K simulato per controllare il gioco sul tuo computer.',
        'CHECKLIST.md: cosa controllare prima dell’invio.',
        'AGENTS.md: istruzioni per assistenti IA come Claude, Cursor o ChatGPT.',
    ],
    beforeTitle: 'Prima di inviare',
    before: [
        'Crea un gioco tuo: l’esempio è solo un modello e non viene pubblicato su Game9K.',
        'Tieni immagini, suoni e font nella cartella del gioco, senza chiamate ad altri siti.',
        'Gioca una partita completa con il dito su un telefono.',
    ],
    rules: 'Leggi le regole G9K',
    testGame: 'Prova un gioco prima di inviarlo',
    submit: 'Invia un gioco',
};

export default it;

import type { StudyNotesCopy } from '../copy';

const copy: StudyNotesCopy = {
    title: 'Invia conoscenze al quaderno di studio del giocatore',
    lead: 'Per i giochi che insegnano qualcosa; facoltativo. Il gioco invia solo l’id della nota. Nel quaderno compare il testo letto e approvato da Game9K.',
    file: 'Metti {file} accanto a index.html, in vietnamita e inglese, con una fonte consultabile.',
    call: 'Fai una chiamata quando il giocatore lo ha appena incontrato nel gioco.',
    review: 'Invia il gioco come al solito. Una persona di Game9K legge questo file durante la revisione; se cambia, viene riletto. Gli id non approvati sono ignorati e il gioco continua a funzionare.',
    paste: 'Incolla qui {file} per controllarlo. Il testo non viene inviato da nessuna parte.',
    check: 'Controlla il file',
    copy: 'Copia il file di esempio',
    copied: 'Copiato',
    ok: 'Conforme allo standard: {n} note.',
    log: 'Nota per il quaderno: {id}',
    err: {
        json: 'Il file non è un JSON valido.',
        version: 'Serve "version": {version}.',
        empty: 'L’elenco "notes" è vuoto.',
        many: 'Al massimo {max} note per gioco.',
        id: 'L’id usa a-z, 0-9 e trattini, al massimo 40 caratteri.',
        twice: 'Questo id è usato due volte.',
        kind: '"kind" è "tip" (aiuto quando ci si blocca) o "found" (scoperta).',
        words: 'Manca il testo. Ogni nota richiede vietnamita (vi) e inglese (en).',
        long: 'Troppo lungo. Titolo: al massimo {title} caratteri; testo: {text}.',
        plain: 'Solo testo semplice: niente link né tag HTML.',
        field: 'Lo standard non ha questo campo.',
        illness: 'Il quaderno comune non nomina questa malattia grave. Dillo in altro modo, per esempio "cellule insolite".',
    },
};

export default copy;

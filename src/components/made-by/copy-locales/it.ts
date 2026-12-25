import type { MadeByCopy } from '../copy';

const it: MadeByCopy = {
    title: 'Chi ha fatto questo gioco',
    part: { art: 'immagini', audio: 'suoni e musica', text: 'testi e dialoghi', voice: 'voci', code: 'codice' },
    level: { HUMAN: 'Fatto da persone', ASSISTED: 'Fatto da persone con l’aiuto dell’IA', AI: 'Creato con l’IA, scelto e modificato da persone', NONE: 'Il gioco non ne ha' },
    undeclared: 'Non dichiarato',
    pending: 'Dichiarato, Game9K lo sta verificando',
    byStudio: 'Secondo la dichiarazione dello studio.',
    byGame9k: 'Secondo la dichiarazione di Game9K.',
    formTitle: 'Chi ha fatto ogni parte del gioco?',
    formLead: 'Le risposte compaiono nella pagina del gioco dopo la verifica di Game9K. Usare l’IA non penalizza un gioco.',
    pick: 'Scegli',
    aiNote: 'Quali strumenti di IA, per quali parti',
    adminWaiting: 'In attesa di conferma',
    adminConfirmed: 'Confermato',
    adminConfirm: 'Conferma',
    adminSave: 'Salva e conferma',
    adminUndo: 'Annulla la conferma',
    adminChanged: 'La dichiarazione è appena cambiata. Ricarica la pagina e controllala di nuovo.',
};

export default it;

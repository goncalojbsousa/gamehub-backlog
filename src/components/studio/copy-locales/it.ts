import type { ScanCopy } from '../copy';
import type { RuleTexts } from '@/src/lib/studio/game-rules';

const it: ScanCopy = {
    title: 'Controllo automatico del link',
    running: 'Lettura della pagina del gioco…',
    failed: 'Il controllo ora non è disponibile. Puoi comunque inviare il gioco.',
    clean: 'Nessun problema trovato. Il team di Game9K lo prova comunque prima della pubblicazione.',
    must: 'Da correggere',
    should: 'Meglio correggere',
    seen: '{ok} controlli superati su {n}:',
    names: {
        open: 'La pagina del gioco si apre',
        frame: 'Si può incorporare su Game9K',
        safe: 'Niente pubblicità per adulti o pop-up',
        noAds: 'Nessuna rete pubblicitaria',
        noTrackers: 'Nessun tracciamento dei giocatori',
        noGambling: 'Nessuna parola sul gioco d’azzardo',
        secure: 'Ogni file via https',
        mobile: 'Tag viewport per telefoni',
        rounds: 'Segnala i suoi round (g9k.js)',
    },
    ok: 'Ok',
    skip: 'Saltato',
    again: 'Controlla di nuovo',
    fix: {
        open: 'La pagina del gioco non si apre. Prova il link in una finestra privata.',
        frame: 'Il server del gioco non permette l’incorporamento. Togli X-Frame-Options, oppure aggiungi {site} a frame-ancestors.',
        safe: 'La pagina carica una rete di pubblicità per adulti o pop-up. Qui giocano bambini, quindi va tolta.',
        noAds: 'La pagina chiama una rete pubblicitaria. Game9K non mostra le pubblicità proprie dei giochi: toglile, oppure usa il g9k.js automatico.',
        noTrackers: 'La pagina traccia i giocatori. Toglilo dalla build che invii a Game9K.',
        noGambling: 'La pagina o il titolo parlano di gioco d’azzardo. Game9K non accetta giochi d’azzardo, di carte o da casinò.',
        secure: 'La pagina carica file via http://. I browser li bloccano; usa https://.',
        mobile: 'Manca il tag viewport, quindi sui telefoni il gioco sembrerà minuscolo.',
        rounds: 'Sembra che il gioco non segnali i suoi round. Aggiungi g9k.js per record personali e sfide.',
    },
    portal: 'Il gioco ha già l’SDK di un altro portale. Basta una riga di g9k.js automatico; non serve scrivere codice.',
    ownDomain: 'Questo link porta a Game9K stesso (direttamente o tramite un reindirizzamento). Il gioco deve stare sul tuo dominio.',
};

export default it;

/** The G9K rules (src/lib/studio/game-rules.ts) in this language: one download with the link check. */
export const rules: RuleTexts = {
    'G9K-1': { title: 'Diritti su tutto ciò che è nel gioco', text: 'Grafica, musica, font, personaggi e codice sono realizzati dallo studio, concessi in licenza scritta, oppure open source con una licenza che consente l’uso commerciale, citati come richiede.' },
    'G9K-2': { title: 'Nessuna copia di un altro gioco', text: 'Nessun nome, personaggio, grafica, livello o suono di un gioco esistente, nemmeno rinominato. Lo stesso genere o la stessa meccanica vanno bene.' },
    'G9K-3': { title: 'Niente gioco d’azzardo né giochi di carte', text: 'Niente casinò, giochi di carte, scommesse sui dadi, slot, puntate, ruote della fortuna, loot box o qualsiasi meccanica che punti qualcosa sulla fortuna, anche con denaro finto.' },
    'G9K-4': { title: 'Niente cripto, NFT o token', text: 'Niente portafogli cripto, NFT, token, mining, «gioca per guadagnare» né promozione di nessuno di questi.' },
    'G9K-5': { title: 'Niente pubblicità propria, link esterni o promozione incrociata', text: 'Nessuna rete pubblicitaria, nessun link a negozi o social, nessun pulsante «altri giochi», nessuna apertura di pagine esterne. Il nome dello studio nei crediti va bene.' },
    'G9K-6': { title: 'Nessun tracciamento, nessuna chat con sconosciuti', text: 'Nessuno script di analisi o tracciamento, nessun accesso proprio, nessun dato dei giocatori oltre quanto dichiarato. Nessuna chat aperta con sconosciuti.' },
    'G9K-7': { title: 'Silenzio sotto un overlay o quando si lascia la pagina', text: 'Il suono si ferma quando Game9K mostra un overlay (risultato, pausa), quando cambia la scheda o l’app, e torna solo quando il giocatore ritorna.' },
    'G9K-8': { title: 'Una classificazione d’età onesta', text: 'Scegli la classificazione che il contenuto richiede davvero (Per tutti, 12+, 16+, 18+; come PEGI). Niente contenuti per adulti, splatter o linguaggio volgare in un gioco per tutti.' },
    'G9K-9': { title: 'Giocabile su telefono', text: 'Completamente giocabile al tocco, niente tagliato nell’orientamento dichiarato, testi e pulsanti abbastanza grandi, funziona su un telefono di fascia media.' },
    'G9K-10': { title: 'Veloce, sicuro, incorporabile', text: 'Un link https che Game9K può incorporare in un frame, prima schermata entro 5 secondi in 4G, nessuna risorsa http, e non una pagina di Game9K stesso.' },
    'G9K-11': { title: 'Nessun crash, round segnalati correttamente', text: 'Nessun blocco né schermata bianca. Con g9k.js, inizi e fini dei round si alternano e il punteggio è un numero intero.' },
    'G9K-12': { title: 'Equo, senza manipolazione', text: 'Niente attese o pagamenti per continuare a giocare, niente conti alla rovescia falsi, niente paura di perdere ricompense per trattenere i giocatori, niente pulsanti ingannevoli.' },
    'G9K-13': { title: 'Descrizione e copertina corrispondono al gioco', text: 'Titolo, descrizione e copertina mostrano il gioco che i giocatori avranno, senza esagerazioni né grafica di un altro gioco.' },
    'G9K-14': { title: 'Niente alieni, niente misteri inspiegati', text: 'Nessun personaggio, storia o grafica su alieni, UFO, luoghi infestati o fenomeni misteriosi mai verificati. Astronavi, pianeti e robot vanno bene.' },
};

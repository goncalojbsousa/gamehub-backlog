import type { StickerCopy } from '../sticker-copy';

const it: StickerCopy = {
    title: 'Anticipazione stampa degli adesivi',
    lead: 'Scegli un disegno dal inventario degli oggetti di Chip e lascialo sul portatile, sul telefono o sulla scatola per vedere come si stampa.',
    inventory: 'Inventario adesivi di Chip',
    group: {
        garage: 'Garage',
        station: 'Stazione',
        family: 'La famiglia',
    },
    target: {
        laptop: 'Portatile',
        phone: 'Telefono',
        box: 'Scatola',
    },
    pickSticker: 'Scegli un adesivo, poi tocca un oggetto per stamparlo.',
    placed: '{n} adesivo/i stampato/i',
    remove: 'Rimuovi questo adesivo',
    clear: 'Rimuovi tutti',
    empty: 'Nessun adesivo stampato ancora. Scegli un disegno sopra e tocca un oggetto.',
    hint: 'Trascina per guardare, Ctrl + rotella per ingrandire.',
    loading: 'Chip apre l\'anticipazione degli adesivi…',
    studio: {
        tapObject: "Tocca: {target}, per attaccarlo. Col mouse puoi anche trascinarlo.",
        adjust: "Trascina l’adesivo per spostarlo. Sotto cambi misura e rotazione.",
        center: "Attacca al centro",
        size: "Largo {n} mm",
        turnLeft: "Gira a sinistra",
        turnRight: "Gira a destra",
    },
    print: {
        open: "Stampa A4 / Anteprima",
        close: "Chiudi",
        currentOnly: "Solo {target} ({count})",
        allObjects: "Tutti gli oggetti ({count})",
        allTargets: "Tutti gli oggetti",
        cutGuides: "Includi guide di taglio tratteggiate e segni di ritaglio",
        empty: "Nessun adesivo su {target} per ora.",
        emptyHint: "Scegli un adesivo e tocca un oggetto per aggiungerlo al foglio A4.",
        preparing: "Preparazione delle immagini di stampa…",
        download: "SCARICA PDF A4",
        downloading: "Creazione PDF…",
        hint: "Stampa il PDF al 100% (dimensioni reali) su carta A4 per mantenere le dimensioni esatte.",
        error: "Impossibile creare il PDF. Riprova.",
    },
};

export default it;

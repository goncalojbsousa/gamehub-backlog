import type { StickerCopy } from '../sticker-copy';

const fr: StickerCopy = {
    title: 'Aperçu d\'impression des autocollants',
    lead: 'Choisissez un dessin du stock d\'objets de Chip et déposez-le sur l\'ordinateur, le téléphone ou la boîte pour voir comment il s\'imprime.',
    inventory: 'Stock d\'autocollants de Chip',
    group: {
        garage: 'Garage',
        station: 'Station',
        family: 'La famille',
    },
    target: {
        laptop: 'Ordinateur',
        phone: 'Téléphone',
        box: 'Boîte',
    },
    pickSticker: 'Choisissez un autocollant, puis touchez un objet pour l\'imprimer.',
    placed: '{n} autocollant(s) imprimé(s)',
    remove: 'Retirer cet autocollant',
    clear: 'Retirer tous',
    empty: 'Aucun autocollant imprimé. Choisissez un dessin ci-dessus et touchez un objet.',
    hint: 'Faites glisser pour regarder, Ctrl + molette pour zoomer.',
    loading: 'Chip ouvre l\'aperçu des autocollants…',
    studio: {
        tapObject: "Touche : {target}, pour le coller. À la souris, tu peux aussi le glisser.",
        adjust: "Glisse le sticker pour le déplacer. Taille et rotation en dessous.",
        center: "Coller au milieu",
        size: "{n} mm de large",
        turnLeft: "Tourner à gauche",
        turnRight: "Tourner à droite",
    },
    print: {
        open: "Imprimer A4 / Aperçu",
        close: "Fermer",
        currentOnly: "{target} uniquement ({count})",
        allObjects: "Tous les objets ({count})",
        allTargets: "Tous les objets",
        cutGuides: "Inclure les traits de coupe en pointillés et les repères",
        empty: "Aucun autocollant sur {target} pour le moment.",
        emptyHint: "Choisissez un autocollant puis touchez un objet pour l’ajouter à la feuille A4.",
        preparing: "Préparation des images d’impression…",
        download: "TÉLÉCHARGER LE PDF A4",
        downloading: "Création du PDF…",
        hint: "Imprimez le PDF à 100% (taille réelle) sur papier A4 pour conserver les dimensions exactes.",
        error: "Impossible de créer le PDF. Veuillez réessayer.",
    },
};

export default fr;

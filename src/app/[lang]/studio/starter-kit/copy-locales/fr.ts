import type { StarterKitCopy } from '../copy';

const fr: StarterKitCopy = {
    title: 'Kit de démarrage pour les studios',
    lead: 'Un petit jeu HTML5 déjà relié au SDK Game9K, prêt à tourner sur téléphone et ordinateur portable. Téléchargez-le, faites-en votre propre jeu, puis envoyez-le-nous.',
    download: 'Télécharger le kit (.zip)',
    source: 'Voir le code sur GitHub',
    fileNote: 'Moins de 50 ko, licence MIT, gratuit. Sans connexion.',
    calls: [
        'Indique la progression du chargement',
        'Le premier écran est jouable',
        'Une partie commence',
        'La partie est finie, avec son score',
    ],
    stepsTitle: 'Du kit à votre propre jeu',
    steps: [
        ['Téléchargez', 'Décompressez, lancez npx serve . dans le dossier, puis ouvrez host.html pour jouer.'],
        ['Faites-en votre jeu', 'Changez les visuels, les règles et le nom. Gardez les quatre appels au SDK. Une IA peut vous aider : AGENTS.md lui indique déjà quoi respecter.'],
        ['Soumettez', 'Parcourez la liste de contrôle, placez le jeu sur votre propre hébergement https, puis collez le lien sur la page d’envoi.'],
    ],
    tryTitle: 'Essayer le jeu d’exemple',
    tryLead: 'Le jeu tourne dans une page qui simule Game9K. Le panneau affiche chaque événement SDK envoyé par le jeu, et cinq voyants passent au vert tout seuls.',
    sampleHow: 'Attrape-fruits : déplacez le panier pour attraper les fruits pendant 60 secondes et évitez les pierres.',
    play: 'Essayer le jeu',
    frameTitle: 'Jeu d’exemple et panneau des événements SDK',
    insideTitle: 'Contenu du kit',
    inside: [
        'Le jeu d’exemple Attrape-fruits : trois fichiers HTML, CSS et JavaScript, sans bibliothèque, commentés en vietnamien et en anglais.',
        'g9k.js, la version exacte utilisée par Game9K.',
        'host.html : un Game9K simulé pour vérifier votre jeu sur votre ordinateur.',
        'CHECKLIST.md : les points à vérifier avant l’envoi.',
        'AGENTS.md : des consignes pour les assistants IA comme Claude, Cursor ou ChatGPT.',
    ],
    beforeTitle: 'Avant l’envoi',
    before: [
        'Créez votre propre jeu : l’exemple n’est qu’un modèle et n’est pas publié sur Game9K.',
        'Gardez images, sons et polices dans le dossier du jeu, sans appel à d’autres sites.',
        'Jouez une partie complète au doigt sur un téléphone.',
    ],
    rules: 'Lire les règles G9K',
    testGame: 'Tester un jeu avant l’envoi',
    submit: 'Soumettre un jeu',
};

export default fr;

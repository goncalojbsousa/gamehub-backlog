import type { MadeByCopy } from '../copy';

const fr: MadeByCopy = {
    title: 'Qui a fait ce jeu',
    part: { art: 'images', audio: 'sons et musique', text: 'textes et dialogues', voice: 'voix', code: 'code' },
    level: { HUMAN: 'Fait par des personnes', ASSISTED: 'Fait par des personnes avec l’aide de l’IA', AI: 'Créé par IA, choisi et retouché par des personnes', NONE: 'Le jeu n’en a pas' },
    undeclared: 'Non déclaré',
    pending: 'Déclaré, en cours de vérification par Game9K',
    byStudio: 'Selon la déclaration du studio.',
    byGame9k: 'Selon la déclaration de Game9K.',
    formTitle: 'Qui a fait chaque partie du jeu ?',
    formLead: 'Vos réponses s’affichent sur la page du jeu une fois vérifiées par Game9K. Utiliser l’IA ne pénalise pas un jeu.',
    pick: 'Choisir',
    aiNote: 'Quels outils d’IA, pour quelles parties',
    adminWaiting: 'En attente de confirmation',
    adminConfirmed: 'Confirmé',
    adminConfirm: 'Confirmer',
    adminSave: 'Enregistrer et confirmer',
    adminUndo: 'Annuler la confirmation',
    adminChanged: 'La déclaration vient de changer. Rechargez la page et vérifiez-la de nouveau.',
};

export default fr;

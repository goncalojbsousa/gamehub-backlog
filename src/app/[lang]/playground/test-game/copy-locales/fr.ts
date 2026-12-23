import type { StudyNotesCopy } from '../copy';

const copy: StudyNotesCopy = {
    title: 'Envoyer des connaissances au carnet du joueur',
    lead: 'Pour les jeux qui apprennent quelque chose ; facultatif. Le jeu n’envoie que l’identifiant de la note. Le carnet affiche le texte lu et approuvé par Game9K.',
    file: 'Place {file} à côté de index.html, en vietnamien et en anglais, avec une source vérifiable.',
    call: 'Fais un appel quand le joueur vient de le découvrir dans le jeu.',
    review: 'Envoie le jeu comme d’habitude. Une personne de Game9K lit ce fichier ; modifié, il est relu. Les identifiants non approuvés sont ignorés et le jeu continue de marcher.',
    paste: 'Colle {file} ici pour le vérifier. Le texte n’est envoyé nulle part.',
    check: 'Vérifier le fichier',
    copy: 'Copier le fichier d’exemple',
    copied: 'Copié',
    ok: 'Conforme au standard : {n} notes.',
    log: 'Note pour le carnet : {id}',
    err: {
        json: 'Le fichier n’est pas un JSON valide.',
        version: 'Il faut "version": {version}.',
        empty: 'La liste "notes" est vide.',
        many: '{max} notes au maximum par jeu.',
        id: 'L’identifiant utilise a-z, 0-9 et des tirets, 40 caractères au plus.',
        twice: 'Cet identifiant est utilisé deux fois.',
        kind: '"kind" vaut "tip" (aide en cas de blocage) ou "found" (découverte).',
        words: 'Texte manquant. Chaque note a besoin du vietnamien (vi) et de l’anglais (en).',
        long: 'Trop long. {title} caractères au plus pour le titre, {text} pour le texte.',
        plain: 'Texte simple uniquement : ni lien ni balise HTML.',
        field: 'Le standard n’a pas ce champ.',
        illness: 'Le carnet commun ne nomme pas cette maladie grave. Dis-le autrement, par exemple « cellules inhabituelles ».',
    },
};

export default copy;

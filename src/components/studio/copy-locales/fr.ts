import type { ScanCopy } from '../copy';
import type { RuleTexts } from '@/src/lib/studio/game-rules';

const fr: ScanCopy = {
    title: 'Vérification automatique du lien',
    running: 'Lecture de la page du jeu…',
    failed: 'La vérification n’est pas disponible pour le moment. Tu peux quand même envoyer le jeu.',
    clean: 'Aucun problème trouvé. L’équipe Game9K y joue quand même avant la mise en ligne.',
    must: 'À corriger',
    should: 'À améliorer',
    seen: '{ok} vérifications réussies sur {n} :',
    names: {
        open: 'La page du jeu s’ouvre',
        frame: 'Peut être intégré sur Game9K',
        safe: 'Pas de pub pour adultes ni de pop-up',
        noAds: 'Pas de régie publicitaire',
        noTrackers: 'Pas de suivi des joueurs',
        noGambling: 'Pas de mots liés aux jeux d’argent',
        secure: 'Tous les fichiers en https',
        mobile: 'Balise viewport pour téléphones',
        rounds: 'Signale ses manches (g9k.js)',
    },
    ok: 'OK',
    skip: 'Ignoré',
    again: 'Vérifier à nouveau',
    fix: {
        open: 'La page du jeu ne s’ouvre pas. Teste le lien dans une fenêtre privée.',
        frame: 'Le serveur du jeu refuse d’être intégré. Retire X-Frame-Options, ou ajoute {site} à frame-ancestors.',
        safe: 'La page charge une régie de pubs pour adultes ou de pop-ups. Des enfants jouent ici, il faut donc la retirer.',
        noAds: 'La page appelle une régie publicitaire. Game9K n’affiche pas les pubs propres au jeu : retire-les, ou utilise le g9k.js automatique.',
        noTrackers: 'La page suit les joueurs. Retire cela de la version que tu envoies à Game9K.',
        noGambling: 'La page ou le titre parle de jeux d’argent. Game9K n’accepte pas les jeux d’argent, de cartes ou de casino.',
        secure: 'La page charge des fichiers en http://. Les navigateurs les bloquent ; utilise https://.',
        mobile: 'Il n’y a pas de balise viewport, le jeu sera donc minuscule sur téléphone.',
        rounds: 'Le jeu ne semble pas signaler ses manches. Ajoute g9k.js pour les records personnels et les défis.',
    },
    portal: 'Le jeu contient déjà le SDK d’un autre portail. Une ligne de g9k.js automatique suffit ; aucun code à écrire.',
    ownDomain: 'Ce lien mène à Game9K lui-même (directement ou par une redirection). Le jeu doit être sur ton propre domaine.',
};

export default fr;

/** The G9K rules (src/lib/studio/game-rules.ts) in this language: one download with the link check. */
export const rules: RuleTexts = {
    'G9K-1': { title: 'Des droits sur tout le contenu du jeu', text: 'Graphismes, musique, polices, personnages et code sont créés par le studio, sous licence écrite, ou open source sous une licence qui autorise l’usage commercial, avec le crédit qu’elle demande.' },
    'G9K-2': { title: 'Pas de copie d’un autre jeu', text: 'Aucun nom, personnage, graphisme, niveau ou son d’un jeu existant, même renommé. Le même genre ou la même mécanique est accepté.' },
    'G9K-3': { title: 'Pas de jeux d’argent ni de jeux de cartes', text: 'Pas de casino, de jeux de cartes, de paris aux dés, de machines à sous, de mises, de roues de la fortune, de coffres à butin ni de mécanique qui mise quelque chose sur le hasard, même avec de la monnaie fictive.' },
    'G9K-4': { title: 'Pas de crypto, de NFT ni de jetons', text: 'Pas de portefeuilles crypto, de NFT, de jetons, de minage, de « jouer pour gagner » ni de promotion de l’un d’eux.' },
    'G9K-5': { title: 'Pas de publicité propre, de liens sortants ni de promotion croisée', text: 'Pas de régie publicitaire, pas de liens vers une boutique ou des réseaux sociaux, pas de bouton « plus de jeux », pas d’ouverture de pages externes. Le nom du studio dans les crédits est accepté.' },
    'G9K-6': { title: 'Pas de pistage, pas de chat avec des inconnus', text: 'Pas de scripts d’analyse ou de pistage, pas de connexion propre, pas de données joueur au-delà de ce qui a été déclaré. Pas de chat ouvert avec des inconnus.' },
    'G9K-7': { title: 'Silence sous une surcouche ou quand on quitte la page', text: 'Le son s’arrête quand Game9K affiche une surcouche (résultat, pause), quand l’onglet ou l’application change, et ne revient que lorsque le joueur revient.' },
    'G9K-8': { title: 'Une classification par âge honnête', text: 'Choisissez la classification que le contenu exige vraiment (Tous âges, 12+, 16+, 18+ ; comme PEGI). Pas de contenu pour adultes, de gore ni de langage grossier dans un jeu tous âges.' },
    'G9K-9': { title: 'Jouable sur téléphone', text: 'Entièrement jouable au toucher, rien de coupé dans l’orientation déclarée, textes et boutons assez grands, fonctionne sur un téléphone milieu de gamme.' },
    'G9K-10': { title: 'Rapide, sûr, intégrable', text: 'Un lien https que Game9K peut intégrer, premier écran en 5 secondes en 4G, aucune ressource http, et pas une page de Game9K lui-même.' },
    'G9K-11': { title: 'Pas de plantage, manches bien signalées', text: 'Pas de blocage ni d’écran blanc. Avec g9k.js, débuts et fins de manche alternent et le score est un nombre entier.' },
    'G9K-12': { title: 'Équitable, sans manipulation', text: 'Pas d’attente ni de paiement pour continuer à jouer, pas de faux comptes à rebours, pas de peur de perdre des récompenses pour retenir les joueurs, pas de boutons trompeurs.' },
    'G9K-13': { title: 'La description et la couverture correspondent au jeu', text: 'Le titre, la description et la couverture montrent le jeu que les joueurs auront, sans exagération ni graphismes d’un autre jeu.' },
    'G9K-14': { title: 'Pas d’extraterrestres, pas de mystères inexpliqués', text: 'Pas de personnages, d’histoires ni de graphismes sur les extraterrestres, les OVNI, les lieux hantés ou des phénomènes mystérieux jamais vérifiés. Vaisseaux spatiaux, planètes et robots sont acceptés.' },
};

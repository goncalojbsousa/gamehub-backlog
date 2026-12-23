import type { ClarityCopy } from '../copy';

const fr: ClarityCopy = {
    askTitle: 'Aider à rendre Game9K plus simple à utiliser ?',
    askText: 'Si vous acceptez, Game9K utilise Microsoft Clarity pour voir comment les gens touchent, font défiler et passent d’une page à l’autre. Game9K enregistre aussi le moteur de recherche qui vous a amené à un article. Ce que vous tapez est toujours masqué. Rien n’est utilisé pour la publicité.',
    yes: 'J’accepte',
    no: 'Non merci',
    more: 'En savoir plus',
    sectionTitle: 'Mesure de l’utilisation du site (Microsoft Clarity), seulement si vous acceptez',
    intro: 'Pour voir où les joueurs bloquent et rendre les pages plus simples, Game9K peut utiliser Microsoft Clarity. Clarity ne fonctionne que si vous êtes un adulte connecté et que vous appuyez vous-même sur « J’accepte ». Sinon, la page ne charge pas Clarity.',
    collectTitle: 'Quand vous acceptez, Clarity enregistre :',
    collect: [
        'où vous touchez ou cliquez, jusqu’où vous faites défiler, comment bouge la souris et combien de temps vous restez sur chaque page ;',
        'des infos sur l’appareil : type, navigateur, système d’exploitation, taille d’écran et un pays estimé à partir de l’adresse IP ;',
        'une rediffusion de votre visite où tout ce que vous tapez et le texte de la page sont masqués (masquage strict) ;',
        'des libellés généraux pour regrouper les visites : langue, type d’appareil, rubrique du site.',
    ],
    search: 'Quand vous acceptez, Game9K enregistre aussi le moteur de recherche qui vous a amené à un article (Google, Bing, Cốc Cốc, DuckDuckGo), mais pas les mots recherchés.',
    notTitle: 'Clarity ne reçoit pas :',
    not: [
        'votre nom, votre e-mail, votre identifiant de joueur ni votre année de naissance ; Game9K ne les envoie pas à Clarity ;',
        'ce que vous tapez (discussions avec Chip, pseudos, noms de groupe, codes d’invitation, avis) ;',
        'ce qui se passe dans un jeu : Clarity n’est jamais chargé dans le cadre du jeu.',
    ],
    kids: 'Jamais utilisé avec des enfants ni des comptes de moins de 18 ans. Les visiteurs non connectés, les comptes sans année de naissance et les comptes de moins de 18 ans ne reçoivent pas la question et ne sont pas mesurés. Clarity ne fonctionne jamais non plus sur les pages Parents, Famille, connexion, Studio et administration.',
    signal: 'Si votre navigateur envoie Global Privacy Control ou Do Not Track, Game9K considère que c’est non et ne pose pas la question.',
    withdraw: 'Vous pouvez retirer votre accord à tout moment avec le bouton ci-dessous ; la page se recharge et Clarity s’arrête aussitôt. Votre choix est conservé 6 mois, puis Game9K vous redemande une fois.',
    law: 'Cela respecte la Loi vietnamienne n° 91/2025/QH15 sur la protection des données personnelles : votre accord est clair, libre et révocable. Microsoft traite les données de Clarity selon sa propre politique.',
    msLink: 'Déclaration de confidentialité de Microsoft',
    statusTitle: 'Votre choix',
    statusOn: 'Vous avez accepté. Clarity est autorisé à fonctionner.',
    statusOff: 'Clarity est désactivé pour vous.',
    statusNotForYou: 'Clarity ne s’applique pas à vous (non connecté, année de naissance non renseignée ou moins de 18 ans).',
    statusSignal: 'Votre navigateur envoie un signal de non-suivi, donc Clarity reste toujours désactivé.',
    statusNotEnabled: 'Game9K n’a pas encore activé Clarity.',
    turnOn: 'Accepter Clarity',
    turnOff: 'Retirer mon accord',
};

export default fr;

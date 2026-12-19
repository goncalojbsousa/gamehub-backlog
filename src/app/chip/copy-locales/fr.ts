import type { ChipCopy } from '../copy';

const fr: ChipCopy = {
    title: 'Le téléphone de Chíp',
    status: 'Le navigateur de ton vaisseau',
    stage: 'Étape Terre',
    dayOf: 'Jour {n}/{total}',
    typing: 'Chíp écrit…',
    you: 'Toi',
    missionLabel: 'Mission du jour',
    play: 'Jouer',
    played: 'Tu y as joué',
    missionDone: 'Tu as joué à {game} ! Le cerveau navigateur de notre vaisseau s’est encore un peu entraîné. Merci !',
    same: '{p} % des astronautes ont fait le même choix que toi.',
    tomorrow: 'Le prochain message arrive demain.',
    noRush: 'Rien ne presse : quand tu passes, le message t’attend ici.',
    finished: 'Voilà les 7 jours sur Terre. Quand ton vaisseau atteindra la Lune, Chíp t’écrira de nouveau.',
    toJourney: 'Ouvrir le Voyage',
    sideTitle: '7 jours sur Terre',
    sideLocked: 'Pas encore',
    sideToday: 'Aujourd’hui',
    sideNote: 'Un message par jour. Rater un jour ne coûte rien : tu reprends là où tu t’étais arrêté.',
    restart: 'Relire depuis le début',
    restartConfirm: 'Relire depuis le jour 1 ? Tes anciens choix seront effacés sur cet appareil.',
    days: [
        {
            title: 'Chíp se réveille',
            intro: [
                'Euh… il y a quelqu’un ? 👋',
                'Je suis Chíp, le renard navigateur de ton vaisseau. Je viens juste de me réveiller.',
                'Notre vaisseau est posé sur une plage du Vietnam. Mais toutes les horloges à bord sont fausses.',
                'Chez toi, c’est le jour ou la nuit ?',
            ],
            choices: [
                {
                    label: 'Le jour',
                    reply: ['Alors ta moitié de la Terre est tournée vers le Soleil.', 'La Terre fait un tour sur elle-même en 24 heures environ. La moitié tournée vers le Soleil a le jour.'],
                },
                {
                    label: 'La nuit',
                    reply: ['Alors ta moitié de la Terre tourne le dos au Soleil.', 'La Terre fait un tour sur elle-même en 24 heures environ. La moitié qui tourne le dos a la nuit.'],
                },
            ],
            mission: ['Encore une chose : l’ordinateur du vaisseau a oublié le calcul mental.', 'Tu m’aides à l’entraîner pendant 60 secondes ?'],
            outro: [
                'Oh, la caméra du vaisseau a filmé un truc bizarre.',
                'Le jour, le vent souffle de la mer vers la plage. Le soir, il repart vers la mer !',
                'Personne n’a allumé de ventilateur. Je t’explique pourquoi demain.',
            ],
        },
        {
            title: 'Le secret du vent',
            intro: [
                'Salut ! J’ai trouvé le secret du vent.',
                'Le jour, le soleil chauffe la terre plus vite que la mer.',
                'L’air chaud au-dessus de la terre est léger et monte. L’air frais de la mer vient prendre sa place. C’est la brise de mer.',
                'La nuit, c’est l’inverse : la terre refroidit plus vite que la mer, et le vent souffle vers la mer.',
                'Et toi, quel vent tu préfères ?',
            ],
            choices: [
                {
                    label: 'Une brise de mer fraîche',
                    reply: ['Moi aussi ! La brise de mer transporte de la vapeur d’eau, alors elle est souvent fraîche et humide.'],
                },
                {
                    label: 'L’air pur de la montagne',
                    reply: ['Bien vu ! La nuit, l’air sur le flanc d’une montagne refroidit, s’alourdit et glisse vers la vallée.', 'On appelle ça la brise de montagne.'],
                },
            ],
            mission: ['Aujourd’hui, je veux voir comment le vent fait dévier les objets.', 'Essaie Duel de boules de neige : vise bien l’angle et la force, et n’oublie pas le vent !'],
            outro: ['Oh, le radar dit que des nuages arrivent demain.', 'Je me demande : d’où vient l’eau des nuages ? On cherche ensemble demain.'],
        },
        {
            title: 'Où va une goutte de pluie',
            intro: [
                'Les nuages sont vraiment là ! J’en ai compté une centaine.',
                'J’ai trouvé : la plupart de l’eau des nuages s’est évaporée des mers, des rivières et des lacs.',
                'La vapeur d’eau monte, rencontre l’air froid et forme de minuscules gouttelettes. Des milliards de gouttelettes font un nuage.',
                'Quand une goutte devient grosse et lourde, elle tombe en pluie, coule dans une rivière, puis retourne à la mer.',
                'L’eau fait ce tour encore et encore, pour toujours. Si tu étais une goutte de pluie, où voudrais-tu tomber ?',
            ],
            choices: [
                {
                    label: 'Dans une forêt',
                    reply: ['Un arbre te boirait par ses racines, puis te rejetterait en vapeur par ses feuilles.', 'Et hop, tu repartirais dans le ciel !'],
                },
                {
                    label: 'Dans une rivière',
                    reply: ['Tu passerais devant des villages et des villes, puis tu arriverais à la mer.', 'Ce voyage peut durer toute une semaine.'],
                },
            ],
            mission: [
                'Environ 97 % de l’eau de la Terre est de l’eau de mer salée. L’eau douce est précieuse.',
                'Chaque goutte doit finir à sa place. Tu t’entraînes avec Sudoku ?',
            ],
            outro: ['Hmm, quelqu’un m’a dit que l’hiver est froid parce que la Terre s’éloigne du Soleil.', 'Ça a l’air logique. Mais je veux vérifier. Je te dis ça demain !'],
        },
        {
            title: 'Pourquoi il y a des saisons',
            intro: [
                'J’ai vérifié, et… c’était faux !',
                'Début janvier, la Terre est en fait au plus près du Soleil de toute l’année. Juste quand il fait froid dans le nord du Vietnam.',
                'Le secret, c’est l’axe de la Terre. Il est incliné d’environ 23,44 degrés.',
                'La moitié penchée vers le Soleil reçoit une lumière plus directe et des jours plus longs. Cette moitié a l’été.',
                'Et toi, quelle saison tu préfères ?',
            ],
            choices: [
                {
                    label: 'L’été, à la plage',
                    reply: ['En été, la moitié nord de la Terre penche vers le Soleil.', 'Le soleil tape plus fort, alors pense à ton chapeau !'],
                },
                {
                    label: 'L’hiver, bien au chaud',
                    reply: ['En hiver, la moitié nord penche loin du Soleil.', 'La lumière arrive de biais, les jours raccourcissent et les nuits s’allongent.'],
                },
            ],
            mission: ['Aujourd’hui, je veux comprendre l’inclinaison et l’équilibre.', 'Essaie Construis la tour : pose un étage un peu de travers et la tour penche tout de suite !'],
            outro: ['Demain, je compte retenir mon souffle pour voir ce qu’il y a dans l’air.', 'Attends, retenir son souffle si longtemps, c’est fatigant… Tu m’aides demain ?'],
        },
        {
            title: 'Ce qu’il y a dans l’air',
            intro: [
                'J’ai mesuré l’air avec les capteurs du vaisseau.',
                'Environ 78 % est de l’azote. Environ 21 % est de l’oxygène, le gaz que tu respires.',
                'Le reste est minuscule, et le CO₂ en fait partie.',
                'Les plantes utilisent le CO₂ et le soleil pour grandir, puis rejettent de l’oxygène que tout le monde respire.',
                'Si tu pouvais planter un arbre, ce serait lequel ?',
            ],
            choices: [
                {
                    label: 'Un arbre fruitier',
                    reply: ['Super ! De l’oxygène et des fruits sucrés en plus.', 'Beaucoup de jardins au Vietnam ont des manguiers, des jacquiers et des longaniers.'],
                },
                {
                    label: 'Un arbre qui fait de l’ombre',
                    reply: ['Génial ! Un grand arbre bloque le soleil et garde la rue plus fraîche en été.'],
                },
            ],
            mission: ['Autrefois, les enfants jouaient souvent à O An Quan à l’ombre d’un arbre.', 'Tu fais une partie avec moi ? Pense à prévoir quelques coups à l’avance !'],
            outro: ['Oh, je viens de trouver une très vieille photo dans la mémoire du vaisseau.', 'Elle est presque noire, avec un seul petit point brillant. Je te dis demain ce qu’est ce point.'],
        },
        {
            title: 'Un tout petit point brillant',
            intro: [
                'J’ai cherché ! La photo a été prise par la sonde Voyager 1 en 1990.',
                'Voyager 1 était à environ 6 milliards de km de chez nous. Elle a tourné sa caméra pour regarder derrière elle.',
                'Ce tout petit point brillant… c’est la Terre.',
                'Toutes les personnes que tu as connues, chaque forêt, chaque rivière, sont dans ce point.',
                'En regardant la photo, qu’est-ce que tu ressens ?',
            ],
            choices: [
                {
                    label: 'La Terre est si petite',
                    reply: ['Oui. Si petite, elle a d’autant plus besoin qu’on en prenne soin.'],
                },
                {
                    label: 'Je veux la protéger',
                    reply: ['Moi aussi ! Prendre soin du monde et les uns des autres, c’est le travail de tout notre vaisseau.'],
                },
            ],
            mission: ['Aujourd’hui, on entraîne nos yeux à être perçants, comme la caméra de Voyager.', 'Joue à Tir d’étoiles en cercle avec moi !'],
            outro: ['Demain, c’est le jour le plus important de la semaine.', 'Le vaisseau est presque prêt à quitter la Terre. J’ai besoin que tu choisisses quelque chose !'],
        },
        {
            title: 'Prêts à quitter la Terre',
            intro: [
                'Notre prochaine étape est la Lune, en moyenne à environ 384 400 km de la Terre.',
                'La lumière parcourt cette distance en un peu plus de 1 seconde. Notre vaisseau a besoin de bien plus d’énergie !',
                'Le vaisseau vole grâce aux XP. Chaque partie que tu joues ajoute de l’énergie.',
                'Tu peux partir seul, mais c’est bien plus amusant à plusieurs. Qui veux-tu emmener ?',
            ],
            choices: [
                {
                    label: 'Mes amis',
                    reply: ['Super ! Une fois ton groupe d’amis créé, tout le groupe partage un seul vaisseau.'],
                    link: 'Créer un groupe d’amis',
                },
                {
                    label: 'Ma famille',
                    reply: ['Génial ! Toute la famille sur un seul vaisseau, à jouer ensemble le soir.'],
                    link: 'Créer un groupe familial',
                },
            ],
            mission: ['Avant le décollage, un navigateur reste calme et prudent.', 'Le dernier jeu de la semaine, c’est Démineur. Essaie-le !'],
            outro: [
                'Merci d’avoir passé ces 7 jours avec moi. La Terre est bien plus belle que je ne le pensais.',
                'À bientôt sur la Lune. Quand le vaisseau y arrivera, je t’écrirai tout de suite !',
            ],
        },
    ],
};

export default fr;

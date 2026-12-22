import type { JamCopy } from '../copy';

const fr: JamCopy = {
    kicker: "Game Jam pour studios",
    title: "Game Jam du Têt 2027",
    lead: "Des studios vietnamiens créent des jeux sur le thème « Ensemble » pour le Têt 2027 (année de la Chèvre). Chaque jeu passe le contrôle qualité de Game9K avant d’arriver sur l’étagère, et tout le monde joue gratuitement pendant les 14 jours du Têt.",
    themeLabel: "Thème",
    theme: "Ensemble",
    themeIdeas: "Rentrer à la maison, emballer des gâteaux de riz, nettoyer la maison pour le Têt, le marché aux fleurs, présenter ses vœux aux grands-parents, planter un arbre au printemps. Chaque studio l’interprète librement.",
    phase: {
        soon: "Inscriptions dès le 5 janvier 2027",
        open: "Inscriptions ouvertes · clôture le 24 janvier à 23 h 59",
        review: "Contrôle qualité en cours · l’étagère ouvre le 30 janvier",
        play: "À jouer · jusqu’au 12 février",
        judging: "Calcul des scores · résultats le 20 février",
        results: "Résultats publiés",
    },
    full: "Le jam est complet avec {max} jeux. Merci aux studios !",
    places: "{left}/{max} places restantes",
    submit: "Inscrire un jeu",
    submitHint: "Il faut un compte studio et avoir 18 ans ou plus. Un jeu par studio.",
    update: "Inscrire une édition du Têt d’un jeu déjà en ligne",
    scheduleTitle: "Calendrier",
    schedule: [
        {
            when: "5 janv. 2027",
            what: "Annonce, ouverture des inscriptions",
        },
        {
            when: "5 – 24 janv.",
            what: "Les studios créent leurs jeux (20 jours)",
        },
        {
            when: "24 janv., 23 h 59",
            what: "Date limite d’inscription",
        },
        {
            when: "25 – 29 janv.",
            what: "Contrôle des 4 engagements ; un jeu renvoyé peut être corrigé une fois, jusqu’au 28 janv.",
        },
        {
            when: "30 janv. – 12 févr.",
            what: "Les jeux validés sur l’étagère « Jam du Têt » ; tout le monde joue gratuitement",
        },
        {
            when: "13 – 19 févr.",
            what: "Calcul des scores de données, notes du jury",
        },
        {
            when: "20 févr. 2027",
            what: "Résultats (première pleine lune de l’année)",
        },
    ],
    whoTitle: "Qui peut participer",
    who: [
        "Les studios ayant un compte Game9K ; la personne qui envoie doit avoir 18 ans ou plus.",
        "Un jeu par studio : un nouveau jeu créé pendant le jam, ou une édition du Têt (nouveau chapitre, niveau ou mode) d’un jeu déjà sur Game9K. Les deux sont classés ensemble.",
        "Le jeu tourne sur téléphone et existe en vietnamien. Utiliser g9k.js (round_start, round_end) est conseillé ; sans lui, on peut quand même participer.",
        "40 jeux au plus. À 40, les inscriptions ferment plus tôt et cette page l’indique.",
        "Les outils d’IA sont permis, mais vous devez détenir les droits de chaque image, son et ligne de code, et les déclarer dans le formulaire de droits comme pour tout jeu.",
    ],
    bannedTitle: "Refusé, surtout au Têt",
    banned: [
        "Bầu cua, lô tô, xóc đĩa, jeux de cartes du Têt ou tout jeu avec des paris.",
        "Enveloppes rouges aléatoires façon coffre à butin (on ouvre et on gagne beaucoup ou peu). Une enveloppe fixe pour une tâche terminée, c’est permis.",
        "Fantômes et démons, extraterrestres, occultisme. Aucun rituel religieux comme moyen de gagner.",
        "Publicités, appels à des serveurs inconnus, collecte de données des joueurs.",
        "Copies de jeux de marque, personnages d’autrui.",
    ],
    rulesNote: "En plus des 14 règles G9K et du contrôle des 4 engagements de tout jeu sur Game9K.",
    rulesLink: "Lire les 14 règles G9K",
    prizesTitle: "Prix",
    prizesLead: "Pas de prix en argent, pas de vote public. Les prix sont des places sur le site :",
    prizes: [
        {
            name: "Lauréat du Jam du Têt",
            what: "Carte mise en avant en haut de l’accueil pendant 14 jours, une journée de défi quotidien, un badge de studio, un contrôle prioritaire sur Launchpad.",
        },
        {
            name: "Coup de cœur des joueurs",
            what: "Meilleur score de données : comme ci-dessus, 7 jours sur l’accueil.",
        },
        {
            name: "Choix du jury (2)",
            what: "Le plus beau et le plus fidèle à l’esprit de bienveillance : 30 jours de plus sur l’étagère « Jam du Têt », un badge de studio.",
        },
        {
            name: "Tout jeu validé",
            what: "Rejoint la bibliothèque Game9K comme tout jeu de studio, avec un dossier de lancement contenant ses chiffres des 14 jours du Têt.",
        },
    ],
    scoreTitle: "Notation",
    score: [
        "Le jury Game9K compte pour 30 % : beauté, première minute claire, thème, esprit de bienveillance.",
        "Les données comptent pour 70 % : temps de jeu moyen, joueurs revenus après 1 jour et après 7 jours, part de ceux qui ouvrent le jeu et jouent vraiment. Comparé entre jeux du jam.",
        "Il faut 100 joueurs différents pour entrer au classement des données. Les parties du studio lui-même, les comptes de moins de 24 heures et les parties anormales ne comptent pas ; chaque joueur compte au plus 60 minutes par jeu.",
        "Les scores du jam n’apparaissent qu’à partir du jour des résultats, pour que les studios fassent de bons jeux plutôt que de courir après les chiffres.",
    ],
    judges: "Jury Game9K",
    gridTitle: "Jeux du jam",
    gridLead: "Ordre aléatoire, renouvelé chaque jour, pour que chaque jeu passe en tête à son tour.",
    filterLabel: "Filtrer par genre",
    filterAll: "Tous",
    by: "par {studio}",
    players: "{n} joueurs",
    avgTime: "moy. {n} min",
    play: "Jouer",
    empty: "Les jeux sont en contrôle qualité. L’étagère ouvre le 30 janvier 2027.",
    scoresHidden: "Les scores du jam seront annoncés le 20 février 2027.",
    finalScore: "Score du jam {score}",
    badge: "Terminez une partie dans 5 jeux différents du jam pour obtenir le badge « Balade au marché du Jam du Têt ».",
    rulesFold: "Calendrier et règles du jam",
    backEvent: "Événement du Têt 2027",
};

export default fr;

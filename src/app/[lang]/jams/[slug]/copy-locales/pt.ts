import type { JamCopy } from '../copy';

const pt: JamCopy = {
    kicker: "Game Jam para estúdios",
    title: "Game Jam do Tết 2027",
    lead: "Estúdios vietnamitas criam jogos com o tema \"Juntos\" para o Tết 2027 (Ano da Cabra). Cada jogo passa pelo controle de qualidade do Game9K antes de chegar à prateleira, e todos jogam grátis durante os 14 dias do Tết.",
    themeLabel: "Tema",
    theme: "Juntos",
    themeIdeas: "Voltar para casa, embrulhar bolos de arroz, limpar a casa para o Tết, a feira de flores, dar votos de Ano Novo aos avós, plantar uma árvore na primavera. Cada estúdio interpreta livremente.",
    phase: {
        soon: "Inscrições a partir de 5 de janeiro de 2027",
        open: "Inscrições abertas · prazo 23:59 de 24 de janeiro",
        review: "Em controle de qualidade · prateleira abre em 30 de janeiro",
        play: "Jogue agora · até 12 de fevereiro",
        judging: "Calculando notas · resultados em 20 de fevereiro",
        results: "Resultados publicados",
    },
    full: "O jam está completo com {max} jogos. Obrigado, estúdios!",
    places: "Restam {left}/{max} vagas",
    submit: "Inscrever um jogo",
    submitHint: "É preciso uma conta de estúdio e ter 18 anos ou mais. Um jogo por estúdio.",
    update: "Inscrever uma edição de Tết de um jogo da prateleira",
    scheduleTitle: "Calendário",
    schedule: [
        {
            when: "5 jan 2027",
            what: "Anúncio, inscrições abertas",
        },
        {
            when: "5 – 24 jan",
            what: "Os estúdios criam seus jogos (20 dias)",
        },
        {
            when: "24 jan, 23:59",
            what: "Prazo de inscrição",
        },
        {
            when: "25 – 29 jan",
            what: "Controle dos 4 compromissos; um jogo devolvido pode ser corrigido uma vez, até 28 jan",
        },
        {
            when: "30 jan – 12 fev",
            what: "Jogos aprovados na prateleira \"Jam do Tết\"; todos jogam grátis",
        },
        {
            when: "13 – 19 fev",
            what: "Cálculo das notas de dados, avaliação do júri",
        },
        {
            when: "20 fev 2027",
            what: "Resultados (primeira lua cheia do ano)",
        },
    ],
    whoTitle: "Quem pode participar",
    who: [
        "Estúdios com conta no Game9K; quem envia deve ter 18 anos ou mais.",
        "Um jogo por estúdio: um jogo novo feito durante o jam, ou uma edição de Tết (novo capítulo, fase ou modo) de um jogo que já está no Game9K. Os dois concorrem na mesma tabela.",
        "O jogo roda no celular e tem vietnamita. Recomenda-se usar o g9k.js (round_start, round_end); sem ele também dá para participar.",
        "No máximo 40 jogos. Ao chegar a 40, as inscrições fecham antes e esta página avisa.",
        "Ferramentas de IA são permitidas, mas você precisa ter os direitos de cada imagem, som e linha de código, e declará-los no formulário de direitos como em qualquer envio.",
    ],
    bannedTitle: "Não aceito, principalmente no Tết",
    banned: [
        "Bầu cua, lô tô, xóc đĩa, jogos de cartas do Tết ou qualquer jogo com apostas.",
        "Envelopes vermelhos aleatórios estilo caixa de recompensa (abre e ganha muito ou pouco). Envelope fixo por terminar uma tarefa pode.",
        "Fantasmas e demônios, alienígenas, ocultismo. Nenhum ritual religioso como forma de vencer.",
        "Anúncios, conexões a servidores desconhecidos, coleta de dados dos jogadores.",
        "Cópias de jogos de marca, personagens de outras pessoas.",
    ],
    rulesNote: "Além das 14 regras G9K e do controle dos 4 compromissos de todo jogo no Game9K.",
    rulesLink: "Ler as 14 regras G9K",
    prizesTitle: "Prêmios",
    prizesLead: "Sem prêmio em dinheiro e sem votação pública. Os prêmios são espaços no site:",
    prizes: [
        {
            name: "Vencedor do Jam do Tết",
            what: "Cartão em destaque no topo da página inicial por 14 dias, um dia de desafio diário, selo de estúdio, controle de qualidade prioritário no Launchpad.",
        },
        {
            name: "Favorito dos jogadores",
            what: "Maior nota de dados: como acima, 7 dias na página inicial.",
        },
        {
            name: "Escolha do júri (2)",
            what: "O mais bonito e o mais fiel ao espírito de carinho: mais 30 dias na prateleira \"Jam do Tết\", selo de estúdio.",
        },
        {
            name: "Todo jogo aprovado",
            what: "Entra na biblioteca do Game9K como qualquer jogo de estúdio, com um dossiê de lançamento com os números dos 14 dias do Tết.",
        },
    ],
    scoreTitle: "Pontuação",
    score: [
        "O júri do Game9K vale 30%: visual, primeiro minuto claro, tema, espírito de carinho.",
        "Os dados valem 70%: tempo médio de jogo, jogadores que voltam depois de 1 dia e de 7 dias, e a parcela que abre o jogo e joga de verdade. Comparado entre os jogos do jam.",
        "É preciso 100 jogadores diferentes para entrar no ranking de dados. Não contam as partidas do próprio estúdio, contas com menos de 24 horas e partidas anormais; cada jogador conta no máximo 60 minutos por jogo.",
        "As notas do jam só aparecem a partir do dia dos resultados, para que os estúdios façam bons jogos em vez de correr atrás de números.",
    ],
    judges: "Júri do Game9K",
    gridTitle: "Jogos do jam",
    gridLead: "Ordem aleatória, nova a cada dia, para que todo jogo tenha sua vez no topo.",
    filterLabel: "Filtrar por gênero",
    filterAll: "Todos",
    by: "de {studio}",
    players: "{n} jogadores",
    avgTime: "média {n} min",
    play: "Jogar",
    empty: "Os jogos estão no controle de qualidade. A prateleira abre em 30 de janeiro de 2027.",
    scoresHidden: "As notas do jam saem em 20 de fevereiro de 2027.",
    finalScore: "Nota do jam {score}",
    badge: "Termine uma rodada em 5 jogos diferentes do jam para ganhar o selo \"Passeio na feira do Jam do Tết\".",
    rulesFold: "Calendário e regras do jam",
    backEvent: "Evento do Tết 2027",
};

export default pt;

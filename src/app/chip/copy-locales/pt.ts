import type { ChipCopy } from '../copy';

const pt: ChipCopy = {
    title: 'O telefone do Chíp',
    status: 'O navegador da sua nave',
    stage: 'Etapa Terra',
    dayOf: 'Dia {n}/{total}',
    typing: 'Chíp está digitando…',
    you: 'Você',
    missionLabel: 'Missão de hoje',
    play: 'Jogar',
    played: 'Você já jogou',
    missionDone: 'Você jogou {game}! O cérebro navegador da nossa nave treinou mais um pouco. Obrigado!',
    same: '{p}% dos astronautas escolheram igual a você.',
    tomorrow: 'A próxima mensagem chega amanhã.',
    noRush: 'Sem pressa: quando você passar por aqui, a mensagem vai estar esperando.',
    finished: 'Acabaram os 7 dias na Terra. Quando sua nave chegar à Lua, o Chíp vai mandar mensagem de novo.',
    toJourney: 'Abrir a Jornada',
    sideTitle: '7 dias na Terra',
    sideLocked: 'Ainda não',
    sideToday: 'Hoje',
    sideNote: 'Uma mensagem por dia. Perder um dia não custa nada: você continua de onde parou.',
    restart: 'Ler de novo desde o começo',
    restartConfirm: 'Ler de novo desde o dia 1? Suas escolhas antigas serão apagadas neste aparelho.',
    days: [
        {
            title: 'O Chíp acorda',
            intro: [
                'Ué… tem alguém aí? 👋',
                'Eu sou o Chíp, a raposa navegadora da sua nave. Acabei de acordar.',
                'Nossa nave está parada numa praia do Vietnã. Mas todos os relógios a bordo estão errados.',
                'Aí onde você está é dia ou noite?',
            ],
            choices: [
                {
                    label: 'É dia',
                    reply: ['Então a sua metade da Terra está virada para o Sol.', 'A Terra dá uma volta em torno de si mesma em cerca de 24 horas. A metade virada para o Sol tem dia.'],
                },
                {
                    label: 'É noite',
                    reply: ['Então a sua metade da Terra está de costas para o Sol.', 'A Terra dá uma volta em torno de si mesma em cerca de 24 horas. A metade de costas tem noite.'],
                },
            ],
            mission: ['Mais uma coisa: o computador da nave esqueceu como fazer contas de cabeça.', 'Você me ajuda a treinar ele por 60 segundos?'],
            outro: [
                'Ah, a câmera da nave gravou uma coisa estranha.',
                'De dia, o vento sopra do mar para a praia. À noite, ele volta a soprar para o mar!',
                'Ninguém ligou um ventilador. Amanhã eu te conto o porquê.',
            ],
        },
        {
            title: 'O segredo do vento',
            intro: [
                'Oi! Descobri o segredo do vento.',
                'De dia, o sol esquenta a terra mais rápido que o mar.',
                'O ar quente sobre a terra é leve e sobe. O ar fresco do mar entra no lugar dele. Isso é a brisa marítima.',
                'À noite é o contrário: a terra esfria mais rápido que o mar, e o vento sopra para o mar.',
                'E você, de que vento você gosta?',
            ],
            choices: [
                {
                    label: 'Uma brisa do mar fresquinha',
                    reply: ['Eu também! A brisa do mar carrega vapor de água, por isso costuma ser fresca e úmida.'],
                },
                {
                    label: 'Ar puro da montanha',
                    reply: ['Legal! À noite, o ar na encosta da montanha esfria, fica mais pesado e desce para o vale.', 'Isso se chama brisa de montanha.'],
                },
            ],
            mission: ['Hoje quero ver como o vento desvia as coisas do caminho.', 'Experimente Duelo de bolas de neve: acerte o ângulo e a força, e não esqueça o vento!'],
            outro: ['Ah, o radar diz que amanhã vêm nuvens.', 'Fico pensando: de onde vem a água das nuvens? Vamos descobrir juntos amanhã.'],
        },
        {
            title: 'Para onde vai uma gota de chuva',
            intro: [
                'As nuvens vieram mesmo! Contei umas cem.',
                'Descobri: a maior parte da água das nuvens evaporou de mares, rios e lagos.',
                'O vapor de água sobe, encontra ar frio e se junta em gotinhas. Bilhões de gotinhas formam uma nuvem.',
                'Quando uma gota fica grande e pesada, cai como chuva, escorre para um rio e volta para o mar.',
                'A água fica dando voltas assim para sempre. Se você fosse uma gota de chuva, onde gostaria de cair?',
            ],
            choices: [
                {
                    label: 'Numa floresta',
                    reply: ['Uma árvore beberia você pelas raízes e depois soltaria você como vapor pelas folhas.', 'E lá iria você para o céu de novo!'],
                },
                {
                    label: 'Num rio',
                    reply: ['Você passaria boiando por vilas e cidades, até chegar ao mar.', 'Essa viagem pode levar uma semana inteira.'],
                },
            ],
            mission: [
                'Cerca de 97% da água da Terra é água salgada do mar. A água doce é preciosa.',
                'Cada gota precisa terminar no lugar certo. Você pratica com Sudoku?',
            ],
            outro: ['Hum, alguém me disse que o inverno é frio porque a Terra fica longe do Sol.', 'Parece fazer sentido. Mas quero conferir. Amanhã eu te conto!'],
        },
        {
            title: 'Por que existem estações',
            intro: [
                'Conferi, e… estava errado!',
                'No começo de janeiro, a Terra está na verdade no ponto mais perto do Sol do ano. Bem quando faz frio no norte do Vietnã.',
                'O segredo é o eixo da Terra. Ele é inclinado cerca de 23,44 graus.',
                'A metade inclinada para o Sol recebe luz mais direta e dias mais longos. Essa metade tem verão.',
                'E você, de que estação gosta mais?',
            ],
            choices: [
                {
                    label: 'Verão, dias de praia',
                    reply: ['No verão, a metade norte da Terra se inclina para o Sol.', 'O sol fica mais forte, então lembre do boné!'],
                },
                {
                    label: 'Inverno, casacos quentinhos',
                    reply: ['No inverno, a metade norte se inclina para longe do Sol.', 'A luz chega inclinada, os dias ficam mais curtos e as noites mais longas.'],
                },
            ],
            mission: ['Hoje quero entender inclinação e equilíbrio.', 'Experimente Construa a torre: solte um andar um pouco torto e a torre logo se inclina!'],
            outro: ['Amanhã pretendo prender a respiração para ver o que tem no ar.', 'Espera, prender a respiração tanto tempo cansa… Você me ajuda amanhã?'],
        },
        {
            title: 'O que tem no ar',
            intro: [
                'Medi o ar com os sensores da nave.',
                'Cerca de 78% é nitrogênio. Cerca de 21% é oxigênio, o gás que você está respirando.',
                'O resto é bem pouquinho, e o CO₂ faz parte dele.',
                'As plantas usam CO₂ e luz do sol para crescer, e depois soltam oxigênio para todo mundo respirar.',
                'Se você pudesse plantar uma árvore, qual seria?',
            ],
            choices: [
                {
                    label: 'Uma árvore frutífera',
                    reply: ['Ótimo! Oxigênio e ainda fruta doce.', 'Muitos quintais no Vietnã têm manga, jaca e longana.'],
                },
                {
                    label: 'Uma árvore de sombra',
                    reply: ['Que lindo! Uma árvore grande bloqueia o sol e deixa a rua mais fresca no verão.'],
                },
            ],
            mission: ['Antigamente, as crianças jogavam muito O An Quan à sombra de uma árvore.', 'Você joga uma partida comigo? Lembre de pensar algumas jogadas à frente!'],
            outro: ['Ah, acabei de achar uma foto bem antiga na memória da nave.', 'Ela é quase preta, com um pontinho brilhante. Amanhã te conto que ponto é esse.'],
        },
        {
            title: 'Um pontinho brilhante',
            intro: [
                'Pesquisei! A foto foi tirada pela sonda Voyager 1 em 1990.',
                'A Voyager 1 estava a cerca de 6 bilhões de km de casa. Ela virou a câmera para olhar para trás.',
                'Aquele pontinho brilhante… é a Terra.',
                'Todas as pessoas que você já conheceu, cada floresta, cada rio, estão naquele ponto.',
                'Olhando a foto, o que você sente?',
            ],
            choices: [
                {
                    label: 'A Terra é tão pequena',
                    reply: ['É mesmo. Sendo tão pequena, ela precisa ainda mais de cuidado.'],
                },
                {
                    label: 'Quero proteger a Terra',
                    reply: ['Eu também! Cuidar do mundo e uns dos outros é o trabalho da nossa nave inteira.'],
                },
            ],
            mission: ['Hoje vamos treinar olhos atentos, como a câmera da Voyager.', 'Jogue Tiro às estrelas no círculo comigo!'],
            outro: ['Amanhã é o dia mais importante da semana.', 'A nave está quase pronta para deixar a Terra. Preciso que você escolha uma coisa!'],
        },
        {
            title: 'Prontos para deixar a Terra',
            intro: [
                'Nossa próxima parada é a Lua, em média a cerca de 384.400 km da Terra.',
                'A luz percorre essa distância em pouco mais de 1 segundo. Nossa nave precisa de muito mais energia!',
                'A nave voa com XP. Cada partida que você joga soma energia.',
                'Dá para ir sozinho, mas com companhia é muito mais divertido. Quem você quer levar?',
            ],
            choices: [
                {
                    label: 'Meus amigos',
                    reply: ['Ótimo! Quando você criar um grupo de amigos, o grupo todo divide uma nave.'],
                    link: 'Criar um grupo de amigos',
                },
                {
                    label: 'Minha família',
                    reply: ['Que lindo! A família toda numa nave só, jogando junto à noite.'],
                    link: 'Criar um grupo da família',
                },
            ],
            mission: ['Antes de decolar, um navegador fica calmo e cuidadoso.', 'O último jogo da semana é Campo minado. Experimente!'],
            outro: [
                'Obrigado por passar estes 7 dias comigo. A Terra é muito mais bonita do que eu imaginava.',
                'A gente se vê na Lua. Quando a nave chegar lá, eu te mando mensagem na hora!',
            ],
        },
    ],
};

export default pt;

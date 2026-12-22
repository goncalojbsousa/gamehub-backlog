import type { ChipAskCopy } from '../copy';

const pt: ChipAskCopy = {
    ask: {
        title: 'Chip pede a você',
        today: 'Hoje',
        trip: 'Jornada',
        tripTask: 'Some mais {n} XP da Jornada',
        tripLeft: '{have}/{need} XP, qualquer jogo vale',
        done: 'Feito, obrigado!',
        why: {
            LOGIC: 'Este jogo treina a lógica: tente, veja o resultado e ache a regra.',
            MEMORY: 'Este jogo treina a memória: onde está cada coisa e em que ordem.',
            REFLEX: 'Este jogo treina os reflexos: olhos e mãos juntos.',
            LANGUAGE: 'Este jogo treina a linguagem: palavras conhecidas em lugares novos.',
            MATH: 'Este jogo treina o cálculo: transforme números difíceis em fáceis.',
            CREATIVITY: 'Este jogo treina a criatividade: uma tarefa, muitos jeitos.',
            any: 'Cada rodada ajuda a consertar um pouco mais a estação 9KShip.',
        },
        tripWhy: {
            frame: 'Para montar a estrutura da 9KShip e consertar a bancada da estação.',
            hull: 'Para colocar o casco e consertar o modelo do Sistema Solar.',
            engines: 'Para montar os motores: a nave precisa de muito empuxo para sair do chão.',
            nose: 'Para colocar o bico, consertar a mesa do mapa estelar e voar até a Lua.',
            car: 'Para ter o 9KCar: suas seis rodas ficam firmes em terreno difícil.',
            later: 'Para a 9KShip voar até a próxima etapa.',
        },
    },
    level: {
        title: 'Subiu de nível!',
        opened: 'Acabou de abrir',
        trick: 'O Chip aprendeu um truque novo.',
    },
    log: {
        lead: 'Suas primeiras vezes, anotadas pelo Chip.',
        game: 'Primeira vez jogando: {name}',
        skill: 'Primeira vez treinando: {name}',
        empty: 'Termine uma rodada e o caderno ganha a primeira linha.',
    },
    news: {
        paper: 'Notícias da Jornada',
        read: 'Ler a página',
        firsts: 'Primeiras vezes',
        bests: 'Recordes',
        bestCount: 'Você superou seu próprio recorde: {n} vezes',
        by: 'Escrito por: ',
        foot: 'Escrito pelo Chip a partir do caderno de viagem.',
    },
    kit: {
        title: 'Kit de partida 9KShip',
        lead: 'A maleta que o Chip preparou para você. Grátis e igual para todos.',
        count: '{n}/{total} pedidos do Chip feitos',
        ready: 'A maleta está pronta!',
        open: 'Abrir a maleta',
        stowed: 'Guardada na estação',
        again: 'Ver a maleta de novo',
        stow: 'Guardar na estação',
        always: 'Qualquer dia serve. A maleta estará sempre aqui.',
        scope: 'Telescópio pequeno',
        scopeWhy: 'Também conserta o telescópio da estação, para os Encontros astronômicos.',
    },
};

export default pt;

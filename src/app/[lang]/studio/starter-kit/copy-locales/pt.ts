import type { StarterKitCopy } from '../copy';

const pt: StarterKitCopy = {
    title: 'Kit inicial para estúdios',
    lead: 'Um pequeno jogo HTML5 já ligado ao SDK do Game9K, pronto para rodar no celular e no notebook. Baixe, transforme no seu próprio jogo e envie para nós.',
    download: 'Baixar o kit (.zip)',
    source: 'Ver o código no GitHub',
    fileNote: 'Menos de 50 kB, licença MIT, grátis. Não precisa entrar na conta.',
    calls: [
        'Informa o progresso do carregamento',
        'A primeira tela já pode ser jogada',
        'Uma rodada começa',
        'A rodada acabou, com a pontuação',
    ],
    stepsTitle: 'Do kit ao seu próprio jogo',
    steps: [
        ['Baixe', 'Descompacte, execute npx serve . na pasta e abra host.html para jogar.'],
        ['Deixe com a sua cara', 'Troque a arte, as regras e o nome. Mantenha as quatro chamadas do SDK. Uma IA pode ajudar: o AGENTS.md já diz o que ela deve respeitar.'],
        ['Envie', 'Siga a lista de verificação, coloque o jogo no seu próprio servidor https e cole o link na página de envio.'],
    ],
    tryTitle: 'Experimente o jogo de exemplo',
    tryLead: 'O jogo roda dentro de uma página que simula o Game9K. O painel mostra cada evento do SDK que o jogo envia, e cinco verificações ficam verdes sozinhas.',
    sampleHow: 'Pega-frutas: arraste a cesta para pegar as frutas que caem durante 60 segundos e desvie das pedras.',
    play: 'Experimentar o jogo',
    frameTitle: 'Jogo de exemplo e painel de eventos do SDK',
    insideTitle: 'O que vem no kit',
    inside: [
        'O jogo de exemplo Pega-frutas: três arquivos HTML, CSS e JavaScript, sem bibliotecas, com comentários em vietnamita e inglês.',
        'g9k.js, a mesma versão que roda no Game9K.',
        'host.html: um Game9K simulado para conferir seu jogo no seu computador.',
        'CHECKLIST.md: o que verificar antes de enviar.',
        'AGENTS.md: instruções para assistentes de IA como Claude, Cursor ou ChatGPT.',
    ],
    beforeTitle: 'Antes de enviar',
    before: [
        'Faça o seu próprio jogo: o exemplo é só um modelo e não entra no Game9K.',
        'Mantenha imagens, sons e fontes na pasta do jogo, sem chamadas a outros sites.',
        'Jogue uma rodada completa com o dedo em um celular.',
    ],
    rules: 'Ler as regras G9K',
    testGame: 'Testar um jogo antes de enviar',
    submit: 'Enviar um jogo',
};

export default pt;

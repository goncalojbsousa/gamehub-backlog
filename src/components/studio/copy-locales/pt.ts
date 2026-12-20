import type { ScanCopy } from '../copy';
import type { RuleTexts } from '@/src/lib/studio/game-rules';

const pt: ScanCopy = {
    title: 'Verificação automática do link',
    running: 'Lendo a página do jogo…',
    failed: 'A verificação não está disponível agora. Você ainda pode enviar o jogo.',
    clean: 'Nada de errado encontrado. A equipe do Game9K ainda joga antes de publicar.',
    must: 'Precisa corrigir',
    should: 'Vale corrigir',
    seen: '{ok} de {n} verificações aprovadas:',
    names: {
        open: 'A página do jogo abre',
        frame: 'Pode ser incorporado no Game9K',
        safe: 'Sem anúncios adultos ou pop-up',
        noAds: 'Sem rede de anúncios',
        noTrackers: 'Sem rastreamento de jogadores',
        noGambling: 'Sem palavras de apostas',
        secure: 'Todos os arquivos via https',
        mobile: 'Tag viewport para celulares',
        rounds: 'Informa suas rodadas (g9k.js)',
    },
    ok: 'Ok',
    skip: 'Ignorado',
    again: 'Verificar de novo',
    fix: {
        open: 'A página do jogo não abre. Teste o link numa janela anônima.',
        frame: 'O servidor do jogo não permite incorporação. Remova X-Frame-Options, ou adicione {site} a frame-ancestors.',
        safe: 'A página carrega uma rede de anúncios adultos ou pop-up. Crianças jogam aqui, então ela precisa sair.',
        noAds: 'A página chama uma rede de anúncios. O Game9K não mostra anúncios próprios do jogo: remova-os, ou use o g9k.js automático.',
        noTrackers: 'A página rastreia os jogadores. Remova isso da versão que você envia ao Game9K.',
        noGambling: 'A página ou o título fala de apostas. O Game9K não aceita jogos de apostas, de cartas ou de cassino.',
        secure: 'A página carrega arquivos via http://. Os navegadores bloqueiam; use https://.',
        mobile: 'Não há tag viewport, então o jogo vai ficar minúsculo nos celulares.',
        rounds: 'Parece que o jogo não informa suas rodadas. Adicione g9k.js para recordes pessoais e desafios.',
    },
    portal: 'O jogo já traz o SDK de outro portal. Basta uma linha do g9k.js automático; não é preciso escrever código.',
    ownDomain: 'Este link leva ao próprio Game9K (direto ou por um redirecionamento). O jogo precisa estar no seu próprio domínio.',
};

export default pt;

/** The G9K rules (src/lib/studio/game-rules.ts) in this language: one download with the link check. */
export const rules: RuleTexts = {
    'G9K-1': { title: 'Direitos sobre tudo no jogo', text: 'Arte, música, fontes, personagens e código são feitos pelo estúdio, licenciados por escrito ou de código aberto com uma licença que permite uso comercial, com o crédito que ela exige.' },
    'G9K-2': { title: 'Sem cópias de outro jogo', text: 'Nenhum nome, personagem, arte, fase ou som de um jogo existente, mesmo com outro nome. O mesmo gênero ou a mesma mecânica é permitido.' },
    'G9K-3': { title: 'Sem jogos de azar ou jogos de cartas', text: 'Sem cassino, jogos de cartas, apostas com dados, caça-níqueis, apostas, roletas da sorte, caixas de recompensa ou qualquer mecânica que aposte algo no acaso, mesmo com dinheiro de mentira.' },
    'G9K-4': { title: 'Sem cripto, NFT ou tokens', text: 'Sem carteiras de cripto, NFTs, tokens, mineração, "jogar para ganhar" ou promoção de qualquer um deles.' },
    'G9K-5': { title: 'Sem anúncios próprios, links externos ou promoção cruzada', text: 'Sem rede de anúncios, sem links de loja ou redes sociais, sem botão "mais jogos", sem abrir páginas externas. O nome do estúdio nos créditos é permitido.' },
    'G9K-6': { title: 'Sem rastreamento, sem chat com desconhecidos', text: 'Sem scripts de análise ou rastreamento, sem login próprio, sem dados do jogador além do que foi declarado. Sem chat aberto com desconhecidos.' },
    'G9K-7': { title: 'Silêncio sob uma sobreposição ou ao sair da página', text: 'O som para quando o Game9K mostra uma sobreposição (resultado, pausa), quando a aba ou o app muda, e só volta quando o jogador retorna.' },
    'G9K-8': { title: 'Uma classificação etária honesta', text: 'Escolha a classificação que o conteúdo realmente exige (Todas as idades, 12+, 16+, 18+; como o PEGI). Sem conteúdo adulto, violência explícita ou linguagem grosseira em um jogo para todas as idades.' },
    'G9K-9': { title: 'Jogável no celular', text: 'Totalmente jogável por toque, nada cortado na orientação declarada, textos e botões grandes o suficiente, roda em um celular intermediário.' },
    'G9K-10': { title: 'Rápido, seguro, incorporável', text: 'Um link https que o Game9K possa incorporar, primeira tela em até 5 segundos no 4G, sem recursos http, e que não seja uma página do próprio Game9K.' },
    'G9K-11': { title: 'Sem travamentos, rodadas informadas corretamente', text: 'Sem congelamentos ou telas em branco. Com g9k.js, inícios e fins de rodada se alternam e a pontuação é um número inteiro.' },
    'G9K-12': { title: 'Justo, sem manipulação', text: 'Sem esperar ou pagar para continuar jogando, sem contagens regressivas falsas, sem medo de perder recompensas para prender os jogadores, sem botões enganosos.' },
    'G9K-13': { title: 'Descrição e capa condizem com o jogo', text: 'Título, descrição e capa mostram o jogo que os jogadores vão receber, sem exagero nem arte de outro jogo.' },
    'G9K-14': { title: 'Sem alienígenas, sem mistérios inexplicados', text: 'Sem personagens, histórias ou arte sobre alienígenas, OVNIs, lugares assombrados ou fenômenos misteriosos nunca verificados. Naves espaciais, planetas e robôs são permitidos.' },
};

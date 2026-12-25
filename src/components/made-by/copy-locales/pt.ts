import type { MadeByCopy } from '../copy';

const pt: MadeByCopy = {
    title: 'Quem fez este jogo',
    part: { art: 'imagens', audio: 'som e música', text: 'textos e diálogos', voice: 'vozes', code: 'código' },
    level: { HUMAN: 'Feito por pessoas', ASSISTED: 'Feito por pessoas com ajuda de IA', AI: 'Criado com IA, escolhido e editado por pessoas', NONE: 'O jogo não tem' },
    undeclared: 'Não declarado',
    pending: 'Declarado, o Game9K está revisando',
    byStudio: 'Conforme declarado pelo estúdio.',
    byGame9k: 'Conforme declarado pelo Game9K.',
    formTitle: 'Quem fez cada parte do jogo?',
    formLead: 'As respostas aparecem na página do jogo depois que o Game9K as revisa. Usar IA não conta contra o jogo.',
    pick: 'Escolha',
    aiNote: 'Quais ferramentas de IA, para quais partes',
    adminWaiting: 'Aguardando confirmação',
    adminConfirmed: 'Confirmado',
    adminConfirm: 'Confirmar',
    adminSave: 'Salvar e confirmar',
    adminUndo: 'Desfazer a confirmação',
    adminChanged: 'A declaração acabou de mudar. Recarregue a página e confira de novo.',
};

export default pt;

import type { StudyNotesCopy } from '../copy';

const copy: StudyNotesCopy = {
    title: 'Enviar conhecimento ao caderno de estudos do jogador',
    lead: 'Para jogos que ensinam algo; é opcional. O jogo envia só o id da nota. O caderno mostra o texto que a Game9K leu e aprovou.',
    file: 'Coloque {file} ao lado de index.html, em vietnamita e inglês, com uma fonte que o revisor possa consultar.',
    call: 'Faça uma chamada quando o jogador acabar de encontrar isso no jogo.',
    review: 'Envie o jogo como sempre. Uma pessoa da Game9K lê este arquivo na revisão; se mudar, é revisto de novo. Ids não aprovados são ignorados e o jogo continua funcionando.',
    paste: 'Cole {file} aqui para verificar. O texto não é enviado a lugar nenhum.',
    check: 'Verificar o arquivo',
    copy: 'Copiar o arquivo de exemplo',
    copied: 'Copiado',
    ok: 'Dentro do padrão: {n} notas.',
    log: 'Nota para o caderno: {id}',
    err: {
        json: 'O arquivo não é um JSON válido.',
        version: 'Falta "version": {version}.',
        empty: 'A lista "notes" está vazia.',
        many: 'No máximo {max} notas por jogo.',
        id: 'O id usa a-z, 0-9 e hífens, no máximo 40 caracteres.',
        twice: 'Este id foi usado duas vezes.',
        kind: '"kind" é "tip" (ajuda ao travar) ou "found" (algo descoberto).',
        words: 'Falta texto. Cada nota precisa de vietnamita (vi) e inglês (en).',
        long: 'Longo demais. Título: no máximo {title} caracteres; texto: {text}.',
        plain: 'Só texto simples: sem links nem tags HTML.',
        field: 'O padrão não tem este campo.',
        illness: 'O caderno comum não cita o nome desta doença grave. Diga de outra forma, por exemplo "células incomuns".',
    },
};

export default copy;

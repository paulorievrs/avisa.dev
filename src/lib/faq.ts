export const FAQ: Array<{ q: string; a: string }> = [
  {
    q: 'O Avisa é a API oficial do WhatsApp?',
    a: 'Não. O Avisa é uma API <strong>não oficial</strong>: ele conecta o seu número do mesmo jeito que o WhatsApp Web. É isso que permite conectar em um minuto, sem aprovação da Meta e sem pagar por conversa. A troca é que o WhatsApp não garante esse tipo de uso.',
  },
  {
    q: 'Meu número pode ser banido?',
    a: 'Pode. O WhatsApp bane números que parecem robô de spam: disparo em massa, lista comprada, muitas denúncias, número novo mandando centenas de mensagens. Quem usa para falar com os próprios clientes, que pediram o contato, raramente tem problema. Não conseguimos desfazer um banimento, então leia as <a href="/docs/guides/avoid-ban">boas práticas</a> antes de colocar em produção.',
  },
  {
    q: 'Posso usar para disparo em massa ou campanha de marketing?',
    a: 'Não. Os <a href="/termos#uso-aceitavel">termos de uso</a> proíbem spam e o limite de 1 mensagem por segundo por número existe para proteger o seu número. Para campanhas e alto volume, o caminho certo é a API oficial do WhatsApp por um parceiro da Meta.',
  },
  {
    q: 'Funciona com WhatsApp comum ou precisa ser Business?',
    a: 'Funciona com os dois. Recomendamos o WhatsApp Business com foto, nome e descrição preenchidos: passa mais confiança para quem recebe.',
  },
  {
    q: 'O celular precisa ficar ligado?',
    a: 'Não precisa ficar conectado o tempo todo. Mas abra o WhatsApp no celular de vez em quando: se o aparelho principal ficar muitos dias sem uso, o próprio WhatsApp desconecta os aparelhos conectados. Quando isso acontece você recebe o evento <code>number.disconnected</code>.',
  },
  {
    q: 'Como funciona o teste grátis?',
    a: 'São 3 dias ou 50 mensagens enviadas, o que vier primeiro, com todos os recursos. O cadastro pede só o e-mail, sem cartão. É um teste por conta e por número de telefone.',
  },
  {
    q: 'Como eu pago e como cancelo?',
    a: 'R$ 47 por mês ou R$ 397 por ano, por número conectado, no cartão de crédito ou Pix recorrente. Você cancela pelo painel quando quiser e o número funciona até o fim do período pago. Os detalhes estão nos <a href="/termos#cancelamento">termos de uso</a>.',
  },
  {
    q: 'O que acontece se o pagamento atrasar?',
    a: 'O envio pela API passa a responder <code>402 payment_required</code>. O número continua conectado por 3 dias e depois é desconectado. O histórico fica guardado por 30 dias.',
  },
  {
    q: 'Vocês guardam as minhas mensagens?',
    a: 'Sim, para você consultar e buscar o histórico pelo painel e pela API: 90 dias com o número ativo, 30 dias depois do cancelamento. O conteúdo não vai para logs e excluir a conta apaga tudo. Veja a <a href="/privacidade">política de privacidade</a>.',
  },
  {
    q: 'Funciona com Lovable, Bolt, n8n ou o meu backend?',
    a: 'Funciona com qualquer coisa que faça uma requisição HTTP. Para Lovable e Bolt, deixe a chave no servidor (Edge Function ou rota de API), nunca no front-end. No n8n, use o nó HTTP Request.',
  },
];

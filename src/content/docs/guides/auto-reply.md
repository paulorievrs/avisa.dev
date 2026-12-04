---
title: Responder automaticamente
description: Responda mensagens recebidas automaticamente, com mensagem fixa ou usando uma IA, sem cair nos erros que levam a banimento.
---

Juntando o webhook com `POST /messages`, você responde quem mandou mensagem. Este guia parte da rota do guia [Receber mensagens](/docs/guides/receive-messages).

## Resposta simples

```js title="JavaScript"
async function reply(to, text, replyTo) {
  const res = await fetch('https://api.avisa.dev/v1/messages', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.AVISA_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `reply-${replyTo}`, // uma resposta por mensagem, mesmo com retentativa
    },
    body: JSON.stringify({ to, text, reply_to: replyTo, delay_ms: 1500 }),
  });
  if (!res.ok) console.error((await res.json()).error);
}

async function handleEvent(event) {
  if (event.type !== 'message.received') return;
  const msg = event.data;
  if (msg.chat.type !== 'contact') return; // não responda grupos automaticamente
  if (msg.type !== 'text') return;

  await reply(msg.chat.phone, 'Oi! Recebemos sua mensagem e respondemos em instantes.', msg.id);
}
```

Três detalhes importantes:

- **`Idempotency-Key` com o id da mensagem recebida.** Se o webhook for reenviado, você não responde duas vezes.
- **`delay_ms`** mostra "digitando..." antes de enviar. Fica mais natural e espaça os envios.
- **Só responda mensagens `in` de contatos.** Responder a eventos `message.sent` cria um loop infinito com o seu próprio número.

## Resposta com IA

Responda o webhook na hora e gere a resposta depois, porque a IA pode demorar mais que os 10 segundos do webhook:

```js title="JavaScript"
app.post('/webhooks/avisa', express.raw({ type: 'application/json' }), (req, res) => {
  // ...verifica a assinatura como no guia anterior
  res.sendStatus(200);
  queueMicrotask(() => handleWithAI(JSON.parse(body)));
});

async function handleWithAI(event) {
  if (event.type !== 'message.received' || event.data.type !== 'text') return;
  const msg = event.data;

  // contexto: as últimas mensagens da conversa
  const history = await fetch(
    `https://api.avisa.dev/v1/messages?contact=${msg.chat.phone}&limit=10`,
    { headers: { Authorization: `Bearer ${process.env.AVISA_API_KEY}` } },
  ).then((r) => r.json());

  const answer = await generateAnswer(history.data); // sua chamada para a IA
  await reply(msg.chat.phone, answer, msg.id);
}
```

Em produção, troque o `queueMicrotask` por uma fila de verdade (Cloudflare Queues, BullMQ, SQS) para não perder eventos se o servidor reiniciar.

## Marque como lida

Para a pessoa ver os tracinhos azuis quando você responder:

```avisa-request
POST /messages/msg_9k2j4h6g/read
```

## Cuidados

- Tenha sempre um jeito de a pessoa falar com um humano.
- Não responda fora do assunto nem mande mensagens que a pessoa não pediu.
- Leia [Boas práticas para não ser banido](/docs/guides/avoid-ban).

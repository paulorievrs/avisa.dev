---
title: Receber mensagens (webhook)
description: Receba as mensagens que chegam no seu WhatsApp direto no seu servidor, com a assinatura verificada.
---

Quando alguém manda mensagem para o seu número, o Avisa faz um `POST` na sua URL com o evento `message.received`.

## 1. Crie a rota

Uma rota `POST` que lê o corpo bruto, verifica a assinatura e responde 200. Exemplo completo em Node.js (Express):

```js title="server.js"
import crypto from 'node:crypto';
import express from 'express';

const app = express();
const seen = new Set(); // troque por banco/Redis em produção

function verify(header, body, secret) {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=')));
  const expected = crypto.createHmac('sha256', secret).update(`${parts.t}.${body}`).digest('hex');
  return (
    parts.v1?.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected)) &&
    Math.abs(Date.now() / 1000 - Number(parts.t)) < 300
  );
}

app.post('/webhooks/avisa', express.raw({ type: 'application/json' }), (req, res) => {
  const body = req.body.toString('utf8');
  if (!verify(req.get('Avisa-Signature') ?? '', body, process.env.AVISA_WEBHOOK_SECRET)) {
    return res.status(401).send('assinatura inválida');
  }
  const event = JSON.parse(body);
  res.sendStatus(200);

  if (seen.has(event.id)) return; // retentativa de um evento já processado
  seen.add(event.id);

  if (event.type === 'message.received') {
    const msg = event.data;
    console.log(`${msg.chat.phone}: ${msg.text ?? `[${msg.type}]`}`);
  }
});

app.listen(3000);
```

A verificação da assinatura em Python e PHP está em [Eventos e assinatura](/docs/webhooks#verificar-a-assinatura).

## 2. Cadastre a URL

```avisa-request
POST /webhooks
{ "url": "https://meusistema.com/webhooks/avisa", "events": ["message.received"] }
```

Guarde o `secret` da resposta em `AVISA_WEBHOOK_SECRET`.

## 3. Teste

```avisa-request
POST /webhooks/whk_7u8i9o0p/test
```

Se `status_code` voltar 200, a assinatura está sendo verificada direito. Depois mande uma mensagem de outro celular para o seu número e veja o log.

## Mídias recebidas

Quando a mensagem é imagem, áudio, vídeo ou documento, `data.media.url` traz um link assinado que vale 1 hora. Baixe e guarde no seu armazenamento se precisar do arquivo depois, ou use [`GET /media/{id}`](/docs/api/messages#baixar-mídia).

## Mensagens de grupo

Em grupos, `data.chat.type` é `group`, `data.chat.id` é o id do grupo (`grp_...`) e `data.from_phone` é quem mandou. Para responder no grupo, envie com `to` igual ao `chat.id`.

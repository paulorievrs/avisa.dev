---
title: Início rápido
description: Conecte seu WhatsApp, pegue a chave de API e mande a primeira mensagem em menos de 5 minutos.
---

Em cinco minutos você sai daqui com o número conectado, a primeira mensagem entregue e o prompt pronto para a sua IA integrar.

## 1. Crie a conta

Entre em [app.avisa.dev/signup](https://app.avisa.dev/signup). O cadastro pede só o seu e-mail: você recebe um código de 6 dígitos e pronto. Não pedimos cartão para o teste grátis (3 dias ou 50 mensagens enviadas, o que vier primeiro).

## 2. Conecte o WhatsApp

No painel, clique em **Conectar número** e leia o QR code com o celular: **WhatsApp > Configurações > Aparelhos conectados > Conectar aparelho**. O status muda de `connecting` para `connected` na hora.

Prefere fazer pela API? Crie o número e mostre o QR para quem vai ler:

```avisa-request
POST /numbers
{ "name": "Loja" }
```

```json title="Resposta 201"
{
  "id": "num_8f2k1c9d",
  "name": "Loja",
  "phone": null,
  "status": "connecting",
  "plan": "trial",
  "billing_status": "trialing",
  "trial": { "ends_at": "2026-12-07T15:00:00Z", "messages_used": 0, "messages_limit": 50 },
  "qr": { "base64": "data:image/png;base64,iVBORw0...", "code": "2@AbC..." },
  "pairing_code": null,
  "connected_at": null,
  "created_at": "2026-12-04T15:00:00Z"
}
```

O QR expira em alguns segundos e é renovado sozinho. Busque o atual em `GET /numbers/{id}/qr` ou ouça o evento `number.qr_updated` no webhook.

## 3. Pegue a chave de API

Em **Chaves de API**, crie uma chave. Ela começa com `av_live_` e aparece uma vez só. Guarde numa variável de ambiente:

```bash
export AVISA_API_KEY="av_live_..."
```

## 4. Mande a primeira mensagem

```avisa-request
POST /messages
{ "to": "5531999999999", "text": "Oi! Esta é a minha primeira mensagem pelo Avisa." }
```

```json title="Resposta 201"
{
  "id": "msg_3n9x0a7q",
  "number_id": "num_8f2k1c9d",
  "direction": "out",
  "chat": { "type": "contact", "id": "ctc_1b6m2p4r", "phone": "5531999999999", "name": null },
  "from_phone": "5531988887777",
  "type": "text",
  "text": "Oi! Esta é a minha primeira mensagem pelo Avisa.",
  "media": null,
  "location": null,
  "reply_to": null,
  "status": "queued",
  "error": null,
  "sent_at": null,
  "created_at": "2026-12-04T15:02:11Z"
}
```

Com um número só na conta, o campo `from` é opcional. O telefone vai só com dígitos e DDI (`55` para o Brasil); aceitamos também `+55 (31) 99999-9999`, com ou sem o nono dígito.

## 5. Deixe a IA integrar

Copie o [prompt de integração](/docs/prompt) e cole no Claude Code, Cursor, Lovable ou Bolt. Ele manda a IA ler a documentação completa, guardar a chave em `AVISA_API_KEY`, criar um helper de envio e configurar o webhook com verificação de assinatura.

## Próximos passos

- [Receber mensagens com webhook](/docs/guides/receive-messages)
- [Responder automaticamente](/docs/guides/auto-reply)
- [Boas práticas para não ser banido](/docs/guides/avoid-ban)

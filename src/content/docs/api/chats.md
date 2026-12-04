---
title: Conversas
description: Liste as conversas de cada número com a última mensagem e o total de não lidas, e marque como lida ou não lida. A base para montar um inbox ou live chat.
api: true
---

Uma conversa é o histórico entre um número seu e um contato ou grupo. A lista já vem agrupada e ordenada pela mensagem mais recente, como no WhatsApp. É o que você precisa para montar um inbox no seu sistema.

Para ler as mensagens de uma conversa, use `GET /messages?number_id=...&chat=...` (veja [Mensagens](/docs/api/messages#listar-mensagens)).

## O objeto Chat

| Campo | Tipo | Descrição |
|---|---|---|
| `number_id` | string | Número seu que participa da conversa |
| `jid` | string | Id da conversa no WhatsApp: `5531999999999@s.whatsapp.net` (contato) ou `...@g.us` (grupo) |
| `type` | string | `contact` ou `group` |
| `group_id` | string \| null | Id do grupo (`grp_...`), quando é um grupo conhecido |
| `phone` | string \| null | Telefone do contato. `null` em grupos |
| `name` | string \| null | Nome do contato ou do grupo |
| `photo_url` | string \| null | Foto do contato, quando sincronizada |
| `unread_count` | integer | Mensagens recebidas depois da última leitura |
| `marked_unread` | boolean | `true` quando alguém marcou a conversa como não lida |
| `read_at` | string \| null | Última vez que a conversa foi marcada como lida |
| `last_at` | string | Data da mensagem mais recente |
| `last_message` | Message | A mensagem mais recente, no mesmo formato de [Mensagens](/docs/api/messages#o-objeto-message) |

## Listar conversas

`GET /chats`

| Parâmetro | Descrição |
|---|---|
| `number_id` | Só conversas deste número |
| `filter` | `unread`: só conversas com mensagens não lidas ou marcadas como não lidas |
| `q` | Busca por nome do contato ou do grupo, ou por parte do telefone |
| `limit` | De 1 a 200. Padrão 100 |

```avisa-request
GET /chats?filter=unread&limit=50
```

```json title="Resposta"
{
  "data": [
    {
      "number_id": "num_8f2k1c9d",
      "jid": "5531999999999@s.whatsapp.net",
      "type": "contact",
      "group_id": null,
      "phone": "5531999999999",
      "name": "Ana",
      "photo_url": null,
      "unread_count": 2,
      "marked_unread": false,
      "read_at": "2026-12-04T14:58:03Z",
      "last_at": "2026-12-04T15:10:40Z",
      "last_message": { "id": "msg_9k2j4h6g", "direction": "in", "type": "text", "text": "Cadê meu pedido?", "status": "received", "created_at": "2026-12-04T15:10:40Z" }
    }
  ]
}
```

Reações não contam como última mensagem nem como não lida.

## Marcar como lida

`POST /chats/read`

Zera o `unread_count` da conversa e envia a confirmação de leitura para o WhatsApp, e o contato vê os dois tracinhos azuis.

| Campo | Tipo | |
|---|---|---|
| `number_id` | string | Obrigatório |
| `jid` | string | Obrigatório. O `jid` da conversa |

```avisa-request
POST /chats/read
{ "number_id": "num_8f2k1c9d", "jid": "5531999999999@s.whatsapp.net" }
```

```json title="Resposta"
{ "number_id": "num_8f2k1c9d", "jid": "5531999999999@s.whatsapp.net", "read": true, "at": "2026-12-04T15:11:02Z" }
```

## Marcar como não lida

`POST /chats/unread`

Marca a conversa como não lida (`marked_unread: true`) para alguém da equipe voltar nela depois. Vale só para o Avisa: o contato não é avisado. A marca sai quando a conversa é lida de novo.

```avisa-request
POST /chats/unread
{ "number_id": "num_8f2k1c9d", "jid": "5531999999999@s.whatsapp.net" }
```

```json title="Resposta"
{ "number_id": "num_8f2k1c9d", "jid": "5531999999999@s.whatsapp.net", "read": false, "at": "2026-12-04T15:12:30Z" }
```

## Montando um inbox

1. `GET /chats` para a lista da esquerda.
2. Ao abrir uma conversa: `GET /messages?number_id=...&chat=<jid>` para o histórico, e `POST /chats/read`.
3. Para responder, use `POST /messages` com `to` igual ao `phone` (contato) ou ao `group_id` (grupo). Para mandar arquivo do computador do usuário, faça o [upload](/docs/api/messages#enviar-arquivo-do-computador) antes.
4. Para atualizar ao vivo, assine os eventos `message.received` e `message.read` nos [webhooks](/docs/webhooks) e recarregue a conversa afetada.

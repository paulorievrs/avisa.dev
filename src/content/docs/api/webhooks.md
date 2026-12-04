---
title: Webhooks (API)
description: Cadastre URLs de webhook, teste a entrega, consulte o log e reenvie entregas que falharam.
api: true
---

Veja os eventos, o formato do payload e como verificar a assinatura em [Webhooks](/docs/webhooks). Esta página mostra os endpoints para gerenciar os webhooks.

## O objeto Webhook

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Id com prefixo `whk_` |
| `url` | string | URL que recebe os eventos (HTTPS) |
| `events` | string[] | Eventos assinados |
| `number_id` | string \| null | Só eventos deste número. `null` = todos os números |
| `secret` | string | Segredo da assinatura. **Só aparece na criação** |
| `created_at` | string | Data de criação |

## Criar webhook

`POST /webhooks`

| Campo | Tipo | |
|---|---|---|
| `url` | string | Obrigatório. URL HTTPS que recebe `POST` |
| `events` | string[] | Opcional. Padrão: todos os eventos |
| `number_id` | string | Opcional. Só eventos deste número |

```avisa-request
POST /webhooks
{ "url": "https://meusistema.com/webhooks/avisa", "events": ["message.received", "message.failed"] }
```

```json title="Resposta 201"
{
  "id": "whk_7u8i9o0p",
  "url": "https://meusistema.com/webhooks/avisa",
  "events": ["message.received", "message.failed"],
  "number_id": null,
  "secret": "whsec_4f9a2c7e1b8d3a6f0c5e9b2d7a4f1c8e",
  "created_at": "2026-12-04T15:20:00Z"
}
```

Guarde o `secret` em `AVISA_WEBHOOK_SECRET`. Ele não aparece de novo.

## Listar webhooks

`GET /webhooks`

```avisa-request
GET /webhooks
```

## Remover webhook

`DELETE /webhooks/{id}`

```avisa-request
DELETE /webhooks/whk_7u8i9o0p
```

## Testar webhook

`POST /webhooks/{id}/test`

Envia um evento `webhook.test` assinado para a URL e devolve o que o seu servidor respondeu. Use para conferir a verificação da assinatura.

```avisa-request
POST /webhooks/whk_7u8i9o0p/test
```

```json title="Resposta"
{ "status_code": 200, "duration_ms": 184, "body": "ok" }
```

## Log de entregas

`GET /webhooks/{id}/deliveries`

Cada evento enviado para a URL, com o status HTTP, número de tentativas e a próxima retentativa.

```avisa-request
GET /webhooks/whk_7u8i9o0p/deliveries?limit=20
```

```json title="Resposta"
{
  "data": [
    { "id": "dlv_1q2w3e4r", "event": "message.received", "status_code": 500, "attempts": 2, "delivered_at": null, "next_retry_at": "2026-12-04T15:56:00Z", "created_at": "2026-12-04T15:25:00Z" }
  ],
  "next_cursor": null
}
```

## Reenviar entrega

`POST /webhooks/{id}/deliveries/{delivery_id}/retry`

Reenvia agora uma entrega, sem esperar a próxima retentativa automática.

```avisa-request
POST /webhooks/whk_7u8i9o0p/deliveries/dlv_1q2w3e4r/retry
```

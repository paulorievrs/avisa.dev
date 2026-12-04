---
title: Números
description: Conecte números de WhatsApp pelo QR code ou código de pareamento, veja o status, reconecte, desconecte e remova.
api: true
---

Um **número** é um WhatsApp conectado à sua conta. A cobrança é por número.

## O objeto Number

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Id com prefixo `num_` |
| `name` | string | Nome que você deu ao número |
| `phone` | string \| null | Telefone conectado, só dígitos. `null` até a primeira conexão |
| `status` | string | `connecting`, `connected` ou `disconnected` |
| `plan` | string | `trial`, `monthly`, `yearly` ou `none` |
| `billing_status` | string | `trialing`, `active`, `past_due` ou `canceled` |
| `trial` | object \| null | `{ ends_at, messages_used, messages_limit }` durante o teste |
| `connected_at` | string \| null | Quando conectou pela última vez |
| `created_at` | string | Data de criação |

```json title="Resposta"
{
  "id": "num_8f2k1c9d",
  "name": "Loja",
  "phone": "5531988887777",
  "status": "connected",
  "plan": "monthly",
  "billing_status": "active",
  "trial": null,
  "connected_at": "2026-12-04T15:01:02Z",
  "created_at": "2026-12-04T15:00:00Z"
}
```

## Criar número

`POST /numbers`

Cria o número e devolve o QR code para conectar. Passe `pairing_phone` para conectar por **código de pareamento** em vez de QR: a resposta traz `pairing_code`, que a pessoa digita em **Aparelhos conectados > Conectar com número de telefone**.

| Campo | Tipo | |
|---|---|---|
| `name` | string | Opcional. Nome para identificar o número |
| `pairing_phone` | string | Opcional. Telefone que vai ser conectado, para usar código de pareamento |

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

## Listar números

`GET /numbers`

```avisa-request
GET /numbers
```

```json title="Resposta"
{
  "data": [
    { "id": "num_8f2k1c9d", "name": "Loja", "phone": "5531988887777", "status": "connected", "plan": "monthly", "billing_status": "active", "trial": null, "connected_at": "2026-12-04T15:01:02Z", "created_at": "2026-12-04T15:00:00Z" }
  ],
  "next_cursor": null
}
```

## Obter número

`GET /numbers/{id}`

```avisa-request
GET /numbers/num_8f2k1c9d
```

## Obter QR code

`GET /numbers/{id}/qr`

Devolve o QR atual. O QR muda a cada poucos segundos enquanto o número está `connecting`; mostre sempre o mais recente (ou ouça `number.qr_updated`). Quando o número já está conectado, `qr` vem `null`.

```avisa-request
GET /numbers/num_8f2k1c9d/qr
```

```json title="Resposta"
{
  "status": "connecting",
  "qr": { "base64": "data:image/png;base64,iVBORw0...", "code": "2@AbC..." },
  "pairing_code": null
}
```

## Reconectar

`POST /numbers/{id}/reconnect`

Gera um novo QR para um número `disconnected`. A resposta é igual à de `GET /numbers/{id}/qr`.

```avisa-request
POST /numbers/num_8f2k1c9d/reconnect
```

## Desconectar

`POST /numbers/{id}/disconnect`

Desloga o WhatsApp, mas mantém o número na conta (e a cobrança). Para voltar, use reconectar.

```avisa-request
POST /numbers/num_8f2k1c9d/disconnect
```

## Remover número

`DELETE /numbers/{id}`

Remove o número da conta e cancela a cobrança dele. Não dá para desfazer.

```avisa-request
DELETE /numbers/num_8f2k1c9d
```

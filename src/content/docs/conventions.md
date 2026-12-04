---
title: Convenções
description: Telefones, IDs, paginação, idempotência e limite de envio. As regras que valem para todos os endpoints.
---

A API foi desenhada para que uma IA acerte a integração de primeira: poucas regras, sempre as mesmas.

## Telefones

Telefone vai **só com dígitos e com DDI**: `5531999999999`. Também aceitamos `+55 (31) 99999-9999` e números com ou sem o nono dígito. A resposta sempre devolve o telefone normalizado, só dígitos.

Onde a API pede um destino (`to`), você pode passar um telefone ou o id de um grupo (`grp_...`).

## IDs com prefixo

Todo objeto tem um id com prefixo, então dá para saber o tipo só de olhar:

| Prefixo | Objeto |
|---|---|
| `num_` | Número de WhatsApp conectado |
| `msg_` | Mensagem |
| `ctc_` | Contato |
| `grp_` | Grupo |
| `whk_` | Webhook |
| `key_` | Chave de API |
| `med_` | Mídia |

## Formato

- JSON em UTF-8, com `Content-Type: application/json`.
- Campos em `snake_case`.
- Datas em ISO 8601 UTC (`2026-12-04T15:02:11Z`).
- Campo ausente e `null` significam a mesma coisa nas respostas.

## O campo `from`

`from` é o id do número que envia (`num_...`). Ele é **opcional quando a conta tem um número conectado só**. Com dois ou mais, passe sempre.

## Paginação

Listas aceitam `?limit=` (de 1 a 100, padrão 50) e `?cursor=`. A resposta sempre tem este formato:

```json title="Resposta"
{
  "data": [ { "id": "msg_3n9x0a7q" } ],
  "next_cursor": "eyJpZCI6Im1zZ18zbjl4MGE3cSJ9"
}
```

Para a próxima página, repita a chamada com `cursor=<next_cursor>`. Quando `next_cursor` vier `null`, acabou.

```avisa-request
GET /messages?limit=100&cursor=eyJpZCI6Im1zZ18zbjl4MGE3cSJ9
```

## Idempotência

`POST /messages` aceita o cabeçalho `Idempotency-Key`. Se você repetir a requisição com a mesma chave em até 24 horas, a API devolve a mesma mensagem em vez de enviar de novo. Use um valor que identifique o envio no seu sistema, como o id do pedido.

```avisa-request
POST /messages
Idempotency-Key: pedido-4821-saiu-para-entrega
{ "to": "5531999999999", "text": "Seu pedido #4821 saiu para entrega." }
```

## Limite de envio

Cada número envia **1 mensagem por segundo** de forma sustentada, com rajada de até 5. As respostas trazem o cabeçalho `RateLimit-Remaining`. Passou do limite, a API responde `429 rate_limited` com `Retry-After` em segundos. Espere esse tempo e tente de novo.

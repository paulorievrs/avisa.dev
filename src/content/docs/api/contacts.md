---
title: Contatos
description: Liste os contatos que conversaram com seus números, busque por nome ou telefone e pegue a foto de perfil.
api: true
---

Contatos são criados automaticamente quando você troca mensagens com alguém.

## O objeto Contact

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Id com prefixo `ctc_` |
| `number_id` | string | Número com quem o contato conversou |
| `phone` | string | Telefone, só dígitos |
| `name` | string \| null | Nome salvo |
| `push_name` | string \| null | Nome que a pessoa usa no WhatsApp |
| `photo_url` | string \| null | Foto de perfil |
| `last_message_at` | string \| null | Última mensagem trocada |

```json title="Resposta"
{
  "id": "ctc_1b6m2p4r",
  "number_id": "num_8f2k1c9d",
  "phone": "5531999999999",
  "name": "Ana",
  "push_name": "Ana Souza",
  "photo_url": "https://pps.whatsapp.net/v/t61...",
  "last_message_at": "2026-12-04T15:10:40Z"
}
```

## Listar contatos

`GET /contacts`

| Parâmetro | Descrição |
|---|---|
| `number_id` | Só contatos deste número |
| `q` | Busca por nome ou telefone |
| `limit` / `cursor` | Paginação |

```avisa-request
GET /contacts?q=ana
```

```json title="Resposta"
{
  "data": [
    { "id": "ctc_1b6m2p4r", "number_id": "num_8f2k1c9d", "phone": "5531999999999", "name": "Ana", "push_name": "Ana Souza", "photo_url": null, "last_message_at": "2026-12-04T15:10:40Z" }
  ],
  "next_cursor": null
}
```

## Obter contato

`GET /contacts/{phone}`

Com mais de um número na conta, passe `?number_id=` para dizer de qual número.

```avisa-request
GET /contacts/5531999999999?number_id=num_8f2k1c9d
```

## Foto de perfil

`GET /contacts/{phone}/photo`

Busca a foto atual no WhatsApp. Vem `null` quando a pessoa não tem foto ou esconde a foto de quem não está nos contatos dela.

```avisa-request
GET /contacts/5531999999999/photo
```

```json title="Resposta"
{ "url": "https://pps.whatsapp.net/v/t61..." }
```

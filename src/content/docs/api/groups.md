---
title: Grupos
description: Liste e crie grupos, adicione e remova participantes e envie mensagens para grupos.
api: true
---

Para enviar mensagem a um grupo, use o id dele (`grp_...`) no campo `to` de [`POST /messages`](/docs/api/messages).

## O objeto Group

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Id com prefixo `grp_` |
| `number_id` | string | Número que participa do grupo |
| `name` | string | Nome do grupo |
| `participants_count` | integer | Quantidade de participantes |
| `participants` | array | `[{ phone, admin }]`. Só em `GET /groups/{id}` |

```json title="Resposta"
{
  "id": "grp_5t7y9u1i",
  "number_id": "num_8f2k1c9d",
  "name": "Equipe Loja",
  "participants_count": 3,
  "participants": [
    { "phone": "5531988887777", "admin": true },
    { "phone": "5531999999999", "admin": false },
    { "phone": "5531977776666", "admin": false }
  ]
}
```

## Listar grupos

`GET /groups`

Grupos de que os seus números participam. Filtre com `?number_id=`.

```avisa-request
GET /groups?number_id=num_8f2k1c9d
```

```json title="Resposta"
{
  "data": [
    { "id": "grp_5t7y9u1i", "number_id": "num_8f2k1c9d", "name": "Equipe Loja", "participants_count": 3 }
  ],
  "next_cursor": null
}
```

## Criar grupo

`POST /groups`

| Campo | Tipo | |
|---|---|---|
| `name` | string | Obrigatório. Nome do grupo |
| `participants` | string[] | Obrigatório. Telefones dos participantes |
| `from` | string | Número que cria o grupo. Opcional com um número só |

```avisa-request
POST /groups
{ "name": "Equipe Loja", "participants": ["5531999999999", "5531977776666"] }
```

## Obter grupo

`GET /groups/{id}`

Inclui a lista de `participants`.

```avisa-request
GET /groups/grp_5t7y9u1i
```

## Adicionar e remover participantes

`POST /groups/{id}/participants`

| Campo | Tipo | |
|---|---|---|
| `add` | string[] | Telefones para adicionar |
| `remove` | string[] | Telefones para remover |

O seu número precisa ser admin do grupo.

```avisa-request
POST /groups/grp_5t7y9u1i/participants
{ "add": ["5531955554444"], "remove": ["5531977776666"] }
```

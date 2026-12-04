---
title: Autenticação
description: Toda requisição à API do Avisa usa uma chave Bearer que começa com av_live_.
---

A API usa chaves de API no cabeçalho `Authorization`, no formato Bearer:

```http
Authorization: Bearer av_live_9f8e7d6c5b4a39281706f5e4d3c2b1a0
```

```avisa-request
GET /numbers
```

## Criar e revogar chaves

Crie chaves em **Chaves de API** no [painel](https://app.avisa.dev). Cada chave pode valer para todos os números da conta ou para um número só. A chave completa aparece uma vez, na criação; depois o painel mostra só o final dela e quando foi usada pela última vez. Revogar é imediato.

## Boas práticas

- **Guarde a chave em variável de ambiente** (`AVISA_API_KEY`), nunca no código nem no repositório.
- **Use a chave só no servidor.** Não coloque a chave em código que roda no navegador ou no app do celular: quem tiver a chave manda mensagem pelo seu número.
- **Uma chave por sistema.** Se um vazar, você revoga só aquele.
- Vazou? Revogue no painel e crie outra. Não há como recuperar uma chave revogada.

## Erros de autenticação

| HTTP | Código | Quando |
|---|---|---|
| 401 | `unauthorized` | Cabeçalho ausente, chave inválida ou revogada |
| 403 | `forbidden` | A chave existe, mas não tem acesso a esse número ou recurso |

Não existem chaves de teste separadas: o teste grátis da conta cobre o desenvolvimento.

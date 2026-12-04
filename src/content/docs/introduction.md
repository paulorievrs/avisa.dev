---
title: Introdução
description: O Avisa é uma API de WhatsApp simples para quem constrói sistemas com IA. Conecte um número pelo QR e mande mensagens com uma chamada HTTP.
---

O Avisa é uma API de WhatsApp feita para quem está construindo um sistema com IA e só quer que a mensagem chegue. Você conecta um número lendo um QR code, recebe uma chave de API e manda mensagens com uma chamada HTTP. Sem servidor para manter, sem instância para configurar.

```avisa-request
POST /messages
{ "to": "5531999999999", "text": "Oi! Seu pedido saiu para entrega." }
```

## Como a API é organizada

- **Base:** `https://api.avisa.dev/v1`
- **Autenticação:** `Authorization: Bearer av_live_...` em toda requisição. Veja [Autenticação](/docs/authentication).
- **Formato:** JSON em UTF-8, campos em `snake_case`, IDs com prefixo (`msg_`, `num_`, `grp_`).
- **Erros:** sempre `{ "error": { "code", "message", "docs_url" } }`. Veja [Erros](/docs/errors).

## O que dá para fazer

| Recurso | Para quê |
|---|---|
| [Números](/docs/api/numbers) | Conectar um WhatsApp pelo QR ou código de pareamento, ver status, reconectar |
| [Mensagens](/docs/api/messages) | Enviar texto, imagem, vídeo, áudio de voz, documento, localização, contato, enquete e reação; consultar o histórico com busca |
| [Contatos](/docs/api/contacts) | Listar contatos e buscar a foto de perfil |
| [Verificar números](/docs/api/checks) | Saber se um telefone tem WhatsApp antes de enviar |
| [Grupos](/docs/api/groups) | Listar, criar, adicionar e remover participantes |
| [Webhooks](/docs/webhooks) | Receber mensagens e mudanças de status no seu sistema, com assinatura e retentativa |

## Comece por aqui

1. [Início rápido](/docs/quickstart): conecte o número e mande a primeira mensagem.
2. [Prompt de integração](/docs/prompt): cole no Claude Code, Cursor, Lovable ou Bolt e deixe a IA integrar.
3. [Boas práticas para não ser banido](/docs/guides/avoid-ban): leia antes de colocar em produção.

## Para IAs

Toda página desta documentação tem uma versão em markdown (troque a URL por `.md`, por exemplo [/docs/quickstart.md](/docs/quickstart.md)) e um botão **Copiar como markdown**. Também publicamos:

- [/llms.txt](/llms.txt): índice da documentação no padrão llmstxt.org.
- [/llms-full.txt](/llms-full.txt): a documentação inteira em um arquivo só.
- [/openapi.json](/openapi.json): especificação OpenAPI 3.1 da API.

> O Avisa é uma API **não oficial**: ele se conecta ao WhatsApp do mesmo jeito que o WhatsApp Web. Isso deixa tudo simples e barato, mas o número pode ser banido se for usado para spam. Leia as [boas práticas](/docs/guides/avoid-ban).

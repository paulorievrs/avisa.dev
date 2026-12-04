---
title: Integrar com Claude Code
description: Passo a passo para o Claude Code integrar o Avisa no seu projeto usando o prompt pronto e a documentação para IA.
---

O Claude Code lê a documentação, escreve o código e testa no seu terminal. Com o prompt certo, a integração sai de primeira.

## Antes de começar

- Um número conectado e uma chave de API (veja o [Início rápido](/docs/quickstart)).
- O [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) instalado e aberto na pasta do projeto.

## 1. Cole o prompt

Copie o prompt do painel (ele já vem com a sua chave) ou o da página [Prompt de integração](/docs/prompt), e cole no Claude Code:

```bash
cd meu-projeto
claude
```

O prompt manda o Claude ler `https://avisa.dev/llms-full.txt` antes de qualquer coisa. Esse arquivo tem a documentação inteira, com todos os exemplos, então ele não precisa adivinhar formatos.

## 2. Revise o plano

Antes de escrever código, o Claude costuma descrever o que vai fazer. Confira três pontos:

1. **A chave fica em variável de ambiente** (`AVISA_API_KEY`) e o `.env` está no `.gitignore`.
2. **O envio roda no servidor**, nunca no navegador.
3. **O webhook verifica a assinatura** antes de confiar no evento.

## 3. Deixe ele testar

O prompt pede um envio de teste para o seu próprio número e um `POST /webhooks/{id}/test`. Se o webhook ainda não está publicado, peça para o Claude subir um túnel local:

```text title="Prompt"
Suba um túnel com cloudflared para a porta do servidor, cadastre a URL no
Avisa com POST /webhooks e rode o teste de webhook.
```

## 4. Guarde o contexto

Para o Claude lembrar do Avisa nas próximas sessões, peça para ele registrar no `CLAUDE.md` do projeto:

```markdown title="CLAUDE.md"
## WhatsApp (Avisa)
- Docs para IA: https://avisa.dev/llms-full.txt
- Envio: helper sendWhatsApp em src/lib/whatsapp.ts (usa AVISA_API_KEY)
- Webhook: POST /webhooks/avisa, assinatura verificada com AVISA_WEBHOOK_SECRET
```

## Quando algo dá errado

Cole o erro inteiro no Claude. Toda resposta de erro tem `code` e `docs_url`; o Claude abre o link e sabe o que fazer. Os erros mais comuns na primeira integração:

| Código | Causa provável |
|---|---|
| `unauthorized` | `.env` não foi carregado no processo |
| `invalid_phone` | Telefone sem DDI (`31999999999` em vez de `5531999999999`) |
| `number_not_connected` | O número caiu. Leia o QR de novo no painel |

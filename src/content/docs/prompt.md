---
title: Prompt de integração
description: O prompt pronto para colar no Claude Code, Cursor, Lovable ou Bolt e deixar a IA integrar o Avisa no seu sistema.
---

Este é o prompt que o painel mostra depois da primeira mensagem, já com a sua chave preenchida. Copie, troque `av_live_SUA_CHAVE_AQUI` pela sua chave (ou copie direto do painel) e cole no chat da sua IA.

```text title="Prompt"
Quero integrar o Avisa (API de WhatsApp) neste projeto.

1. Leia a documentação completa antes de escrever código: https://avisa.dev/llms-full.txt
   A base da API é https://api.avisa.dev/v1 e toda requisição usa o cabeçalho
   Authorization: Bearer <chave>.

2. Guarde a chave numa variável de ambiente chamada AVISA_API_KEY.
   Minha chave é: av_live_SUA_CHAVE_AQUI
   Coloque no arquivo de ambiente do projeto (.env ou equivalente), confira que
   esse arquivo está no .gitignore e nunca escreva a chave no código nem em
   código que roda no navegador.

3. Crie um helper de envio no servidor, por exemplo sendWhatsApp(to, text), que:
   - chama POST /messages com { "to": "<telefone só com dígitos e DDI>", "text": "..." };
   - manda um Idempotency-Key único por envio (por exemplo o id do pedido);
   - trata erros pelo campo error.code (invalid_phone, number_not_connected,
     payment_required, trial_limit, rate_limited) e, em 429, espera o
     Retry-After antes de tentar de novo.

4. Configure o recebimento por webhook:
   - crie uma rota POST no servidor (por exemplo /webhooks/avisa);
   - registre a URL com POST /webhooks e guarde o secret retornado na
     variável AVISA_WEBHOOK_SECRET;
   - verifique o cabeçalho Avisa-Signature (t=<unix>,v1=<hmac>) com
     HMAC-SHA256 de "<t>.<corpo bruto>" usando o secret, comparação em tempo
     constante e rejeição de timestamps com mais de 5 minutos;
   - responda 2xx em até 10 segundos e processe o evento depois;
   - trate message.received e ignore eventos repetidos pelo id (evt_...).

5. Teste tudo:
   - envie uma mensagem de teste para o meu próprio número usando o helper;
   - chame POST /webhooks/{id}/test e confira que a rota validou a assinatura;
   - me mostre o que foi criado e como usar.

Não use nenhum SDK: chame a API HTTP diretamente. Siga exatamente os formatos da
documentação e não invente endpoints.
```

## Variações por ferramenta

| Ferramenta | Como usar |
|---|---|
| **Claude Code** | Cole o prompt no terminal, dentro da pasta do projeto. Veja o [guia completo](/docs/guides/claude-code). |
| **Cursor** | Cole no chat do Agent. Se quiser, adicione `https://avisa.dev/llms-full.txt` em **Docs** para o Cursor consultar sempre. |
| **Lovable** | Cole no chat. Guarde a chave em **Secrets** (Supabase Edge Functions) e peça para o envio rodar numa Edge Function, nunca no front-end. |
| **Bolt** | Cole no chat e peça uma rota de servidor para o envio. Guarde a chave em variável de ambiente do projeto. |

## Por que funciona

- O `llms-full.txt` tem a documentação inteira num arquivo só, com todos os exemplos.
- A API tem poucas regras e sempre as mesmas: JSON plano, `snake_case`, erros com `code` estável e `docs_url`.
- O prompt pede o que costuma dar errado em integração feita por IA: chave exposta no front-end, webhook sem verificação de assinatura e envio duplicado.

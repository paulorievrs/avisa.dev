---
title: Limites e planos
description: Preço por número, teste grátis, o que acontece quando o pagamento vence e os limites de envio.
---

## Preço

A cobrança é **por número de WhatsApp conectado**. Todos os recursos da API estão em todos os planos.

| Plano | Preço | |
|---|---|---|
| Mensal | **R$ 47** por número/mês | Cancele quando quiser |
| Anual | **R$ 397** por número/ano | Sai por cerca de R$ 33 por mês |

Pagamento por cartão de crédito ou Pix recorrente, direto no painel.

## Teste grátis

- **3 dias ou 50 mensagens enviadas**, o que vier primeiro.
- Um teste por conta e por telefone.
- Sem cartão no cadastro: CPF/CNPJ e forma de pagamento só são pedidos quando você assina.

Durante o teste, o objeto `Number` mostra o uso:

```json title="Resposta"
{
  "plan": "trial",
  "billing_status": "trialing",
  "trial": { "ends_at": "2026-12-07T15:00:00Z", "messages_used": 12, "messages_limit": 50 }
}
```

Quando o teste acaba, envios respondem `402 trial_limit`.

## Quando o pagamento vence

1. Envios pela API passam a responder `402 payment_required`.
2. O número continua conectado por **3 dias** depois do vencimento.
3. Depois disso, ele é desconectado. O histórico fica guardado por 30 dias.

Pagou, volta a enviar na hora (se o número tiver sido desconectado, leia o QR de novo).

## Limites de envio

| Limite | Valor |
|---|---|
| Envio por número | 1 mensagem por segundo, rajada de 5 |
| `delay_ms` ("digitando...") | 0 a 10000 ms |
| Telefones por `POST /checks` | até 50 |
| Itens por página | 1 a 100 (padrão 50) |
| Validade da `Idempotency-Key` | 24 horas |
| Validade da `media.url` assinada | 1 hora |
| Resposta do seu webhook | 2xx em até 10 segundos |

## Histórico

Mensagens e mídias ficam guardadas por **90 dias** enquanto o número está ativo, e 30 dias depois do cancelamento. Só guardamos mensagens a partir da conexão: o histórico antigo do aparelho não é importado.

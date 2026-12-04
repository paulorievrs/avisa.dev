---
title: Erros
description: Todos os códigos de erro da API do Avisa, o que significam e como resolver.
---

Todo erro vem com um status HTTP 4xx ou 5xx e o mesmo corpo:

```json title="Erro 422"
{
  "error": {
    "code": "invalid_phone",
    "message": "O telefone 3199999 não é válido. Use só dígitos com DDI, por exemplo 5531999999999.",
    "docs_url": "https://avisa.dev/docs/errors#invalid_phone"
  }
}
```

Trate pelo `code`, que é estável. A `message` é em português e pode mudar. O `docs_url` aponta para a seção certa desta página.

| HTTP | Código | Resumo |
|---|---|---|
| 401 | [`unauthorized`](#unauthorized) | Chave ausente, inválida ou revogada |
| 403 | [`forbidden`](#forbidden) | A chave não tem acesso ao recurso |
| 404 | [`not_found`](#not_found) | O recurso não existe |
| 422 | [`validation_error`](#validation_error) | Corpo ou parâmetros inválidos |
| 422 | [`invalid_phone`](#invalid_phone) | Telefone em formato inválido |
| 409 | [`number_not_connected`](#number_not_connected) | O número não está conectado |
| 409 | [`number_limit`](#number_limit) | Limite de números atingido |
| 402 | [`payment_required`](#payment_required) | Sem plano ativo para o número |
| 402 | [`trial_limit`](#trial_limit) | O teste grátis acabou |
| 429 | [`rate_limited`](#rate_limited) | Muitas mensagens em pouco tempo |
| 502 | [`provider_error`](#provider_error) | O WhatsApp recusou ou não respondeu |
| 500 | [`internal_error`](#internal_error) | Erro do nosso lado |

## unauthorized

**401.** O cabeçalho `Authorization` não veio, a chave não existe ou foi revogada. Confira se está mandando `Authorization: Bearer av_live_...` e se a variável `AVISA_API_KEY` está carregada no ambiente. Veja [Autenticação](/docs/authentication).

## forbidden

**403.** A chave é válida, mas não tem acesso a esse recurso. Acontece quando a chave foi criada para um número só e você tenta usar outro. Crie uma chave para todos os números ou use o `from` certo.

## not_found

**404.** O id não existe ou não pertence à sua conta. Confira o prefixo (`msg_`, `num_`, `grp_`...) e se o recurso não foi removido.

## validation_error

**422.** O corpo ou os parâmetros não passaram na validação. A `message` diz qual campo está errado. Causas comuns: mandar dois tipos de mensagem na mesma chamada (por exemplo `text` e `image`), `delay_ms` fora de 0 a 10000, `limit` fora de 1 a 100, enquete com menos de duas opções.

## invalid_phone

**422.** O telefone não pôde ser normalizado. Use só dígitos com DDI: `5531999999999`. Veja [Convenções](/docs/conventions#telefones).

## number_not_connected

**409.** O número está `connecting` ou `disconnected`. Abra o painel ou chame `POST /numbers/{id}/reconnect` e leia o novo QR. Ouça os eventos `number.connected` e `number.disconnected` para saber na hora.

## number_limit

**409.** A conta atingiu o limite de números. Remova um número que não usa mais ou fale com o suporte.

## payment_required

**402.** O número não tem plano ativo (o pagamento venceu ou foi cancelado). O número continua conectado por 3 dias depois do vencimento e então é desconectado. Regularize em **Cobrança** no painel. Veja [Limites e planos](/docs/limits).

## trial_limit

**402.** O teste grátis acabou: passaram 3 dias ou foram enviadas 50 mensagens. Assine o plano mensal ou anual no painel para continuar enviando.

## rate_limited

**429.** O número passou do limite de 1 mensagem por segundo (rajada de 5). Espere os segundos do cabeçalho `Retry-After` e tente de novo. Se isso acontece sempre, você está enviando rápido demais para um WhatsApp comum: leia as [boas práticas](/docs/guides/avoid-ban).

## provider_error

**502.** O WhatsApp recusou a mensagem ou não respondeu a tempo. Pode ser instabilidade momentânea ou mídia inacessível (a `url` precisa ser pública). Tente de novo com a mesma `Idempotency-Key` para não duplicar o envio.

## internal_error

**500.** Algo deu errado do nosso lado. Tente de novo em alguns segundos com a mesma `Idempotency-Key`. Se persistir, fale com o suporte com o horário da requisição.

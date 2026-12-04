---
title: Eventos e assinatura
description: Receba mensagens e mudanças de status no seu servidor. Eventos, formato do payload, verificação da assinatura HMAC e retentativas.
---

Webhooks avisam o seu sistema quando algo acontece: uma mensagem chegou, foi entregue, foi lida, falhou, ou o número caiu. Cadastre a URL no painel ou com [`POST /webhooks`](/docs/api/webhooks).

## Eventos

| Evento | Quando | `data` |
|---|---|---|
| `message.received` | Chegou uma mensagem para o seu número | `Message` |
| `message.sent` | A mensagem saiu para o WhatsApp | `Message` |
| `message.delivered` | Chegou no aparelho do destinatário | `Message` |
| `message.read` | O destinatário leu | `Message` |
| `message.failed` | O envio falhou (veja `data.error`) | `Message` |
| `number.connected` | O número conectou | `Number` |
| `number.disconnected` | O número desconectou | `Number` |
| `number.qr_updated` | Um QR code novo foi gerado | `Number` |
| `webhook.test` | Você clicou em Testar ou chamou `POST /webhooks/{id}/test` | exemplo |

Sem `events` na criação, o webhook recebe todos.

## Payload

Cada evento é um `POST` com JSON na URL cadastrada:

```json title="Payload"
{
  "id": "evt_6y5t4r3e",
  "type": "message.received",
  "created_at": "2026-12-04T15:10:41Z",
  "data": {
    "id": "msg_9k2j4h6g",
    "number_id": "num_8f2k1c9d",
    "direction": "in",
    "chat": { "type": "contact", "id": "ctc_1b6m2p4r", "phone": "5531999999999", "name": "Ana" },
    "from_phone": "5531999999999",
    "type": "text",
    "text": "Cadê meu pedido?",
    "media": null,
    "location": null,
    "reply_to": null,
    "status": "received",
    "error": null,
    "sent_at": null,
    "created_at": "2026-12-04T15:10:40Z"
  }
}
```

O `id` do evento (`evt_...`) é único. Uma retentativa manda o mesmo `id`, então guarde os ids já processados e ignore repetidos.

## Verificar a assinatura

Todo evento vem com o cabeçalho:

```http
Avisa-Signature: t=1764861041,v1=5257a869e7ecebeda32affa62cdca3fa51cad7e77a0e56ff536d0ce8e108d8bd
```

- `t` é o horário do envio em segundos (Unix).
- `v1` é o HMAC-SHA256, em hexadecimal, de `"<t>.<corpo bruto>"` usando o `secret` do webhook como chave.

Para verificar:

1. Leia o **corpo bruto** da requisição, antes de qualquer parse de JSON.
2. Calcule `hmac_sha256(secret, t + "." + corpo)` e compare com `v1` em **tempo constante**.
3. Recuse se `t` tiver mais de 5 minutos de diferença do seu relógio (evita reenvio de eventos antigos).

```js title="Node.js"
import crypto from 'node:crypto';
import express from 'express';

const app = express();

// O corpo precisa chegar bruto (Buffer) para a assinatura bater.
app.post('/webhooks/avisa', express.raw({ type: 'application/json' }), (req, res) => {
  const header = req.get('Avisa-Signature') ?? '';
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=')));
  const t = Number(parts.t);
  const body = req.body.toString('utf8');

  const expected = crypto
    .createHmac('sha256', process.env.AVISA_WEBHOOK_SECRET)
    .update(`${t}.${body}`)
    .digest('hex');

  const valid =
    parts.v1 &&
    parts.v1.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected)) &&
    Math.abs(Date.now() / 1000 - t) < 300;

  if (!valid) return res.status(401).send('assinatura inválida');

  const event = JSON.parse(body);
  res.sendStatus(200); // responda rápido; processe depois
  handleEvent(event);
});
```

```python title="Python"
import hashlib
import hmac
import json
import os
import time

from flask import Flask, request

app = Flask(__name__)

@app.post("/webhooks/avisa")
def avisa_webhook():
    header = request.headers.get("Avisa-Signature", "")
    parts = dict(p.split("=", 1) for p in header.split(",") if "=" in p)
    t = parts.get("t", "0")
    body = request.get_data(as_text=True)  # corpo bruto

    expected = hmac.new(
        os.environ["AVISA_WEBHOOK_SECRET"].encode(),
        f"{t}.{body}".encode(),
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(expected, parts.get("v1", "")):
        return "assinatura inválida", 401
    if abs(time.time() - int(t)) > 300:
        return "evento antigo", 401

    event = json.loads(body)
    handle_event(event)  # de preferência numa fila
    return "ok", 200
```

```php title="PHP"
<?php
$header = $_SERVER['HTTP_AVISA_SIGNATURE'] ?? '';
$parts = [];
foreach (explode(',', $header) as $pair) {
    [$k, $v] = array_pad(explode('=', $pair, 2), 2, '');
    $parts[$k] = $v;
}
$t = $parts['t'] ?? '0';
$body = file_get_contents('php://input'); // corpo bruto

$expected = hash_hmac('sha256', $t . '.' . $body, getenv('AVISA_WEBHOOK_SECRET'));

if (!hash_equals($expected, $parts['v1'] ?? '') || abs(time() - (int) $t) > 300) {
    http_response_code(401);
    exit('assinatura inválida');
}

$event = json_decode($body, true);
http_response_code(200);
echo 'ok';
// processe $event depois de responder
```

## Responda rápido

Responda **2xx em até 10 segundos**. Qualquer outra coisa (status 3xx, 4xx, 5xx, timeout) conta como falha. Se o processamento for demorado (chamar uma IA, por exemplo), responda primeiro e processe numa fila.

## Retentativas

Entregas que falharam são reenviadas com espera crescente:

| Tentativa | Espera depois da falha anterior |
|---|---|
| 2ª | 1 minuto |
| 3ª | 5 minutos |
| 4ª | 30 minutos |
| 5ª | 2 horas |
| 6ª | 6 horas |
| 7ª | 24 horas |

Todas as tentativas ficam no [log de entregas](/docs/api/webhooks#log-de-entregas), com status HTTP e horário da próxima. Dá para reenviar na hora pelo painel ou pela API.

## Testar localmente

Para receber eventos na sua máquina, exponha a porta local com um túnel (como `cloudflared tunnel --url http://localhost:3000` ou `ngrok http 3000`), cadastre a URL gerada e use **Testar** no painel.

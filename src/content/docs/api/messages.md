---
title: Mensagens
description: Envie texto, imagem, vídeo, áudio de voz, documento, localização, contato, enquete e reação. Consulte o histórico com busca.
api: true
---

`POST /messages` envia **um tipo de mensagem por chamada**. O tipo é escolhido pelo campo presente no corpo (`text`, `image`, `video`, `audio`, `document`, `location`, `contact`, `poll` ou `reaction`).

## O objeto Message

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | Id com prefixo `msg_` |
| `number_id` | string | Número que enviou ou recebeu |
| `direction` | string | `in` (recebida) ou `out` (enviada) |
| `chat` | object | `{ type: "contact" \| "group", id, phone, name }` |
| `from_phone` | string | Telefone de quem mandou |
| `type` | string | `text`, `image`, `video`, `audio`, `document`, `location`, `contact`, `poll`, `reaction`, `sticker` ou `unknown` |
| `text` | string \| null | Texto ou legenda |
| `media` | object \| null | `{ id, url, mime_type, filename, size }`. A `url` é assinada e vale 1 hora |
| `location` | object \| null | `{ latitude, longitude, name, address }` |
| `reply_to` | string \| null | Id da mensagem respondida |
| `status` | string | `queued`, `sent`, `delivered`, `read`, `failed` ou `received` |
| `error` | object \| null | Motivo da falha quando `status` é `failed` |
| `sent_at` | string \| null | Quando saiu para o WhatsApp |
| `created_at` | string | Data de criação |

```json title="Resposta"
{
  "id": "msg_3n9x0a7q",
  "number_id": "num_8f2k1c9d",
  "direction": "out",
  "chat": { "type": "contact", "id": "ctc_1b6m2p4r", "phone": "5531999999999", "name": "Ana" },
  "from_phone": "5531988887777",
  "type": "text",
  "text": "Oi! Seu pedido saiu para entrega.",
  "media": null,
  "location": null,
  "reply_to": null,
  "status": "delivered",
  "error": null,
  "sent_at": "2026-12-04T15:02:12Z",
  "created_at": "2026-12-04T15:02:11Z"
}
```

## Enviar texto

`POST /messages`

| Campo | Tipo | |
|---|---|---|
| `to` | string | Obrigatório. Telefone (`5531999999999`) ou id de grupo (`grp_...`) |
| `text` | string | Texto da mensagem |
| `from` | string | Id do número que envia. Opcional com um número só na conta |
| `reply_to` | string | Id da mensagem a responder (`msg_...`) |
| `delay_ms` | integer | 0 a 10000. Mostra "digitando..." antes de enviar |

Cabeçalho opcional `Idempotency-Key`: repetir a chamada com a mesma chave em 24 horas não envia de novo.

```avisa-request
POST /messages
Idempotency-Key: pedido-4821
{ "to": "5531999999999", "text": "Oi! Seu pedido saiu para entrega.", "delay_ms": 1200 }
```

```json title="Resposta 201"
{
  "id": "msg_3n9x0a7q",
  "number_id": "num_8f2k1c9d",
  "direction": "out",
  "chat": { "type": "contact", "id": "ctc_1b6m2p4r", "phone": "5531999999999", "name": null },
  "from_phone": "5531988887777",
  "type": "text",
  "text": "Oi! Seu pedido saiu para entrega.",
  "media": null,
  "location": null,
  "reply_to": null,
  "status": "queued",
  "error": null,
  "sent_at": null,
  "created_at": "2026-12-04T15:02:11Z"
}
```

## Enviar imagem

`POST /messages` com `image: { url, caption? }`. A `url` precisa ser pública (HTTPS). Se o arquivo está no seu servidor ou no computador do usuário, faça o [upload](#enviar-arquivo-do-computador) e mande `image: { media_id, caption? }` no lugar da `url`. Isso vale também para `video`, `audio` e `document`.

```avisa-request
POST /messages
{ "to": "5531999999999", "image": { "url": "https://exemplo.com/cardapio.jpg", "caption": "Cardápio de hoje" } }
```

## Enviar vídeo

`POST /messages` com `video: { url, caption? }`.

```avisa-request
POST /messages
{ "to": "5531999999999", "video": { "url": "https://exemplo.com/tour.mp4", "caption": "Tour pela loja" } }
```

## Enviar áudio de voz

`POST /messages` com `audio: { url }`. O áudio chega como **mensagem de voz** (PTT), igual a um áudio gravado no celular.

```avisa-request
POST /messages
{ "to": "5531999999999", "audio": { "url": "https://exemplo.com/recado.ogg" } }
```

## Enviar documento

`POST /messages` com `document: { url, filename?, caption? }`.

```avisa-request
POST /messages
{ "to": "5531999999999", "document": { "url": "https://exemplo.com/nota-4821.pdf", "filename": "nota-4821.pdf", "caption": "Sua nota fiscal" } }
```

## Enviar localização

`POST /messages` com `location: { latitude, longitude, name?, address? }`.

```avisa-request
POST /messages
{ "to": "5531999999999", "location": { "latitude": -19.9245, "longitude": -43.9352, "name": "Loja Centro", "address": "Av. Afonso Pena, 1000, Belo Horizonte" } }
```

## Enviar contato

`POST /messages` com `contact: { name, phone }`. Chega como cartão de contato.

```avisa-request
POST /messages
{ "to": "5531999999999", "contact": { "name": "Ana (suporte)", "phone": "5531977776666" } }
```

## Enviar enquete

`POST /messages` com `poll: { question, options, multiple? }`. `multiple: true` permite marcar mais de uma opção.

```avisa-request
POST /messages
{ "to": "grp_5t7y9u1i", "poll": { "question": "Qual horário fica melhor?", "options": ["9h", "14h", "18h"], "multiple": false } }
```

## Reagir a uma mensagem

`POST /messages` com `reaction: { message_id, emoji }`.

```avisa-request
POST /messages
{ "to": "5531999999999", "reaction": { "message_id": "msg_3n9x0a7q", "emoji": "👍" } }
```

## Listar mensagens

`GET /messages`

Histórico de mensagens enviadas e recebidas, das mais novas para as mais antigas, com busca no texto. Paginado por cursor.

| Parâmetro | Descrição |
|---|---|
| `number_id` | Só mensagens deste número |
| `contact` | Só a conversa com este telefone (ou id de grupo `grp_...`) |
| `chat` | Só a conversa com este `jid` (ex.: `5531999999999@s.whatsapp.net`), como vem em [Conversas](/docs/api/chats) |
| `direction` | `in` ou `out` |
| `status` | `queued`, `sent`, `delivered`, `read`, `failed` ou `received` |
| `q` | Busca no texto |
| `since` / `until` | Intervalo de datas (ISO 8601) |
| `limit` / `cursor` | Paginação |

```avisa-request
GET /messages?contact=5531999999999&q=pedido&limit=20
```

```json title="Resposta"
{
  "data": [
    { "id": "msg_9k2j4h6g", "direction": "in", "type": "text", "text": "Cadê meu pedido?", "status": "received", "chat": { "type": "contact", "id": "ctc_1b6m2p4r", "phone": "5531999999999", "name": "Ana" }, "created_at": "2026-12-04T15:10:40Z" }
  ],
  "next_cursor": null
}
```

## Obter mensagem

`GET /messages/{id}`

```avisa-request
GET /messages/msg_3n9x0a7q
```

## Marcar como lida

`POST /messages/{id}/read`

Marca uma mensagem recebida como lida no WhatsApp (os dois tracinhos azuis).

```avisa-request
POST /messages/msg_9k2j4h6g/read
```

## Enviar arquivo do computador

`POST /media` (multipart/form-data)

Quando o arquivo não tem URL pública (foto tirada no celular, PDF gerado no seu servidor, áudio gravado no navegador), suba antes para o Avisa e envie pelo `media_id`.

| Campo | Tipo | |
|---|---|---|
| `file` | arquivo | Obrigatório. Até 16 MB |
| `number_id` | string | Obrigatório. Número que vai enviar |

```bash title="cURL"
curl https://api.avisa.dev/v1/media \
  -H "Authorization: Bearer $AVISA_API_KEY" \
  -F number_id=num_8f2k1c9d \
  -F file=@proposta.pdf
```

```js title="JavaScript"
import { readFile } from 'node:fs/promises';

const form = new FormData();
form.set('number_id', 'num_8f2k1c9d');
form.set('file', new Blob([await readFile('proposta.pdf')], { type: 'application/pdf' }), 'proposta.pdf');

const res = await fetch('https://api.avisa.dev/v1/media', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.AVISA_API_KEY}` },
  body: form,
});
const media = await res.json();
if (!res.ok) throw new Error(media.error.message);
```

```python title="Python"
import os
import requests

res = requests.post(
    "https://api.avisa.dev/v1/media",
    headers={"Authorization": f"Bearer {os.environ['AVISA_API_KEY']}"},
    data={"number_id": "num_8f2k1c9d"},
    files={"file": ("proposta.pdf", open("proposta.pdf", "rb"), "application/pdf")},
)
res.raise_for_status()
media = res.json()
```

```php title="PHP"
<?php
$ch = curl_init('https://api.avisa.dev/v1/media');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . getenv('AVISA_API_KEY')],
    CURLOPT_POSTFIELDS => ['number_id' => 'num_8f2k1c9d', 'file' => new CURLFile('proposta.pdf', 'application/pdf')],
]);
$media = json_decode(curl_exec($ch), true);
curl_close($ch);
```

```json title="Resposta 201"
{
  "id": "med_7h3k9p2x",
  "url": "https://api.avisa.dev/v1/media/med_7h3k9p2x?exp=1796410000&sig=…",
  "mime_type": "application/pdf",
  "filename": "proposta.pdf",
  "size": 48213
}
```

Depois envie com o `media_id`. Para `document`, o `filename` é opcional e usa o nome do upload. Áudio enviado assim chega como mensagem de voz; WebM, OGG, MP3 e M4A funcionam.

```avisa-request
POST /messages
{ "to": "5531999999999", "document": { "media_id": "med_7h3k9p2x", "caption": "Segue a proposta" } }
```

## Baixar mídia

`GET /media/{id}`

Devolve o arquivo de uma mídia (`med_...`) com autenticação. Use quando a `media.url` assinada da mensagem já tiver expirado (ela vale 1 hora).

```bash title="cURL"
curl "https://api.avisa.dev/v1/media/med_2w4e6r8t" \
  -H "Authorization: Bearer $AVISA_API_KEY" \
  -o arquivo.jpg
```

```js title="JavaScript"
import { writeFile } from 'node:fs/promises';

const res = await fetch('https://api.avisa.dev/v1/media/med_2w4e6r8t', {
  headers: { Authorization: `Bearer ${process.env.AVISA_API_KEY}` },
});
if (!res.ok) throw new Error((await res.json()).error.message);
await writeFile('arquivo.jpg', Buffer.from(await res.arrayBuffer()));
```

```python title="Python"
import os
import requests

res = requests.get(
    "https://api.avisa.dev/v1/media/med_2w4e6r8t",
    headers={"Authorization": f"Bearer {os.environ['AVISA_API_KEY']}"},
)
res.raise_for_status()
with open("arquivo.jpg", "wb") as f:
    f.write(res.content)
```

```php title="PHP"
<?php
$ch = curl_init('https://api.avisa.dev/v1/media/med_2w4e6r8t');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . getenv('AVISA_API_KEY')],
]);
file_put_contents('arquivo.jpg', curl_exec($ch));
curl_close($ch);
```

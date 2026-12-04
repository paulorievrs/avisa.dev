---
title: Verificar números
description: Descubra se um ou mais telefones têm WhatsApp antes de enviar mensagem.
api: true
---

Antes de mandar para um telefone novo, confira se ele tem WhatsApp. Isso evita erro de envio e mensagens para números que não existem, que pesam contra o seu número.

## Verificar telefones

`POST /checks`

| Campo | Tipo | |
|---|---|---|
| `phones` | string[] | Obrigatório. Até 50 telefones |
| `from` | string | Id do número que faz a consulta. Opcional com um número só |

```avisa-request
POST /checks
{ "phones": ["5531999999999", "5511988887777"] }
```

```json title="Resposta"
{
  "data": [
    { "phone": "5531999999999", "exists": true, "whatsapp_id": "5531999999999@s.whatsapp.net" },
    { "phone": "5511988887777", "exists": false, "whatsapp_id": null }
  ]
}
```

O `phone` vem normalizado. Se o número salvo no seu sistema estiver sem o nono dígito, use o `phone` devolvido daqui em diante.

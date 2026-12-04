---
title: Boas práticas para não ser banido
description: O Avisa é uma API não oficial. Veja o que leva o WhatsApp a banir um número e como usar sem correr esse risco.
---

O Avisa se conecta ao WhatsApp do mesmo jeito que o WhatsApp Web. Não é a API oficial da Meta. Isso deixa tudo simples e barato, mas significa que **o WhatsApp pode banir o número** se ele parecer um robô de spam. O Avisa não tem como desfazer um banimento.

A boa notícia: quem usa para conversar com os próprios clientes, que pediram para ser contatados, praticamente não tem problema. O risco está no disparo em massa.

## O que leva a banimento

- **Disparo em massa** para listas compradas ou contatos que nunca falaram com você.
- **Muitas denúncias**: cada "Denunciar" ou "Bloquear" pesa contra o número.
- **Número novo mandando muito** logo no primeiro dia.
- **Mensagens idênticas** para centenas de pessoas em sequência.
- **Muitas mensagens para números que não existem.**

O Avisa **não é ferramenta de disparo em massa** e os termos de uso proíbem spam. O limite de 1 mensagem por segundo por número existe para proteger o seu número.

## O que fazer

1. **Mande só para quem pediu.** Cliente que comprou, que se cadastrou, que mandou mensagem primeiro.
2. **Aqueça número novo.** Use o número normalmente no celular por alguns dias antes de automatizar. Comece com poucas mensagens por dia e aumente aos poucos.
3. **Prefira responder a iniciar conversa.** Conversas que o cliente começa quase nunca geram denúncia.
4. **Personalize.** Nome, número do pedido, contexto. Nada de texto idêntico para todo mundo.
5. **Verifique antes de enviar** com [`POST /checks`](/docs/api/checks) para não mandar para números inexistentes.
6. **Dê uma saída.** "Responda SAIR para não receber mais" e respeite.
7. **Use `delay_ms`** e não tente furar o limite de envio com vários números em paralelo.
8. **Tenha perfil completo**: foto, nome e descrição da empresa no WhatsApp Business.

## Se precisar de volume

Para campanhas de marketing, milhares de mensagens por dia ou mensagens para quem nunca falou com você, use a API oficial do WhatsApp (Cloud API da Meta) por um parceiro oficial. Ela é mais cara e burocrática, mas foi feita para isso.

## Se o número cair

Quando o WhatsApp desloga o número, você recebe o evento `number.disconnected`. Abra o WhatsApp no celular: se aparecer aviso de banimento, siga o processo de revisão do próprio WhatsApp. Se não houver aviso, reconecte pelo painel ou com [`POST /numbers/{id}/reconnect`](/docs/api/numbers#reconectar).

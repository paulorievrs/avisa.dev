import type { APIRoute } from 'astro';
import { getDocs } from '../lib/docs';
import { NAV } from '../lib/nav';
import { SITE } from '../lib/site';

export const GET: APIRoute = async () => {
  const docs = await getDocs();
  const byId = new Map(docs.map((d) => [d.id, d]));
  const sections = NAV.map(
    (g) =>
      `## ${g.label}\n\n` +
      g.items
        .map((i) => {
          const d = byId.get(i.slug)!;
          return `- [${d.data.title}](${SITE.url}/docs/${i.slug}.md): ${d.data.description}`;
        })
        .join('\n'),
  ).join('\n\n');

  const body = `# Avisa

> Avisa é uma API de WhatsApp (não oficial, conecta como o WhatsApp Web) para quem cria sistemas com IA. Conecte um número pelo QR code e envie mensagens com uma chamada HTTP. Base: ${SITE.apiBase}. Autenticação: \`Authorization: Bearer av_live_...\`.

Regras que valem para toda a API:

- JSON em UTF-8, campos em snake_case, IDs com prefixo (num_, msg_, ctc_, grp_, whk_, key_, med_).
- Telefone só com dígitos e DDI (5531999999999).
- Erros sempre em { "error": { "code", "message", "docs_url" } }.
- \`POST /messages\` envia um tipo de mensagem por chamada; o tipo é o campo presente (text, image, video, audio, document, location, contact, poll, reaction).
- Webhooks assinados no cabeçalho Avisa-Signature: t=<unix>,v1=<hmac_sha256(secret, "<t>.<corpo>")>.
- Não use para spam nem disparo em massa: o número pode ser banido pelo WhatsApp.

A documentação inteira num arquivo: ${SITE.url}/llms-full.txt

${sections}

## Opcional

- [OpenAPI 3.1](${SITE.url}/openapi.json): especificação completa da API
- [Documentação completa](${SITE.url}/llms-full.txt): todas as páginas acima num arquivo só
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

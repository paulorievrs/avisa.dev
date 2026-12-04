import type { APIRoute } from 'astro';
import { getDocs, toMarkdown } from '../lib/docs';
import { SITE } from '../lib/site';

export const GET: APIRoute = async () => {
  const docs = await getDocs();
  const header = `# Avisa: documentação completa

> API de WhatsApp para quem cria sistemas com IA. Base ${SITE.apiBase}, autenticação Bearer (av_live_...). Este arquivo junta todas as páginas de ${SITE.url}/docs. Especificação OpenAPI: ${SITE.url}/openapi.json

`;
  const body = docs.map((d) => toMarkdown(d).replace(/^# /, '# ')).join('\n---\n\n');
  return new Response(header + body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

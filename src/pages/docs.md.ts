import type { APIRoute } from 'astro';
import { getDocs, toMarkdown } from '../lib/docs';

export const GET: APIRoute = async () => {
  const docs = await getDocs();
  return new Response(toMarkdown(docs.find((d) => d.id === 'introduction')!), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};

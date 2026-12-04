import type { APIRoute } from 'astro';
import { getDocs, toMarkdown, type DocEntry } from '../../lib/docs';

export async function getStaticPaths() {
  const docs = await getDocs();
  return docs.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(toMarkdown((props as { entry: DocEntry }).entry), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

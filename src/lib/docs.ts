import { getCollection, type CollectionEntry } from 'astro:content';
import { ORDER, docHref, labelOf, NAV } from './nav';
import { expandRequestsInMarkdown } from './snippets';
import { SITE } from './site';

export type DocEntry = CollectionEntry<'docs'>;

export async function getDocs(): Promise<DocEntry[]> {
  const all = await getCollection('docs');
  const missing = ORDER.filter((slug) => !all.find((d) => d.id === slug));
  if (missing.length) throw new Error(`Páginas da doc ausentes: ${missing.join(', ')}`);
  const extra = all.filter((d) => !ORDER.includes(d.id));
  if (extra.length) throw new Error(`Páginas fora da navegação: ${extra.map((d) => d.id).join(', ')}`);
  return ORDER.map((slug) => all.find((d) => d.id === slug)!);
}

/** Markdown "puro" da página: título, descrição e corpo com exemplos expandidos e links absolutos. */
export function toMarkdown(entry: DocEntry): string {
  const body = expandRequestsInMarkdown(entry.body ?? '')
    .replace(/\]\(\/(?!\/)/g, `](${SITE.url}/`)
    .trim();
  return `# ${entry.data.title}\n\n> ${entry.data.description}\n\nFonte: ${SITE.url}${docHref(entry.id)}\n\n${body}\n`;
}

export function groupOf(slug: string): string {
  return NAV.find((g) => g.items.some((i) => i.slug === slug))?.label ?? '';
}

export { docHref, labelOf };

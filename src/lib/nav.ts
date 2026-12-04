export interface NavItem {
  slug: string; // id da entrada na coleção (caminho sem .md)
  label: string;
  method?: 'GET' | 'POST' | 'DELETE';
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: 'Começando',
    items: [
      { slug: 'introduction', label: 'Introdução' },
      { slug: 'quickstart', label: 'Início rápido' },
      { slug: 'authentication', label: 'Autenticação' },
      { slug: 'conventions', label: 'Convenções' },
      { slug: 'errors', label: 'Erros' },
      { slug: 'limits', label: 'Limites e planos' },
      { slug: 'prompt', label: 'Prompt de integração' },
    ],
  },
  {
    label: 'Referência da API',
    items: [
      { slug: 'api/numbers', label: 'Números' },
      { slug: 'api/messages', label: 'Mensagens' },
      { slug: 'api/chats', label: 'Conversas' },
      { slug: 'api/contacts', label: 'Contatos' },
      { slug: 'api/checks', label: 'Verificar números' },
      { slug: 'api/groups', label: 'Grupos' },
      { slug: 'api/webhooks', label: 'Webhooks (API)' },
    ],
  },
  {
    label: 'Webhooks',
    items: [{ slug: 'webhooks', label: 'Eventos e assinatura' }],
  },
  {
    label: 'Guias',
    items: [
      { slug: 'guides/claude-code', label: 'Integrar com Claude Code' },
      { slug: 'guides/receive-messages', label: 'Receber mensagens (webhook)' },
      { slug: 'guides/auto-reply', label: 'Responder automaticamente' },
      { slug: 'guides/avoid-ban', label: 'Boas práticas para não ser banido' },
    ],
  },
];

export const ORDER: string[] = NAV.flatMap((g) => g.items.map((i) => i.slug));

/** URL pública de uma página da doc. A introdução mora em /docs. */
export function docHref(slug: string): string {
  return slug === 'introduction' ? '/docs' : `/docs/${slug}`;
}

/** URL da versão markdown. */
export function docMdHref(slug: string): string {
  return `/docs/${slug}.md`;
}

export function labelOf(slug: string): string {
  for (const g of NAV) for (const i of g.items) if (i.slug === slug) return i.label;
  return slug;
}

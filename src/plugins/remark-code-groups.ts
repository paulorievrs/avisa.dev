import { buildSnippets, parseRequest } from '../lib/snippets';

/**
 * Plugin remark da doc:
 * 1. Expande ```avisa-request em cURL/JavaScript/Python/PHP.
 * 2. Agrupa blocos de código consecutivos em "code groups" com abas.
 * 3. Em páginas com `api: true` no frontmatter, cada seção H2 vira duas colunas
 *    (texto à esquerda, código à direita), no estilo de referência de API.
 */

type Node = { type: string; children?: Node[]; [k: string]: any };

const LANG_LABELS: Record<string, string> = {
  bash: 'Terminal',
  sh: 'Terminal',
  shell: 'Terminal',
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  python: 'Python',
  py: 'Python',
  php: 'PHP',
  json: 'JSON',
  text: 'Texto',
  txt: 'Texto',
  http: 'HTTP',
};

function titleFromMeta(meta?: string | null): string | null {
  if (!meta) return null;
  const m = meta.match(/title="([^"]+)"/);
  return m ? m[1] : null;
}

function el(tag: string, props: Record<string, unknown>, children: Node[], type = 'cgEl'): Node {
  return { type, data: { hName: tag, hProperties: props }, children };
}

function text(value: string): Node {
  return { type: 'text', value };
}

let groupCounter = 0;

function makeGroup(codes: Node[]): Node {
  const gid = `cg${++groupCounter}`;
  const labels = codes.map((c) => titleFromMeta(c.meta) ?? LANG_LABELS[c.lang ?? ''] ?? (c.lang || 'Código'));
  const tabs = labels.map((label, i) =>
    el(
      'button',
      {
        type: 'button',
        role: 'tab',
        className: ['cg-tab'],
        id: `${gid}-tab-${i}`,
        ariaSelected: i === 0 ? 'true' : 'false',
        ariaControls: `${gid}-panel-${i}`,
        tabIndex: i === 0 ? 0 : -1,
        dataLabel: label,
      },
      [text(label)],
    ),
  );
  const copy = el('button', { type: 'button', className: ['cg-copy'], dataCopy: '', ariaLabel: 'Copiar código' }, [
    text('Copiar'),
  ]);
  const header = el('div', { className: ['cg-header'] }, [
    el('div', { className: ['cg-tabs'], role: 'tablist', ariaLabel: 'Linguagem' }, tabs),
    copy,
  ]);
  const panels = codes.map((code, i) => {
    // remove o title do meta para não vazar no HTML
    code.meta = null;
    return el(
      'div',
      {
        className: ['cg-panel'],
        role: 'tabpanel',
        id: `${gid}-panel-${i}`,
        ariaLabelledBy: `${gid}-tab-${i}`,
        hidden: i !== 0,
      },
      [code],
    );
  });
  return el('div', { className: ['code-group'], dataCodeGroup: '' }, [header, ...panels], 'codeGroup');
}

function expandRequests(parent: Node) {
  if (!parent.children) return;
  const out: Node[] = [];
  for (const child of parent.children) {
    if (child.type === 'code' && child.lang === 'avisa-request') {
      const snippets = buildSnippets(parseRequest(child.value));
      for (const s of snippets) out.push({ type: 'code', lang: s.lang, meta: `title="${s.label}"`, value: s.code });
    } else {
      expandRequests(child);
      out.push(child);
    }
  }
  parent.children = out;
}

function kind(code: Node): 'solo' | 'resp' | 'req' {
  const title = titleFromMeta(code.meta);
  if (!title) return 'solo';
  return /^(Resposta|Erro|Payload)/.test(title) ? 'resp' : 'req';
}

function groupCodes(parent: Node) {
  if (!parent.children) return;
  const out: Node[] = [];
  let run: Node[] = [];
  const flush = () => {
    if (run.length) out.push(makeGroup(run));
    run = [];
  };
  for (const child of parent.children) {
    if (child.type === 'code' && child.lang !== 'mermaid') {
      // blocos sem título que não seguem outro bloco começam grupo próprio
      // requisição e resposta ficam em grupos separados; bloco sem título fica sozinho
      const k = kind(child);
      if (run.length && kind(run[run.length - 1]) !== k) flush();
      run.push(child);
      if (k === 'solo') flush();
    } else {
      flush();
      groupCodes(child);
      out.push(child);
    }
  }
  flush();
  parent.children = out;
}

function apiColumns(tree: Node) {
  const out: Node[] = [];
  let section: Node[] | null = null;
  const flush = () => {
    if (!section) return;
    const code = section.filter((n) => n.type === 'codeGroup');
    const prose = section.filter((n) => n.type !== 'codeGroup');
    if (code.length) {
      out.push(
        el('section', { className: ['api-section'] }, [
          el('div', { className: ['api-text'] }, prose),
          el('div', { className: ['api-code'] }, [el('div', { className: ['api-code-sticky'] }, code)]),
        ]),
      );
    } else {
      out.push(...section);
    }
    section = null;
  };
  for (const child of tree.children ?? []) {
    if (child.type === 'heading' && child.depth === 2) {
      flush();
      section = [child];
    } else if (section) {
      section.push(child);
    } else {
      out.push(child);
    }
  }
  flush();
  tree.children = out;
}

export default function remarkCodeGroups() {
  return (tree: Node, file: any) => {
    groupCounter = 0;
    expandRequests(tree);
    groupCodes(tree);
    if (file?.data?.astro?.frontmatter?.api) apiColumns(tree);
  };
}

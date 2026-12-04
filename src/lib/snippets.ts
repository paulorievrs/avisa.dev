/**
 * Gera exemplos de requisição em cURL, JavaScript, Python e PHP a partir de um
 * bloco curto escrito na doc:
 *
 * ```avisa-request
 * POST /messages
 * Idempotency-Key: pedido-123
 * { "to": "5531999999999", "text": "Oi!" }
 * ```
 *
 * A mesma função é usada no HTML (plugin remark) e nas versões .md/llms-full,
 * então humanos e IAs leem exatamente os mesmos exemplos.
 */

export const API_BASE = 'https://api.avisa.dev/v1';

export interface ParsedRequest {
  method: string;
  path: string;
  headers: Array<[string, string]>;
  body: unknown | null;
}

export interface Snippet {
  lang: string;
  label: string;
  code: string;
}

export function parseRequest(source: string): ParsedRequest {
  const lines = source.replace(/\r/g, '').split('\n');
  const first = (lines.shift() ?? '').trim();
  const [method, path] = first.split(/\s+/);
  if (!method || !path) throw new Error(`avisa-request inválido: "${first}"`);
  const headers: Array<[string, string]> = [];
  while (lines.length && /^[A-Za-z][A-Za-z0-9-]*:\s/.test(lines[0])) {
    const line = lines.shift()!;
    const idx = line.indexOf(':');
    headers.push([line.slice(0, idx).trim(), line.slice(idx + 1).trim()]);
  }
  const rest = lines.join('\n').trim();
  const body = rest ? JSON.parse(rest) : null;
  return { method: method.toUpperCase(), path, headers, body };
}

const indent = (text: string, spaces: number) =>
  text
    .split('\n')
    .map((l, i) => (i === 0 ? l : ' '.repeat(spaces) + l))
    .join('\n');

function toPython(value: unknown, level = 0): string {
  const pad = '    '.repeat(level + 1);
  const end = '    '.repeat(level);
  if (value === null) return 'None';
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v !== 'object' || v === null)) {
      return `[${value.map((v) => toPython(v)).join(', ')}]`;
    }
    return `[\n${value.map((v) => pad + toPython(v, level + 1)).join(',\n')},\n${end}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return '{}';
  return `{\n${entries
    .map(([k, v]) => `${pad}${JSON.stringify(k)}: ${toPython(v, level + 1)}`)
    .join(',\n')},\n${end}}`;
}

function toPhp(value: unknown, level = 0): string {
  const pad = '    '.repeat(level + 1);
  const end = '    '.repeat(level);
  if (value === null) return 'null';
  if (value === true) return 'true';
  if (value === false) return 'false';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v !== 'object' || v === null)) {
      return `[${value.map((v) => toPhp(v)).join(', ')}]`;
    }
    return `[\n${value.map((v) => pad + toPhp(v, level + 1)).join(',\n')},\n${end}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return '(object) []';
  return `[\n${entries
    .map(([k, v]) => `${pad}'${k}' => ${toPhp(v, level + 1)}`)
    .join(',\n')},\n${end}]`;
}

export function buildSnippets(req: ParsedRequest): Snippet[] {
  const url = `${API_BASE}${req.path}`;
  const hasBody = req.body !== null;
  const json = hasBody ? JSON.stringify(req.body, null, 2) : '';

  // cURL
  const curlLines = [`curl -X ${req.method} "${url}"`, `  -H "Authorization: Bearer $AVISA_API_KEY"`];
  if (hasBody) curlLines.push(`  -H "Content-Type: application/json"`);
  for (const [k, v] of req.headers) curlLines.push(`  -H "${k}: ${v}"`);
  if (hasBody) curlLines.push(`  -d '${indent(json, 2)}'`);
  const curl = curlLines.join(' \\\n');

  // JavaScript (fetch, Node 18+ / Bun / Deno / edge)
  const jsHeaders = ['Authorization: `Bearer ${process.env.AVISA_API_KEY}`'];
  if (hasBody) jsHeaders.push(`'Content-Type': 'application/json'`);
  for (const [k, v] of req.headers) jsHeaders.push(`'${k}': '${v}'`);
  const jsOpts = [`method: '${req.method}'`, `headers: {\n    ${jsHeaders.join(',\n    ')},\n  }`];
  if (hasBody) jsOpts.push(`body: JSON.stringify(${indent(json, 2)})`);
  const js = [
    `const res = await fetch('${url}', {`,
    `  ${jsOpts.join(',\n  ')},`,
    `});`,
    ``,
    `const data = await res.json();`,
    `if (!res.ok) throw new Error(data.error.message);`,
  ].join('\n');

  // Python (requests)
  const pyHeaders = [`"Authorization": f"Bearer {os.environ['AVISA_API_KEY']}"`];
  for (const [k, v] of req.headers) pyHeaders.push(`"${k}": "${v}"`);
  const pyArgs = [`"${url}"`, `headers={\n        ${pyHeaders.join(',\n        ')},\n    }`];
  if (hasBody) pyArgs.push(`json=${toPython(req.body, 1)}`);
  const py = [
    `import os`,
    `import requests`,
    ``,
    `res = requests.${req.method.toLowerCase()}(`,
    `    ${pyArgs.join(',\n    ')},`,
    `)`,
    `res.raise_for_status()`,
    `data = res.json()`,
  ].join('\n');

  // PHP (ext-curl)
  const phpHeaders = [`'Authorization: Bearer ' . getenv('AVISA_API_KEY')`];
  if (hasBody) phpHeaders.push(`'Content-Type: application/json'`);
  for (const [k, v] of req.headers) phpHeaders.push(`'${k}: ${v}'`);
  const phpOpts = [
    `CURLOPT_CUSTOMREQUEST => '${req.method}'`,
    `CURLOPT_RETURNTRANSFER => true`,
    `CURLOPT_HTTPHEADER => [\n        ${phpHeaders.join(',\n        ')},\n    ]`,
  ];
  if (hasBody) phpOpts.push(`CURLOPT_POSTFIELDS => json_encode(${toPhp(req.body, 1)})`);
  const php = [
    `<?php`,
    `$ch = curl_init('${url}');`,
    `curl_setopt_array($ch, [`,
    `    ${phpOpts.join(',\n    ')},`,
    `]);`,
    `$data = json_decode(curl_exec($ch), true);`,
    `curl_close($ch);`,
  ].join('\n');

  return [
    { lang: 'bash', label: 'cURL', code: curl },
    { lang: 'js', label: 'JavaScript', code: js },
    { lang: 'python', label: 'Python', code: py },
    { lang: 'php', label: 'PHP', code: php },
  ];
}

/** Expande blocos ```avisa-request em blocos de código comuns (para .md e llms-full.txt). */
export function expandRequestsInMarkdown(markdown: string): string {
  return markdown.replace(/```avisa-request[^\n]*\n([\s\S]*?)```/g, (_m, src: string) => {
    const snippets = buildSnippets(parseRequest(src));
    return snippets.map((s) => '```' + s.lang + ` title="${s.label}"\n` + s.code + '\n```').join('\n\n');
  });
}

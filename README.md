# avisa-landing

Landing page e documentação do **Avisa** (`avisa.dev`): API de WhatsApp para quem cria sistemas com IA.

Site 100% estático (Astro + Tailwind v4, ilha React só no hero), servido por **Cloudflare Workers Static Assets**.

## Rodar

Requer **Node 24** (o Astro 7.4 exige Node >= 22.23.4; há um `.nvmrc`).

```bash
nvm use            # Node 24
npm install
npm run dev        # http://localhost:4321
```

## Build e testes

```bash
npm run build                 # astro build + valida o openapi.json
npx playwright install chromium   # só na primeira vez
npm test                      # Playwright contra o build (sobe `astro preview` sozinho)
```

`npm run build` roda `scripts/validate-openapi.mjs`, que valida `dist/openapi.json` com `@readme/openapi-parser` (schema OpenAPI 3.1 + regras extras) e confere que as 26 operações batem exatamente com o contrato (`avisa/docs/api.md`).

Os testes (`tests/site.spec.ts`) cobrem: home renderiza sem erros de console, links do header/CTAs, abas e "copiar prompt" do hero, FAQ, navegação lateral e anterior/próxima da doc, âncoras de `/docs/errors`, todos os links internos, abas de linguagem sincronizadas, "Copiar como markdown", `.md` de cada página, `llms.txt`, `llms-full.txt`, `openapi.json`, menu mobile e ausência de rolagem horizontal em 375px e 1440px. Screenshots ficam em `tests/screenshots/`.

## Deploy

```bash
npm run build
npx wrangler deploy
```

`wrangler.jsonc` publica `./dist` no Worker `avisa-landing` com custom domains `avisa.dev` e `www.avisa.dev` (`html_handling: auto-trailing-slash`, `not_found_handling: 404-page`). Cabeçalhos (cache imutável de fontes/assets, `Content-Type` de `.md`/`llms*.txt`, CORS para arquivos de IA) estão em `public/_headers`.

## Estrutura

| Caminho | O quê |
|---|---|
| `src/pages/index.astro` | Landing (hero, como funciona, recursos, vibecoders, preços, FAQ, CTA) |
| `src/components/home/*` | Seções da landing; `HeroPanel.tsx` é a única ilha React |
| `src/content/docs/**/*.md` | **Fonte única da documentação** (uma página por arquivo) |
| `src/lib/nav.ts` | Ordem e grupos da navegação lateral (página fora dela quebra o build) |
| `src/lib/snippets.ts` | Gera cURL/JavaScript/Python/PHP a partir de blocos ` ```avisa-request ` |
| `src/plugins/remark-code-groups.ts` | Abas de código e layout em duas colunas (`api: true`) |
| `src/pages/docs/[...slug].md.ts` | Cada página também em `.md` (ex.: `/docs/quickstart.md`, `/docs.md`) |
| `src/pages/llms.txt.ts`, `llms-full.txt.ts` | Arquivos para IA (padrão llmstxt.org) |
| `src/lib/openapi.ts` | OpenAPI 3.1 servido em `/openapi.json` |
| `src/directives/interaction.ts` | `client:interaction`: hidrata o React só quando a pessoa interage |
| `scripts/og.mjs` | Gera `public/og.png` e `public/apple-touch-icon.png` (`node scripts/og.mjs`) |

### Escrevendo a doc

Endpoint novo: escreva um bloco curto e o build gera as 4 linguagens (no HTML e no `.md`):

````md
```avisa-request
POST /messages
Idempotency-Key: pedido-123
{ "to": "5531999999999", "text": "Oi!" }
```
````

Blocos com `title="..."` consecutivos viram abas; títulos começando com `Resposta`, `Erro` ou `Payload` abrem um grupo separado. Em páginas com `api: true`, cada seção H2 vira texto à esquerda e código à direita.

### Prompt de integração

O texto canônico fica em `src/content/docs/prompt.md` (bloco ` ```text title="Prompt" `), servido em `/docs/prompt` e `/docs/prompt.md`. O hero da landing lê o mesmo bloco (`src/lib/prompt.ts`). O painel deve usar esse texto trocando `av_live_SUA_CHAVE_AQUI` pela chave do cliente.

## Componentes do 21st.dev

O registro do 21st.dev (`https://21st.dev/r/...`) passou a exigir autenticação (HTTP 403) e o MCP deles estava sem chave, então os componentes foram **adaptados do código-fonte aberto (MIT)** dos mesmos itens publicados lá:

| Componente no 21st.dev | Onde | Adaptação |
|---|---|---|
| [Border Beam](https://21st.dev/@dillionverma/components/border-beam) (Magic UI) | `src/components/ui/border-beam.tsx`, borda animada do bloco de código do hero | Troquei `motion/react` por animação CSS (`offset-path`), zero JS extra |
| [Grid Pattern](https://21st.dev/@dillionverma/components/grid-pattern) (Magic UI) | `src/components/ui/GridPattern.astro`, fundo do CTA final | Convertido para Astro (SVG estático) |
| [Accordion](https://21st.dev/@shadcn/components/accordion) (shadcn/ui) | `src/components/ui/Accordion.astro`, FAQ | Reescrito com `<details name>` nativo, mesmo visual, sem JS |

## Decisões

- **Fontes self-hosted** (`public/fonts`, só o subset latin): Fraunces (títulos, no lugar da Domaine do Resend), Inter (texto), Commit Mono (código, a mesma do Resend). Tema de código Shiki `vesper` (o mesmo da doc do Resend).
- **Zero JS na carga da home**: a ilha React do hero é renderizada no servidor e só hidrata na primeira interação. A doc usa um script pequeno sem framework para abas e cópia.
- Lighthouse local (`astro preview`, sem compressão): home mobile 99 / 100 / 100 / 100 (performance, acessibilidade, boas práticas, SEO); desktop 100 em tudo; `/docs/api/messages` 99–100.

import { test, expect, type Page } from '@playwright/test';

const ORDER = [
  '/docs',
  '/docs/quickstart',
  '/docs/authentication',
  '/docs/conventions',
  '/docs/errors',
  '/docs/limits',
  '/docs/prompt',
  '/docs/api/numbers',
  '/docs/api/messages',
  '/docs/api/contacts',
  '/docs/api/checks',
  '/docs/api/groups',
  '/docs/api/webhooks',
  '/docs/webhooks',
  '/docs/guides/claude-code',
  '/docs/guides/receive-messages',
  '/docs/guides/auto-reply',
  '/docs/guides/avoid-ban',
];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test.describe('home', () => {
  test('renderiza sem erros de console', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toHaveText('WhatsApp para quem cria com IA');
    for (const id of ['como-funciona', 'recursos', 'vibecoders', 'precos', 'faq']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.getByText('R$', { exact: true }).first()).toBeVisible();
    await expect(page.locator('#precos')).toContainText('47');
    await expect(page.locator('#precos')).toContainText('397');
    await expect(page.locator('body')).not.toContainText(/evolution/i);
    expect(errors).toEqual([]);
  });

  test('links do header e CTAs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('cta-login')).toHaveAttribute('href', 'https://app.avisa.dev/login');
    await expect(page.getByTestId('cta-signup-header')).toHaveAttribute('href', 'https://app.avisa.dev/signup');
    await expect(page.getByTestId('cta-signup-hero')).toHaveAttribute('href', 'https://app.avisa.dev/signup');
    await expect(page.getByTestId('cta-signup-final')).toHaveAttribute('href', 'https://app.avisa.dev/signup');
    await expect(page.getByTestId('cta-docs-hero')).toHaveAttribute('href', '/docs');
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Docs' }).click();
    await expect(page).toHaveURL(/\/docs$/);
    await expect(page.locator('h1')).toHaveText('Introdução');
  });

  test('abas do código e copiar prompt no hero', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const python = page.getByRole('tab', { name: 'Python' });
    await expect(python).toBeVisible();
    // espera a ilha hidratar (client:idle)
    await expect(async () => {
      await python.click();
      await expect(python).toHaveAttribute('aria-selected', 'true', { timeout: 500 });
    }).toPass();
    await expect(page.getByRole('tabpanel', { name: 'Python' })).toContainText('requests.post');
    await page.getByTestId('hero-copy-prompt').click();
    await expect(page.getByTestId('hero-copy-prompt')).toContainText('Copiado');
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain('https://avisa.dev/llms-full.txt');
    expect(clip).toContain('AVISA_API_KEY');
  });

  test('FAQ abre e fala do risco de banimento', async ({ page }) => {
    await page.goto('/#faq');
    await page.getByText('Meu número pode ser banido?').click();
    await expect(page.getByText(/bane números que parecem robô de spam/)).toBeVisible();
  });
});

test.describe('documentação', () => {
  test('navegação lateral e anterior/próxima', async ({ page }) => {
    await page.goto('/docs');
    const nav = page.getByTestId('docs-nav');
    await nav.getByRole('link', { name: 'Erros' }).click();
    await expect(page).toHaveURL(/\/docs\/errors$/);
    await expect(page.locator('h1')).toHaveText('Erros');
    await expect(nav.getByRole('link', { name: 'Erros' })).toHaveAttribute('aria-current', 'page');
    await page.getByTestId('doc-next').click();
    await expect(page).toHaveURL(/\/docs\/limits$/);
    await page.getByTestId('doc-prev').click();
    await expect(page).toHaveURL(/\/docs\/errors$/);
  });

  test('erros têm âncora por código', async ({ page }) => {
    await page.goto('/docs/errors');
    for (const code of [
      'unauthorized', 'forbidden', 'not_found', 'validation_error', 'invalid_phone', 'number_not_connected',
      'number_limit', 'payment_required', 'trial_limit', 'rate_limited', 'provider_error', 'internal_error',
    ]) {
      await expect(page.locator(`h2#${code}`)).toHaveCount(1);
    }
  });

  test('todas as páginas abrem sem erro e os links internos funcionam', async ({ page, request }) => {
    const errors = trackErrors(page);
    const links = new Set<string>();
    for (const path of ORDER) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      const hrefs = await page.locator('main a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      hrefs.forEach((h) => links.add(h.split('#')[0]));
    }
    for (const link of links) {
      const res = await request.get(link);
      expect(res.status(), link).toBe(200);
    }
    expect(errors).toEqual([]);
  });

  test('referência mostra exemplos em cURL, JavaScript, Python e PHP com abas sincronizadas', async ({ page }) => {
    await page.goto('/docs/api/messages', { waitUntil: 'networkidle' });
    const first = page.locator('[data-code-group]').filter({ hasText: 'cURL' }).first();
    for (const lang of ['cURL', 'JavaScript', 'Python', 'PHP']) {
      await expect(first.getByRole('tab', { name: lang })).toBeVisible();
    }
    await first.getByRole('tab', { name: 'PHP' }).click();
    await expect(first.locator('.cg-panel:not([hidden])')).toContainText('curl_setopt_array');
    const second = page.locator('[data-code-group]').filter({ hasText: 'cURL' }).nth(1);
    await expect(second.getByRole('tab', { name: 'PHP' })).toHaveAttribute('aria-selected', 'true');
  });

  test('copiar como markdown', async ({ page }) => {
    await page.goto('/docs/quickstart', { waitUntil: 'networkidle' });
    await page.getByTestId('copy-markdown').click();
    await expect(page.getByTestId('copy-markdown')).toContainText('Markdown copiado');
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip.startsWith('# Início rápido')).toBe(true);
    expect(clip).toContain('```bash title="cURL"');
    expect(clip).toContain('```php title="PHP"');
  });
});

test.describe('arquivos para IA', () => {
  test('cada página é servida em .md', async ({ request }) => {
    for (const path of ORDER) {
      const md = path === '/docs' ? '/docs/introduction.md' : `${path}.md`;
      const res = await request.get(md);
      expect(res.status(), md).toBe(200);
      expect(res.headers()['content-type']).toContain('text/markdown');
      const text = await res.text();
      expect(text.startsWith('# '), md).toBe(true);
      expect(text).not.toContain('avisa-request');
    }
  });

  test('llms.txt, llms-full.txt e openapi.json', async ({ request }) => {
    const llms = await request.get('/llms.txt');
    expect(llms.status()).toBe(200);
    const llmsText = await llms.text();
    expect(llmsText.startsWith('# Avisa\n\n> ')).toBe(true);
    expect(llmsText).toContain('https://avisa.dev/docs/quickstart.md');

    const full = await (await request.get('/llms-full.txt')).text();
    for (const t of ['# Introdução', '# Erros', '# Eventos e assinatura', '# Boas práticas para não ser banido']) {
      expect(full).toContain(t);
    }
    expect(full.toLowerCase()).not.toContain('evolution');

    const spec = await (await request.get('/openapi.json')).json();
    expect(spec.openapi).toBe('3.1.0');
    expect(spec.servers[0].url).toBe('https://api.avisa.dev/v1');

    for (const f of ['/robots.txt', '/sitemap-index.xml', '/og.png', '/favicon.svg', '/docs/prompt']) {
      expect((await request.get(f)).status(), f).toBe(200);
    }
  });
});

test.describe('layout', () => {
  for (const width of [375, 1440]) {
    test(`sem rolagem horizontal e screenshots em ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const [name, path] of [
        ['home', '/'],
        ['docs-quickstart', '/docs/quickstart'],
        ['docs-api-messages', '/docs/api/messages'],
      ] as const) {
        await page.goto(path, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${name} @ ${width}px`).toBeLessThanOrEqual(0);
        await page.screenshot({ path: `tests/screenshots/${name}-${width}.png`, fullPage: true });
      }
    });
  }

  test('menu da doc no celular', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/docs/quickstart');
    await expect(page.getByTestId('docs-nav')).toBeHidden();
    const mobile = page.getByTestId('docs-mobile-nav');
    await mobile.locator('summary').click();
    await mobile.getByRole('link', { name: 'Grupos' }).click();
    await expect(page).toHaveURL(/\/docs\/api\/groups$/);
  });
});

test.describe('páginas legais', () => {
  const PAGES = [
    { path: '/termos', h1: 'Termos de Uso', other: '/privacidade' },
    { path: '/privacidade', h1: 'Política de Privacidade', other: '/termos' },
  ] as const;

  for (const p of PAGES) {
    test(`${p.path} abre, tem h1, data e sumário com âncoras válidas`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect(page.getByTestId('legal-updated')).toHaveText('Última atualização: 4 de dezembro de 2026');
      await expect(page.locator('main')).toContainText('P.R.O TECNOLOGIA');
      await expect(page.locator('main')).toContainText('37.302.421/0001-87');
      await expect(page.locator('body')).not.toContainText(/evolution|rascunho|consulte um advogado/i);

      const toc = page.getByTestId('legal-toc');
      const anchors = await toc.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      expect(anchors.length).toBeGreaterThan(8);
      for (const a of anchors) await expect(page.locator(`h2${a}`), a).toHaveCount(1);
      await toc.locator('a').nth(2).click();
      await expect(page).toHaveURL(new RegExp(`${anchors[2]}$`));

      const hrefs = await page.locator('main a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      expect(hrefs).toContain(p.other);
      for (const h of new Set(hrefs.map((h) => h.split('#')[0]))) {
        expect((await page.request.get(h)).status(), h).toBe(200);
      }
      expect(errors).toEqual([]);
    });
  }

  test('links do footer levam às páginas legais', async ({ page }) => {
    await page.goto('/');
    const legal = page.getByTestId('footer-legal');
    await legal.getByRole('link', { name: 'Termos de Uso' }).click();
    await expect(page).toHaveURL(/\/termos$/);
    await expect(page.locator('h1')).toHaveText('Termos de Uso');
    await page.getByTestId('footer-legal').getByRole('link', { name: 'Privacidade' }).click();
    await expect(page).toHaveURL(/\/privacidade$/);
    await expect(page.locator('h1')).toHaveText('Política de Privacidade');
  });

  test('estão no sitemap', async ({ request }) => {
    const index = await (await request.get('/sitemap-index.xml')).text();
    const files = [...index.matchAll(/<loc>https:\/\/avisa\.dev(\/[^<]+)<\/loc>/g)].map((m) => m[1]);
    const all = (await Promise.all(files.map(async (f) => (await request.get(f)).text()))).join('');
    expect(all).toContain('https://avisa.dev/termos<');
    expect(all).toContain('https://avisa.dev/privacidade<');
  });

  for (const width of [375, 1440]) {
    test(`sem rolagem horizontal e screenshots em ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const name of ['termos', 'privacidade']) {
        await page.goto(`/${name}`, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${name} @ ${width}px`).toBeLessThanOrEqual(0);
        await page.screenshot({ path: `tests/screenshots/${name}-${width}.png`, fullPage: true });
      }
    });
  }
});

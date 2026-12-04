// Interações da documentação (sem framework): abas de código sincronizadas,
// copiar código e copiar a página como markdown.

const LANG_KEY = 'avisa:lang';

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

function flash(el: HTMLElement, label: string, done = 'Copiado') {
  el.textContent = done;
  window.setTimeout(() => (el.textContent = label), 1600);
}

function selectTab(group: Element, index: number) {
  const tabs = group.querySelectorAll<HTMLButtonElement>('.cg-tab');
  const panels = group.querySelectorAll<HTMLElement>('.cg-panel');
  tabs.forEach((t, i) => {
    t.setAttribute('aria-selected', String(i === index));
    t.tabIndex = i === index ? 0 : -1;
  });
  panels.forEach((p, i) => (p.hidden = i !== index));
}

function selectLabelEverywhere(label: string) {
  document.querySelectorAll('[data-code-group]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll<HTMLButtonElement>('.cg-tab'));
    const i = tabs.findIndex((t) => t.dataset.label === label);
    if (i >= 0) selectTab(group, i);
  });
}

export function initDocs() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved) selectLabelEverywhere(saved);
  } catch {
    /* sem storage, segue o padrão */
  }

  document.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;

    const tab = target.closest<HTMLButtonElement>('.cg-tab');
    if (tab?.dataset.label) {
      selectLabelEverywhere(tab.dataset.label);
      try {
        localStorage.setItem(LANG_KEY, tab.dataset.label);
      } catch {}
      return;
    }

    const copy = target.closest<HTMLButtonElement>('.cg-copy');
    if (copy) {
      const group = copy.closest('[data-code-group]');
      const panel = group?.querySelector<HTMLElement>('.cg-panel:not([hidden]) pre');
      if (panel) {
        await copyText(panel.innerText.replace(/\n$/, ''));
        flash(copy, 'Copiar');
      }
      return;
    }

    const page = target.closest<HTMLButtonElement>('[data-copy-page]');
    if (page) {
      const label = page.querySelector<HTMLElement>('[data-label]')!;
      try {
        const res = await fetch(page.dataset.copyPage!);
        if (!res.ok) throw new Error(String(res.status));
        await copyText(await res.text());
        flash(label, 'Copiar como markdown', 'Markdown copiado');
      } catch {
        flash(label, 'Copiar como markdown', 'Não foi possível copiar');
      }
    }
  });

  // Setas do teclado entre abas
  document.addEventListener('keydown', (e) => {
    const tab = (e.target as HTMLElement).closest?.('.cg-tab');
    if (!tab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    const list = Array.from(tab.parentElement!.querySelectorAll<HTMLButtonElement>('.cg-tab'));
    const i = list.indexOf(tab as HTMLButtonElement);
    const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
    next.focus();
    next.click();
    e.preventDefault();
  });
}

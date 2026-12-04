import type { ClientDirective } from 'astro';

/**
 * client:interaction — hidrata a ilha só quando a pessoa aponta, toca ou foca
 * nela. O HTML já vem completo do servidor; o React (~65 KB) só baixa quando
 * alguém vai de fato interagir. Mantém o carregamento da home sem JS bloqueante.
 */
const interaction: ClientDirective = (load, _opts, el) => {
  const events = ['pointerover', 'touchstart', 'focusin', 'keydown'] as const;
  let done = false;
  const run = async () => {
    if (done) return;
    done = true;
    events.forEach((e) => el.removeEventListener(e, run));
    const hydrate = await load();
    await hydrate();
  };
  events.forEach((e) => el.addEventListener(e, run, { once: true, passive: true }));
};

export default interaction;

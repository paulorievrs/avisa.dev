import promptMd from '../content/docs/prompt.md?raw';

/** Prompt canônico de integração, extraído de src/content/docs/prompt.md (fonte única). */
export const INTEGRATION_PROMPT: string = (() => {
  const m = promptMd.match(/```text title="Prompt"\n([\s\S]*?)\n```/);
  if (!m) throw new Error('Prompt de integração não encontrado em prompt.md');
  return m[1];
})();

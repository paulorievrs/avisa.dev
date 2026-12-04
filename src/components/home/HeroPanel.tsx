import { useCallback, useId, useRef, useState } from 'react';
import { BorderBeam } from '../ui/border-beam';

export interface CodeTab {
  label: string;
  html: string; // já destacado pelo Shiki no build
  raw: string;
}

interface Props {
  tabs: CodeTab[];
  prompt: string;
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  }, []);
  return { copied, copy };
}

function CopyIcon({ done }: { done: boolean }) {
  return done ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

export default function HeroPanel({ tabs, prompt }: Props) {
  const [active, setActive] = useState(0);
  const code = useCopy();
  const promptCopy = useCopy();
  const id = useId();

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (active + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <div className="relative min-w-0 rounded-2xl border border-line bg-surface shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <BorderBeam size={140} duration={10} />
        <div className="flex items-center justify-between border-b border-line pl-2 pr-3">
          <div role="tablist" aria-label="Linguagem do exemplo" className="flex" onKeyDown={onKey}>
            {tabs.map((t, i) => (
              <button
                key={t.label}
                id={`${id}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                className={`relative px-3 py-3 text-[0.8125rem] transition-colors ${
                  active === i ? 'text-fg' : 'text-subtle hover:text-fg'
                }`}
              >
                {t.label}
                {active === i && <span className="absolute inset-x-3 -bottom-px h-px bg-fg" />}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => code.copy(tabs[active].raw)}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-subtle transition-colors hover:text-fg"
            aria-label="Copiar código"
            data-testid="hero-copy-code"
          >
            <CopyIcon done={code.copied} />
            <span aria-live="polite">{code.copied ? 'Copiado' : 'Copiar'}</span>
          </button>
        </div>
        {tabs.map((t, i) => (
          <div
            key={t.label}
            id={`${id}-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${i}`}
            hidden={active !== i}
            className="hero-code lg:min-h-[17.5rem] overflow-x-auto px-5 py-4 text-[0.8125rem] leading-[1.75]"
            dangerouslySetInnerHTML={{ __html: t.html }}
          />
        ))}
      </div>

      <div className="relative flex min-w-0 flex-col rounded-2xl border border-line bg-surface/80 p-4" data-testid="hero-prompt">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-lg border border-line-strong bg-surface-2 text-fg">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="m4 17 6-5-6-5" />
                <path d="M12 19h8" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-medium text-fg">Prompt para o Claude ou Cursor</p>
              <p className="text-xs text-subtle">Cole na sua IA e ela integra o Avisa</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => promptCopy.copy(prompt)}
            className="btn btn-ghost h-8 gap-1.5 rounded-lg px-3 text-xs"
            data-testid="hero-copy-prompt"
          >
            <CopyIcon done={promptCopy.copied} />
            <span aria-live="polite">{promptCopy.copied ? 'Copiado' : 'Copiar prompt'}</span>
          </button>
        </div>
        <div className="relative mt-3 h-32 overflow-hidden lg:h-auto lg:flex-1 lg:basis-0 rounded-lg border border-line bg-black/60 px-3.5 py-3">
          <pre className="whitespace-pre-wrap font-mono text-[0.75rem] leading-relaxed text-muted">{prompt}</pre>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black to-transparent" />
        </div>
      </div>
    </div>
  );
}

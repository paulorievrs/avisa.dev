/**
 * Border Beam — adaptado do componente "Border Beam" (Magic UI, por dillionverma)
 * publicado no 21st.dev: https://21st.dev/@dillionverma/components/border-beam
 * Original usa motion/react; aqui a animação é só CSS (offset-path) para não
 * enviar JavaScript ao navegador. Licença original: MIT.
 */
import type { CSSProperties } from 'react';

interface BorderBeamProps {
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  borderWidth?: number;
  className?: string;
}

export function BorderBeam({
  size = 120,
  duration = 9,
  delay = 0,
  colorFrom = 'rgba(255,255,255,0.9)',
  colorTo = 'rgba(255,255,255,0)',
  borderWidth = 1,
  className = '',
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]"
      style={{ borderWidth, borderStyle: 'solid' } as CSSProperties}
    >
      <div
        className={`absolute aspect-square animate-beam ${className}`}
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
            '--beam-duration': `${duration}s`,
            animationDelay: `-${delay}s`,
          } as CSSProperties
        }
      />
    </div>
  );
}

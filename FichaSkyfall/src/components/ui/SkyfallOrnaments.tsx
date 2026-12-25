import type { ReactNode } from 'react';

/**
 * Renderiza texto no estilo tipográfico da fonte NORTHWEST do Livro Básico de Skyfall RPG,
 * elevando a letra "O" (e variantes acentuadas) com a barra horizontal característica abaixo.
 */
export function SkyfallDisplayText({
  text,
  className = '',
  stylizeO = true,
}: {
  text: string;
  className?: string;
  stylizeO?: boolean;
}) {
  if (!stylizeO) {
    return (
      <span className={`font-display uppercase tracking-[0.07em] ${className}`}>
        {text}
      </span>
    );
  }

  const chars = Array.from(text.toUpperCase());
  const oPattern = /^[OÓÔÕ]$/;

  return (
    <span
      aria-label={text}
      className={`font-display uppercase tracking-[0.07em] ${className}`}
    >
      <span aria-hidden="true">
        {chars.map((char, idx) =>
          oPattern.test(char) ? (
            <span key={idx} className="skyfall-o">
              {char}
            </span>
          ) : (
            <span key={idx}>{char}</span>
          )
        )}
      </span>
    </span>
  );
}

/**
 * Emblema vetorial do FichaSkyfall inspirado na silhueta fraturada e nos estilhaços
 * orbitais por trás da identidade visual oficial de Skyfall RPG (sem tipografia).
 */
export function SkyfallLogoMark({
  className = 'w-12 h-7',
  variant = 'silhouette',
}: {
  className?: string;
  variant?: 'silhouette' | 'badge';
}) {
  if (variant === 'badge') {
    return (
      <svg
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <rect
          x="4"
          y="4"
          width="120"
          height="120"
          rx="26"
          className="fill-primary stroke-primary/35 dark:fill-plum-box dark:stroke-accent/55"
          strokeWidth="4"
        />
        <g transform="translate(3, 31) scale(0.953125)" className="fill-primary-foreground dark:fill-accent">
          <path d="M62.0 2.0 L65.6 4.8 L54.0 25.4 L59.5 27.8 L51.0 42.6 L57.4 45.2 L55.8 53.2 L57.6 57.6 L44.4 52.6 L41.8 47.4 L33.4 44.4 L21.2 44.0 L10.2 40.6 L6.0 36.8 L6.0 27.6 L9.2 21.8 L18.5 16.5 L34.0 16.5 L40.5 11.5 L50.5 11.5 Z" />
          <path d="M67.8 8.0 L74.0 13.0 L84.4 13.0 L90.2 17.6 L106.8 17.6 L120.4 30.2 L117.4 34.4 L120.2 36.4 L120.0 40.2 L102.0 40.8 L91.2 49.8 L83.0 53.4 L73.6 53.8 L65.0 62.6 L62.4 61.6 L59.4 53.2 L62.4 44.4 L56.0 41.8 L64.4 26.8 L58.8 24.6 Z" />
          <polygon points="34.6,45.8 41.8,49.4 39.6,53.2 31.8,49.0" />
          <polygon points="102.8,42.8 107.6,42.8 103.8,48.0 97.6,48.0" />
          <polygon points="74.8,55.2 81.0,55.2 79.2,57.8 75.6,59.4 72.8,57.4" />
          <polygon points="71.5,59.4 74.6,60.8 71.2,63.0 68.2,61.6" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 128 66"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 fill-primary dark:fill-accent ${className}`}
    >
      <path d="M62.0 2.0 L65.6 4.8 L54.0 25.4 L59.5 27.8 L51.0 42.6 L57.4 45.2 L55.8 53.2 L57.6 57.6 L44.4 52.6 L41.8 47.4 L33.4 44.4 L21.2 44.0 L10.2 40.6 L6.0 36.8 L6.0 27.6 L9.2 21.8 L18.5 16.5 L34.0 16.5 L40.5 11.5 L50.5 11.5 Z" />
      <path d="M67.8 8.0 L74.0 13.0 L84.4 13.0 L90.2 17.6 L106.8 17.6 L120.4 30.2 L117.4 34.4 L120.2 36.4 L120.0 40.2 L102.0 40.8 L91.2 49.8 L83.0 53.4 L73.6 53.8 L65.0 62.6 L62.4 61.6 L59.4 53.2 L62.4 44.4 L56.0 41.8 L64.4 26.8 L58.8 24.6 Z" />
      <polygon points="34.6,45.8 41.8,49.4 39.6,53.2 31.8,49.0" />
      <polygon points="102.8,42.8 107.6,42.8 103.8,48.0 97.6,48.0" />
      <polygon points="74.8,55.2 81.0,55.2 79.2,57.8 75.6,59.4 72.8,57.4" />
      <polygon points="71.5,59.4 74.6,60.8 71.2,63.0 68.2,61.6" />
    </svg>
  );
}

/**
 * Pequeno glifo geométrico inspirado no marcador da faixa "PRONOMES" do Livro Básico.
 */
export function SkyfallGlyph({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M5 4.5H19L15.5 9.5L12.5 19.5H7.5L11.2 10.5L8.2 7.5L10.2 4.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 13L18.5 19.5H13.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Divisor horizontal de cadeia de losangos (◇◇◇◇) presente nos títulos do Livro Básico.
 */
export function DiamondDivider({
  tone = 'default',
  className = '',
}: {
  tone?: 'default' | 'light';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`${
        tone === 'light' ? 'skyfall-diamond-rule-light' : 'skyfall-diamond-rule'
      } ${className}`}
    />
  );
}

/**
 * Faixa estilhaçada característica de Skyfall RPG (como "INTRODUÇÃO", "REGRAS DO JOGO" e "PRONOMES").
 */
export function ShatteredRibbon({
  children,
  variant = 'plum',
  icon,
  size = 'md',
  className = '',
}: {
  children: ReactNode;
  variant?: 'plum' | 'lavender' | 'crimson' | 'rose';
  icon?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const variantStyles = {
    plum: {
      fill: 'fill-primary',
      bg: 'bg-primary text-primary-foreground',
    },
    lavender: {
      fill: 'fill-plum-ribbon',
      bg: 'bg-plum-ribbon text-plum-ribbon-foreground',
    },
    crimson: {
      fill: 'fill-danger',
      bg: 'bg-danger text-white',
    },
    rose: {
      fill: 'fill-crimson-ribbon',
      bg: 'bg-crimson-ribbon text-crimson-ribbon-foreground',
    },
  }[variant];

  const fillClass = variantStyles.fill;
  const bgClass = variantStyles.bg;

  const padClass =
    size === 'sm'
      ? 'pl-3 pr-2.5 py-1 text-[11px]'
      : size === 'lg'
        ? 'pl-5 pr-3.5 py-2 text-sm sm:text-base'
        : 'pl-3.5 pr-3 py-1.5 text-xs';

  const tailHeightClass =
    size === 'sm' ? 'h-6 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';

  return (
    <div className={`inline-flex items-stretch select-none max-w-full ${className}`}>
      <div
        className={`inline-flex items-center gap-2 font-display font-bold uppercase tracking-[0.08em] rounded-l-[3px] shadow-xs ${bgClass} ${padClass}`}
      >
        {icon}
        <span className="truncate">{children}</span>
      </div>
      {/* Ponta estilhaçada com fragmentos geométricos */}
      <svg
        viewBox="0 0 38 36"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`-ml-px shrink-0 ${tailHeightClass} ${fillClass}`}
      >
        <polygon points="0,0 16,0 12,13 18,22 10,36 0,36" />
        <polygon points="18,1 26,5 19,14 15,9" />
        <polygon points="21,17 35,23 23,26 17,22" />
        <polygon points="15,27 25,35 16,35 13,30" />
      </svg>
    </div>
  );
}

/**
 * Distintivo angular estilhaçado inspirado no marcador numérico de página/capítulo do livro.
 */
export function ShatteredBadge({
  children,
  tone = 'plum',
  className = '',
}: {
  children: ReactNode;
  tone?: 'plum' | 'crimson';
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <svg
        viewBox="0 0 54 60"
        aria-hidden="true"
        className={`w-full h-full drop-shadow-xs ${
          tone === 'crimson' ? 'fill-danger' : 'fill-primary'
        }`}
      >
        <polygon points="4,5 22,9 46,2 51,38 37,48 4,38" />
        <polygon points="5,42 22,47 13,56 7,49" />
        <polygon points="25,49 38,51 31,59" />
        <polygon points="40,48 49,42 46,53" />
      </svg>
      <span className="absolute inset-0 pb-2 flex items-center justify-center font-display font-extrabold text-primary-foreground leading-none">
        {children}
      </span>
    </div>
  );
}

/**
 * Cabeçalho de seção no padrão do livro: texto geométrico emoldurado por cadeias de losangos.
 */
export function SkyfallSectionHeader({
  title,
  eyebrow,
  italic = false,
  align = 'left',
  action,
  className = '',
}: {
  title: string;
  eyebrow?: string;
  italic?: boolean;
  align?: 'left' | 'center';
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {eyebrow && (
        <div className={align === 'center' ? 'flex justify-center' : ''}>
          <ShatteredRibbon size="sm" variant="plum">
            <SkyfallDisplayText text={eyebrow} />
          </ShatteredRibbon>
        </div>
      )}
      <div className="space-y-1.5">
        <DiamondDivider />
        <div
          className={`flex flex-wrap items-center gap-3 py-0.5 ${
            align === 'center' ? 'justify-center text-center' : 'justify-between'
          }`}
        >
          <h2
            className={`text-lg sm:text-2xl font-extrabold text-primary dark:text-accent ${
              italic ? 'italic' : ''
            }`}
          >
            <SkyfallDisplayText text={title} />
          </h2>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        <DiamondDivider />
      </div>
    </div>
  );
}

/**
 * Subtítulo editorial interno de cartão com losango vazado e filete degradê.
 */
export function SkyfallSubheader({
  title,
  count,
  tone = 'default',
  className = '',
}: {
  title: string;
  count?: number;
  tone?: 'default' | 'danger';
  className?: string;
}) {
  const accentText =
    tone === 'danger' ? 'text-danger' : 'text-primary dark:text-accent';
  const diamondBorder =
    tone === 'danger' ? 'border-danger/70' : 'border-primary/70 dark:border-accent/70';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rotate-45 border shrink-0 ${diamondBorder}`}
      />
      <h3
        className={`font-display text-[11px] font-bold uppercase tracking-[0.12em] shrink-0 ${accentText}`}
      >
        {title}
        {count !== undefined ? ` (${count})` : ''}
      </h3>
      <span
        aria-hidden="true"
        className="h-px flex-1 bg-gradient-to-r from-border via-border/60 to-transparent"
      />
    </div>
  );
}

/**
 * Caixa de destaque em ameixa (ou carmesim para Maldições) inspirada na caixa "PRONOMES" do Livro Básico:
 * fundo estrelado, moldura interna geométrica de losangos e faixa estilhaçada no topo.
 */
export function SkyfallCalloutBox({
  title,
  children,
  className = '',
  showGlyph = true,
  headerRight,
  tone = 'plum',
  size = 'md',
}: {
  title: string;
  children: ReactNode;
  className?: string;
  showGlyph?: boolean;
  headerRight?: ReactNode;
  tone?: 'plum' | 'crimson';
  size?: 'md' | 'sm';
}) {
  const isCrimson = tone === 'crimson';
  const isCompact = size === 'sm';

  return (
    <section
      className={`${
        isCrimson ? 'skyfall-callout-crimson' : 'skyfall-callout'
      } rounded-2xl ${isCompact ? 'p-1.5' : 'p-2'} flex flex-col ${className}`}
    >
      {/* Moldura interna com linhas de losangos em fluxo próprio (sem sobrepor o texto) */}
      <div
        className={`relative flex-1 flex flex-col rounded-xl border ${
          isCrimson ? 'border-crimson-ribbon/40' : 'border-plum-ribbon/40'
        } ${
          isCompact
            ? 'px-3.5 sm:px-4 pt-2 pb-2 gap-2'
            : 'px-4 sm:px-5 pt-2.5 pb-2.5 gap-3'
        }`}
      >
        <div
          aria-hidden="true"
          className="h-[7px] w-full opacity-55 skyfall-diamond-rule-light shrink-0"
        />

        <div
          className={`relative ${
            isCompact ? '-ml-5 sm:-ml-6' : '-ml-6 sm:-ml-7'
          } flex flex-wrap items-center justify-between gap-2`}
        >
          <ShatteredRibbon
            variant={isCrimson ? 'rose' : 'lavender'}
            size={isCompact ? 'sm' : 'md'}
            icon={showGlyph ? <SkyfallGlyph className="w-4 h-4" /> : undefined}
          >
            <SkyfallDisplayText text={title} />
          </ShatteredRibbon>
          {headerRight}
        </div>

        <div
          className={`relative flex-1 ${
            isCrimson
              ? 'text-crimson-box-foreground/95'
              : 'text-plum-box-foreground/95'
          } text-sm leading-relaxed`}
        >
          {children}
        </div>

        <div
          aria-hidden="true"
          className={`h-[7px] w-full opacity-55 skyfall-diamond-rule-light shrink-0 ${
            isCompact ? 'mt-0.5' : 'mt-1'
          }`}
        />
      </div>
    </section>
  );
}

/**
 * Ornamentos laterais sutis inspirados nas margens das páginas 10 e 11 do Livro Básico:
 * - Esquerda: coluna de losangos entrelaçados + filete vertical + detalhe floral angular no rodapé
 * - Direita: trança orgânica estilizada + círculos concêntricos no rodapé
 */
export function SkyfallPageSideOrnaments() {
  return (
    <>
      {/* Margem esquerda (página ímpar do livro) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-2.5 top-20 bottom-6 w-9 hidden 2xl:flex flex-col items-center justify-between text-ornament opacity-60 dark:opacity-45 z-10 select-none"
      >
        <svg
          viewBox="0 0 36 540"
          fill="none"
          className="w-9 h-full max-h-[540px]"
          preserveAspectRatio="xMidYMin meet"
        >
          {/* Filete vertical direito */}
          <line x1="29" y1="6" x2="29" y2="430" stroke="currentColor" strokeWidth="2.2" />
          {/* Coluna de losangos entrelaçados */}
          {[0, 1, 2, 3, 4, 5].map((block) => {
            const y = 12 + block * 70;
            return (
              <g key={block}>
                <polygon points={`14,${y} 18,${y + 5} 14,${y + 10} 10,${y + 5}`} fill="currentColor" />
                <path
                  d={`M8,${y + 16} L20,${y + 34} L8,${y + 52} L20,${y + 66}`}
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d={`M20,${y + 16} L8,${y + 34} L20,${y + 52} L8,${y + 66}`}
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </g>
            );
          })}
          {/* Ornamento de canto inferior esquerdo */}
          <path
            d="M24,442 C10,456 6,472 14,488 C20,500 22,516 14,524 C9,528 5,524 8,518"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M24,442 L24,486 M24,462 C34,470 34,486 24,496 C19,502 18,516 24,524 C29,528 33,522 30,516"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Margem direita (página par do livro) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-2.5 top-20 bottom-6 w-10 hidden 2xl:flex flex-col items-center justify-between text-ornament opacity-60 dark:opacity-45 z-10 select-none"
      >
        <svg
          viewBox="0 0 42 540"
          fill="none"
          className="w-10 h-full max-h-[540px]"
          preserveAspectRatio="xMidYMin meet"
        >
          {/* Trança vertical com "olhos" (página 10 do livro) */}
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const y = 16 + idx * 58;
            return (
              <g key={idx}>
                <path
                  d={`M18,${y} C8,${y + 18} 8,${y + 40} 18,${y + 58}`}
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d={`M18,${y} C28,${y + 18} 28,${y + 40} 18,${y + 58}`}
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle cx="18" cy={y + 29} r="2.2" fill="currentColor" />
                <path
                  d={`M31,${y + 10} C24,${y + 28} 24,${y + 44} 31,${y + 58}`}
                  stroke="currentColor"
                  strokeWidth="1.4"
                  opacity="0.7"
                />
              </g>
            );
          })}
          {/* Círculos concêntricos do canto inferior direito */}
          <g transform="translate(21, 492)">
            <circle cx="0" cy="0" r="18" stroke="currentColor" strokeWidth="1.8" strokeDasharray="88 26" />
            <circle cx="0" cy="0" r="12" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="6" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="2" fill="currentColor" />
          </g>
        </svg>
      </div>
    </>
  );
}

/**
 * Rodapé editorial de página do livro:
 * "01 | SEÇÃO ATUAL" + linha ornamental com losangos e pontos (inspirado nas páginas 10 e 11).
 */
export function SkyfallPageFooter({
  sectionLabel,
  pageCode = '1.0',
}: {
  sectionLabel: string;
  pageCode?: string;
}) {
  return (
    <footer className="max-w-7xl w-full mx-auto px-4 md:pr-36 pt-6 pb-8 hidden md:block select-none">
      <div className="flex items-end gap-4">
        <div className="flex items-center gap-2.5 shrink-0 text-xs font-semibold text-primary dark:text-accent">
          <span className="font-display font-extrabold text-sm">{pageCode}</span>
          <span className="w-[2px] h-4 bg-primary dark:bg-accent" aria-hidden="true" />
          <SkyfallDisplayText text={sectionLabel} className="text-[11px] font-bold tracking-[0.12em]" />
        </div>

        <div aria-hidden="true" className="flex-1 flex flex-col gap-1 pb-0.5 text-ornament">
          <div className="h-[2px] bg-current opacity-55" />
          <div className="flex items-center justify-between px-2">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rotate-45 bg-current opacity-65"
              />
            ))}
          </div>
          <div className="h-[1.5px] bg-current opacity-45" />
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[11px] text-muted font-display uppercase tracking-[0.12em]">
          <span>OPATH</span>
          <span className="w-2 h-2 rotate-45 border border-ornament inline-block" aria-hidden="true" />
          <span>SKYFALL RPG</span>
        </div>
      </div>
    </footer>
  );
}

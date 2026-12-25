import { createPortal } from 'react-dom';

export interface ShadowStageMeta {
  level: 0 | 1 | 2 | 3 | 4 | 5;
  remaining: number;
  title: string;
  whisper: string;
}

const SHADOW_STAGES: Record<0 | 1 | 2 | 3 | 4 | 5, Omit<ShadowStageMeta, 'level' | 'remaining'>> = {
  0: {
    title: 'Sombra Intacta',
    whisper: '',
  },
  1: {
    title: 'Primeiro Sussurro',
    whisper: 'Sua sombra projetada parece levemente menor.',
  },
  2: {
    title: 'Sombra Encurtada',
    whisper: '“Afinal de contas, qual uso você tem para sua sombra?”',
  },
  3: {
    title: 'Sombra Corrompida',
    whisper: '“Você sabe que eu tenho a solução. A pergunta é: você está disposto a pagar o preço?”',
  },
  4: {
    title: 'À Beira do Abismo',
    whisper: '“Nem todo sofrimento deve ser em vão. Aceite minha proposta, pois posso salvá-los.”',
  },
  5: {
    title: 'Consumido pela Sombra',
    whisper: '“Estou aqui porque pagamos o preço da vitória.”',
  },
};

export function clampShadowSpentLevel(shadowPointsSpent?: number): 0 | 1 | 2 | 3 | 4 | 5 {
  const n = Math.max(0, Math.min(5, Math.floor(shadowPointsSpent ?? 0)));
  return n as 0 | 1 | 2 | 3 | 4 | 5;
}

export function getShadowStageMeta(shadowPointsSpent?: number): ShadowStageMeta {
  const level = clampShadowSpentLevel(shadowPointsSpent);
  return {
    level,
    remaining: 5 - level,
    ...SHADOW_STAGES[level],
  };
}

/**
 * Camada atmosférica progressiva inspirada nas ilustrações d'A Sombra do Livro Básico
 * de Skyfall RPG (nuvens de nanquim/carvão, respingos orgânicos, textura de carvão/giz
 * e a silhueta sombria com olhos de brilho estelar branco no canto inferior direito).
 *
 * Opera independentemente do esquema de cores da ficha e do modo claro/escuro.
 */
export function ShadowConsumptionOverlay({
  shadowPointsSpent,
}: {
  shadowPointsSpent: number;
}) {
  const level = clampShadowSpentLevel(shadowPointsSpent);
  if (level === 0) return null;

  // Intensidades escalonadas por estágio (1..5 pontos gastos)
  const smokeScale = [0, 0.56, 0.76, 0.96, 1.12, 1.26][level]!;
  const bottomRightOpacity = [0, 0.42, 0.66, 0.84, 0.94, 1][level]!;
  const topLeftOpacity = [0, 0, 0.28, 0.52, 0.78, 0.94][level]!;
  const bottomLeftOpacity = [0, 0, 0.14, 0.4, 0.7, 0.9][level]!;
  const topRightOpacity = [0, 0, 0, 0.28, 0.58, 0.82][level]!;
  const grainOpacity = [0, 0.04, 0.075, 0.13, 0.2, 0.27][level]!;
  const vignetteOpacity = [0, 0.14, 0.28, 0.48, 0.68, 0.84][level]!;
  const eyesOpacity = [0, 0, 0.32, 0.62, 0.86, 1][level]!;
  const silhouetteScale = [0, 0.82, 0.88, 0.96, 1.04, 1.12][level]!;

  const overlayContent = (
    <div
      aria-hidden="true"
      data-testid="shadow-consumption-overlay"
      data-shadow-stage={level}
      className="pointer-events-none select-none"
    >
      {/* Camada de fundo (z-[12]): atrás dos cartões (<main z-20>), acima do fundo da página */}
      <div className="fixed inset-0 z-[12] overflow-hidden pointer-events-none transition-opacity duration-700">
        {/* Véu progressivo de carvão/giz (inspirado nas páginas consumidas do livro) */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: grainOpacity,
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.95  0 0 0 0 0.94  0 0 0 0 0.91  0 0 0 2.4 -1.35'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23g)'/%3E%3C/svg%3E\")",
            mixBlendMode: level >= 4 ? 'screen' : 'multiply',
          }}
        />

        {/* Halo chiaroscuro sutil nos estágios 4 e 5 (Ref. Stranger Th'fangs) */}
        {level >= 4 && (
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: level === 5 ? 0.95 : 0.72,
              background:
                level === 5
                  ? 'radial-gradient(ellipse 58% 52% at 50% 42%, rgba(235, 232, 224, 0.05) 0%, rgba(12, 12, 16, 0.42) 56%, rgba(3, 3, 5, 0.88) 100%)'
                  : 'radial-gradient(ellipse 65% 58% at 50% 45%, rgba(230, 226, 218, 0.035) 0%, rgba(15, 15, 19, 0.3) 62%, rgba(6, 6, 9, 0.72) 100%)',
            }}
          />
        )}

        {/* Nuvem orgânica de nanquim/carvão no canto inferior direito + respingos (Refs. 1 e 2) */}
        <svg
          viewBox="0 0 720 620"
          preserveAspectRatio="xMaxYMax meet"
          className="absolute right-0 bottom-0 w-[min(84vw,760px)] h-[min(78vh,640px)] transition-all duration-700 ease-out"
          style={{
            opacity: bottomRightOpacity,
            transform: `scale(${smokeScale})`,
            transformOrigin: '100% 100%',
          }}
        >
          <defs>
            <filter
              id="skyfall-ink-smoke-br"
              x="-25%"
              y="-25%"
              width="150%"
              height="150%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.017 0.021"
                numOctaves="5"
                seed="11"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="68"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur in="displaced" stdDeviation="2.2" />
            </filter>
            <radialGradient id="skyfall-ink-grad-br" cx="84%" cy="84%" r="72%">
              <stop offset="0%" stopColor="#040406" stopOpacity="0.98" />
              <stop offset="46%" stopColor="#0b0b0e" stopOpacity="0.88" />
              <stop offset="74%" stopColor="#17171c" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#17171c" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Massa principal de fumaça de nanquim rasgada */}
          <g filter="url(#skyfall-ink-smoke-br)">
            <ellipse cx="640" cy="545" rx="340" ry="270" fill="url(#skyfall-ink-grad-br)" />
            <ellipse cx="470" cy="590" rx="250" ry="155" fill="#09090c" fillOpacity="0.72" />
            <ellipse cx="675" cy="315" rx="185" ry="230" fill="#0a0a0e" fillOpacity="0.68" />
            <path
              d="M720 620 L210 620 C275 545 360 510 420 450 C475 395 495 295 570 215 C615 168 670 118 720 72 Z"
              fill="#07070a"
              fillOpacity="0.76"
            />
          </g>

          {/* Respingos e grãos de carvão irradiando da borda da sombra */}
          <g fill="#121216" opacity="0.58">
            <circle cx="388" cy="432" r="3.4" />
            <circle cx="352" cy="468" r="2.2" />
            <circle cx="426" cy="368" r="2.8" />
            <circle cx="468" cy="310" r="1.9" />
            <circle cx="512" cy="242" r="3.1" />
            <circle cx="315" cy="518" r="2.6" />
            <circle cx="272" cy="554" r="1.8" />
            <circle cx="404" cy="402" r="1.5" />
            <circle cx="490" cy="276" r="1.4" />
            <circle cx="548" cy="196" r="2.4" />
            <circle cx="338" cy="492" r="1.4" />
            <circle cx="445" cy="342" r="1.7" />
            <circle cx="242" cy="580" r="2.1" />
            <circle cx="585" cy="146" r="1.9" />
            <circle cx="372" cy="452" r="1.3" />
          </g>
        </svg>

        {/* Nuvem secundária no canto superior esquerdo (a partir do estágio 2) */}
        {topLeftOpacity > 0 && (
          <svg
            viewBox="0 0 540 440"
            preserveAspectRatio="xMinYMin meet"
            className="absolute left-0 top-0 w-[min(62vw,540px)] h-[min(54vh,440px)] transition-all duration-700 ease-out"
            style={{ opacity: topLeftOpacity }}
          >
            <defs>
              <filter id="skyfall-ink-smoke-tl" x="-25%" y="-25%" width="150%" height="150%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.02 0.024"
                  numOctaves="4"
                  seed="23"
                  result="noise"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="56"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
              <radialGradient id="skyfall-ink-grad-tl" cx="15%" cy="15%" r="72%">
                <stop offset="0%" stopColor="#050508" stopOpacity="0.94" />
                <stop offset="52%" stopColor="#111116" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#141419" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g filter="url(#skyfall-ink-smoke-tl)">
              <ellipse cx="95" cy="75" rx="295" ry="215" fill="url(#skyfall-ink-grad-tl)" />
              <ellipse cx="45" cy="235" rx="145" ry="185" fill="#0b0b0f" fillOpacity="0.45" />
            </g>
            <g fill="#141418" opacity="0.45">
              <circle cx="290" cy="142" r="2.4" />
              <circle cx="242" cy="186" r="1.8" />
              <circle cx="196" cy="238" r="2.6" />
              <circle cx="332" cy="96" r="1.6" />
              <circle cx="152" cy="285" r="1.9" />
            </g>
          </svg>
        )}

        {/* Expansão nas demais bordas (canto inferior esquerdo e superior direito, estágios 2–5) */}
        {bottomLeftOpacity > 0 && (
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: bottomLeftOpacity,
              background:
                'radial-gradient(ellipse 46% 38% at 0% 100%, rgba(5, 5, 8, 0.92) 0%, rgba(12, 12, 16, 0.45) 48%, transparent 78%)',
            }}
          />
        )}

        {topRightOpacity > 0 && (
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: topRightOpacity,
              background:
                'radial-gradient(ellipse 44% 36% at 100% 0%, rgba(5, 5, 8, 0.88) 0%, rgba(12, 12, 16, 0.4) 48%, transparent 78%)',
            }}
          />
        )}
      </div>

      {/* Camada de moldura sutil nas extremidades (z-[25], pointer-events-none): nunca bloqueia cliques */}
      <div className="fixed inset-0 z-[25] overflow-hidden pointer-events-none">
        {/* Vinheta periférica suave para criar a sensação de sombra avançando nas bordas */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: vignetteOpacity,
            background:
              'radial-gradient(ellipse 76% 74% at 50% 48%, transparent 56%, rgba(5, 5, 8, 0.36) 82%, rgba(3, 3, 5, 0.78) 100%)',
          }}
        />

        {/* Silhueta d'A Sombra & Olhos Estelares Brancos (✦ ✦) no canto inferior direito (Refs. 1 e 2) */}
        {eyesOpacity > 0 && (
          <svg
            viewBox="0 0 260 280"
            aria-hidden="true"
            data-testid="shadow-entity-eyes"
            className="absolute right-0 bottom-0 w-44 h-48 sm:w-56 sm:h-60 lg:w-64 lg:h-72 transition-all duration-700 ease-out"
            style={{
              opacity: eyesOpacity,
              transform: `scale(${silhouetteScale})`,
              transformOrigin: '100% 100%',
            }}
          >
            <defs>
              <filter id="skyfall-entity-mist" x="-30%" y="-30%" width="160%" height="160%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.035"
                  numOctaves="4"
                  seed="5"
                  result="mist"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="mist"
                  scale="18"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
              <radialGradient id="skyfall-eye-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="35%" stopColor="#f5f3ee" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Silhueta enevoada de ombros e cabeça emergindo do nanquim */}
            <g filter="url(#skyfall-entity-mist)" opacity={level >= 4 ? 0.92 : 0.72}>
              <path
                d="M260 280 L118 280 C124 236 144 202 164 185 C154 166 155 138 172 122 C188 106 218 108 232 128 C242 142 241 164 234 180 C248 194 256 216 260 242 Z"
                fill="#050507"
              />
            </g>

            {/* Dois olhos brancos em brilho de estrela de 4 pontas (✦ ✦) */}
            <g className={level >= 3 ? 'skyfall-shadow-eyes-pulse' : ''}>
              {/* Olho esquerdo */}
              <circle cx="183" cy="148" r="10" fill="url(#skyfall-eye-glow)" opacity="0.55" />
              <path
                d="M183 137 L184.4 146.6 L194 148 L184.4 149.4 L183 159 L181.6 149.4 L172 148 L181.6 146.6 Z"
                fill="#ffffff"
              />
              {/* Olho direito */}
              <circle cx="209" cy="148" r="10" fill="url(#skyfall-eye-glow)" opacity="0.55" />
              <path
                d="M209 137 L210.4 146.6 L220 148 L210.4 149.4 L209 159 L207.6 149.4 L198 148 L207.6 146.6 Z"
                fill="#ffffff"
              />
            </g>
          </svg>
        )}
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(overlayContent, document.body);
  }

  return overlayContent;
}

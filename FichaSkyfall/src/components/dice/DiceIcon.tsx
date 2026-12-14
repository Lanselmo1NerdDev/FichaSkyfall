export type StandardDieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;

interface DiceIconProps {
  sides: StandardDieSides;
  className?: string;
}

function D10Shape({ fillBase = 'none' }: { fillBase?: string }) {
  return (
    <>
      <polygon
        points="16,3.5 27.5,17 16,28.5 4.5,17"
        fill={fillBase}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <polygon
        points="4.5,17 10,18 16,22 22,18 27.5,17 16,28.5"
        fill="currentColor"
      />
      <polyline
        points="16,3.5 10,18 16,22 22,18 16,3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <line
        x1="4.5"
        y1="17"
        x2="10"
        y2="18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <line
        x1="27.5"
        y1="17"
        x2="22"
        y2="18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </>
  );
}

/**
 * Ícone geométrico no formato poliédrico de cada dado de RPG (d4, d6, d8, d10, d12, d20 e d100).
 */
export function DiceIcon({ sides, className = 'w-6 h-6' }: DiceIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      data-die-icon={`d${sides}`}
      className={`shrink-0 ${className}`}
    >
      {sides === 4 && (
        <>
          <polygon
            points="5,21.5 10.5,12.75 16,28"
            fill="currentColor"
          />
          <polygon
            points="16,4 5,21.5 16,28 27,21.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <line
            x1="16"
            y1="4"
            x2="16"
            y2="28"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}

      {sides === 6 && (
        <>
          <polygon points="6,9.8 6,22.2 16,28" fill="currentColor" />
          <polygon
            points="16,4 26,9.8 26,22.2 16,28 6,22.2 6,9.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <polyline
            points="6,9.8 16,15.6 26,9.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line
            x1="16"
            y1="15.6"
            x2="16"
            y2="28"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}

      {sides === 8 && (
        <>
          <polygon
            points="5,16 16,20.5 27,16 16,28.5"
            fill="currentColor"
          />
          <polygon
            points="16,3.5 27,16 16,28.5 5,16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <polyline
            points="5,16 16,20.5 27,16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line
            x1="16"
            y1="3.5"
            x2="16"
            y2="20.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}

      {sides === 10 && <D10Shape />}

      {sides === 12 && (
        <>
          <polygon
            points="12.2,21.3 19.8,21.3 23.3,26.1 16,28.5 8.7,26.1"
            fill="currentColor"
          />
          <polygon
            points="16,3.5 23.3,5.9 27.9,12.1 27.9,19.9 23.3,26.1 16,28.5 8.7,26.1 4.1,19.9 4.1,12.1 8.7,5.9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <polygon
            points="16,9.5 22.2,14 19.8,21.3 12.2,21.3 9.8,14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1="16" y1="3.5" x2="16" y2="9.5" stroke="currentColor" strokeWidth="1.7" />
          <line x1="27.9" y1="12.1" x2="22.2" y2="14" stroke="currentColor" strokeWidth="1.7" />
          <line x1="23.3" y1="26.1" x2="19.8" y2="21.3" stroke="currentColor" strokeWidth="1.7" />
          <line x1="8.7" y1="26.1" x2="12.2" y2="21.3" stroke="currentColor" strokeWidth="1.7" />
          <line x1="4.1" y1="12.1" x2="9.8" y2="14" stroke="currentColor" strokeWidth="1.7" />
        </>
      )}

      {sides === 20 && (
        <>
          <polygon
            points="4.9,22.4 9.6,20.2 22.4,20.2 27.1,22.4 16,28.8"
            fill="currentColor"
          />
          <polygon
            points="16,3.2 27.1,9.6 27.1,22.4 16,28.8 4.9,22.4 4.9,9.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <polygon
            points="16,9.1 22.4,20.2 9.6,20.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1="16" y1="3.2" x2="16" y2="9.1" stroke="currentColor" strokeWidth="1.6" />
          <line x1="4.9" y1="9.6" x2="16" y2="9.1" stroke="currentColor" strokeWidth="1.6" />
          <line x1="27.1" y1="9.6" x2="16" y2="9.1" stroke="currentColor" strokeWidth="1.6" />
          <line x1="4.9" y1="9.6" x2="9.6" y2="20.2" stroke="currentColor" strokeWidth="1.6" />
          <line x1="4.9" y1="22.4" x2="9.6" y2="20.2" stroke="currentColor" strokeWidth="1.6" />
          <line x1="27.1" y1="9.6" x2="22.4" y2="20.2" stroke="currentColor" strokeWidth="1.6" />
          <line x1="27.1" y1="22.4" x2="22.4" y2="20.2" stroke="currentColor" strokeWidth="1.6" />
        </>
      )}

      {sides === 100 && (
        <>
          <g transform="translate(-1, 0) scale(0.72)">
            <D10Shape />
          </g>
          <g transform="translate(10, 9) scale(0.72)">
            <D10Shape fillBase="var(--color-surface)" />
          </g>
        </>
      )}
    </svg>
  );
}

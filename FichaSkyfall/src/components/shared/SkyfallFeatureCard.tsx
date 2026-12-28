import type { ReactNode } from 'react';
import { DiamondDivider, SkyfallDisplayText } from '@/components/ui/SkyfallOrnaments';
import {
  OFFICIAL_PATH_ABILITY_CARDS,
  OFFICIAL_TALENT_ABILITY_CARDS,
} from '@/data/core/officialAbilityCards';
import type {
  AbilityBlock,
  AbilityModification,
  ActionExecution,
  PathDefinition,
  SpellDefinition,
  SpellSubAbility,
  TalentDefinition,
} from '@/types';

export type InspectedWizardCard =
  | { kind: 'spell'; spell: SpellDefinition }
  | { kind: 'talent'; talent: TalentDefinition }
  | { kind: 'path'; path: PathDefinition };

export const EXECUTION_LABELS: Record<ActionExecution, string> = {
  acao: 'Ação',
  acao_bonus: 'Ação Bônus',
  reacao: 'Reação',
  acao_livre: 'Ação Livre',
  especial: 'Mais que uma ação',
  passiva: 'Passiva',
};

const LAYER_LABELS: Record<SpellDefinition['layer'], string> = {
  truque: 'Truque',
  superficial: 'Superficial',
  rasa: 'Rasa',
  profunda: 'Profunda',
};

const SOURCE_TYPE_LABELS: Record<TalentDefinition['sourceType'], string> = {
  class: 'Classe',
  path: 'Trilha',
  legacy: 'Legado',
  curse: 'Maldição',
  general: 'Geral',
};

/**
 * Remove tokens internos de ícones (ex.: [[EXEC:acao_bonus]]) para exibição em texto simples.
 */
export function stripSkyfallInlineTokens(text: string): string {
  return text
    .replace(/\[\[EXEC:(?:acao|acao_bonus|reacao|acao_livre|especial)\]\]\s*/g, '')
    .replace(/\[\[REPEATABLE\]\]\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Ícones oficiais de Execução de Skyfall RPG (Livro Básico, p. 37):
 * - Ação: ponta de seta sólida preenchida
 * - Ação Bônus: ponta de seta vazada com triângulo sólido interno
 * - Reação: ponta de seta vazada com cauda de retorno para baixo/esquerda
 * - Ação Livre: ponta de seta vazada (contorno fino)
 * - Mais que uma ação (especial): ampulheta vazada com sinal "+"
 * - Passiva: losango geométrico
 */
export function SkyfallExecutionIcon({
  execution,
  className = 'w-5 h-4',
}: {
  execution: ActionExecution;
  className?: string;
}) {
  const label = EXECUTION_LABELS[execution];

  if (execution === 'acao') {
    return (
      <svg
        viewBox="0 0 24 20"
        role="img"
        aria-label={label}
        className={`shrink-0 inline-block align-middle ${className}`}
      >
        <title>{label}</title>
        <polygon points="2,2 22,10 2,18 6.5,10" fill="currentColor" />
      </svg>
    );
  }

  if (execution === 'acao_bonus') {
    return (
      <svg
        viewBox="0 0 24 20"
        role="img"
        aria-label={label}
        fill="none"
        className={`shrink-0 inline-block align-middle ${className}`}
      >
        <title>{label}</title>
        <polygon
          points="2,2 22,10 2,18 6.5,10"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="miter"
        />
        <polygon points="8.2,6.8 15.8,10 8.2,13.2 9.8,10" fill="currentColor" />
      </svg>
    );
  }

  if (execution === 'reacao') {
    return (
      <svg
        viewBox="0 0 24 22"
        role="img"
        aria-label={label}
        fill="none"
        className={`shrink-0 inline-block align-middle ${className}`}
      >
        <title>{label}</title>
        <path
          d="M5 2.5L21 10.5L3 18"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="miter"
          strokeLinecap="square"
        />
        <path
          d="M5 2.5L9.2 10.5L5.2 14.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="miter"
        />
        <path
          d="M3 18L4.6 13.4M3 18L7.8 19"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (execution === 'acao_livre') {
    return (
      <svg
        viewBox="0 0 24 20"
        role="img"
        aria-label={label}
        fill="none"
        className={`shrink-0 inline-block align-middle ${className}`}
      >
        <title>{label}</title>
        <polygon
          points="2,2 22,10 2,18 6.5,10"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  if (execution === 'especial') {
    return (
      <svg
        viewBox="0 0 24 22"
        role="img"
        aria-label={label}
        fill="none"
        className={`shrink-0 inline-block align-middle ${className}`}
      >
        <title>{label}</title>
        <path
          d="M3 3H15L9 11L15 19H3L9 11L3 3Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="miter"
        />
        <path
          d="M19 6.5V12.5M16 9.5H22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // passiva
  return (
    <svg
      viewBox="0 0 20 20"
      role="img"
      aria-label={label}
      className={`shrink-0 inline-block align-middle ${className}`}
    >
      <title>{label}</title>
      <polygon points="10,2.5 17.5,10 10,17.5 2.5,10" fill="currentColor" />
    </svg>
  );
}

/**
 * Ícone oficial de Modificações (Livro Básico, p. 37):
 * seta vazada com asa superior preenchida/espessa.
 */
export function SkyfallModificationIcon({
  className = 'w-4 h-3.5',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 20"
      role="img"
      aria-label="Modificação"
      fill="none"
      className={`shrink-0 inline-block align-middle ${className}`}
    >
      <title>Modificação</title>
      <polygon points="2,2 22,10 9.5,9 5.5,6.2" fill="currentColor" />
      <path
        d="M2 2L22 10L2 18L6.5 10L2 2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/**
 * Renderiza texto substituindo tokens [[EXEC:...]] pelos ícones oficiais inline
 * e destacando rótulos de propriedades (Execução:, Alcance:, Alvo:, Duração:, etc.).
 */
function RichSkyfallText({ text }: { text: string }) {
  // Quebra bullets "•" em linhas separadas para leitura clara
  const segments = text.split(/\s*•\s*/);
  const renderInline = (chunk: string, keyPrefix: string): ReactNode[] => {
    const tokenRegex =
      /(\[\[EXEC:(acao|acao_bonus|reacao|acao_livre|especial)\]\]|\b(?:Execução|Alcance|Alvo|Componentes|Duração|Gatilho|Ataque|Acerto|Erro|Efeito|Especial):)/g;
    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let partIdx = 0;

    while ((match = tokenRegex.exec(chunk)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(chunk.slice(lastIndex, match.index));
      }
      if (match[2]) {
        nodes.push(
          <SkyfallExecutionIcon
            key={`${keyPrefix}-ic-${partIdx}`}
            execution={match[2] as ActionExecution}
            className="w-4 h-3.5 mx-0.5 text-primary dark:text-accent"
          />
        );
      } else {
        nodes.push(
          <strong key={`${keyPrefix}-lbl-${partIdx}`} className="text-foreground">
            {match[1]}
          </strong>
        );
      }
      lastIndex = match.index + match[0].length;
      partIdx += 1;
    }

    if (lastIndex < chunk.length) {
      nodes.push(chunk.slice(lastIndex));
    }
    return nodes;
  };

  if (segments.length <= 1) {
    return <>{renderInline(text, 's0')}</>;
  }

  return (
    <>
      {segments[0] && <span>{renderInline(segments[0], 'lead')}</span>}
      <ul className="mt-1.5 space-y-1 pl-3.5 list-disc">
        {segments.slice(1).map((bullet, idx) => (
          <li key={idx}>{renderInline(bullet, `b${idx}`)}</li>
        ))}
      </ul>
    </>
  );
}

function DescriptorStrip({ descriptors }: { descriptors: readonly string[] }) {
  if (descriptors.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 px-2 py-1.5 bg-surface border-b border-border/80">
      {descriptors.map((desc, idx) => (
        <span
          key={`${desc}-${idx}`}
          className="flex-1 min-w-[70px] text-center px-2 py-1 bg-plum-box text-plum-box-foreground font-display text-[10px] font-bold uppercase tracking-[0.08em] rounded-[2px]"
        >
          {desc}
        </span>
      ))}
    </div>
  );
}

function formatModHeader(mod: AbilityModification): string {
  if (mod.headerLabel) return mod.headerLabel;
  if (mod.kind === 'AMPLIAR' && mod.amplifyThreshold) {
    return mod.costLabel && mod.costLabel !== 'Ampliar'
      ? `${mod.costLabel} [AMPLIAR ${mod.amplifyThreshold}+]`
      : `[AMPLIAR ${mod.amplifyThreshold}+]`;
  }
  return `${mod.costLabel} [${mod.kind}]`;
}

function ModificationsList({
  modifications,
}: {
  modifications?: readonly AbilityModification[];
}) {
  if (!modifications || modifications.length === 0) return null;
  return (
    <div className="border-t border-border/80">
      {modifications.map((mod, idx) => (
        <div key={`${mod.headerLabel ?? mod.costLabel}-${idx}`}>
          <div className="bg-plum-box text-plum-box-foreground px-3 py-1.5 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-wider">
            <SkyfallModificationIcon />
            <span>{formatModHeader(mod)}</span>
          </div>
          {mod.text && (
            <div className="px-3 py-2 text-xs text-foreground/90 bg-surface-elevated/45 leading-relaxed">
              <RichSkyfallText text={mod.text} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function OfficialAbilitySubCard({
  ability,
  compact = false,
}: {
  ability: AbilityBlock | SpellSubAbility;
  compact?: boolean;
}) {
  const isRepeatable = 'repeatableCost' in ability && Boolean(ability.repeatableCost);
  const costLabel = isRepeatable
    ? '1+ PE (T)'
    : typeof ability.epCost === 'number'
      ? `${ability.epCost} PE`
      : EXECUTION_LABELS[ability.execution].toUpperCase();

  const hasMeta = Boolean(
    ability.range || ability.target || ability.duration || ability.trigger || ability.attack
  );

  return (
    <div className="rounded-md border border-plum-box/70 dark:border-accent/45 overflow-hidden bg-surface">
      <div className="bg-plum-box text-plum-box-foreground px-2.5 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <SkyfallExecutionIcon
            execution={ability.execution}
            className={compact ? 'w-4 h-3.5' : 'w-5 h-4'}
          />
          <span className="font-display text-xs font-extrabold uppercase tracking-wider truncate">
            <SkyfallDisplayText text={ability.name} />
          </span>
        </div>
        <span
          title={
            isRepeatable
              ? 'Repetível: começa em 1 PE e aumenta +1 PE por uso na cena'
              : undefined
          }
          className="font-display text-[10px] font-extrabold uppercase shrink-0 tracking-wider"
        >
          {costLabel}
        </span>
      </div>

      {ability.descriptors.length > 0 && (
        <DescriptorStrip descriptors={ability.descriptors} />
      )}

      {hasMeta && (
        <div className="grid grid-cols-2 divide-x divide-border/80 bg-surface-elevated/60 border-b border-border/80 text-[11px]">
          <div className="p-2 space-y-0.5">
            <p>
              <strong className="text-foreground">Execução:</strong>{' '}
              <span className="text-foreground/85">
                {EXECUTION_LABELS[ability.execution]}
              </span>
            </p>
            {ability.range && (
              <p>
                <strong className="text-foreground">Alcance:</strong>{' '}
                <span className="text-foreground/85">{ability.range}</span>
              </p>
            )}
            {ability.target && (
              <p>
                <strong className="text-foreground">Alvo:</strong>{' '}
                <span className="text-foreground/85">{ability.target}</span>
              </p>
            )}
          </div>
          <div className="p-2 space-y-0.5">
            {ability.duration && (
              <p>
                <strong className="text-foreground">Duração:</strong>{' '}
                <span className="text-foreground/85">{ability.duration}</span>
              </p>
            )}
            {ability.attack && (
              <p>
                <strong className="text-foreground">Ataque:</strong>{' '}
                <span className="text-foreground/85">{ability.attack}</span>
              </p>
            )}
            {ability.trigger && (
              <p>
                <strong className="text-foreground">Gatilho:</strong>{' '}
                <span className="text-foreground/85">{ability.trigger}</span>
              </p>
            )}
          </div>
        </div>
      )}

      <div className="px-2.5 py-2 text-xs text-foreground leading-relaxed space-y-1.5 bg-surface">
        {ability.hit && (
          <div>
            <strong className="text-foreground">Acerto:</strong>{' '}
            <RichSkyfallText text={ability.hit} />
          </div>
        )}
        {ability.miss && (
          <div>
            <strong className="text-foreground">Erro:</strong>{' '}
            <RichSkyfallText text={ability.miss} />
          </div>
        )}
        {ability.effect && (
          <div>
            <strong className="text-foreground">Efeito:</strong>{' '}
            <RichSkyfallText text={ability.effect} />
          </div>
        )}
        {!ability.hit && !ability.miss && !ability.effect && ability.summary && (
          <div>
            <RichSkyfallText text={ability.summary} />
          </div>
        )}
        {ability.special && (
          <div>
            <strong className="text-foreground">Especial:</strong>{' '}
            <RichSkyfallText text={ability.special} />
          </div>
        )}
      </div>

      <ModificationsList modifications={ability.modifications} />
    </div>
  );
}

interface Props {
  card: InspectedWizardCard;
  className?: string;
}

/**
 * Card detalhado no estilo editorial oficial do Livro Básico de Skyfall RPG (p. 37 & Cap. 2 / Cap. 4)
 * para visualização lateral de Magias, Talentos e Trilhas durante a criação e progressão.
 */
export function SkyfallFeatureCard({ card, className = '' }: Props) {
  if (card.kind === 'spell') {
    const { spell } = card;
    const descriptors =
      spell.descriptors.length > 0
        ? spell.descriptors
        : [LAYER_LABELS[spell.layer].toUpperCase(), spell.type.toUpperCase(), 'MÁGICO'];

    return (
      <article
        aria-label={`Card da magia ${spell.name}`}
        className={`rounded-lg border-2 border-plum-box/85 dark:border-accent/55 bg-surface overflow-hidden shadow-sm ${className}`}
      >
        {/* Cabeçalho escuro oficial com ícone de execução + título Skyfall + custo em PE */}
        <header className="bg-plum-box text-plum-box-foreground px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <SkyfallExecutionIcon execution={spell.execution} />
            <h4 className="font-display text-sm font-extrabold leading-tight truncate">
              <SkyfallDisplayText text={spell.name} />
            </h4>
          </div>
          <span className="font-display text-xs font-extrabold uppercase shrink-0 tracking-wider">
            {spell.epCost} PE
          </span>
        </header>

        {/* Faixa de Descritores */}
        <DescriptorStrip descriptors={descriptors} />

        {/* Texto descritivo (flavor) em itálico como no livro */}
        {spell.flavor && (
          <div className="px-3 py-2 bg-surface-elevated/40 border-b border-border/80">
            <p className="font-book italic text-[13px] text-foreground/90 text-center leading-snug">
              {spell.flavor}
            </p>
          </div>
        )}

        {/* Grade de Propriedades (2 colunas como no Capítulo 4) */}
        <div className="grid grid-cols-2 divide-x divide-border/80 bg-surface-elevated/65 border-b border-border/80 text-[11px]">
          <div className="p-2.5 space-y-1">
            <p>
              <strong className="text-foreground">Execução:</strong>{' '}
              <span className="text-foreground/85">
                {spell.executionDetail ?? EXECUTION_LABELS[spell.execution]}
              </span>
            </p>
            <p>
              <strong className="text-foreground">Alcance:</strong>{' '}
              <span className="text-foreground/85">{spell.range}</span>
            </p>
            {spell.target && (
              <p>
                <strong className="text-foreground">Alvo:</strong>{' '}
                <span className="text-foreground/85">{spell.target}</span>
              </p>
            )}
            {spell.trigger && (
              <div>
                <strong className="text-foreground">Gatilho:</strong>{' '}
                <span className="text-foreground/85">
                  <RichSkyfallText text={spell.trigger} />
                </span>
              </div>
            )}
          </div>
          <div className="p-2.5 space-y-1">
            <p>
              <strong className="text-foreground">Componentes:</strong>{' '}
              <span className="text-foreground/85">{spell.components}</span>
            </p>
            <p>
              <strong className="text-foreground">Duração:</strong>{' '}
              <span className="text-foreground/85">{spell.duration}</span>
            </p>
            {spell.attack && (
              <p>
                <strong className="text-foreground">Ataque:</strong>{' '}
                <span className="text-foreground/85">{spell.attack}</span>
              </p>
            )}
          </div>
        </div>

        {/* Seções de Efeito (Acerto, Erro, Efeito, Especial) */}
        <div className="px-3 py-2.5 text-xs leading-relaxed text-foreground space-y-2 bg-surface">
          {spell.hit && (
            <div>
              <strong className="text-foreground">Acerto:</strong>{' '}
              <RichSkyfallText text={spell.hit} />
            </div>
          )}
          {spell.miss && (
            <div>
              <strong className="text-foreground">Erro:</strong>{' '}
              <RichSkyfallText text={spell.miss} />
            </div>
          )}
          {spell.effect && (
            <div>
              <strong className="text-foreground">Efeito:</strong>{' '}
              <RichSkyfallText text={spell.effect} />
            </div>
          )}
          {!spell.hit && !spell.miss && !spell.effect && (
            <div>
              <RichSkyfallText text={spell.description} />
            </div>
          )}
          {spell.special && (
            <div>
              <strong className="text-foreground">Especial:</strong>{' '}
              <RichSkyfallText text={spell.special} />
            </div>
          )}
        </div>

        {/* Modificações oficiais (+PC / +PE [MUDA] / [ADICIONA] / [RASA] / [PROFUNDA] / [AMPLIAR]) */}
        <ModificationsList modifications={spell.modifications} />

        {/* Sub-habilidades concedidas pela magia (ex.: Bola de Teia, Tecer Teia, Golpe Espectral) */}
        {spell.subAbilities && spell.subAbilities.length > 0 && (
          <div className="p-2.5 space-y-2 border-t border-border/80 bg-surface-elevated/35">
            <p className="text-[10px] font-display font-bold uppercase tracking-wider text-accent">
              Habilidades concedidas pela magia
            </p>
            {spell.subAbilities.map((sub, idx) => (
              <OfficialAbilitySubCard
                key={`${sub.name}-${idx}`}
                ability={sub}
                compact
              />
            ))}
          </div>
        )}
      </article>
    );
  }

  if (card.kind === 'talent') {
    const { talent } = card;
    const officialAbility =
      talent.ability ?? OFFICIAL_TALENT_ABILITY_CARDS[talent.id];
    const execution: ActionExecution = officialAbility?.execution ?? 'passiva';
    const isRepeatable = Boolean(officialAbility?.repeatableCost);
    const costLabel = isRepeatable
      ? '1+ PE (T)'
      : typeof officialAbility?.epCost === 'number'
        ? `${officialAbility.epCost} PE`
        : EXECUTION_LABELS[execution].toUpperCase();

    const descriptors = [
      'TALENTO',
      SOURCE_TYPE_LABELS[talent.sourceType].toUpperCase(),
      ...(talent.repeatable ? ['REPETÍVEL'] : []),
      ...(officialAbility?.descriptors ?? []),
    ];

    return (
      <article
        aria-label={`Card do talento ${talent.name}`}
        className={`rounded-lg border-2 border-plum-box/85 dark:border-accent/55 bg-surface overflow-hidden shadow-sm ${className}`}
      >
        <header className="bg-plum-box text-plum-box-foreground px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <SkyfallExecutionIcon execution={execution} />
            <h4 className="font-display text-sm font-extrabold leading-tight truncate">
              <SkyfallDisplayText text={talent.name} />
            </h4>
          </div>
          <span className="font-display text-[11px] font-extrabold uppercase shrink-0 tracking-wider">
            {costLabel}
          </span>
        </header>

        <DescriptorStrip descriptors={Array.from(new Set(descriptors))} />

        <div className="px-3 py-2.5 text-xs leading-relaxed text-foreground space-y-2 bg-surface">
          <div>
            <strong className="text-foreground">Descrição:</strong>{' '}
            <RichSkyfallText text={talent.description} />
          </div>
        </div>

        {officialAbility && (
          <div className="px-2.5 pb-2.5">
            <OfficialAbilitySubCard ability={officialAbility} compact />
          </div>
        )}
      </article>
    );
  }

  // kind === 'path'
  const { path } = card;
  const officialPathCards = OFFICIAL_PATH_ABILITY_CARDS[path.id];

  return (
    <article
      aria-label={`Card da trilha ${path.name}`}
      className={`rounded-lg border-2 border-plum-box/85 dark:border-accent/55 bg-surface overflow-hidden shadow-sm ${className}`}
    >
      <header className="bg-plum-box text-plum-box-foreground px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <SkyfallExecutionIcon execution="passiva" className="w-4 h-4" />
          <h4 className="font-display text-sm font-extrabold leading-tight truncate">
            <SkyfallDisplayText text={path.name} />
          </h4>
        </div>
        <span className="font-display text-[10px] font-extrabold uppercase shrink-0 tracking-wider">
          TRILHA
        </span>
      </header>

      <DescriptorStrip descriptors={['TRILHA', path.category.toUpperCase()]} />

      <div className="px-3 py-2.5 bg-surface-elevated/45 border-b border-border/80">
        <p className="font-book italic text-[13px] text-foreground/90 text-center leading-snug">
          {path.summary}
        </p>
      </div>

      <div className="p-2.5 space-y-3 bg-surface max-h-[60vh] overflow-y-auto">
        {officialPathCards && officialPathCards.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[10px] font-display font-bold uppercase tracking-wider text-accent">
              Habilidades da Trilha (Livro Básico)
            </p>
            {officialPathCards.map((feat) => (
              <OfficialAbilitySubCard key={feat.id} ability={feat} compact />
            ))}
          </div>
        ) : (
          <>
            {path.initialFeatures.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-display font-bold uppercase tracking-wider text-accent">
                  Habilidades Iniciais (2º Nível)
                </p>
                {path.initialFeatures.map((feat) => (
                  <OfficialAbilitySubCard key={feat.id} ability={feat} compact />
                ))}
              </div>
            )}
          </>
        )}

        {path.advancedFeatures.length > 0 && (
          <>
            <DiamondDivider className="opacity-50" />
            <div className="space-y-1.5">
              <p className="text-[10px] font-display font-bold uppercase tracking-wider text-accent">
                Trilha Avançada (7º Nível)
              </p>
              {path.advancedFeatures.map((feat) => (
                <OfficialAbilitySubCard key={feat.id} ability={feat} compact />
              ))}
            </div>
          </>
        )}
      </div>
    </article>
  );
}

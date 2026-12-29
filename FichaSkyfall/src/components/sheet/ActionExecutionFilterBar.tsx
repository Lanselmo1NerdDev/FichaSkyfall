import { Filter } from 'lucide-react';
import {
  EXECUTION_LABELS,
  SkyfallExecutionIcon,
} from '@/components/shared/SkyfallFeatureCard';
import type { ActionExecution } from '@/types';

export type ActionExecutionFilterValue = 'all' | ActionExecution;

export const EXECUTION_FILTER_ORDER: readonly ActionExecution[] = [
  'acao',
  'acao_bonus',
  'reacao',
  'acao_livre',
  'especial',
  'passiva',
] as const;

const SHORT_FILTER_LABELS: Record<ActionExecution, string> = {
  acao: 'Ação',
  acao_bonus: 'Ação Bônus',
  reacao: 'Reação',
  acao_livre: 'Ação Livre',
  especial: 'Especial',
  passiva: 'Passiva',
};

interface Props {
  value: ActionExecutionFilterValue;
  onChange: (next: ActionExecutionFilterValue) => void;
  counts: Partial<Record<ActionExecution, number>>;
  totalCount: number;
  /** Lista de tipos de execução a exibir como opções de filtro */
  availableTypes?: readonly ActionExecution[];
  compact?: boolean;
  ariaLabel?: string;
}

export function ActionExecutionFilterBar({
  value,
  onChange,
  counts,
  totalCount,
  availableTypes = EXECUTION_FILTER_ORDER,
  compact = false,
  ariaLabel = 'Filtrar por tipo de ação',
}: Props) {
  const padClass = compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-1.5"
    >
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted mr-0.5">
        <Filter className="w-3 h-3 text-primary dark:text-accent" />
        Ação:
      </span>

      <button
        type="button"
        onClick={() => onChange('all')}
        aria-pressed={value === 'all'}
        className={`inline-flex items-center gap-1 rounded-md border font-semibold transition cursor-pointer ${padClass} ${
          value === 'all'
            ? 'bg-primary text-primary-foreground border-accent/60 shadow-xs'
            : 'bg-surface-elevated border-border text-muted hover:text-foreground hover:border-primary/45 dark:hover:border-accent/45'
        }`}
      >
        <span>Todas</span>
        <span className="opacity-75 tabular-nums">({totalCount})</span>
      </button>

      {availableTypes.map((exec) => {
        const count = counts[exec] ?? 0;
        const active = value === exec;
        return (
          <button
            key={exec}
            type="button"
            onClick={() => onChange(active ? 'all' : exec)}
            aria-pressed={active}
            title={EXECUTION_LABELS[exec]}
            className={`inline-flex items-center gap-1 rounded-md border font-semibold transition cursor-pointer ${padClass} ${
              active
                ? 'bg-primary text-primary-foreground border-accent/60 shadow-xs'
                : count === 0
                  ? 'bg-surface-elevated/50 border-border/60 text-muted/60 hover:text-muted'
                  : 'bg-surface-elevated border-border text-muted hover:text-foreground hover:border-primary/45 dark:hover:border-accent/45'
            }`}
          >
            <SkyfallExecutionIcon
              execution={exec}
              className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'}
            />
            <span>{SHORT_FILTER_LABELS[exec]}</span>
            <span className="opacity-75 tabular-nums">({count})</span>
          </button>
        );
      })}
    </div>
  );
}

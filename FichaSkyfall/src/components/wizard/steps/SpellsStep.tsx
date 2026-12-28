import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import {
  SkyfallExecutionIcon,
  SkyfallFeatureCard,
  stripSkyfallInlineTokens,
  type InspectedWizardCard,
} from '@/components/shared/SkyfallFeatureCard';
import type { CreationWizardState, SpellDefinition, SpellType } from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  expectedSpells?: { total: number; tricks: number } | null;
  onInspectCard?: (card: InspectedWizardCard) => void;
  inspectedCard?: InspectedWizardCard | null;
}

export function SpellsStep({
  state,
  onChange,
  expectedSpells,
  onInspectCard,
  inspectedCard,
}: Props) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SpellType | 'all'>('all');

  const expected = expectedSpells ?? { total: 2, tricks: 3 };

  const tricks = dataRegistry.getSpells('truque');
  const superficial = dataRegistry.getSpells('superficial');

  const selectedTricks = state.initialTrickIds ?? [];
  const selectedSpells = state.initialSpellIds ?? [];

  const toggleTrick = (spell: SpellDefinition) => {
    onInspectCard?.({ kind: 'spell', spell });
    if (selectedTricks.includes(spell.id)) {
      onChange({ initialTrickIds: selectedTricks.filter((t) => t !== spell.id) });
    } else if (selectedTricks.length < 3) {
      onChange({ initialTrickIds: [...selectedTricks, spell.id] });
    }
  };

  const toggleSpell = (spell: SpellDefinition) => {
    onInspectCard?.({ kind: 'spell', spell });
    if (selectedSpells.includes(spell.id)) {
      onChange({ initialSpellIds: selectedSpells.filter((s) => s !== spell.id) });
    } else if (selectedSpells.length < expected.total) {
      onChange({ initialSpellIds: [...selectedSpells, spell.id] });
    }
  };

  const filterFn = (s: { name: string; type: SpellType }) =>
    s.name.toLowerCase().includes(query.toLowerCase()) &&
    (typeFilter === 'all' || s.type === typeFilter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">5. Magias Iniciais (Ocultista)</h2>
        <p className="text-sm text-muted mt-1">
          Escolha <strong>3 Truques Mágicos</strong> e{' '}
          <strong>{expected.total} Magias de Camada Superficial</strong> conforme sua Tradição
          Ocultista.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar truques e magias..."
            className="w-full rounded-md border border-border bg-surface-elevated pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
        </div>
        <div className="flex gap-1">
          {(['all', 'ofensivo', 'controle', 'utilitario'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-2 rounded-md border text-xs font-medium capitalize cursor-pointer ${
                typeFilter === t
                  ? 'bg-primary text-primary-foreground border-accent'
                  : 'bg-surface-elevated border-border text-muted'
              }`}
            >
              {t === 'all' ? 'Todos' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Truques */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
            Truques Mágicos (0 PE)
          </h3>
          <span className="text-xs font-bold">{selectedTricks.length}/3</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
          {tricks.filter(filterFn).map((spell) => {
            const active = selectedTricks.includes(spell.id);
            return (
              <button
                key={spell.id}
                type="button"
                onClick={() => toggleTrick(spell)}
                className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary/25 ring-1 ring-accent'
                    : 'border-border bg-surface-elevated hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm inline-flex items-center gap-1.5 min-w-0">
                    <SkyfallExecutionIcon
                      execution={spell.execution}
                      className="w-3.5 h-3 text-accent shrink-0"
                    />
                    <span className="truncate">{spell.name}</span>
                  </span>
                  {active && <Check className="w-4 h-4 text-accent shrink-0" />}
                </div>
                <p className="text-[11px] text-accent/80 capitalize mt-0.5">
                  {spell.type} · {spell.range}
                </p>
                <p className="text-xs text-muted mt-1 line-clamp-2">
                  {stripSkyfallInlineTokens(spell.flavor ?? spell.description)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Camada Superficial */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
            Magias de Camada Superficial
          </h3>
          <span className="text-xs font-bold">
            {selectedSpells.length}/{expected.total}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
          {superficial.filter(filterFn).map((spell) => {
            const active = selectedSpells.includes(spell.id);
            return (
              <button
                key={spell.id}
                type="button"
                onClick={() => toggleSpell(spell)}
                className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary/25 ring-1 ring-accent'
                    : 'border-border bg-surface-elevated hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm inline-flex items-center gap-1.5 min-w-0">
                    <SkyfallExecutionIcon
                      execution={spell.execution}
                      className="w-3.5 h-3 text-accent shrink-0"
                    />
                    <span className="truncate">{spell.name}</span>
                  </span>
                  <span className="text-[11px] font-bold text-accent shrink-0">
                    {spell.epCost} PE
                  </span>
                </div>
                <p className="text-[11px] text-muted capitalize mt-0.5">
                  {spell.type} · {spell.range} · {spell.duration}
                </p>
                <p className="text-xs text-muted mt-1 line-clamp-2">
                  {stripSkyfallInlineTokens(spell.flavor ?? spell.description)}
                </p>
              </button>
            );
          })}
        </div>
      </div>
      {/* Preview inline do card em telas menores (no desktop aparece na barra lateral) */}
      {inspectedCard && (
        <div className="lg:hidden">
          <SkyfallFeatureCard card={inspectedCard} />
        </div>
      )}
    </div>
  );
}

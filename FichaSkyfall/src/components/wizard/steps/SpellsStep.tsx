import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { getOccultistSpellsKnown } from '@/data/core/classes';
import type { CreationWizardState } from '@/engine';
import type { SpellType } from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
}

export function SpellsStep({ state, onChange }: Props) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SpellType | 'all'>('all');

  const tradition = state.occultistTradition ?? 'foco';
  const expected = getOccultistSpellsKnown(tradition, 1);

  const tricks = dataRegistry.getSpells('truque');
  const superficial = dataRegistry.getSpells('superficial');

  const selectedTricks = state.initialTrickIds ?? [];
  const selectedSpells = state.initialSpellIds ?? [];

  const toggleTrick = (id: string) => {
    if (selectedTricks.includes(id)) {
      onChange({ initialTrickIds: selectedTricks.filter((t) => t !== id) });
    } else if (selectedTricks.length < 3) {
      onChange({ initialTrickIds: [...selectedTricks, id] });
    }
  };

  const toggleSpell = (id: string) => {
    if (selectedSpells.includes(id)) {
      onChange({ initialSpellIds: selectedSpells.filter((s) => s !== id) });
    } else if (selectedSpells.length < expected.total) {
      onChange({ initialSpellIds: [...selectedSpells, id] });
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
                onClick={() => toggleTrick(spell.id)}
                className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary/25 ring-1 ring-accent'
                    : 'border-border bg-surface-elevated hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{spell.name}</span>
                  {active && <Check className="w-4 h-4 text-accent" />}
                </div>
                <p className="text-[11px] text-accent/80 capitalize mt-0.5">
                  {spell.type} · {spell.range}
                </p>
                <p className="text-xs text-muted mt-1 line-clamp-2">{spell.description}</p>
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
                onClick={() => toggleSpell(spell.id)}
                className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary/25 ring-1 ring-accent'
                    : 'border-border bg-surface-elevated hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{spell.name}</span>
                  <span className="text-[11px] font-bold text-accent">{spell.epCost} PE</span>
                </div>
                <p className="text-[11px] text-muted capitalize mt-0.5">
                  {spell.type} · {spell.range} · {spell.duration}
                </p>
                <p className="text-xs text-muted mt-1 line-clamp-2">{spell.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { CORE_SKILLS, SKILLS_BY_ID, STANDARD_APTITUDES } from '@/data/skills';
import type { CreationWizardState, SkillId } from '@/types';
import {
  computeInitialCurrencyBreakdown,
  reconcileInitialInventory,
} from '../initialEquipment';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
}

export function BackgroundStep({ state, onChange }: Props) {
  const [query, setQuery] = useState('');
  const backgrounds = dataRegistry
    .getBackgrounds()
    .filter((bg) => bg.name.toLowerCase().includes(query.toLowerCase()));
  const selected = state.backgroundId
    ? dataRegistry.getBackgroundById(state.backgroundId)
    : undefined;

  const chosenSkills = state.backgroundSkillChoices ?? [];
  const chosenAptitudes = state.backgroundAptitudeChoices ?? [];
  const totalPicked = chosenSkills.length + chosenAptitudes.length;

  const toggleSkill = (skillId: SkillId) => {
    if (!selected) return;
    if (chosenSkills.includes(skillId)) {
      onChange({
        backgroundSkillChoices: chosenSkills.filter((s) => s !== skillId),
      });
    } else if (totalPicked < selected.skillChoices.pick) {
      onChange({ backgroundSkillChoices: [...chosenSkills, skillId] });
    }
  };

  const toggleAptitude = (aptName: string) => {
    if (!selected) return;
    if (chosenAptitudes.includes(aptName)) {
      onChange({
        backgroundAptitudeChoices: chosenAptitudes.filter((a) => a !== aptName),
      });
    } else if (totalPicked < selected.skillChoices.pick) {
      onChange({ backgroundAptitudeChoices: [...chosenAptitudes, aptName] });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">2. Antecedente</h2>
        <p className="text-sm text-muted mt-1">
          Sua história antes de se tornar aventureire. Concede proficiência em perícia, idiomas,
          equipamento inicial, Característica única e Evento Marcante (para ganhar Catarse).
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar antecedente..."
          className="w-full rounded-md border border-border bg-surface-elevated pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-accent"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
        {backgrounds.map((bg) => {
          const active = state.backgroundId === bg.id;
          return (
            <button
              key={bg.id}
              type="button"
              onClick={() => {
                if (active) return;
                const nextCurrencyChoices = state.currencyChoices
                  ? {
                      classMode: state.currencyChoices.classMode,
                      classRolledTotal: state.currencyChoices.classRolledTotal,
                      classRolls: state.currencyChoices.classRolls,
                    }
                  : undefined;
                const nextInventory = reconcileInitialInventory(
                  state.initialInventory,
                  {
                    classId: state.classId,
                    classEquipmentChoices: state.classEquipmentChoices,
                    backgroundId: bg.id,
                    backgroundEquipmentChoices: undefined,
                  }
                );
                const nextCurrency = computeInitialCurrencyBreakdown({
                  classId: state.classId,
                  backgroundId: bg.id,
                  targetLevel: state.targetLevel,
                  currencyChoices: nextCurrencyChoices,
                });
                onChange({
                  backgroundId: bg.id,
                  backgroundSkillChoices: [],
                  backgroundAptitudeChoices: [],
                  backgroundLanguages: [...bg.languagesFixed],
                  backgroundEquipmentChoices: undefined,
                  currencyChoices: nextCurrencyChoices,
                  initialInventory: nextInventory,
                  initialTrocados: nextCurrency.total,
                });
              }}
              className={`text-left rounded-lg border p-3.5 transition cursor-pointer ${
                active
                  ? 'border-accent bg-primary/25 ring-1 ring-accent'
                  : 'border-border bg-surface-elevated hover:border-accent/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm">{bg.name}</span>
                {active && <Check className="w-4 h-4 text-accent" />}
              </div>
              <p className="text-xs text-muted mt-1 line-clamp-2">{bg.summary}</p>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="rounded-lg border border-border bg-surface-elevated p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-accent">{selected.name}</h3>
              <p className="text-xs text-muted">{selected.feature.name}: {selected.feature.summary}</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded bg-surface border border-border font-medium">
              Proficiências: {totalPicked}/{selected.skillChoices.pick}
            </span>
          </div>

          {/* Escolha de perícias do antecedente */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Escolha {selected.skillChoices.pick} proficiência(s) — duplicata com Legado promove para Expert!
            </p>
            <div className="flex flex-wrap gap-2">
              {selected.skillChoices.options.includes('skill_any')
                ? CORE_SKILLS.map((sk) => {
                    const checked = chosenSkills.includes(sk.id);
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => toggleSkill(sk.id)}
                        className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                          checked
                            ? 'bg-primary text-primary-foreground border-accent'
                            : 'bg-surface border-border text-foreground hover:border-accent/50'
                        }`}
                      >
                        {sk.name}
                      </button>
                    );
                  })
                : selected.skillChoices.options.map((opt) => {
                    if (opt === 'aptidao_any') {
                      return (
                        <div key="apt" className="w-full space-y-1.5 pt-1">
                          <span className="text-xs text-muted block">Ou escolha uma Aptidão:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {STANDARD_APTITUDES.map((apt) => {
                              const checked = chosenAptitudes.includes(apt);
                              return (
                                <button
                                  key={apt}
                                  type="button"
                                  onClick={() => toggleAptitude(apt)}
                                  className={`px-2.5 py-1 rounded border text-xs cursor-pointer ${
                                    checked
                                      ? 'bg-primary text-primary-foreground border-accent'
                                      : 'bg-surface border-border text-muted hover:text-foreground'
                                  }`}
                                >
                                  Aptidão ({apt})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }
                    if (opt === 'skill_any') return null;
                    const def = SKILLS_BY_ID[opt];
                    const checked = chosenSkills.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleSkill(opt)}
                        className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                          checked
                            ? 'bg-primary text-primary-foreground border-accent'
                            : 'bg-surface border-border text-foreground hover:border-accent/50'
                        }`}
                      >
                        {def.name} ({def.defaultAttribute})
                      </button>
                    );
                  })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-border/60">
            <div>
              <span className="font-semibold text-accent block">Evento Marcante (Catarse):</span>
              <p className="text-muted mt-0.5">{selected.definingEvent}</p>
            </div>
            <div>
              <span className="font-semibold text-accent block">Equipamento Inicial:</span>
              <p className="text-muted mt-0.5">{selected.initialEquipmentText}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

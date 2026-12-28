import { useEffect, useState } from 'react';
import { Dices, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import {
  SkyfallExecutionIcon,
  SkyfallFeatureCard,
  type InspectedWizardCard,
} from '@/components/shared/SkyfallFeatureCard';
import { CORE_SKILLS } from '@/data/skills';
import { dataRegistry } from '@/data/registry';
import { rulesApi } from '@/services';
import type {
  AttributeGenerationMethod,
  AttributeKey,
  CreationWizardState,
  SkillId,
  SpellDefinition,
} from '@/types';
import {
  ATTRIBUTE_KEYS,
  ATTRIBUTE_LABELS,
  FIXED_ATTRIBUTE_VALUES,
} from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  fixedValidation?: { valid: boolean; reason?: string };
  intBonusAllowed?: number;
  onInspectCard?: (card: InspectedWizardCard | null) => void;
  inspectedCard?: InspectedWizardCard | null;
}

const DEFAULT_FIXED: Record<AttributeKey, number> = {
  FOR: 3,
  DES: 2,
  CON: 1,
  INT: 1,
  SAB: 0,
  CAR: -1,
};

export function AttributesStep({
  state,
  onChange,
  fixedValidation = { valid: true },
  intBonusAllowed = 0,
  onInspectCard,
  inspectedCard,
}: Props) {
  const [pool, setPool] = useState<number[]>([...FIXED_ATTRIBUTE_VALUES]);
  const [rawRollTotals, setRawRollTotals] = useState<number[] | null>(null);
  const [swapFirst, setSwapFirst] = useState<AttributeKey | null>(null);
  const [rolling, setRolling] = useState(false);
  const [rollError, setRollError] = useState<string | null>(null);

  const intSkills = state.intBonusSkillChoices ?? [];
  const intTricks = state.intBonusTrickChoices ?? [];
  const intUsed = intSkills.length + intTricks.length;
  const tricksCatalog = dataRegistry.getSpells('truque');

  useEffect(() => {
    if (intBonusAllowed <= 0) {
      onInspectCard?.(null);
    }
  }, [intBonusAllowed, onInspectCard]);

  const switchMethod = async (method: AttributeGenerationMethod) => {
    setRawRollTotals(null);
    setSwapFirst(null);
    setRollError(null);
    if (method === 'fixed') {
      setPool([...FIXED_ATTRIBUTE_VALUES]);
      onChange({
        attributeMethod: method,
        baseAttributes: { ...DEFAULT_FIXED, CON: 2 },
        fixedBonusAttribute: 'CON',
      });
      return;
    }

    setRolling(true);
    try {
      const rolled = await rulesApi.rollAttributePool(method);
      setPool(rolled.modifiers);
      setRawRollTotals(rolled.rawTotals);
      const assigned = ATTRIBUTE_KEYS.reduce((acc, key, idx) => {
        acc[key] = rolled.modifiers[idx] ?? 0;
        return acc;
      }, {} as Record<AttributeKey, number>);
      onChange({
        attributeMethod: method,
        baseAttributes: assigned,
        fixedBonusAttribute: undefined,
      });
    } catch (err) {
      setRollError(
        err instanceof Error
          ? err.message
          : 'Erro ao rolar atributos no backend.'
      );
    } finally {
      setRolling(false);
    }
  };

  const handleReroll = async () => {
    if (state.attributeMethod === 'fixed') return;
    setRolling(true);
    setRollError(null);
    try {
      const rolled = await rulesApi.rollAttributePool(state.attributeMethod);
      setPool(rolled.modifiers);
      setRawRollTotals(rolled.rawTotals);
      const assigned = ATTRIBUTE_KEYS.reduce((acc, key, idx) => {
        acc[key] = rolled.modifiers[idx] ?? 0;
        return acc;
      }, {} as Record<AttributeKey, number>);
      onChange({ baseAttributes: assigned });
    } catch (err) {
      setRollError(
        err instanceof Error
          ? err.message
          : 'Erro ao rerrolar atributos no backend.'
      );
    } finally {
      setRolling(false);
    }
  };

  const swapAttributes = (a: AttributeKey, b: AttributeKey) => {
    if (a === b) return;
    const next = { ...state.baseAttributes };
    const tmp = next[a];
    next[a] = next[b];
    next[b] = tmp;
    let nextBonus = state.fixedBonusAttribute;
    if (nextBonus === a) nextBonus = b;
    else if (nextBonus === b) nextBonus = a;
    onChange({ baseAttributes: next, fixedBonusAttribute: nextBonus });
  };

  const applyFixedBonus = (targetAttr: AttributeKey) => {
    const stripped = { ...state.baseAttributes };
    if (state.fixedBonusAttribute) {
      stripped[state.fixedBonusAttribute] -= 1;
    }
    if (stripped[targetAttr] >= 3) return;
    stripped[targetAttr] += 1;
    onChange({ baseAttributes: stripped, fixedBonusAttribute: targetAttr });
  };

  const toggleIntSkill = (skillId: SkillId) => {
    if (intSkills.includes(skillId)) {
      onChange({ intBonusSkillChoices: intSkills.filter((s) => s !== skillId) });
    } else if (intUsed < intBonusAllowed) {
      onChange({ intBonusSkillChoices: [...intSkills, skillId] });
    }
  };

  const toggleIntTrick = (trick: SpellDefinition) => {
    onInspectCard?.({ kind: 'spell', spell: trick });
    if (intTricks.includes(trick.id)) {
      onChange({ intBonusTrickChoices: intTricks.filter((t) => t !== trick.id) });
    } else if (intUsed < intBonusAllowed) {
      onChange({ intBonusTrickChoices: [...intTricks, trick.id] });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">4. Atributos Iniciais</h2>
        <p className="text-sm text-muted mt-1">
          Escolha um dos 3 métodos oficiais do Livro Básico (p. 153–154). Clique em dois atributos
          para trocá-los de posição rapidamente.
        </p>
      </div>

      {/* Seletor de Método */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(
          [
            ['fixed', 'Valores Fixos (Recomendado)', '+3, +2, +1, +1, 0, -1 e +1 livre (máx. +3)'],
            ['rolled', 'Convencional (4d6)', '6× 4d6 descarta menor, soma mín. +6, aloca livre'],
            ['in_order', 'Em Ordem (Arriscado)', '6× 4d6 em ordem, soma mín. +4, permuta 2 no fim'],
          ] as const
        ).map(([method, title, desc]) => (
          <button
            key={method}
            type="button"
            disabled={rolling}
            onClick={() => void switchMethod(method)}
            className={`text-left rounded-lg border p-3.5 transition cursor-pointer disabled:opacity-60 ${
              state.attributeMethod === method
                ? 'border-accent bg-primary/25 ring-1 ring-accent'
                : 'border-border bg-surface-elevated hover:border-accent/50'
            }`}
          >
            <div className="font-semibold text-sm">{title}</div>
            <div className="text-xs text-muted mt-1">{desc}</div>
          </button>
        ))}
      </div>

      {rollError && (
        <p className="text-xs skyfall-alert-danger rounded-md px-3 py-2">
          {rollError}
        </p>
      )}

      {/* Controles de rolagem */}
      {state.attributeMethod !== 'fixed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-elevated p-3">
          <div className="text-xs text-muted">
            {rawRollTotals ? (
              <span>
                Rolagens 4d6kh3: <strong>{rawRollTotals.join(', ')}</strong> → Modificadores:{' '}
                <strong className="text-accent">
                  {pool.map((v) => (v >= 0 ? `+${v}` : v)).join(', ')}
                </strong>
              </span>
            ) : (
              <span>Clique em rolar para gerar seus 6 atributos.</span>
            )}
          </div>
          <button
            type="button"
            disabled={rolling}
            onClick={() => void handleReroll()}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-xs font-semibold hover:brightness-110 cursor-pointer disabled:opacity-60"
          >
            {rolling ? (
              <Loader2 className="w-4 h-4 animate-spin text-plum-ribbon" />
            ) : (
              <Dices className="w-4 h-4 text-plum-ribbon" />
            )}
            Rolar 4d6 novamente
          </button>
        </div>
      )}

      {/* Grid dos 6 Atributos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {ATTRIBUTE_KEYS.map((attr) => {
          const val = state.baseAttributes[attr];
          const isSwapSelected = swapFirst === attr;
          const isBonusAttr =
            state.attributeMethod === 'fixed' && state.fixedBonusAttribute === attr;
          const baseWithoutBonus = isBonusAttr ? val - 1 : val;

          return (
            <div
              key={attr}
              className={`rounded-lg border p-3 text-center space-y-2 transition ${
                isSwapSelected
                  ? 'border-accent bg-accent/15 ring-2 ring-accent'
                  : 'border-border bg-surface-elevated'
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wider text-muted">
                {attr}
              </div>
              <div className="text-3xl font-display font-bold text-accent">
                {val >= 0 ? `+${val}` : val}
              </div>
              <div className="text-[11px] text-muted">{ATTRIBUTE_LABELS[attr]}</div>

              <button
                type="button"
                onClick={() => {
                  if (!swapFirst) setSwapFirst(attr);
                  else {
                    swapAttributes(swapFirst, attr);
                    setSwapFirst(null);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-1 rounded border border-border bg-surface py-1 text-[11px] hover:border-accent cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                {isSwapSelected ? 'Cancelar' : swapFirst ? `Trocar c/ ${swapFirst}` : 'Trocar'}
              </button>

              {state.attributeMethod === 'fixed' && (
                <button
                  type="button"
                  disabled={baseWithoutBonus >= 3}
                  onClick={() => applyFixedBonus(attr)}
                  className={`w-full rounded py-1 text-[11px] font-semibold transition ${
                    isBonusAttr
                      ? 'bg-accent text-accent-foreground'
                      : baseWithoutBonus >= 3
                        ? 'bg-surface/40 text-muted/40 cursor-not-allowed'
                        : 'bg-surface border border-border text-muted hover:text-accent hover:border-accent cursor-pointer'
                  }`}
                >
                  {isBonusAttr ? '+1 Aplicado' : 'Aplicar +1'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!fixedValidation.valid && (
        <p className="text-xs skyfall-alert-danger rounded-md px-3 py-2">
          {fixedValidation.reason}
        </p>
      )}

      {/* Bônus de INT (>= +2) */}
      {intBonusAllowed > 0 && (
        <div className="rounded-lg border border-accent/40 bg-accent/5 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-accent font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>
                Bônus de Inteligência (+{state.baseAttributes.INT}): escolha até {intBonusAllowed}{' '}
                Perícia(s) ou Truque(s) Mágico(s)
              </span>
            </div>
            <span className="text-xs font-bold">
              {intUsed}/{intBonusAllowed}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted font-semibold">Perícias extras:</p>
            <div className="flex flex-wrap gap-1.5">
              {CORE_SKILLS.map((sk) => {
                const checked = intSkills.includes(sk.id);
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => toggleIntSkill(sk.id)}
                    className={`px-2.5 py-1 rounded border text-xs cursor-pointer ${
                      checked
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface border-border text-muted hover:text-foreground'
                    }`}
                  >
                    {sk.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted font-semibold">
              Ou Truques Mágicos extras:{' '}
              <span className="font-normal">
                (clique para selecionar e visualizar o card do truque)
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tricksCatalog.map((tr) => {
                const checked = intTricks.includes(tr.id);
                const isInspected =
                  inspectedCard?.kind === 'spell' && inspectedCard.spell.id === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => toggleIntTrick(tr)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs cursor-pointer transition ${
                      checked
                        ? 'bg-primary text-primary-foreground border-accent'
                        : isInspected
                          ? 'bg-surface border-accent text-foreground ring-1 ring-accent/60'
                          : 'bg-surface border-border text-muted hover:text-foreground hover:border-accent/50'
                    }`}
                  >
                    <SkyfallExecutionIcon execution={tr.execution} className="w-3.5 h-3" />
                    <span>{tr.name}</span>
                  </button>
                );
              })}
            </div>

            {inspectedCard?.kind === 'spell' && (
              <div className="lg:hidden pt-2">
                <SkyfallFeatureCard card={inspectedCard} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

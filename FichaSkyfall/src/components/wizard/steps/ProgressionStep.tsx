import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { rulesApi } from '@/services';
import {
  SkyfallFeatureCard,
  type InspectedWizardCard,
} from '@/components/shared/SkyfallFeatureCard';
import type {
  AttributeKey,
  CampaignRestrictions,
  ClassId,
  CreationWizardState,
  OccultistTraditionId,
  SpellcastingAttributeKey,
  WizardLevelUpDraft,
  WizardProgressionLevelEvaluation,
} from '@/types';
import { ATTRIBUTE_KEYS, MAX_ATTRIBUTE_VALUE } from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  progressionLevels?: WizardProgressionLevelEvaluation[];
  restrictions?: CampaignRestrictions;
  onInspectCard?: (card: InspectedWizardCard) => void;
  inspectedCard?: InspectedWizardCard | null;
}

export function ProgressionStep({
  state,
  onChange,
  progressionLevels,
  restrictions,
  onInspectCard,
  inspectedCard,
}: Props) {
  const targetLevel = Math.max(2, Math.min(12, state.targetLevel ?? 2));
  const totalExtraLevels = targetLevel - 1;
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (activeIdx >= totalExtraLevels) {
      setActiveIdx(Math.max(0, totalExtraLevels - 1));
    }
  }, [activeIdx, totalExtraLevels]);

  const initialClassId: ClassId = state.classId ?? 'combatente';
  const levels = progressionLevels ?? [];
  const activeEval = levels[activeIdx];

  const updateSelectionAt = (
    idx: number,
    updater: (current: WizardLevelUpDraft) => WizardLevelUpDraft
  ) => {
    const existing = state.levelUpSelections ?? [];
    const nextList: WizardLevelUpDraft[] = [];
    for (let i = 0; i < totalExtraLevels; i += 1) {
      const base: WizardLevelUpDraft =
        existing[i] ?? (i === 0 ? { classId: initialClassId } : {});
      nextList.push(i === idx ? updater(base) : base);
    }
    onChange({ levelUpSelections: nextList });
  };

  if (!activeEval) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Carregando progressão de níveis no servidor de regras...
      </div>
    );
  }

  const {
    characterLevel,
    selection: evaluatedSelection,
    requirements: reqs,
    eligibleTalents,
    availablePaths,
    existingPathIds,
    existingSpellIds,
    existingTrickIds,
    baseAttributesBeforeLevel,
    effectiveConBeforeLevel,
    issues,
  } = activeEval;

  const selection: WizardLevelUpDraft = {
    ...evaluatedSelection,
    ...(state.levelUpSelections?.[activeIdx] ?? {}),
  };

  const classes = dataRegistry.getClasses(restrictions);
  const blockedPaths = new Set(restrictions?.blockedPathIds ?? []);
  const filteredPaths = availablePaths.filter((p) => !blockedPaths.has(p.id));
  const selectedClassId =
    selection.classId ?? (characterLevel === 2 ? initialClassId : undefined);
  const clsDef = selectedClassId
    ? dataRegistry.getClassById(selectedClassId)
    : undefined;
  const allowMulticlass = reqs.canMulticlass;
  const pendingLevels = levels.filter((l) => !l.valid);

  const isAttrTalent = Boolean(
    selection.chosenTalentId?.includes('aumento-atributo')
  );
  const advancedMode: 'advance' | 'second_path' = selection.advancedPathId
    ? 'advance'
    : selection.chosenPathId && !reqs.needsPathSelection
      ? 'second_path'
      : 'advance';

  const firstUpgradeableAttr =
    ATTRIBUTE_KEYS.find((a) => baseAttributesBeforeLevel[a] < MAX_ATTRIBUTE_VALUE) ??
    'CON';

  const selectedSpells = selection.learnedSpellIds ?? [];
  const selectedTricks = selection.learnedTrickIds ?? [];

  const allTricks = dataRegistry
    .getSpells('truque', restrictions)
    .filter((s) => !existingTrickIds.includes(s.id));

  const availableSpells = dataRegistry
    .getSpells(undefined, restrictions)
    .filter(
      (s) =>
        s.layer !== 'truque' &&
        !existingSpellIds.includes(s.id) &&
        (reqs.maxSpellLayerAvailable === 'profunda' ||
          (reqs.maxSpellLayerAvailable === 'rasa' && s.layer !== 'profunda') ||
          s.layer === 'superficial')
    );

  const completedCount = levels.filter((l) => l.valid).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <ArrowUpCircle className="w-6 h-6 text-accent shrink-0" />
            Progressão (Níveis 2 a {targetLevel})
          </h2>
          <p className="text-sm text-muted mt-1">
            Configure as escolhas oficiais de cada nível adicional antes de finalizar a ficha.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-surface-elevated border border-border">
          Níveis prontos: <strong className="text-accent">{completedCount}/{levels.length}</strong>
        </span>
      </div>

      {pendingLevels.length > 0 && (
        <div className="rounded-lg skyfall-alert-warning px-3.5 py-2.5 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Preencha todas as opções até o <strong>Nível {targetLevel}</strong> para
            prosseguir. Pendentes:{' '}
            <strong>
              {pendingLevels.map((l) => `Nível ${l.characterLevel}`).join(', ')}
            </strong>
            .
          </span>
        </div>
      )}

      {/* Abas por nível */}
      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Níveis adicionais da personagem"
      >
        {levels.map((lvlEval, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={lvlEval.characterLevel}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveIdx(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition cursor-pointer ${
                isCurrent
                  ? 'bg-primary text-primary-foreground border-accent shadow-xs'
                  : lvlEval.valid
                    ? 'bg-primary/15 text-primary dark:text-accent border-primary/40 dark:border-accent/40'
                    : 'bg-surface-elevated text-foreground border-border hover:border-accent/60'
              }`}
            >
              <span>Nível {lvlEval.characterLevel}</span>
              {lvlEval.valid ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
              )}
            </button>
          );
        })}
      </div>

      {/* Corpo do nível ativo */}
      <div className="rounded-lg border border-border bg-surface-elevated/60 p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-accent">
              Configuração do Nível {characterLevel}
            </h3>
            <p className="text-xs text-muted">
              +3 Pontos de Ênfase · Novo Dado de Vida ·{' '}
              {clsDef
                ? `${clsDef.name} (Nv. ${reqs.nextClassLevel} na classe)`
                : 'Escolha a classe deste nível'}
            </p>
          </div>
          {!activeEval.valid && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
              Pendências neste nível
            </span>
          )}
        </div>

        {issues.length > 0 && (
          <div className="rounded-md skyfall-alert-warning px-3.5 py-2.5 text-xs space-y-1">
            {issues.map((issue) => (
              <p key={`${issue.field}-${issue.code}`} className="flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{issue.message}</span>
              </p>
            ))}
          </div>
        )}

        {/* 1. Classe deste nível */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
            Classe deste Nível{' '}
            {allowMulticlass
              ? '(Multiclasse liberada)'
              : '(Multiclasse libera no nv. 3)'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {classes.map((cls) => {
              const disabled = !allowMulticlass && cls.id !== initialClassId;
              const active = selectedClassId === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() => {
                    if (selection.classId === cls.id) return;
                    updateSelectionAt(activeIdx, (prev) => ({
                      classId: cls.id,
                      hpGainMethod: prev.hpGainMethod,
                      hpRollValue:
                        prev.hpGainMethod === 'roll'
                          ? Math.min(prev.hpRollValue ?? cls.hpPerLevelFixed, cls.hitDie)
                          : undefined,
                      occultistTradition:
                        cls.id === 'ocultista' ? 'foco' : undefined,
                      spellcastingAttribute:
                        cls.id === 'ocultista' ? 'INT' : undefined,
                    }));
                  }}
                  className={`rounded-md border p-3 text-left transition ${
                    active
                      ? 'border-accent bg-primary/25 ring-1 ring-accent'
                      : disabled
                        ? 'opacity-40 border-border cursor-not-allowed'
                        : 'border-border bg-surface hover:border-accent/50 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display font-bold text-sm">{cls.name}</span>
                    {active && <Check className="w-4 h-4 text-accent" />}
                  </div>
                  <div className="text-[11px] text-muted mt-0.5">
                    DV 1d{cls.hitDie} (fixo +{cls.hpPerLevelFixed})
                  </div>
                </button>
              );
            })}
          </div>
          {reqs.isFirstLevelInMulticlass && clsDef && (
            <p className="text-xs text-accent bg-accent/10 border border-accent/30 rounded p-2.5">
              <strong>Benefício de 1º Nível (Multiclasse):</strong>{' '}
              {clsDef.multiclassFirstLevelBenefit}
            </p>
          )}
        </div>

        {/* 2. Pontos de Vida */}
        {clsDef && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Pontos de Vida (+ CON{' '}
              {effectiveConBeforeLevel >= 0
                ? `+${effectiveConBeforeLevel}`
                : effectiveConBeforeLevel}
              )
            </h4>
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                aria-pressed={selection.hpGainMethod === 'fixed'}
                onClick={() =>
                  updateSelectionAt(activeIdx, (prev) => ({
                    ...prev,
                    hpGainMethod: 'fixed',
                    hpRollValue: undefined,
                  }))
                }
                className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                  selection.hpGainMethod === 'fixed'
                    ? 'bg-primary text-primary-foreground border-accent'
                    : 'bg-surface border-border hover:border-accent/50'
                }`}
              >
                Valor Fixo (+{clsDef.hpPerLevelFixed})
              </button>
              <button
                type="button"
                aria-pressed={selection.hpGainMethod === 'roll'}
                onClick={async () => {
                  let rolled = clsDef.hpPerLevelFixed;
                  try {
                    const roll = await rulesApi.rollDice({
                      label: `PV Nível ${characterLevel} (1d${clsDef.hitDie})`,
                      kind: 'custom',
                      modifier: 0,
                      diceCount: 1,
                      diceSides: clsDef.hitDie,
                    });
                    rolled = roll.chosenRoll;
                  } catch {
                    rolled = clsDef.hpPerLevelFixed;
                  }
                  updateSelectionAt(activeIdx, (prev) => ({
                    ...prev,
                    hpGainMethod: 'roll',
                    hpRollValue: rolled,
                  }));
                }}
                className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                  selection.hpGainMethod === 'roll'
                    ? 'bg-primary text-primary-foreground border-accent'
                    : 'bg-surface border-border hover:border-accent/50'
                }`}
              >
                Rolar 1d{clsDef.hitDie}
              </button>
              {selection.hpGainMethod === 'roll' && (
                <input
                  type="number"
                  aria-label={`Valor rolado de PV no nível ${characterLevel}`}
                  min={1}
                  max={clsDef.hitDie}
                  value={selection.hpRollValue ?? clsDef.hpPerLevelFixed}
                  onChange={(e) =>
                    updateSelectionAt(activeIdx, (prev) => ({
                      ...prev,
                      hpGainMethod: 'roll',
                      hpRollValue: Number(e.target.value) || 1,
                    }))
                  }
                  className="w-16 rounded border border-border bg-surface px-2 py-1 text-center font-bold text-xs"
                />
              )}
            </div>
          </div>
        )}

        {/* 3. Setup de Ocultista em Multiclasse */}
        {reqs.needsOccultistSetup && (
          <div className="rounded-lg border border-accent/40 bg-surface p-3.5 space-y-3">
            <h4 className="text-xs font-semibold uppercase text-accent">
              Configuração de Ocultista (1º Nível em Multiclasse)
            </h4>
            <div className="flex flex-wrap gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-muted block">Atributo-Chave</span>
                <select
                  value={selection.spellcastingAttribute ?? ''}
                  onChange={(e) =>
                    updateSelectionAt(activeIdx, (prev) => ({
                      ...prev,
                      spellcastingAttribute: (e.target.value || undefined) as
                        | SpellcastingAttributeKey
                        | undefined,
                    }))
                  }
                  className="rounded border border-border bg-surface-elevated px-2.5 py-1.5"
                >
                  <option value="">Selecione...</option>
                  <option value="INT">INT</option>
                  <option value="SAB">SAB</option>
                  <option value="CAR">CAR</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-muted block">Tradição Ocultista</span>
                <select
                  value={selection.occultistTradition ?? ''}
                  onChange={(e) =>
                    updateSelectionAt(activeIdx, (prev) => ({
                      ...prev,
                      occultistTradition: (e.target.value || undefined) as
                        | OccultistTraditionId
                        | undefined,
                      learnedSpellIds: [],
                    }))
                  }
                  className="rounded border border-border bg-surface-elevated px-2.5 py-1.5"
                >
                  <option value="">Selecione...</option>
                  <option value="foco">Tradição do Foco</option>
                  <option value="inata">Tradição Inata</option>
                  <option value="invocacao">Tradição da Invocação</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {/* 4. Escolha de Trilha (Nv. 2) */}
        {reqs.needsPathSelection && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Escolha sua Trilha (Obrigatória — {filteredPaths.length} disponíveis)
            </h4>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1"
              aria-label={`Trilhas para o nível ${characterLevel}`}
            >
              {filteredPaths.map((p) => {
                const active = selection.chosenPathId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      const fullPath = dataRegistry.getPathById(p.id);
                      if (fullPath) onInspectCard?.({ kind: 'path', path: fullPath });
                      updateSelectionAt(activeIdx, (prev) => ({
                        ...prev,
                        chosenPathId: p.id,
                      }));
                    }}
                    className={`text-left rounded border p-2.5 text-xs transition cursor-pointer ${
                      active
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <strong className="text-sm">{p.name}</strong>
                      <span className="capitalize text-[10px] text-muted">
                        {p.category}
                      </span>
                    </div>
                    <p className="text-muted mt-1 line-clamp-2">{p.summary}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Nível 7: Trilha Avançada OU 2ª Trilha */}
        {reqs.needsAdvancedOrSecondPath && (
          <div className="space-y-3 rounded-lg border border-accent/40 bg-surface p-3.5">
            <h4 className="text-xs font-semibold uppercase text-accent">
              7º Nível de Classe — Trilha Avançada ou 2ª Trilha
            </h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={existingPathIds.length === 0}
                onClick={() => {
                  const fullPath = existingPathIds[0]
                    ? dataRegistry.getPathById(existingPathIds[0])
                    : undefined;
                  if (fullPath) onInspectCard?.({ kind: 'path', path: fullPath });
                  updateSelectionAt(activeIdx, (prev) => ({
                    ...prev,
                    advancedPathId: existingPathIds[0],
                    heroiAvancadoAttribute:
                      prev.heroiAvancadoAttribute ?? firstUpgradeableAttr,
                    chosenPathId: undefined,
                  }));
                }}
                className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer disabled:opacity-40 ${
                  advancedMode === 'advance' && selection.advancedPathId
                    ? 'bg-primary text-primary-foreground border-accent'
                    : 'bg-surface-elevated border-border hover:border-accent/50'
                }`}
              >
                Aprofundar Trilha Atual (+1 Atributo)
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectionAt(activeIdx, (prev) => ({
                    ...prev,
                    advancedPathId: undefined,
                    heroiAvancadoAttribute: undefined,
                  }))
                }
                className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                  advancedMode === 'second_path'
                    ? 'bg-primary text-primary-foreground border-accent'
                    : 'bg-surface-elevated border-border hover:border-accent/50'
                }`}
              >
                Escolher 2ª Trilha (Multitrilha)
              </button>
            </div>

            {selection.advancedPathId ? (
              <label className="text-xs flex flex-wrap items-center gap-2">
                <span>Herói Avançado (+1 em um atributo, máx. +{MAX_ATTRIBUTE_VALUE}):</span>
                <select
                  value={selection.heroiAvancadoAttribute ?? ''}
                  onChange={(e) =>
                    updateSelectionAt(activeIdx, (prev) => ({
                      ...prev,
                      heroiAvancadoAttribute: (e.target.value || undefined) as
                        | AttributeKey
                        | undefined,
                    }))
                  }
                  className="rounded border border-border bg-surface-elevated px-2 py-1 font-bold"
                >
                  <option value="">Selecione...</option>
                  {ATTRIBUTE_KEYS.map((a) => (
                    <option
                      key={a}
                      value={a}
                      disabled={baseAttributesBeforeLevel[a] >= MAX_ATTRIBUTE_VALUE}
                    >
                      {a} ({baseAttributesBeforeLevel[a] >= 0 ? `+${baseAttributesBeforeLevel[a]}` : baseAttributesBeforeLevel[a]})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <select
                aria-label={`Selecionar 2ª Trilha no nível ${characterLevel}`}
                value={selection.chosenPathId ?? ''}
                onChange={(e) => {
                  const chosenId = e.target.value || undefined;
                  if (chosenId) {
                    const fullPath = dataRegistry.getPathById(chosenId);
                    if (fullPath) onInspectCard?.({ kind: 'path', path: fullPath });
                  }
                  updateSelectionAt(activeIdx, (prev) => ({
                    ...prev,
                    advancedPathId: undefined,
                    heroiAvancadoAttribute: undefined,
                    chosenPathId: chosenId,
                  }));
                }}
                className="w-full rounded border border-border bg-surface-elevated px-2.5 py-2 text-xs"
              >
                <option value="">Selecione a 2ª Trilha...</option>
                {filteredPaths
                  .filter((p) => !existingPathIds.includes(p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category})
                    </option>
                  ))}
              </select>
            )}
          </div>
        )}

        {/* 6. Talento Adquirido / Talento Expandido */}
        {reqs.needsTalentSelection && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
              {reqs.grantsExpandedTalent
                ? 'Talento Expandido (2º nível em Multiclasse)'
                : 'Talento Adquirido'}
            </h4>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1"
              aria-label={`Talentos para o nível ${characterLevel}`}
            >
              {eligibleTalents.map((t) => {
                const active = selection.chosenTalentId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onInspectCard?.({ kind: 'talent', talent: t });
                      updateSelectionAt(activeIdx, (prev) => ({
                        ...prev,
                        chosenTalentId: t.id,
                        talentAttributeIncrease: t.id.includes('aumento-atributo')
                          ? (prev.talentAttributeIncrease ?? firstUpgradeableAttr)
                          : undefined,
                      }));
                    }}
                    className={`text-left rounded border p-2.5 text-xs transition cursor-pointer ${
                      active
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <strong>{t.name}</strong>
                      {active && <Check className="w-3.5 h-3.5 text-accent" />}
                    </div>
                    <p className="text-muted mt-0.5 line-clamp-2">{t.description}</p>
                  </button>
                );
              })}
            </div>
            {isAttrTalent && (
              <label className="text-xs flex flex-wrap items-center gap-2 pt-1">
                <span>Escolha o atributo para +1 (máx. +{MAX_ATTRIBUTE_VALUE}):</span>
                <select
                  value={selection.talentAttributeIncrease ?? ''}
                  onChange={(e) =>
                    updateSelectionAt(activeIdx, (prev) => ({
                      ...prev,
                      talentAttributeIncrease: (e.target.value || undefined) as
                        | AttributeKey
                        | undefined,
                    }))
                  }
                  className="rounded border border-border bg-surface px-2 py-1 font-bold"
                >
                  <option value="">Selecione...</option>
                  {ATTRIBUTE_KEYS.map((a) => (
                    <option
                      key={a}
                      value={a}
                      disabled={baseAttributesBeforeLevel[a] >= MAX_ATTRIBUTE_VALUE}
                    >
                      {a} ({baseAttributesBeforeLevel[a] >= 0 ? `+${baseAttributesBeforeLevel[a]}` : baseAttributesBeforeLevel[a]})
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}

        {/* 7. Novos Truques Mágicos */}
        {reqs.newTricksCount > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Novos Truques Mágicos ({selectedTricks.length}/{reqs.newTricksCount})
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto pr-1">
              {allTricks.map((t) => {
                const picked = selectedTricks.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => {
                      onInspectCard?.({ kind: 'spell', spell: t });
                      updateSelectionAt(activeIdx, (prev) => {
                        const curr = prev.learnedTrickIds ?? [];
                        const next = picked
                          ? curr.filter((id) => id !== t.id)
                          : curr.length < reqs.newTricksCount
                            ? [...curr, t.id]
                            : curr;
                        return { ...prev, learnedTrickIds: next };
                      });
                    }}
                    className={`text-left rounded border p-2 text-xs cursor-pointer ${
                      picked
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="font-semibold truncate">{t.name}</div>
                    <div className="text-[10px] text-muted capitalize">{t.type}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 8. Novas Magias de Ocultista */}
        {reqs.newSpellsCount > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Novas Magias ({selectedSpells.length}/{reqs.newSpellsCount} — até Camada{' '}
              {reqs.maxSpellLayerAvailable})
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {availableSpells.map((s) => {
                const picked = selectedSpells.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => {
                      onInspectCard?.({ kind: 'spell', spell: s });
                      updateSelectionAt(activeIdx, (prev) => {
                        const curr = prev.learnedSpellIds ?? [];
                        const next = picked
                          ? curr.filter((id) => id !== s.id)
                          : curr.length < reqs.newSpellsCount
                            ? [...curr, s.id]
                            : curr;
                        return { ...prev, learnedSpellIds: next };
                      });
                    }}
                    className={`text-left rounded border p-2 text-xs cursor-pointer ${
                      picked
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="font-semibold truncate">{s.name}</div>
                    <div className="text-[10px] text-muted capitalize">
                      {s.layer} · {s.epCost} PE
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navegação rápida entre os níveis adicionais */}
        {levels.length > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-border/70">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded border border-border bg-surface px-3 py-1.5 text-xs font-semibold disabled:opacity-40 hover:border-accent cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Nível {Math.max(2, characterLevel - 1)}
            </button>
            <span className="text-[11px] text-muted">
              Nível {characterLevel} de {targetLevel}
            </span>
            <button
              type="button"
              disabled={activeIdx >= levels.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(levels.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded border border-border bg-surface px-3 py-1.5 text-xs font-semibold disabled:opacity-40 hover:border-accent cursor-pointer"
            >
              Nível {Math.min(targetLevel, characterLevel + 1)}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {/* Preview inline do card em telas menores (no desktop aparece na barra lateral) */}
        {inspectedCard && (
          <div className="lg:hidden pt-2">
            <SkyfallFeatureCard card={inspectedCard} />
          </div>
        )}
      </div>
    </div>
  );
}

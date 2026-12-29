import { useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Dices,
  Flame,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildEffectSpecFromAbility,
  buildEffectSpecFromSpell,
  buildEffectSpecFromTalent,
  buildOtherCombatActions,
  collectCharacterAbilities,
  computeEffectiveActivationCost,
  CORE_SKILLS,
  dataRegistry,
  findActiveEffectBySourceId,
  getAbilityUsesState,
  getAvailableEp,
  getMissingRequiredActiveEffect,
  hasUnlockedEnhancements,
  resolveCombinedRollForSheet,
  resolveInstantAttackForSheet,
  resolveRollEffectsForSheet,
  resolveSpellcastingOrHighestMentalAttribute,
  resolveTalentExecution,
  setAbilityUsesSpentOnSheet,
  STANDARD_APTITUDES,
  summarizeActiveEffectBadges,
  type CatalogActiveEffectSpec,
  type RollQueryContext,
} from '@/data';
import {
  EXECUTION_LABELS,
  SkyfallExecutionIcon,
} from '@/components/shared/SkyfallFeatureCard';
import {
  ActionExecutionFilterBar,
  type ActionExecutionFilterValue,
} from './ActionExecutionFilterBar';
import { useDiceStore } from '@/store/useDiceStore';
import {
  resolveUnlockedExpansionPacks,
  useEntitlementsStore,
} from '@/store/useEntitlementsStore';
import type {
  ActionExecution,
  AttributeKey,
  ContentPackId,
  DiceRollSpec,
  EquipmentItemDefinition,
  InventoryItem,
  ProficiencyRank,
  SkillId,
  SkyfallSheet,
} from '@/types';
import { ATTRIBUTE_KEYS, DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onUpdate: (next: SkyfallSheet) => void;
  onActivateSpec?: (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean }
  ) => { ok: boolean; error?: string; pendingSelection?: boolean };
  onDeactivateEffect?: (idOrSourceId: string) => void;
  onConsumeEffects?: (effectIds: string[]) => void;
  onConsumeBonusDamage?: (effectIds: string[]) => void;
  onOpenActiveEffects?: (tab?: 'active' | 'add' | 'custom') => void;
}

type TabKey = 'skills' | 'abilities' | 'spells' | 'inventory' | 'drama';

const RANK_CYCLE: Record<ProficiencyRank, ProficiencyRank> = {
  none: 'proficient',
  proficient: 'expert',
  expert: 'none',
};

function adjustDamageFormulaByDelta(formula: string, delta: number): string {
  if (delta === 0) return formula;
  const trimmed = formula.trim();
  const match = trimmed.match(/^(.*?)([+-]\s*\d+)$/);
  if (match) {
    const basePart = match[1]!.trim();
    const current = Number.parseInt(match[2]!.replace(/\s+/g, ''), 10);
    if (Number.isFinite(current)) {
      const next = current + delta;
      if (next === 0) return basePart;
      return `${basePart}${next > 0 ? `+${next}` : `${next}`}`;
    }
  }
  return `${trimmed}${delta > 0 ? `+${delta}` : `${delta}`}`;
}

export function SheetTabs({
  sheet,
  onUpdate,
  onActivateSpec,
  onDeactivateEffect,
  onConsumeEffects,
  onConsumeBonusDamage,
  onOpenActiveEffects,
}: Props) {
  const { roll, advantageMode } = useDiceStore();
  const ownedPacks = useEntitlementsStore((s) => s.ownedPacks);
  const devSimulateNormalUser = useEntitlementsStore(
    (s) => s.devSimulateNormalUser
  );
  const unlockedExpansions = resolveUnlockedExpansionPacks({
    ownedPacks,
    devSimulateNormalUser,
  });
  const allowedSheetPacks: ContentPackId[] = Array.from(
    new Set<ContentPackId>([
      'core',
      ...(sheet.enabledPacks ?? []),
      ...unlockedExpansions,
    ])
  );
  const [tab, setTab] = useState<TabKey>('skills');
  const [combatSubTab, setCombatSubTab] = useState<'attacks' | 'other_actions'>('attacks');
  const [showMovements, setShowMovements] = useState(false);
  const [combatActionFilter, setCombatActionFilter] =
    useState<ActionExecutionFilterValue>('all');
  const [abilityExecutionFilter, setAbilityExecutionFilter] =
    useState<ActionExecutionFilterValue>('all');
  const [spellExecutionFilter, setSpellExecutionFilter] =
    useState<ActionExecutionFilterValue>('all');
  const [rollAttrOverride, setRollAttrOverride] = useState<Partial<Record<SkillId, AttributeKey>>>({});
  const [attackAttrOverride, setAttackAttrOverride] = useState<Record<string, AttributeKey>>({});
  const [attackVariantOverride, setAttackVariantOverride] = useState<Record<string, string>>({});
  const [newAptitudeName, setNewAptitudeName] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [spellSearch, setSpellSearch] = useState('');
  const [showAddSpell, setShowAddSpell] = useState(false);

  const rollWithSheetEffects = (spec: DiceRollSpec, query: RollQueryContext) => {
    const combined = resolveCombinedRollForSheet(sheet, query, advantageMode);
    const mergedExtraDamage = [
      ...(spec.extraDamageDice ?? []),
      ...(query.isSpellAttack ? combined.spellExtraDamageDice : []),
    ];
    void roll({
      ...spec,
      advantage: combined.advantage,
      ...(combined.extraAdvantageDice > 0
        ? { extraAdvantageDice: combined.extraAdvantageDice }
        : {}),
      ...(combined.bonusDice.length > 0 ? { bonusDice: combined.bonusDice } : {}),
      ...(mergedExtraDamage.length > 0 ? { extraDamageDice: mergedExtraDamage } : {}),
      ...(combined.appliedEffectLabels.length > 0
        ? { appliedEffectLabels: combined.appliedEffectLabels }
        : {}),
    });
    if (combined.consumedEffectIds.length > 0) {
      onConsumeEffects?.(combined.consumedEffectIds);
    }
    if (combined.consumedBonusDamageEffectIds.length > 0) {
      onConsumeBonusDamage?.(combined.consumedBonusDamageEffectIds);
    }
  };

  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const background = dataRegistry.getBackgroundById(sheet.backgroundId);
  const talents = sheet.talentIds
    .map((id) => dataRegistry.getTalentById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const characterAbilities = collectCharacterAbilities(sheet);
  // Aba Ataques exibe apenas habilidades de ataque que causam dano (ex.: Sopro Dracônico, Frenesi Dracônico)
  const innateAttackSpecs = [
    ...characterAbilities
      .map(({ source, item }) => buildEffectSpecFromAbility(item, source))
      .filter((s): s is CatalogActiveEffectSpec => Boolean(s?.instantAttack?.damageFormula)),
    ...talents
      .map((t) => buildEffectSpecFromTalent(t))
      .filter((s): s is CatalogActiveEffectSpec => Boolean(s?.instantAttack?.damageFormula)),
  ].filter(
    (spec, idx, arr) => arr.findIndex((other) => other.sourceId === spec.sourceId) === idx
  );
  const totalAttacksCount = sheet.computed.attacks.length + innateAttackSpecs.length;
  const activeEffects = sheet.session.activeEffects ?? [];
  const availableEp = getAvailableEp(sheet);

  const hasActiveDisplacementEffect =
    activeEffects.some(
      (e) =>
        (e.displacementMultiplier && e.displacementMultiplier !== 1) ||
        e.bonuses.some((b) => b.target.type === 'Displacement')
    ) ||
    (sheet.appliedBonuses ?? []).some(
      (b) => b.source.type === 'active_effect' && b.target.type === 'Displacement'
    );
  const hasActiveRdEffect = (sheet.appliedBonuses ?? []).some(
    (b) => b.source.type === 'active_effect' && b.target.type === 'DamageReduction'
  );
  const hasActiveInitiativeEffect = (sheet.appliedBonuses ?? []).some(
    (b) => b.source.type === 'active_effect' && b.target.type === 'Initiative'
  );
  const displacementBreakdownText = (sheet.computed.displacementBreakdown ?? [])
    .map((b) => `${b.label} (${b.value >= 0 ? `+${b.value}` : b.value} m)`)
    .join(' · ');
  const specialMovementsEntries = Object.entries(
    sheet.computed.specialMovements ?? {}
  ).filter(([, val]) => typeof val === 'number' && val > 0);

  const cycleSkillRank = (skillId: SkillId) => {
    const current = sheet.computed.skills[skillId].rank;
    onUpdate({
      ...sheet,
      manualSkillRanks: {
        ...sheet.manualSkillRanks,
        [skillId]: RANK_CYCLE[current],
      },
    });
  };

  const addAptitude = () => {
    const trimmed = newAptitudeName.trim();
    if (!trimmed) return;
    onUpdate({
      ...sheet,
      aptitudes: [
        ...sheet.aptitudes,
        {
          id: crypto.randomUUID(),
          name: trimmed,
          rank: 'proficient',
          defaultAttribute: 'INT',
        },
      ],
    });
    setNewAptitudeName('');
  };

  const addInventoryFromCatalog = (def: EquipmentItemDefinition) => {
    const item: InventoryItem = {
      instanceId: crypto.randomUUID(),
      catalogId: def.id,
      name: def.name,
      category: def.category,
      quantity: 1,
      volume: def.volume,
      descriptors: [...def.descriptors],
      damage: def.damage,
      damageType: def.damageType,
      range: def.range,
      isRanged: def.isRanged,
      hands: def.hands,
      damageReduction: def.damageReduction,
      arcaneFragments: def.arcaneFragments,
      description: def.description,
    };
    onUpdate({ ...sheet, inventory: [...sheet.inventory, item] });
  };

  const toggleEquipItem = (item: InventoryItem) => {
    if (item.category === 'armadura_leve' || item.category === 'armadura_pesada') {
      onUpdate({
        ...sheet,
        equippedArmorId:
          sheet.equippedArmorId === item.instanceId ? undefined : item.instanceId,
      });
    } else if (item.category === 'escudo') {
      onUpdate({
        ...sheet,
        equippedShieldId:
          sheet.equippedShieldId === item.instanceId ? undefined : item.instanceId,
      });
    } else if (item.damage) {
      onUpdate({
        ...sheet,
        wieldedMainHandId:
          sheet.wieldedMainHandId === item.instanceId ? undefined : item.instanceId,
      });
    }
  };

  const removeInventoryItem = (instanceId: string) => {
    onUpdate({
      ...sheet,
      inventory: sheet.inventory.filter((i) => i.instanceId !== instanceId),
      equippedArmorId:
        sheet.equippedArmorId === instanceId ? undefined : sheet.equippedArmorId,
      equippedShieldId:
        sheet.equippedShieldId === instanceId ? undefined : sheet.equippedShieldId,
      wieldedMainHandId:
        sheet.wieldedMainHandId === instanceId ? undefined : sheet.wieldedMainHandId,
    });
  };

  const castSpell = (
    name: string,
    baseEpCost: number,
    ignoreArmorPenalty: boolean
  ) => {
    const penalty = ignoreArmorPenalty ? 0 : sheet.computed.armorArcanePenaltyEp;
    const totalCost = baseEpCost + penalty;
    if (totalCost > 0) {
      let remaining = totalCost;
      let tempEp = sheet.session.tempEp;
      if (tempEp > 0) {
        const used = Math.min(tempEp, remaining);
        tempEp -= used;
        remaining -= used;
      }
      onUpdate({
        ...sheet,
        session: {
          ...sheet.session,
          tempEp,
          currentEp: Math.max(0, sheet.session.currentEp - remaining),
        },
      });
    }
    const spellAttr = resolveSpellcastingOrHighestMentalAttribute(sheet);
    rollWithSheetEffects(
      {
        label: `Magia: ${name} (${totalCost} PE)`,
        kind: 'attack',
        modifier: sheet.computed.spellAttackBonus,
        attributeUsed: spellAttr,
      },
      { kind: 'attack', attribute: spellAttr, isSpellAttack: true }
    );
  };

  const knownSpells = [...sheet.trickIds, ...sheet.spellIds]
    .map((id) => dataRegistry.getSpellById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const otherCombatActions = buildOtherCombatActions(sheet);
  const combatActionCounts: Partial<Record<ActionExecution, number>> = {};
  for (const act of otherCombatActions) {
    for (const exec of act.executions) {
      combatActionCounts[exec] = (combatActionCounts[exec] ?? 0) + 1;
    }
  }
  const filteredCombatActions =
    combatActionFilter === 'all'
      ? otherCombatActions
      : otherCombatActions.filter((a) => a.executions.includes(combatActionFilter));

  const abilityExecutionCounts: Partial<Record<ActionExecution, number>> = {};
  for (const { item } of characterAbilities) {
    abilityExecutionCounts[item.execution] =
      (abilityExecutionCounts[item.execution] ?? 0) + 1;
  }
  const talentsWithExecution = talents.map((t) => ({
    talent: t,
    execution: resolveTalentExecution(t),
  }));
  for (const { execution } of talentsWithExecution) {
    abilityExecutionCounts[execution] =
      (abilityExecutionCounts[execution] ?? 0) + 1;
  }
  const totalAbilitiesAndTalents =
    characterAbilities.length + talentsWithExecution.length;
  const filteredCharacterAbilities =
    abilityExecutionFilter === 'all'
      ? characterAbilities
      : characterAbilities.filter(({ item }) => item.execution === abilityExecutionFilter);
  const filteredTalentsWithExecution =
    abilityExecutionFilter === 'all'
      ? talentsWithExecution
      : talentsWithExecution.filter(({ execution }) => execution === abilityExecutionFilter);

  const spellExecutionCounts: Partial<Record<ActionExecution, number>> = {};
  for (const spell of knownSpells) {
    spellExecutionCounts[spell.execution] =
      (spellExecutionCounts[spell.execution] ?? 0) + 1;
  }
  const filteredKnownSpells =
    spellExecutionFilter === 'all'
      ? knownSpells
      : knownSpells.filter((s) => s.execution === spellExecutionFilter);

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        {(
          [
            ['skills', 'Perícias & Combate', Swords],
            ['abilities', 'Habilidades & Talentos', Sparkles],
            ['spells', `Magias (${knownSpells.length})`, BookOpen],
            ['inventory', `Mochila (${sheet.inventory.length})`, Backpack],
            ['drama', 'Drama & Notas', Flame],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === key
                ? 'bg-primary text-primary-foreground border border-accent/60'
                : 'bg-surface border border-border text-muted hover:text-foreground'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ABA 1: PERÍCIAS & COMBATE */}
      {tab === 'skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Perícias */}
          <div className="lg:col-span-7 rounded-lg border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base">15 Perícias Oficiais (1.0)</h3>
              <span className="text-[11px] text-muted">
                Clique no grau (○/●/★) para alternar · Clique na perícia para rolar
              </span>
            </div>

            <div className="divide-y divide-border/60">
              {CORE_SKILLS.map((def) => {
                const sk = sheet.computed.skills[def.id];
                const chosenAttr = rollAttrOverride[def.id] ?? def.defaultAttribute;
                const profDelta =
                  sk.rank === 'expert'
                    ? sheet.computed.proficiencyBonus * 2
                    : sk.rank === 'proficient'
                      ? sheet.computed.proficiencyBonus
                      : 0;
                const rollMod =
                  sheet.computed.effectiveAttributes[chosenAttr] +
                  profDelta +
                  sk.otherBonus;
                const skillQuery: RollQueryContext = {
                  kind: 'test',
                  attribute: chosenAttr,
                  skillId: def.id,
                };
                const rollEffects = resolveRollEffectsForSheet(sheet, skillQuery);
                const hasAdv = rollEffects.effectAdvantage === 'advantage';
                const hasDisadv = rollEffects.effectAdvantage === 'disadvantage';
                const hasBonusDice = rollEffects.bonusDice.length > 0;
                const isAdaptavelSkill =
                  sheet.legacyId === 'elfe' &&
                  (sheet.legacySkillChoices ?? []).includes(def.id);
                const effectTitleParts = [
                  ...rollEffects.appliedEffectLabels,
                  ...(isAdaptavelSkill
                    ? ['Adaptável (Elfe): dado de Catarse rolado com vantagem (2d6kh1)']
                    : []),
                ];
                const effectTitle =
                  effectTitleParts.length > 0
                    ? effectTitleParts.join(' · ')
                    : undefined;
                const rollSkill = () =>
                  rollWithSheetEffects(
                    {
                      label: `${def.name} (${chosenAttr})`,
                      kind: 'test',
                      modifier: rollMod,
                      attributeUsed: chosenAttr,
                      ...(isAdaptavelSkill
                        ? {
                            catharsisAdvantage: true,
                            catharsisAdvantageLabel: 'Adaptável (Elfe)',
                          }
                        : {}),
                    },
                    skillQuery
                  );

                return (
                  <div
                    key={def.id}
                    className={`py-2 flex items-center justify-between gap-2 text-sm ${
                      hasAdv || hasBonusDice
                        ? 'bg-primary/5 dark:bg-primary/15 -mx-2 px-2 rounded'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => cycleSkillRank(def.id)}
                        title={`Grau atual: ${sk.rank}. Clique para alternar.`}
                        className={`w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer ${
                          sk.rank === 'expert'
                            ? 'bg-accent text-accent-foreground border-accent'
                            : sk.rank === 'proficient'
                              ? 'bg-primary text-primary-foreground border-accent/60'
                              : 'bg-surface-elevated text-muted border-border'
                        }`}
                      >
                        {sk.rank === 'expert' ? '★' : sk.rank === 'proficient' ? '●' : '○'}
                      </button>
                      <button
                        type="button"
                        onClick={rollSkill}
                        title={effectTitle}
                        className="truncate text-left font-medium hover:text-accent cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="truncate">{def.name}</span>
                        {hasAdv && (
                          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-700/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 dark:border-emerald-400/35 shrink-0">
                            Vantagem
                          </span>
                        )}
                        {hasDisadv && (
                          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/35 shrink-0">
                            Desvantagem
                          </span>
                        )}
                        {hasBonusDice && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-primary/15 dark:bg-accent/20 text-primary dark:text-accent border border-primary/30 dark:border-accent/35 shrink-0">
                            {rollEffects.bonusDice
                              .map((b) =>
                                b.formula.startsWith('+') || b.formula.startsWith('-')
                                  ? b.formula
                                  : `+${b.formula}`
                              )
                              .join(' ')}
                          </span>
                        )}
                        {isAdaptavelSkill && (
                          <span
                            title="Adaptável (Elfe): dado de Catarse com vantagem (2d6kh1) nesta perícia"
                            className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35 shrink-0"
                          >
                            <Flame className="w-2.5 h-2.5 shrink-0" />
                            Catarse 2d6
                          </span>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={chosenAttr}
                        onChange={(e) =>
                          setRollAttrOverride((prev) => ({
                            ...prev,
                            [def.id]: e.target.value as AttributeKey,
                          }))
                        }
                        aria-label={`Atributo para ${def.name}`}
                        className="rounded border border-border bg-surface-elevated px-1.5 py-0.5 text-[11px] text-muted"
                      >
                        {ATTRIBUTE_KEYS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={rollSkill}
                        title={effectTitle}
                        className={`w-12 rounded border py-0.5 text-center font-bold hover:border-accent cursor-pointer ${
                          hasAdv
                            ? 'border-emerald-600/60 dark:border-emerald-400/60 bg-emerald-700/10 dark:bg-emerald-400/15 text-emerald-800 dark:text-emerald-300'
                            : hasDisadv
                              ? 'border-danger/60 bg-danger/10 text-danger'
                              : 'border-border bg-surface-elevated text-accent'
                        }`}
                      >
                        {rollMod >= 0 ? `+${rollMod}` : rollMod}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Aptidões */}
            <div className="pt-3 border-t border-border space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                Aptidões ({sheet.aptitudes.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {sheet.aptitudes.map((apt) => (
                  <div
                    key={apt.id}
                    className="inline-flex items-center gap-1.5 rounded border border-border bg-surface-elevated px-2.5 py-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        rollWithSheetEffects(
                          {
                            label: `Aptidão: ${apt.name}`,
                            kind: 'test',
                            modifier:
                              sheet.computed.effectiveAttributes[apt.defaultAttribute] +
                              (apt.rank === 'expert'
                                ? sheet.computed.proficiencyBonus * 2
                                : sheet.computed.proficiencyBonus),
                            attributeUsed: apt.defaultAttribute,
                          },
                          { kind: 'test', attribute: apt.defaultAttribute }
                        )
                      }
                      className="font-medium hover:text-accent cursor-pointer"
                    >
                      {apt.name} (+
                      {sheet.computed.effectiveAttributes[apt.defaultAttribute] +
                        (apt.rank === 'expert'
                          ? sheet.computed.proficiencyBonus * 2
                          : sheet.computed.proficiencyBonus)}
                      )
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...sheet,
                          aptitudes: sheet.aptitudes.filter((a) => a.id !== apt.id),
                        })
                      }
                      className="text-muted hover:text-red-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  list="aptitudes-list"
                  value={newAptitudeName}
                  onChange={(e) => setNewAptitudeName(e.target.value)}
                  placeholder="Adicionar aptidão (ex: Forja, Alquimia)..."
                  className="flex-1 rounded border border-border bg-surface-elevated px-2.5 py-1.5 text-xs"
                />
                <datalist id="aptitudes-list">
                  {STANDARD_APTITUDES.map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
                <button
                  type="button"
                  onClick={addAptitude}
                  className="px-3 py-1.5 rounded bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* Combate & Ataques */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
              <div className="grid grid-cols-3 gap-2 text-center">
                {(() => {
                  const initQuery: RollQueryContext = {
                    kind: 'test',
                    attribute: 'DES',
                    isInitiative: true,
                  };
                  const initEffects = resolveRollEffectsForSheet(sheet, initQuery);
                  const initAdv = initEffects.effectAdvantage === 'advantage';
                  const initDisadv = initEffects.effectAdvantage === 'disadvantage';
                  return (
                    <button
                      type="button"
                      title={
                        initEffects.appliedEffectLabels.length > 0
                          ? initEffects.appliedEffectLabels.join(' · ')
                          : 'Rolar Iniciativa'
                      }
                      onClick={() =>
                        rollWithSheetEffects(
                          {
                            label: 'Iniciativa',
                            kind: 'test',
                            modifier: sheet.computed.initiative,
                            attributeUsed: 'DES',
                          },
                          initQuery
                        )
                      }
                      className={`rounded-md border p-2.5 hover:border-accent cursor-pointer ${
                        hasActiveInitiativeEffect || initAdv
                          ? 'border-primary/60 dark:border-accent/65 bg-primary/12 dark:bg-primary/25'
                          : 'border-border bg-surface-elevated'
                      }`}
                    >
                      <div
                        className={`text-xl font-display font-bold flex items-center justify-center gap-1 ${
                          hasActiveInitiativeEffect || initAdv
                            ? 'text-primary dark:text-accent'
                            : 'text-accent'
                        }`}
                      >
                        {sheet.computed.initiative >= 0
                          ? `+${sheet.computed.initiative}`
                          : sheet.computed.initiative}
                        {(hasActiveInitiativeEffect || initAdv) && (
                          <Sparkles className="w-3.5 h-3.5 text-primary dark:text-accent" />
                        )}
                      </div>
                      <div className="text-[10px] uppercase text-muted">
                        Iniciativa
                        {initAdv ? ' · Vant.' : initDisadv ? ' · Desv.' : ''}
                      </div>
                    </button>
                  );
                })()}

                <div
                  className={`rounded-md border p-2.5 ${
                    hasActiveRdEffect
                      ? 'border-primary/60 dark:border-accent/65 bg-primary/12 dark:bg-primary/25'
                      : 'border-border bg-surface-elevated'
                  }`}
                >
                  <div
                    className={`text-xl font-display font-bold flex items-center justify-center gap-1 ${
                      hasActiveRdEffect
                        ? 'text-primary dark:text-accent'
                        : 'text-foreground'
                    }`}
                  >
                    {sheet.computed.physicalDamageReduction}
                    {hasActiveRdEffect && (
                      <Sparkles className="w-3.5 h-3.5 text-primary dark:text-accent" />
                    )}
                  </div>
                  <div className="text-[10px] uppercase text-muted">Red. Dano</div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMovements((v) => !v)}
                  aria-expanded={showMovements}
                  aria-label="Ver todos os tipos de deslocamento"
                  title={
                    displacementBreakdownText
                      ? `${displacementBreakdownText} · Clique para ver outros deslocamentos`
                      : 'Clique para ver outros tipos de deslocamento (Escalada, Nado, Voo)'
                  }
                  className={`rounded-md border p-2.5 text-center transition hover:border-accent cursor-pointer ${
                    showMovements
                      ? 'border-accent bg-primary/12 dark:bg-primary/25'
                      : hasActiveDisplacementEffect && !sheet.computed.isOverloaded
                        ? 'border-primary/60 dark:border-accent/65 bg-primary/12 dark:bg-primary/25'
                        : 'border-border bg-surface-elevated'
                  }`}
                >
                  <div
                    className={`text-xl font-display font-bold flex items-center justify-center gap-1 ${
                      sheet.computed.isOverloaded
                        ? 'text-danger'
                        : hasActiveDisplacementEffect
                          ? 'text-primary dark:text-accent'
                          : 'text-foreground'
                    }`}
                  >
                    <span>{sheet.computed.effectiveDisplacement} m</span>
                    {hasActiveDisplacementEffect && (
                      <Sparkles
                        className="w-3.5 h-3.5 text-primary dark:text-accent shrink-0"
                        aria-label="Deslocamento modificado por efeito ativo"
                      />
                    )}
                  </div>
                  <div className="text-[10px] uppercase text-muted flex items-center justify-center gap-0.5">
                    <span>Desloc. ({sheet.computed.size})</span>
                    {showMovements ? (
                      <ChevronUp className="w-3 h-3 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    )}
                  </div>
                </button>
              </div>

              {showMovements && (
                <div
                  aria-label="Detalhes de deslocamento"
                  className="pt-2.5 mt-1 border-t border-border/70 space-y-2"
                >
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    {(
                      [
                        {
                          key: 'escalada',
                          label: 'Escalada',
                          value: sheet.computed.specialMovements?.escalada,
                          fallback: 'Custo 2×',
                        },
                        {
                          key: 'natacao',
                          label: 'Nado',
                          value: sheet.computed.specialMovements?.natacao,
                          fallback: 'Custo 2×',
                        },
                        {
                          key: 'voo',
                          label: 'Voo',
                          value: sheet.computed.specialMovements?.voo,
                          fallback: '—',
                        },
                      ] as const
                    ).map((mov) => {
                      const hasSpeed = typeof mov.value === 'number' && mov.value > 0;
                      return (
                        <div
                          key={mov.key}
                          className={`rounded border px-2 py-1.5 ${
                            hasSpeed
                              ? 'border-primary/45 dark:border-accent/50 bg-primary/8 dark:bg-primary/20'
                              : 'border-border/70 bg-surface-elevated/60'
                          }`}
                        >
                          <div
                            className={`text-sm font-display font-bold tabular-nums ${
                              hasSpeed ? 'text-primary dark:text-accent' : 'text-muted'
                            }`}
                          >
                            {hasSpeed ? `${mov.value} m` : mov.fallback}
                          </div>
                          <div className="text-[10px] uppercase text-muted font-semibold">
                            {mov.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {typeof sheet.computed.specialMovements?.escavar === 'number' &&
                    sheet.computed.specialMovements.escavar > 0 && (
                      <div className="rounded border border-primary/45 dark:border-accent/50 bg-primary/8 dark:bg-primary/20 px-2.5 py-1 text-xs flex items-center justify-between">
                        <span className="uppercase text-[10px] font-semibold text-muted">
                          Escavar
                        </span>
                        <strong className="font-display text-primary dark:text-accent tabular-nums">
                          {sheet.computed.specialMovements.escavar} m
                        </strong>
                      </div>
                    )}

                  {displacementBreakdownText && (
                    <div className="text-[11px] text-muted">
                      <strong className="text-foreground">Terrestre:</strong>{' '}
                      {displacementBreakdownText}
                      {sheet.computed.isOverloaded && (
                        <span className="text-danger font-semibold">
                          {' '}
                          · Sobrecarga (÷2)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {!showMovements &&
                (hasActiveDisplacementEffect || specialMovementsEntries.length > 0) && (
                  <div className="text-[11px] text-muted flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-border/60">
                    {hasActiveDisplacementEffect && displacementBreakdownText && (
                      <span>
                        <strong className="text-primary dark:text-accent">Desloc.:</strong>{' '}
                        {displacementBreakdownText}
                      </span>
                    )}
                    {specialMovementsEntries.length > 0 && (
                      <span>
                        {specialMovementsEntries
                          .map(([k, v]) => {
                            const labels: Record<string, string> = {
                              natacao: 'Nado',
                              escalada: 'Escalada',
                              voo: 'Voo',
                              escavar: 'Escavar',
                            };
                            return `${labels[k] ?? k} ${v} m`;
                          })
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                )}
            </div>

            {sheet.computed.armorArcanePenaltyEp > 0 && (
              <div className="rounded-md skyfall-alert-warning px-3 py-2 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Armadura/Escudo equipados adicionam{' '}
                  <strong>+{sheet.computed.armorArcanePenaltyEp} PE</strong> ao conjurar magias
                  (exceto truques e legado/maldição).
                </span>
              </div>
            )}

            {/* Resistências / Imunidades */}
            {(() => {
              const displayResistances: string[] = [...sheet.computed.resistances];
              if (
                sheet.heritageId === 'elfe-primavera' &&
                !sheet.computed.resistances.includes('Especial')
              ) {
                displayResistances.push('Especial (relativo ao ambiente)');
              }
              if (
                displayResistances.length === 0 &&
                sheet.computed.immunities.length === 0 &&
                sheet.computed.vulnerabilities.length === 0
              ) {
                return null;
              }
              return (
                <div className="rounded-lg border border-border bg-surface p-3.5 text-xs space-y-1.5">
                  {sheet.computed.immunities.length > 0 && (
                    <div>
                      <strong className="text-emerald-700 dark:text-emerald-400">Imunidades:</strong>{' '}
                      {sheet.computed.immunities.join(', ')}
                    </div>
                  )}
                  {displayResistances.length > 0 && (
                    <div>
                      <strong className="text-sky-700 dark:text-sky-400">Resistências:</strong>{' '}
                      {displayResistances.join(', ')}
                    </div>
                  )}
                  {sheet.computed.vulnerabilities.length > 0 && (
                    <div>
                      <strong className="text-danger">Vulnerabilidades:</strong>{' '}
                      {sheet.computed.vulnerabilities.join(', ')}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Ataques & Outras Ações de Combate */}
            <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-border/70 pb-2.5">
                <button
                  type="button"
                  onClick={() => setCombatSubTab('attacks')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-display font-bold transition cursor-pointer ${
                    combatSubTab === 'attacks'
                      ? 'bg-primary text-primary-foreground border border-accent/60'
                      : 'bg-surface-elevated border border-border text-muted hover:text-foreground'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Ataques</span>
                  <span className="opacity-80 tabular-nums">
                    ({totalAttacksCount})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCombatSubTab('other_actions')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-display font-bold transition cursor-pointer ${
                    combatSubTab === 'other_actions'
                      ? 'bg-primary text-primary-foreground border border-accent/60'
                      : 'bg-surface-elevated border border-border text-muted hover:text-foreground'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Outras Ações de Combate</span>
                  <span className="opacity-80 tabular-nums">
                    ({otherCombatActions.length})
                  </span>
                </button>
              </div>

              {combatSubTab === 'attacks' ? (
                totalAttacksCount === 0 ? (
                  <p className="text-xs text-muted">
                    Adicione armas na aba Mochila para ver seus ataques calculados aqui.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sheet.computed.attacks.map((atk) => {
                      const amplifyMatch = atk.amplifyNote?.match(
                        /Ampliar (\d+)\+(?:\s*\(\+?([^)]+)\))?/i
                      );
                      const amplifyThreshold =
                        atk.amplifyThreshold ??
                        (amplifyMatch?.[1] ? Number(amplifyMatch[1]) : undefined);
                      const amplifyBonusDice =
                        atk.amplifyBonusDice ?? amplifyMatch?.[2]?.trim();
                      const isRanged = Boolean(atk.isRanged);
                      const selectableAttrs = atk.selectableAttributes ?? [];
                      const chosenAttr: AttributeKey =
                        selectableAttrs.length > 0 &&
                        attackAttrOverride[atk.itemInstanceId] &&
                        selectableAttrs.includes(attackAttrOverride[atk.itemInstanceId]!)
                          ? attackAttrOverride[atk.itemInstanceId]!
                          : atk.attackAttribute;
                      const attrDelta =
                        (sheet.computed.effectiveAttributes[chosenAttr] ?? 0) -
                        (sheet.computed.effectiveAttributes[atk.attackAttribute] ?? 0);
                      const effectiveAttackBonus = atk.attackBonus + attrDelta;
                      const effectiveDamageFormula = adjustDamageFormulaByDelta(
                        atk.damageFormula,
                        attrDelta
                      );
                      const variants = atk.damageVariants ?? [];
                      const chosenVariant =
                        variants.length > 0
                          ? variants.find(
                              (v) => v.id === attackVariantOverride[atk.itemInstanceId]
                            ) ?? variants[0]
                          : undefined;
                      const effectiveDamageType =
                        chosenVariant?.damageType ?? atk.damageType;
                      const effectiveRollLabel = chosenVariant
                        ? `Ataque: ${atk.name} (${chosenVariant.label})`
                        : `Ataque: ${atk.name}`;

                      const atkQuery: RollQueryContext = {
                        kind: 'attack',
                        attribute: chosenAttr,
                        isWeaponAttack: true,
                        isMelee: !isRanged,
                        isRanged,
                      };
                      const atkEffects = resolveRollEffectsForSheet(sheet, atkQuery);
                      const atkAdv = atkEffects.effectAdvantage === 'advantage';
                      const atkDisadv = atkEffects.effectAdvantage === 'disadvantage';
                      const extraDmgSpecs = (atk.extraDamageDice ?? []).map((d) => ({
                        formula: d.formula,
                        label: d.damageType
                          ? `${d.sourceName} (${d.damageType})`
                          : d.sourceName,
                      }));

                      return (
                        <div
                          key={atk.itemInstanceId}
                          className="rounded-md border border-border bg-surface-elevated p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-sm">{atk.name}</span>
                              {atk.descriptors.some((d) => {
                                const up = d.trim().toUpperCase();
                                return up === 'NÁCAR' || up === 'NACAR';
                              }) && (
                                <span
                                  title="Arma de Nácar: causa dano como se fosse MÁGICA"
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/35"
                                >
                                  Nácar · Mágica
                                </span>
                              )}
                              {atk.isNaturalWeapon && (
                                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                                  Natural · LEVE
                                </span>
                              )}
                              {!atk.isProficient && (
                                <span className="text-[10px] text-danger font-semibold">
                                  (Sem prof.)
                                </span>
                              )}
                              {atkAdv && (
                                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-700/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 dark:border-emerald-400/35">
                                  Vantagem
                                </span>
                              )}
                              {atkDisadv && (
                                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/35">
                                  Desvantagem
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              title={
                                atkEffects.appliedEffectLabels.length > 0
                                  ? atkEffects.appliedEffectLabels.join(' · ')
                                  : `Rolar ataque com ${atk.name} (${chosenAttr})`
                              }
                              onClick={() =>
                                rollWithSheetEffects(
                                  {
                                    label: effectiveRollLabel,
                                    kind: 'attack',
                                    modifier: effectiveAttackBonus,
                                    attributeUsed: chosenAttr,
                                    amplifyThreshold,
                                    damageDiceFormula: effectiveDamageFormula,
                                    damageType: effectiveDamageType,
                                    amplifyDamageFormula: amplifyBonusDice,
                                    ...(extraDmgSpecs.length > 0
                                      ? { extraDamageDice: extraDmgSpecs }
                                      : {}),
                                  },
                                  atkQuery
                                )
                              }
                              className="inline-flex items-center gap-1 rounded bg-primary text-primary-foreground px-2.5 py-1 text-xs font-bold hover:brightness-110 cursor-pointer shrink-0"
                            >
                              <Dices className="w-3.5 h-3.5 text-accent" />
                              {effectiveAttackBonus >= 0
                                ? `+${effectiveAttackBonus}`
                                : effectiveAttackBonus}
                            </button>
                          </div>

                          {(selectableAttrs.length > 1 || variants.length > 0) && (
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                              {selectableAttrs.length > 1 && (
                                <div
                                  className="inline-flex items-center gap-1"
                                  role="group"
                                  aria-label={`Atributo de ${atk.name}`}
                                >
                                  <span className="text-[10px] uppercase font-semibold text-muted">
                                    Atrib.:
                                  </span>
                                  {selectableAttrs.map((attrOpt) => {
                                    const activeAttr = chosenAttr === attrOpt;
                                    return (
                                      <button
                                        key={attrOpt}
                                        type="button"
                                        aria-pressed={activeAttr}
                                        onClick={() =>
                                          setAttackAttrOverride((prev) => ({
                                            ...prev,
                                            [atk.itemInstanceId]: attrOpt,
                                          }))
                                        }
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition cursor-pointer ${
                                          activeAttr
                                            ? 'bg-primary text-primary-foreground border-accent/60'
                                            : 'bg-surface border-border text-muted hover:text-foreground'
                                        }`}
                                      >
                                        {attrOpt}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              {variants.length > 0 && (
                                <div
                                  className="inline-flex flex-wrap items-center gap-1"
                                  role="group"
                                  aria-label={`Tipo de arma de ${atk.name}`}
                                >
                                  {variants.map((variant) => {
                                    const activeVar = chosenVariant?.id === variant.id;
                                    return (
                                      <button
                                        key={variant.id}
                                        type="button"
                                        aria-pressed={activeVar}
                                        onClick={() =>
                                          setAttackVariantOverride((prev) => ({
                                            ...prev,
                                            [atk.itemInstanceId]: variant.id,
                                          }))
                                        }
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition cursor-pointer ${
                                          activeVar
                                            ? 'bg-primary/15 dark:bg-primary/35 text-primary dark:text-accent border-primary/50 dark:border-accent/60'
                                            : 'bg-surface border-border text-muted hover:text-foreground'
                                        }`}
                                      >
                                        {variant.label} ({variant.damageType})
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted">
                            <span>
                              Dano:{' '}
                              <strong className="text-foreground">
                                {effectiveDamageFormula}
                              </strong>{' '}
                              {effectiveDamageType ?? ''}
                              {(atk.extraDamageDice ?? []).map((d, idx) => (
                                <span
                                  key={`ed-${idx}`}
                                  className="ml-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary dark:text-accent"
                                >
                                  +{d.formula}
                                  {d.damageType ? ` ${d.damageType}` : ''} ({d.sourceName})
                                </span>
                              ))}
                            </span>
                            {atk.amplifyNote && (
                              <span className="text-accent font-semibold">{atk.amplifyNote}</span>
                            )}
                          </div>
                          {atk.range && (
                            <div
                              className={`text-[11px] flex items-center gap-1 ${
                                atk.rangeBoosted
                                  ? 'text-primary dark:text-accent font-semibold'
                                  : 'text-muted'
                              }`}
                            >
                              {atk.rangeBoosted && <Sparkles className="w-3 h-3 shrink-0" />}
                              <span>Alcance: {atk.range}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {innateAttackSpecs.map((spec) => {
                      const resolved = resolveInstantAttackForSheet(sheet, spec);
                      if (!resolved) return null;
                      const cost = computeEffectiveActivationCost(sheet, spec);
                      const lacksEp = cost > availableEp;
                      const upgradeable = hasUnlockedEnhancements(sheet, spec);
                      const isSpellAtk = resolved.kind === 'spell';
                      const atkQuery: RollQueryContext = {
                        kind: 'attack',
                        attribute: resolved.attribute,
                        isSpellAttack: isSpellAtk,
                        isWeaponAttack: !isSpellAtk,
                      };
                      const atkEffects = resolveRollEffectsForSheet(sheet, atkQuery);
                      const atkAdv = atkEffects.effectAdvantage === 'advantage';
                      const atkDisadv = atkEffects.effectAdvantage === 'disadvantage';
                      const bonusSign =
                        resolved.attackBonus >= 0
                          ? `+${resolved.attackBonus}`
                          : `${resolved.attackBonus}`;

                      return (
                        <div
                          key={`innate-${spec.sourceId}`}
                          className="rounded-md border border-primary/35 dark:border-accent/40 bg-surface-elevated p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-sm">{spec.name}</span>
                              {resolved.damageType && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent border border-primary/25">
                                  {resolved.damageType}
                                </span>
                              )}
                              {cost > 0 && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface border border-border text-muted tabular-nums">
                                  {cost} PE
                                </span>
                              )}
                              {upgradeable && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-plum-ribbon/80 text-plum-ribbon-foreground dark:bg-plum-box dark:text-plum-ribbon border border-primary/25 dark:border-accent/30">
                                  Modificável
                                </span>
                              )}
                              {atkAdv && (
                                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-700/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 dark:border-emerald-400/35">
                                  Vantagem
                                </span>
                              )}
                              {atkDisadv && (
                                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/35">
                                  Desvantagem
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              disabled={lacksEp || !onActivateSpec}
                              title={
                                lacksEp
                                  ? `PE insuficiente (precisa de ${cost} PE; disponível: ${availableEp} PE)`
                                  : `Usar ${spec.name} (${cost} PE) e rolar ataque (${bonusSign} ${resolved.attribute})`
                              }
                              onClick={() => onActivateSpec?.(spec, { spendEp: true })}
                              className="inline-flex items-center gap-1 rounded bg-primary text-primary-foreground px-2.5 py-1 text-xs font-bold hover:brightness-110 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                            >
                              <Dices className="w-3.5 h-3.5 text-accent" />
                              {bonusSign}
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted">
                            <span>
                              {resolved.damageFormula && (
                                <>
                                  Dano:{' '}
                                  <strong className="text-foreground">
                                    {resolved.damageFormula}
                                  </strong>{' '}
                                  {resolved.damageType ?? ''}
                                </>
                              )}
                              {(isSpellAtk
                                ? atkEffects.spellExtraDamageDice.map((d) => ({
                                    formula: d.formula,
                                    label: d.label,
                                  }))
                                : (resolved.extraDamageDice ?? []).map((d) => ({
                                    formula: d.formula,
                                    label: d.damageType
                                      ? `${d.sourceName} (${d.damageType})`
                                      : d.sourceName,
                                  }))
                              ).map((d, idx) => (
                                <span
                                  key={`innate-ed-${idx}`}
                                  className="ml-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary dark:text-accent"
                                >
                                  +{d.formula} ({d.label})
                                </span>
                              ))}
                            </span>
                            <span className="text-[11px] text-muted flex items-center gap-1.5">
                              {resolved.amplifyNote && (
                                <span className="text-accent font-semibold">
                                  {resolved.amplifyNote}
                                </span>
                              )}
                              <span>
                                {resolved.attribute}
                                {resolved.isProficient ? ' · Proficiente' : ''}
                              </span>
                            </span>
                          </div>
                          {resolved.note && (
                            <div className="text-[11px] text-muted">{resolved.note}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  <ActionExecutionFilterBar
                    value={combatActionFilter}
                    onChange={setCombatActionFilter}
                    counts={combatActionCounts}
                    totalCount={otherCombatActions.length}
                    availableTypes={['acao', 'acao_bonus', 'reacao', 'acao_livre']}
                    compact
                    ariaLabel="Filtrar outras ações de combate por tipo de ação"
                  />

                  {filteredCombatActions.length === 0 ? (
                    <div className="rounded-md border border-border bg-surface-elevated p-4 text-center space-y-2">
                      <p className="text-xs text-muted">
                        Nenhuma ação de combate corresponde ao filtro selecionado.
                      </p>
                      <button
                        type="button"
                        onClick={() => setCombatActionFilter('all')}
                        className="text-xs font-semibold text-primary dark:text-accent hover:underline cursor-pointer"
                      >
                        Mostrar todas as ações
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[540px] overflow-y-auto pr-0.5">
                      {filteredCombatActions.map((act) => {
                        const quickSkill = act.quickRoll
                          ? sheet.computed.skills[act.quickRoll.skillId]
                          : undefined;
                        const quickProfDelta = quickSkill
                          ? quickSkill.rank === 'expert'
                            ? sheet.computed.proficiencyBonus * 2
                            : quickSkill.rank === 'proficient'
                              ? sheet.computed.proficiencyBonus
                              : 0
                          : 0;
                        const quickMod =
                          act.quickRoll && quickSkill
                            ? sheet.computed.effectiveAttributes[act.quickRoll.attribute] +
                              quickProfDelta +
                              quickSkill.otherBonus
                            : 0;
                        const quickQuery: RollQueryContext | undefined = act.quickRoll
                          ? {
                              kind: 'test',
                              attribute: act.quickRoll.attribute,
                              skillId: act.quickRoll.skillId,
                            }
                          : undefined;
                        const quickEffects = quickQuery
                          ? resolveRollEffectsForSheet(sheet, quickQuery)
                          : undefined;

                        return (
                          <div
                            key={act.id}
                            className="rounded-md border border-border bg-surface-elevated p-3 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-semibold text-sm text-foreground">
                                    {act.name}
                                  </span>
                                  <span
                                    title={EXECUTION_LABELS[act.execution]}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-surface border border-border text-muted"
                                  >
                                    <SkyfallExecutionIcon
                                      execution={act.execution}
                                      className="w-3 h-3 text-primary dark:text-accent"
                                    />
                                    <span>
                                      {act.executionNote ?? EXECUTION_LABELS[act.execution]}
                                    </span>
                                  </span>
                                </div>
                              </div>

                              {act.quickRoll && quickQuery && (
                                <button
                                  type="button"
                                  title={
                                    quickEffects &&
                                    quickEffects.appliedEffectLabels.length > 0
                                      ? quickEffects.appliedEffectLabels.join(' · ')
                                      : `Rolar ${act.quickRoll.label} (${act.quickRoll.attribute})`
                                  }
                                  onClick={() =>
                                    rollWithSheetEffects(
                                      {
                                        label: `${act.name} — ${act.quickRoll!.label} (${act.quickRoll!.attribute})`,
                                        kind: 'test',
                                        modifier: quickMod,
                                        attributeUsed: act.quickRoll!.attribute,
                                      },
                                      quickQuery
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded bg-primary text-primary-foreground px-2 py-1 text-[11px] font-bold hover:brightness-110 cursor-pointer shrink-0"
                                >
                                  <Dices className="w-3 h-3 text-accent" />
                                  <span>{act.quickRoll.label}</span>
                                  <span className="tabular-nums">
                                    {quickMod >= 0 ? `+${quickMod}` : quickMod}
                                  </span>
                                </button>
                              )}
                            </div>

                            {act.badges && act.badges.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {act.badges.map((b) => (
                                  <span
                                    key={b}
                                    className="text-[11px] font-semibold px-2 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20 dark:border-accent/30"
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                            )}

                            <p className="text-xs text-muted leading-relaxed">
                              {act.summary}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: HABILIDADES & TALENTOS */}
      {tab === 'abilities' && (
        <div className="space-y-4">
          {onOpenActiveEffects && (
            <div className="skyfall-card rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted">
                Clique em <strong className="text-primary dark:text-accent">Ativar</strong> ao lado de uma habilidade para gastar os PE automaticamente e aplicar seu efeito na ficha.
              </span>
              <button
                type="button"
                onClick={() => onOpenActiveEffects('active')}
                className="inline-flex items-center gap-1.5 rounded-md border border-primary/45 dark:border-accent/45 bg-primary/10 dark:bg-primary/25 text-primary dark:text-accent px-3 py-1 font-bold hover:bg-primary hover:text-primary-foreground transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Efeitos Ativos ({activeEffects.length})
              </button>
            </div>
          )}

          <div className="rounded-lg border border-border bg-surface px-4 py-2.5">
            <ActionExecutionFilterBar
              value={abilityExecutionFilter}
              onChange={setAbilityExecutionFilter}
              counts={abilityExecutionCounts}
              totalCount={totalAbilitiesAndTalents}
              ariaLabel="Filtrar habilidades e talentos por tipo de ação"
            />
          </div>

          {filteredCharacterAbilities.length === 0 &&
          filteredTalentsWithExecution.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface p-6 text-center space-y-2">
              <p className="text-xs text-muted">
                Nenhuma habilidade ou talento corresponde ao tipo de ação selecionado.
              </p>
              <button
                type="button"
                onClick={() => setAbilityExecutionFilter('all')}
                className="text-xs font-semibold text-primary dark:text-accent hover:underline cursor-pointer"
              >
                Mostrar todas as habilidades e talentos
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCharacterAbilities.map(({ source, item }) => {
                const spec = buildEffectSpecFromAbility(item, source);
                const active = spec
                  ? findActiveEffectBySourceId(sheet, spec.sourceId)
                  : undefined;
                const cost = spec ? computeEffectiveActivationCost(sheet, spec) : 0;
                const lacksEp = Boolean(spec && !active && cost > availableEp);
                const missingReqEffect =
                  spec && !active ? getMissingRequiredActiveEffect(sheet, spec) : undefined;
                const usesState = spec ? getAbilityUsesState(sheet, spec) : null;
                const outOfUses = Boolean(usesState && !active && usesState.remaining <= 0);
                const blocked = lacksEp || Boolean(missingReqEffect) || outOfUses;
                const effectBadges = spec ? summarizeActiveEffectBadges(spec) : [];
                const upgradeable = Boolean(spec && hasUnlockedEnhancements(sheet, spec));

                return (
                  <div
                    key={`${source}-${item.id}`}
                    className={`rounded-lg border p-4 space-y-2 transition ${
                      active
                        ? 'border-primary/65 dark:border-accent/65 bg-primary/8 dark:bg-primary/20 ring-1 ring-primary/25 dark:ring-accent/25'
                        : 'border-border bg-surface'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="font-display font-bold text-sm">{item.name}</h4>
                          <span
                            title={EXECUTION_LABELS[item.execution]}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-muted"
                          >
                            <SkyfallExecutionIcon
                              execution={item.execution}
                              className="w-3 h-3 text-primary dark:text-accent"
                            />
                            <span>{EXECUTION_LABELS[item.execution]}</span>
                          </span>
                          {active && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary text-primary-foreground">
                              Ativo
                            </span>
                          )}
                          {upgradeable && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-plum-ribbon/80 text-plum-ribbon-foreground dark:bg-plum-box dark:text-plum-ribbon border border-primary/25 dark:border-accent/30">
                              Aprimorável
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted">
                          {source}
                          {spec?.duration && !spec.instantOnly ? ` · ${spec.duration}` : ''}
                        </p>
                      </div>

                      {spec && onActivateSpec ? (
                        <button
                          type="button"
                          disabled={blocked}
                          onClick={() => {
                            if (active) {
                              onDeactivateEffect?.(active.id);
                            } else {
                              onActivateSpec(spec, { spendEp: true });
                            }
                          }}
                          title={
                            missingReqEffect
                              ? `Só pode ser usada enquanto "${missingReqEffect}" estiver ativo`
                              : outOfUses && usesState
                                ? `Sem usos restantes (0/${usesState.max} ${usesState.resetLabel})`
                                : lacksEp
                                  ? `PE insuficiente (precisa de ${cost} PE; disponível: ${availableEp} PE)`
                                  : active
                                    ? `Desativar efeito "${item.name}"`
                                    : `Ativar "${item.name}"${cost > 0 ? ` (-${cost} PE)` : ''}`
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold shrink-0 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            active
                              ? 'border border-primary/50 dark:border-accent/50 bg-surface text-primary dark:text-accent hover:bg-primary hover:text-primary-foreground'
                              : 'bg-primary text-primary-foreground hover:brightness-110'
                          }`}
                        >
                          {active ? (
                            <>
                              <X className="w-3.5 h-3.5" /> Desativar
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              {spec.instantOnly
                                ? cost > 0
                                  ? `Usar (${cost} PE)`
                                  : 'Usar'
                                : cost > 0
                                  ? `Ativar (${cost} PE)`
                                  : 'Ativar'}
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-accent shrink-0">
                          {typeof item.epCost === 'number'
                            ? `${item.epCost} PE`
                            : EXECUTION_LABELS[item.execution]}
                        </span>
                      )}
                    </div>

                    {effectBadges.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {effectBadges.map((b) => (
                          <span
                            key={b}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20 dark:border-accent/30"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-foreground/90">{item.summary}</p>

                    {spec && usesState && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60 text-[11px]"
                        aria-label={`Usos de ${item.name}`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary dark:text-accent">
                            Usos: {usesState.remaining}/{usesState.max}
                          </span>
                          <span className="text-muted">({usesState.resetLabel})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={usesState.remaining <= 0}
                            onClick={() =>
                              onUpdate(
                                setAbilityUsesSpentOnSheet(
                                  sheet,
                                  spec.sourceId,
                                  Math.min(usesState.max, usesState.used + 1)
                                )
                              )
                            }
                            aria-label={`Gastar 1 uso de ${item.name}`}
                            className="px-2 py-0.5 rounded border border-border bg-surface-elevated font-bold hover:border-accent/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            disabled={usesState.used <= 0}
                            onClick={() =>
                              onUpdate(
                                setAbilityUsesSpentOnSheet(
                                  sheet,
                                  spec.sourceId,
                                  Math.max(0, usesState.used - 1)
                                )
                              )
                            }
                            aria-label={`Recuperar 1 uso de ${item.name}`}
                            className="px-2 py-0.5 rounded border border-border bg-surface-elevated font-bold hover:border-accent/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                          {usesState.used > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdate(
                                  setAbilityUsesSpentOnSheet(sheet, spec.sourceId, 0)
                                )
                              }
                              className="px-2 py-0.5 rounded border border-primary/40 dark:border-accent/40 bg-primary/10 dark:bg-primary/20 text-primary dark:text-accent font-semibold hover:bg-primary hover:text-primary-foreground transition cursor-pointer"
                            >
                              Recarregar
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {item.id === 'elfe-adaptavel' && sheet.legacyId === 'elfe' && (
                      <div className="pt-2 border-t border-border/60 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-primary dark:text-accent">
                            Perícias de Adaptável ({(sheet.legacySkillChoices ?? []).length}/2):
                          </span>
                          <span className="text-muted">Catarse com vantagem (2d6kh1)</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {CORE_SKILLS.map((sk) => {
                            const current = sheet.legacySkillChoices ?? [];
                            const selected = current.includes(sk.id);
                            const disabled = !selected && current.length >= 2;
                            return (
                              <button
                                key={sk.id}
                                type="button"
                                aria-pressed={selected}
                                disabled={disabled}
                                onClick={() => {
                                  const nextChoices = selected
                                    ? current.filter((id) => id !== sk.id)
                                    : [...current, sk.id];
                                  // Sincroniza uma ocorrência em originSkillGrants ao adicionar/remover
                                  const nextOrigin = [...sheet.originSkillGrants];
                                  if (selected) {
                                    const idx = nextOrigin.indexOf(sk.id);
                                    if (idx >= 0) nextOrigin.splice(idx, 1);
                                  } else {
                                    nextOrigin.push(sk.id);
                                  }
                                  onUpdate({
                                    ...sheet,
                                    legacySkillChoices: nextChoices,
                                    originSkillGrants: nextOrigin,
                                  });
                                }}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
                                  selected
                                    ? 'bg-primary text-primary-foreground border-accent cursor-pointer'
                                    : disabled
                                      ? 'bg-surface-elevated/40 border-border/50 text-muted/50 cursor-not-allowed'
                                      : 'bg-surface-elevated border-border text-muted hover:text-foreground cursor-pointer'
                                }`}
                              >
                                {sk.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredTalentsWithExecution.map(({ talent: t, execution }) => {
                const spec = buildEffectSpecFromTalent(t);
                const active = spec
                  ? findActiveEffectBySourceId(sheet, spec.sourceId)
                  : undefined;
                const cost = spec ? computeEffectiveActivationCost(sheet, spec) : 0;
                const lacksEp = Boolean(spec && !active && cost > availableEp);
                const missingReqEffect =
                  spec && !active ? getMissingRequiredActiveEffect(sheet, spec) : undefined;
                const usesState = spec ? getAbilityUsesState(sheet, spec) : null;
                const outOfUses = Boolean(usesState && !active && usesState.remaining <= 0);
                const blocked = lacksEp || Boolean(missingReqEffect) || outOfUses;
                const effectBadges = spec ? summarizeActiveEffectBadges(spec) : [];
                const upgradeable = Boolean(spec && hasUnlockedEnhancements(sheet, spec));

                return (
                  <div
                    key={t.id}
                    className={`rounded-lg border p-4 space-y-2 transition ${
                      active
                        ? 'border-primary/65 dark:border-accent/65 bg-primary/8 dark:bg-primary/20 ring-1 ring-primary/25 dark:ring-accent/25'
                        : 'border-accent/30 bg-surface'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="font-display font-bold text-sm text-accent">{t.name}</h4>
                          <span
                            title={EXECUTION_LABELS[execution]}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-muted"
                          >
                            <SkyfallExecutionIcon
                              execution={execution}
                              className="w-3 h-3 text-primary dark:text-accent"
                            />
                            <span>{EXECUTION_LABELS[execution]}</span>
                          </span>
                          {active && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary text-primary-foreground">
                              Ativo
                            </span>
                          )}
                          {upgradeable && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-plum-ribbon/80 text-plum-ribbon-foreground dark:bg-plum-box dark:text-plum-ribbon border border-primary/25 dark:border-accent/30">
                              Aprimorável
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] uppercase text-muted">
                          Talento ({t.sourceType})
                        </span>
                      </div>

                      {spec && onActivateSpec ? (
                        <button
                          type="button"
                          disabled={blocked}
                          onClick={() => {
                            if (active) {
                              onDeactivateEffect?.(active.id);
                            } else {
                              onActivateSpec(spec, { spendEp: true });
                            }
                          }}
                          title={
                            missingReqEffect
                              ? `Só pode ser usada enquanto "${missingReqEffect}" estiver ativo`
                              : outOfUses && usesState
                                ? `Sem usos restantes (0/${usesState.max} ${usesState.resetLabel})`
                                : lacksEp
                                  ? `PE insuficiente (precisa de ${cost} PE; disponível: ${availableEp} PE)`
                                  : active
                                    ? `Desativar efeito "${t.name}"`
                                    : `Ativar "${t.name}"${cost > 0 ? ` (-${cost} PE)` : ''}`
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold shrink-0 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            active
                              ? 'border border-primary/50 dark:border-accent/50 bg-surface text-primary dark:text-accent hover:bg-primary hover:text-primary-foreground'
                              : 'bg-primary text-primary-foreground hover:brightness-110'
                          }`}
                        >
                          {active ? (
                            <>
                              <X className="w-3.5 h-3.5" /> Desativar
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              {spec.instantOnly
                                ? cost > 0
                                  ? `Usar (${cost} PE)`
                                  : 'Usar'
                                : cost > 0
                                  ? `Ativar (${cost} PE)`
                                  : 'Ativar'}
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted shrink-0">
                          Talento ({t.sourceType})
                        </span>
                      )}
                    </div>

                    {effectBadges.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {effectBadges.map((b) => (
                          <span
                            key={b}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20 dark:border-accent/30"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-foreground/90">{t.description}</p>

                    {spec && usesState && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60 text-[11px]"
                        aria-label={`Usos de ${t.name}`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary dark:text-accent">
                            Usos: {usesState.remaining}/{usesState.max}
                          </span>
                          <span className="text-muted">({usesState.resetLabel})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={usesState.remaining <= 0}
                            onClick={() =>
                              onUpdate(
                                setAbilityUsesSpentOnSheet(
                                  sheet,
                                  spec.sourceId,
                                  Math.min(usesState.max, usesState.used + 1)
                                )
                              )
                            }
                            aria-label={`Gastar 1 uso de ${t.name}`}
                            className="px-2 py-0.5 rounded border border-border bg-surface-elevated font-bold hover:border-accent/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            disabled={usesState.used <= 0}
                            onClick={() =>
                              onUpdate(
                                setAbilityUsesSpentOnSheet(
                                  sheet,
                                  spec.sourceId,
                                  Math.max(0, usesState.used - 1)
                                )
                              )
                            }
                            aria-label={`Recuperar 1 uso de ${t.name}`}
                            className="px-2 py-0.5 rounded border border-border bg-surface-elevated font-bold hover:border-accent/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                          {usesState.used > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdate(
                                  setAbilityUsesSpentOnSheet(sheet, spec.sourceId, 0)
                                )
                              }
                              className="px-2 py-0.5 rounded border border-primary/40 dark:border-accent/40 bg-primary/10 dark:bg-primary/20 text-primary dark:text-accent font-semibold hover:bg-primary hover:text-primary-foreground transition cursor-pointer"
                            >
                              Recarregar
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {t.ability &&
                      (t.ability.name !== t.name ||
                        t.ability.trigger ||
                        t.ability.attack ||
                        t.ability.hit ||
                        t.ability.special) && (
                        <div className="rounded-md border border-border/80 bg-surface-elevated/70 p-2.5 text-[11px] space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-display font-bold text-xs text-primary dark:text-accent">
                              Habilidade: {t.ability.name}
                            </span>
                            {t.ability.descriptors.length > 0 && (
                              <span className="text-[10px] font-semibold text-muted uppercase">
                                {t.ability.descriptors.join(' · ')}
                              </span>
                            )}
                          </div>
                          {(t.ability.range || t.ability.target || t.ability.duration) && (
                            <p className="text-muted">
                              {[
                                t.ability.range ? `Alcance: ${t.ability.range}` : null,
                                t.ability.target ? `Alvo: ${t.ability.target}` : null,
                                t.ability.duration ? `Duração: ${t.ability.duration}` : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                          {t.ability.trigger && (
                            <p className="text-foreground/90">
                              <strong>Gatilho:</strong> {t.ability.trigger}
                            </p>
                          )}
                          {t.ability.attack && (
                            <p className="text-foreground/90">
                              <strong>Ataque:</strong> {t.ability.attack}
                            </p>
                          )}
                          {t.ability.hit && (
                            <p className="text-foreground/90">
                              <strong>Acerto:</strong> {t.ability.hit}
                            </p>
                          )}
                          {t.ability.special && (
                            <p className="text-foreground/90">
                              <strong>Especial:</strong> {t.ability.special}
                            </p>
                          )}
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABA 3: MAGIAS */}
      {tab === 'spells' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {(() => {
                const spellAttr = resolveSpellcastingOrHighestMentalAttribute(sheet);
                const spellAtkQuery: RollQueryContext = {
                  kind: 'attack',
                  attribute: spellAttr,
                  isSpellAttack: true,
                };
                const spellAtkEffects = resolveRollEffectsForSheet(sheet, spellAtkQuery);
                const spellAdv = spellAtkEffects.effectAdvantage === 'advantage';
                const spellDisadv = spellAtkEffects.effectAdvantage === 'disadvantage';
                return (
                  <>
                    <span>
                      Atributo de Conjuração:{' '}
                      <strong className="text-accent">{spellAttr}</strong>
                      {!sheet.spellcastingAttribute && (
                        <span className="text-[11px] text-muted ml-1">
                          (maior entre INT/SAB/CAR)
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      title={
                        spellAtkEffects.appliedEffectLabels.length > 0
                          ? spellAtkEffects.appliedEffectLabels.join(' · ')
                          : 'Rolar Ataque Mágico'
                      }
                      onClick={() =>
                        rollWithSheetEffects(
                          {
                            label: 'Ataque Mágico',
                            kind: 'attack',
                            modifier: sheet.computed.spellAttackBonus,
                            attributeUsed: spellAttr,
                          },
                          spellAtkQuery
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded bg-primary text-primary-foreground px-3 py-1 text-xs font-bold cursor-pointer"
                    >
                      <Dices className="w-3.5 h-3.5 text-accent" />
                      Ataque Mágico:{' '}
                      {sheet.computed.spellAttackBonus >= 0
                        ? `+${sheet.computed.spellAttackBonus}`
                        : sheet.computed.spellAttackBonus}
                      {spellAdv && (
                        <span className="text-[10px] px-1 rounded bg-emerald-500/30 text-emerald-100">
                          Vant.
                        </span>
                      )}
                      {spellDisadv && (
                        <span className="text-[10px] px-1 rounded bg-red-500/35 text-red-100">
                          Desv.
                        </span>
                      )}
                      {spellAtkEffects.spellExtraDamageDice.length > 0 && (
                        <span className="text-[10px] px-1 rounded bg-accent/25 text-accent font-extrabold">
                          {spellAtkEffects.spellExtraDamageDice
                            .map((d) => `+${d.formula}`)
                            .join(' ')}
                        </span>
                      )}
                    </button>
                  </>
                );
              })()}
            </div>
            <button
              type="button"
              onClick={() => setShowAddSpell((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-accent/60 bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> {showAddSpell ? 'Fechar Catálogo' : 'Adicionar Magia'}
            </button>
          </div>

          {showAddSpell && (
            <div className="rounded-lg border border-accent/40 bg-surface p-4 space-y-3">
              <input
                type="text"
                value={spellSearch}
                onChange={(e) => setSpellSearch(e.target.value)}
                placeholder="Buscar entre as 90 magias..."
                className="w-full rounded border border-border bg-surface-elevated px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                {dataRegistry
                  .getSpells()
                  .filter((s) => s.name.toLowerCase().includes(spellSearch.toLowerCase()))
                  .map((s) => {
                    const isTrick = s.layer === 'truque';
                    const owned = isTrick
                      ? sheet.trickIds.includes(s.id)
                      : sheet.spellIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (isTrick) {
                            onUpdate({
                              ...sheet,
                              trickIds: owned
                                ? sheet.trickIds.filter((id) => id !== s.id)
                                : [...sheet.trickIds, s.id],
                            });
                          } else {
                            onUpdate({
                              ...sheet,
                              spellIds: owned
                                ? sheet.spellIds.filter((id) => id !== s.id)
                                : [...sheet.spellIds, s.id],
                            });
                          }
                        }}
                        className={`text-left rounded border p-2 text-xs cursor-pointer ${
                          owned
                            ? 'border-accent bg-primary/25'
                            : 'border-border bg-surface-elevated hover:border-accent/50'
                        }`}
                      >
                        <div className="font-semibold">{s.name}</div>
                        <div className="text-[11px] text-muted capitalize">
                          {s.layer} · {s.type} · {s.epCost} PE
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {knownSpells.length === 0 ? (
            <p className="text-sm text-muted text-center py-8">
              Nenhuma magia ou truque registrado nesta ficha.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg border border-border bg-surface px-4 py-2.5">
                <ActionExecutionFilterBar
                  value={spellExecutionFilter}
                  onChange={setSpellExecutionFilter}
                  counts={spellExecutionCounts}
                  totalCount={knownSpells.length}
                  availableTypes={['acao', 'acao_bonus', 'reacao', 'acao_livre', 'especial']}
                  ariaLabel="Filtrar magias por tipo de ação"
                />
              </div>

              {filteredKnownSpells.length === 0 ? (
                <div className="rounded-lg border border-border bg-surface p-6 text-center space-y-2">
                  <p className="text-xs text-muted">
                    Nenhuma magia conhecida corresponde ao tipo de ação selecionado.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSpellExecutionFilter('all')}
                    className="text-xs font-semibold text-primary dark:text-accent hover:underline cursor-pointer"
                  >
                    Mostrar todas as magias
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredKnownSpells.map((spell) => {
                    const isTrick = spell.layer === 'truque';
                    const isLegacySpell = (sheet.legacySpellIds ?? []).includes(spell.id);
                    const ignoreArmorPenalty = isTrick || isLegacySpell;
                    const totalCost =
                      spell.epCost +
                      (ignoreArmorPenalty ? 0 : sheet.computed.armorArcanePenaltyEp);
                    const spellSpec = buildEffectSpecFromSpell(spell);
                    const active = spellSpec
                      ? findActiveEffectBySourceId(sheet, spellSpec.sourceId)
                      : undefined;
                    const effectBadges = spellSpec
                      ? summarizeActiveEffectBadges(spellSpec)
                      : [];
                    const isAttackSpell = spell.descriptors.some(
                      (d) => d.toUpperCase() === 'ATAQUE'
                    );
                    const lacksEp = totalCost > availableEp;
                    const upgradeable = Boolean(
                      spellSpec && hasUnlockedEnhancements(sheet, spellSpec)
                    );

                    return (
                      <div
                        key={spell.id}
                        className={`rounded-lg border p-4 space-y-2 transition ${
                          active
                            ? 'border-primary/65 dark:border-accent/65 bg-primary/8 dark:bg-primary/20 ring-1 ring-primary/25 dark:ring-accent/25'
                            : 'border-border bg-surface'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="font-display font-bold text-sm">{spell.name}</h4>
                              <span
                                title={EXECUTION_LABELS[spell.execution]}
                                className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-muted"
                              >
                                <SkyfallExecutionIcon
                                  execution={spell.execution}
                                  className="w-3 h-3 text-primary dark:text-accent"
                                />
                                <span>{EXECUTION_LABELS[spell.execution]}</span>
                              </span>
                              {isLegacySpell && (
                                <span
                                  title="Magia de legado/herança: não sofre penalidade arcana de armaduras e escudos"
                                  className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-700/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 dark:border-emerald-400/35"
                                >
                                  Legado (sem pen. armadura)
                                </span>
                              )}
                              {active && (
                                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary text-primary-foreground">
                                  Ativo
                                </span>
                              )}
                              {upgradeable && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-plum-ribbon/80 text-plum-ribbon-foreground dark:bg-plum-box dark:text-plum-ribbon border border-primary/25 dark:border-accent/30">
                                  Aprimorável
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted capitalize">
                              {spell.layer} · {spell.type} · {spell.range} · {spell.duration}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {spellSpec && onActivateSpec && (
                              <button
                                type="button"
                                disabled={!active && lacksEp}
                                onClick={() => {
                                  if (active) {
                                    onDeactivateEffect?.(active.id);
                                  } else {
                                    onActivateSpec(spellSpec, { spendEp: true });
                                  }
                                }}
                                title={
                                  active
                                    ? `Desativar efeito "${spell.name}"`
                                    : lacksEp
                                      ? `PE insuficiente (precisa de ${totalCost} PE; disponível: ${availableEp} PE)`
                                      : `Ativar efeito "${spell.name}" na ficha (${totalCost} PE)`
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                                  active
                                    ? 'border border-primary/50 dark:border-accent/50 bg-surface text-primary dark:text-accent hover:bg-primary hover:text-primary-foreground'
                                    : 'bg-primary text-primary-foreground hover:brightness-110'
                                }`}
                              >
                                {active ? (
                                  <>
                                    <X className="w-3.5 h-3.5" /> Desativar
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-3.5 h-3.5" />
                                    {!isAttackSpell ? `Ativar (${totalCost} PE)` : 'Efeito'}
                                  </>
                                )}
                              </button>
                            )}

                            {(isAttackSpell || !spellSpec || !onActivateSpec) && (
                              <button
                                type="button"
                                onClick={() =>
                                  castSpell(spell.name, spell.epCost, ignoreArmorPenalty)
                                }
                                className="px-2.5 py-1 rounded bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 shrink-0 cursor-pointer"
                              >
                                Conjurar ({totalCost} PE)
                              </button>
                            )}
                          </div>
                        </div>

                        {effectBadges.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {effectBadges.map((b) => (
                              <span
                                key={b}
                                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20 dark:border-accent/30"
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="text-xs text-foreground/90">{spell.description}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ABA 4: MOCHILA */}
      {tab === 'inventory' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-border bg-surface p-3.5">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted font-semibold">Volume de Carga</span>
                <strong
                  className={
                    sheet.computed.isOverloaded ? 'text-danger' : 'text-accent'
                  }
                >
                  {sheet.computed.usedVolume} / {sheet.computed.maxVolume}
                </strong>
              </div>
              <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                <div
                  className={`h-full ${
                    sheet.computed.isOverloaded ? 'bg-danger' : 'bg-accent'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      (sheet.computed.usedVolume / Math.max(1, sheet.computed.maxVolume)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface p-3.5">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted font-semibold">Fragmentos Arcanos</span>
                <strong
                  className={
                    sheet.computed.isOverFragmentLimit ? 'text-danger' : 'text-accent'
                  }
                >
                  {sheet.computed.usedArcaneFragments} / {sheet.computed.arcaneFragmentLimit}
                </strong>
              </div>
              <p className="text-[11px] text-muted">Limite = CAR + (Prof × 2)</p>
            </div>

            <div className="rounded-lg border border-border bg-surface p-3.5 flex items-center justify-between gap-2 text-xs">
              {(
                [
                  ['trocados', 'T$'],
                  ['pilas', 'P$'],
                  ['kurmacs', 'K$'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="flex flex-col items-center gap-1">
                  <span className="text-muted font-bold">{label}</span>
                  <input
                    type="number"
                    min={0}
                    value={sheet.currency[field]}
                    onChange={(e) =>
                      onUpdate({
                        ...sheet,
                        currency: {
                          ...sheet.currency,
                          [field]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-16 rounded border border-border bg-surface-elevated px-1.5 py-1 text-center font-semibold"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Lista de Itens */}
          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <h3 className="font-display font-bold text-base">Itens na Mochila</h3>
            {sheet.inventory.length === 0 ? (
              <p className="text-xs text-muted">Mochila vazia.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {sheet.inventory.map((item) => {
                  const isEquipped =
                    sheet.equippedArmorId === item.instanceId ||
                    sheet.equippedShieldId === item.instanceId ||
                    sheet.wieldedMainHandId === item.instanceId;
                  const canEquip =
                    item.category === 'armadura_leve' ||
                    item.category === 'armadura_pesada' ||
                    item.category === 'escudo' ||
                    Boolean(item.damage);
                  return (
                    <div
                      key={item.instanceId}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <span className="font-semibold">
                          {item.name}
                          {item.quantity > 1 ? ` ×${item.quantity}` : ''}
                        </span>
                        <span className="ml-2 text-xs text-muted">
                          Vol {item.volume * item.quantity}
                          {item.damage ? ` · ${item.damage}` : ''}
                          {item.damageReduction ? ` · RD ${item.damageReduction}` : ''}
                        </span>
                        {item.description && (
                          <p className="text-[11px] text-muted mt-0.5">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {canEquip && (
                          <button
                            type="button"
                            onClick={() => toggleEquipItem(item)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer ${
                              isEquipped
                                ? 'bg-accent text-accent-foreground border-accent'
                                : 'bg-surface-elevated border-border text-muted hover:text-foreground'
                            }`}
                          >
                            <Shield className="w-3 h-3" />
                            {isEquipped ? 'Equipado' : 'Equipar'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeInventoryItem(item.instanceId)}
                          className="p-1.5 text-muted hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Adicionar do Catálogo */}
          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Adicionar item do catálogo oficial..."
              className="w-full rounded border border-border bg-surface-elevated px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
              {dataRegistry
                .getEquipment({
                  ...DEFAULT_CAMPAIGN_RESTRICTIONS,
                  enabledPacks: allowedSheetPacks,
                })
                .filter((i) => i.name.toLowerCase().includes(itemSearch.toLowerCase()))
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addInventoryFromCatalog(item)}
                    className="text-left rounded border border-border bg-surface-elevated p-2 text-xs hover:border-accent flex items-center justify-between cursor-pointer"
                  >
                    <span>
                      <strong>{item.name}</strong> (Vol {item.volume})
                    </span>
                    <span className="text-accent font-bold">+</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ABA 5: DRAMA & NOTAS */}
      {tab === 'drama' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {legacy && (
            <div className="rounded-lg border border-accent/40 bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-accent">
                  Melancolia: {legacy.melancholy.name}
                </h3>
                <button
                  type="button"
                  disabled={sheet.session.catharsis >= 5}
                  onClick={() =>
                    onUpdate({
                      ...sheet,
                      session: {
                        ...sheet.session,
                        catharsis: Math.min(5, sheet.session.catharsis + 1),
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded bg-accent text-accent-foreground text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  +1 Catarse
                </button>
              </div>
              <p className="text-xs italic">{legacy.melancholy.quote}</p>
              <p className="text-xs text-muted">{legacy.melancholy.description}</p>
            </div>
          )}

          {background && (
            <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base">
                  Evento Marcante ({background.name})
                </h3>
                <button
                  type="button"
                  disabled={sheet.session.catharsis >= 5}
                  onClick={() =>
                    onUpdate({
                      ...sheet,
                      session: {
                        ...sheet.session,
                        catharsis: Math.min(5, sheet.session.catharsis + 1),
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded border border-accent/60 text-accent text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  +1 Catarse
                </button>
              </div>
              <p className="text-xs text-muted">{background.definingEvent}</p>
            </div>
          )}

          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <h3 className="font-display font-bold text-sm">Idiomas & Outras Proficiências</h3>
            <p className="text-xs text-muted">
              <strong className="text-foreground">Idiomas:</strong> {sheet.languages.join(', ')}
            </p>
            <p className="text-xs text-muted">
              <strong className="text-foreground">Equipamentos:</strong>{' '}
              {sheet.equipmentProficiencies.join(', ')}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <h3 className="font-display font-bold text-sm">Anotações da Campanha</h3>
            <textarea
              rows={5}
              value={sheet.notes ?? ''}
              onChange={(e) => onUpdate({ ...sheet, notes: e.target.value })}
              placeholder="Anotações de sessão, NPCs, pistas, itens especiais..."
              className="w-full rounded border border-border bg-surface-elevated p-2.5 text-xs focus:outline-none focus:border-accent"
            />
          </div>
        </div>
      )}
    </div>
  );
}

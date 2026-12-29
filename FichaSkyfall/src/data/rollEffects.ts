import type {
  ActiveEffectRollBonus,
  ActiveEffectRollModifier,
  ActiveEffectRollScope,
  AttributeKey,
  BonusDieSpec,
  RollAdvantageMode,
  SkillId,
  SkyfallSheet,
} from '@/types';
import { SKILLS_BY_ID } from './skills';

export interface RollQueryContext {
  kind: 'test' | 'attack';
  attribute?: AttributeKey;
  skillId?: SkillId;
  isInitiative?: boolean;
  isWeaponAttack?: boolean;
  isSpellAttack?: boolean;
  isMelee?: boolean;
  isRanged?: boolean;
}

export interface ResolvedSheetRollEffects {
  /** Modo resultante apenas dos efeitos ativos e condições da ficha */
  effectAdvantage: RollAdvantageMode;
  /** Fontes que concedem vantagem */
  advantageSources: string[];
  /** Fontes que impõem desvantagem */
  disadvantageSources: string[];
  /** Dados extras ao rolar com vantagem (ex.: Persistência Élfica -> 3d20) */
  extraAdvantageDice: number;
  /** Dados ou bônus extras aplicados à rolagem (ex.: Orientação +1d4) */
  bonusDice: Array<{ formula: string; label: string; effectId: string }>;
  /** Dados de dano extra aplicáveis a ataques mágicos (ex.: Derme Catalisadora +1d6 Especial) */
  spellExtraDamageDice: BonusDieSpec[];
  /** Efeitos com consumeOnRoll: true que foram utilizados nesta rolagem */
  consumedEffectIds: string[];
  /** Efeitos com bonusDamageDice.consumeOnAttack: true cujo dado extra foi consumido neste ataque */
  consumedBonusDamageEffectIds: string[];
  /** Rótulos legíveis para exibição na bandeja de dados e tooltips */
  appliedEffectLabels: string[];
}

export interface CombinedRollResolution {
  advantage: RollAdvantageMode;
  extraAdvantageDice: number;
  bonusDice: BonusDieSpec[];
  spellExtraDamageDice: BonusDieSpec[];
  appliedEffectLabels: string[];
  consumedEffectIds: string[];
  consumedBonusDamageEffectIds: string[];
}

const CONDITION_ROLL_RULES: Readonly<
  Record<string, { label: string; modifiers: ActiveEffectRollModifier[] }>
> = {
  invisivel: {
    label: 'Invisível',
    modifiers: [{ mode: 'advantage', scope: { type: 'attacks' } }],
  },
  envenenado: {
    label: 'Envenenado',
    modifiers: [{ mode: 'disadvantage', scope: { type: 'all_rolls' } }],
  },
  amedrontado: {
    label: 'Amedrontado',
    modifiers: [{ mode: 'disadvantage', scope: { type: 'all_rolls' } }],
  },
  caido: {
    label: 'Caído',
    modifiers: [{ mode: 'disadvantage', scope: { type: 'attacks' } }],
  },
  contido: {
    label: 'Contido',
    modifiers: [{ mode: 'disadvantage', scope: { type: 'attacks' } }],
  },
  desorientado: {
    label: 'Desorientado',
    modifiers: [
      { mode: 'disadvantage', scope: { type: 'attacks' } },
      {
        mode: 'disadvantage',
        scope: { type: 'skills', skillIds: ['percepcao', 'intuicao'] },
      },
    ],
  },
};

export function getEspecialistaDieFormula(especialistaLevel: number): string {
  if (especialistaLevel >= 12) return '1d12';
  if (especialistaLevel >= 8) return '1d10';
  if (especialistaLevel >= 4) return '1d8';
  return '1d6';
}

export function resolveRollBonusFormula(
  formula: string,
  sheet: SkyfallSheet
): string {
  if (formula === 'specialized_die') {
    const espLvl = sheet.computed.classLevelsMap.especialista ?? 1;
    return getEspecialistaDieFormula(espLvl);
  }
  return formula;
}

export function matchesRollScope(
  scope: ActiveEffectRollScope,
  query: RollQueryContext
): boolean {
  switch (scope.type) {
    case 'all_rolls':
      return true;
    case 'all_tests':
      return query.kind === 'test';
    case 'initiative':
      return Boolean(query.isInitiative);
    case 'attacks': {
      if (query.kind !== 'attack') return false;
      if (scope.meleeOnly && !query.isMelee) return false;
      if (scope.rangedOnly && !query.isRanged) return false;
      if (scope.spellOnly && !query.isSpellAttack) return false;
      if (scope.weaponOnly && !query.isWeaponAttack) return false;
      return true;
    }
    case 'attributes':
      return (
        query.kind === 'test' &&
        query.attribute !== undefined &&
        scope.attributes.includes(query.attribute)
      );
    case 'skills':
      return (
        query.kind === 'test' &&
        query.skillId !== undefined &&
        scope.skillIds.includes(query.skillId) &&
        (!scope.attribute || query.attribute === scope.attribute)
      );
  }
}

export function resolveRollEffectsForSheet(
  sheet: SkyfallSheet,
  query: RollQueryContext
): ResolvedSheetRollEffects {
  const advantageSources: string[] = [];
  const disadvantageSources: string[] = [];
  let extraAdvantageDice = 0;
  const bonusDice: Array<{ formula: string; label: string; effectId: string }> = [];
  const spellExtraDamageDice: BonusDieSpec[] = [];
  const consumedIds = new Set<string>();
  const consumedBonusDamageIds = new Set<string>();

  const activeEffects = sheet.session.activeEffects ?? [];

  for (const effect of activeEffects) {
    let effectApplied = false;

    for (const mod of effect.rollModifiers ?? []) {
      if (!matchesRollScope(mod.scope, query)) continue;
      effectApplied = true;
      if (mod.mode === 'advantage') {
        if (!advantageSources.includes(effect.name)) {
          advantageSources.push(effect.name);
        }
        if (typeof mod.extraDice === 'number' && mod.extraDice > 0) {
          extraAdvantageDice += mod.extraDice;
        }
      } else {
        if (!disadvantageSources.includes(effect.name)) {
          disadvantageSources.push(effect.name);
        }
      }
    }

    for (const rb of effect.rollBonuses ?? []) {
      if (!matchesRollScope(rb.scope, query)) continue;
      effectApplied = true;
      const formula = resolveRollBonusFormula(rb.formula, sheet);
      bonusDice.push({
        formula,
        label: effect.name,
        effectId: effect.id,
      });
    }

    if (query.kind === 'attack') {
      for (const dmg of effect.bonusDamageDice ?? []) {
        const matchesWeapon =
          Boolean(query.isWeaponAttack) &&
          !(dmg.meleeOnly && query.isRanged) &&
          !(dmg.rangedOnly && !query.isRanged);
        const matchesSpell = Boolean(query.isSpellAttack && dmg.includeSpells);
        if (!matchesWeapon && !matchesSpell) continue;

        const formula = resolveRollBonusFormula(dmg.formula, sheet);
        if (matchesSpell) {
          spellExtraDamageDice.push({
            formula,
            label: dmg.damageType
              ? `${effect.name} (${dmg.damageType})`
              : effect.name,
          });
        }
        if (dmg.consumeOnAttack) {
          consumedBonusDamageIds.add(effect.id);
        }
      }
    }

    if (effectApplied && effect.consumeOnRoll) {
      consumedIds.add(effect.id);
    }
  }

  // Condições ativas (manuais + concedidas por efeitos ativos)
  const conditionSources = new Map<string, string>();
  for (const condId of sheet.session.activeConditionIds ?? []) {
    const rule = CONDITION_ROLL_RULES[condId];
    if (rule) {
      conditionSources.set(condId, `Condição: ${rule.label}`);
    }
  }
  for (const effect of activeEffects) {
    for (const condId of effect.grantedConditionIds ?? []) {
      const rule = CONDITION_ROLL_RULES[condId];
      if (rule && !conditionSources.has(condId)) {
        conditionSources.set(condId, `${effect.name} (${rule.label})`);
      }
    }
  }

  for (const [condId, sourceLabel] of conditionSources.entries()) {
    const rule = CONDITION_ROLL_RULES[condId];
    if (!rule) continue;
    for (const mod of rule.modifiers) {
      if (!matchesRollScope(mod.scope, query)) continue;
      if (mod.mode === 'advantage') {
        if (!advantageSources.includes(sourceLabel)) {
          advantageSources.push(sourceLabel);
        }
      } else if (!disadvantageSources.includes(sourceLabel)) {
        disadvantageSources.push(sourceLabel);
      }
    }
  }

  const hasAdv = advantageSources.length > 0;
  const hasDisadv = disadvantageSources.length > 0;
  const effectAdvantage: RollAdvantageMode =
    hasAdv && hasDisadv
      ? 'normal'
      : hasAdv
        ? 'advantage'
        : hasDisadv
          ? 'disadvantage'
          : 'normal';

  const appliedEffectLabels: string[] = [];
  if (hasAdv && hasDisadv) {
    appliedEffectLabels.push(
      `Vantagem (${advantageSources.join(', ')}) anulada por Desvantagem (${disadvantageSources.join(', ')})`
    );
  } else if (hasAdv) {
    appliedEffectLabels.push(
      `Vantagem: ${advantageSources.join(', ')}${
        extraAdvantageDice > 0 ? ` (+${extraAdvantageDice} dado)` : ''
      }`
    );
  } else if (hasDisadv) {
    appliedEffectLabels.push(`Desvantagem: ${disadvantageSources.join(', ')}`);
  }

  for (const bd of bonusDice) {
    const formatted = bd.formula.startsWith('+') || bd.formula.startsWith('-')
      ? bd.formula
      : `+${bd.formula}`;
    appliedEffectLabels.push(`${formatted} (${bd.label})`);
  }

  for (const sd of spellExtraDamageDice) {
    const formatted =
      sd.formula.startsWith('+') || sd.formula.startsWith('-')
        ? sd.formula
        : `+${sd.formula}`;
    appliedEffectLabels.push(
      sd.label ? `${formatted} dano (${sd.label})` : `${formatted} dano extra`
    );
  }

  return {
    effectAdvantage,
    advantageSources,
    disadvantageSources,
    extraAdvantageDice,
    bonusDice,
    spellExtraDamageDice,
    consumedEffectIds: Array.from(consumedIds),
    consumedBonusDamageEffectIds: Array.from(consumedBonusDamageIds),
    appliedEffectLabels,
  };
}

/**
 * Combina os efeitos ativos/condições da ficha com o modo manual selecionado
 * no Rolador de Dados (respeitando a regra oficial de cancelamento Vantagem + Desvantagem).
 */
export function resolveCombinedRollForSheet(
  sheet: SkyfallSheet,
  query: RollQueryContext,
  manualAdvantageMode: RollAdvantageMode = 'normal'
): CombinedRollResolution {
  const sheetEffects = resolveRollEffectsForSheet(sheet, query);

  const advSources = [
    ...sheetEffects.advantageSources,
    ...(manualAdvantageMode === 'advantage' ? ['Modo manual'] : []),
  ];
  const disadvSources = [
    ...sheetEffects.disadvantageSources,
    ...(manualAdvantageMode === 'disadvantage' ? ['Modo manual'] : []),
  ];

  const hasAdv = advSources.length > 0;
  const hasDisadv = disadvSources.length > 0;
  const advantage: RollAdvantageMode =
    hasAdv && hasDisadv
      ? 'normal'
      : hasAdv
        ? 'advantage'
        : hasDisadv
          ? 'disadvantage'
          : 'normal';

  const appliedEffectLabels: string[] = [];
  if (sheetEffects.advantageSources.length > 0 || sheetEffects.disadvantageSources.length > 0) {
    if (hasAdv && hasDisadv) {
      appliedEffectLabels.push(
        `Vantagem (${advSources.join(', ')}) anulada por Desvantagem (${disadvSources.join(', ')})`
      );
    } else if (hasAdv) {
      appliedEffectLabels.push(
        `Vantagem: ${advSources.join(', ')}${
          sheetEffects.extraAdvantageDice > 0
            ? ` (+${sheetEffects.extraAdvantageDice} dado)`
            : ''
        }`
      );
    } else if (hasDisadv) {
      appliedEffectLabels.push(`Desvantagem: ${disadvSources.join(', ')}`);
    }
  }

  for (const bd of sheetEffects.bonusDice) {
    const formatted =
      bd.formula.startsWith('+') || bd.formula.startsWith('-')
        ? bd.formula
        : `+${bd.formula}`;
    appliedEffectLabels.push(`${formatted} (${bd.label})`);
  }

  for (const sd of sheetEffects.spellExtraDamageDice) {
    const formatted =
      sd.formula.startsWith('+') || sd.formula.startsWith('-')
        ? sd.formula
        : `+${sd.formula}`;
    appliedEffectLabels.push(
      sd.label ? `${formatted} dano (${sd.label})` : `${formatted} dano extra`
    );
  }

  return {
    advantage,
    extraAdvantageDice:
      advantage !== 'normal' ? sheetEffects.extraAdvantageDice : 0,
    bonusDice: sheetEffects.bonusDice.map((bd) => ({
      formula: bd.formula,
      label: bd.label,
    })),
    spellExtraDamageDice: sheetEffects.spellExtraDamageDice,
    appliedEffectLabels,
    consumedEffectIds: sheetEffects.consumedEffectIds,
    consumedBonusDamageEffectIds: sheetEffects.consumedBonusDamageEffectIds,
  };
}

export function formatRollScopeLabel(scope: ActiveEffectRollScope): string {
  switch (scope.type) {
    case 'all_rolls':
      return 'Todos os testes e ataques';
    case 'all_tests':
      return 'Testes de atributo';
    case 'initiative':
      return 'Iniciativa';
    case 'attacks':
      if (scope.meleeOnly) return 'Ataques corpo a corpo';
      if (scope.rangedOnly) return 'Ataques à distância';
      if (scope.spellOnly) return 'Ataques mágicos';
      if (scope.weaponOnly) return 'Ataques com armas';
      return 'Ataques';
    case 'attributes':
      return scope.attributes.join('/');
    case 'skills': {
      const names = scope.skillIds.map((id) => SKILLS_BY_ID[id]?.name ?? id);
      return scope.attribute
        ? `${scope.attribute} (${names.join('/')})`
        : names.join('/');
    }
  }
}

export function formatRollModifierBadge(mod: ActiveEffectRollModifier): string {
  if (mod.label) return mod.label;
  const prefix = mod.mode === 'advantage' ? 'Vantagem' : 'Desvantagem';
  const extra =
    mod.extraDice && mod.extraDice > 0 ? ` (+${mod.extraDice} dado)` : '';
  return `${prefix}: ${formatRollScopeLabel(mod.scope)}${extra}`;
}

export function formatRollBonusBadge(rb: ActiveEffectRollBonus): string {
  if (rb.label) return rb.label;
  const formulaLabel =
    rb.formula === 'specialized_die'
      ? '+Dado Esp.'
      : rb.formula.startsWith('+') || rb.formula.startsWith('-')
        ? rb.formula
        : `+${rb.formula}`;
  return `${formulaLabel} (${formatRollScopeLabel(rb.scope)})`;
}

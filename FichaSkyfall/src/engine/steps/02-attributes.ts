import type { AttributeRecord, SheetBonus, SkyfallSheet } from '@/types';
import { ATTRIBUTE_KEYS } from '@/types';
import { isBonusConditionActive, resolveModifierValue } from '../actions/conditions';
import { getArcaneFragmentLimit, getIntBonusChoices } from '../formulas';

export interface AttributesStepResult {
  effectiveAttributes: AttributeRecord;
  intBonusChoicesAllowed: number;
  arcaneFragmentLimit: number;
  usedArcaneFragments: number;
  isOverFragmentLimit: boolean;
}

/**
 * Step 2: Deriva a camada de atributos efetivos (nunca muta `baseAttributes`),
 * calcula escolhas bônus de INT e Limite de Fragmentação Arcana (CAR + 2×prof).
 */
export function computeAttributesStep(
  sheet: SkyfallSheet,
  bonuses: readonly SheetBonus[],
  proficiencyBonus: number
): AttributesStepResult {
  const effectiveAttributes: AttributeRecord = { ...sheet.baseAttributes };

  // Camada temporária manual (buffs de sessão)
  for (const key of ATTRIBUTE_KEYS) {
    const temp = sheet.tempAttributes?.[key] ?? 0;
    effectiveAttributes[key] += temp;
  }

  // Bônus declarativos com alvo Attribute
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'Attribute') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    const val = resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
    effectiveAttributes[bonus.target.attribute] += val;
  }

  let arcaneFragmentLimit = getArcaneFragmentLimit(
    effectiveAttributes.CAR,
    proficiencyBonus
  );

  for (const bonus of bonuses) {
    if (bonus.target.type !== 'ArcaneFragmentLimit') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    arcaneFragmentLimit += resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
  }

  const usedArcaneFragments = sheet.inventory.reduce((sum, item) => {
    if (!item.attuned || !item.arcaneFragments) return sum;
    return sum + item.arcaneFragments * item.quantity;
  }, 0);

  return {
    effectiveAttributes,
    intBonusChoicesAllowed: getIntBonusChoices(effectiveAttributes.INT),
    arcaneFragmentLimit,
    usedArcaneFragments,
    isOverFragmentLimit: usedArcaneFragments > arcaneFragmentLimit,
  };
}

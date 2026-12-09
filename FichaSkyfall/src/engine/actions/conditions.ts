import type {
  AttributeRecord,
  BonusCondition,
  BonusConditionClause,
  BonusConditionOp,
  Requirement,
  SkyfallSheet,
  StatModifierValue,
} from '@/types';
import {
  getClassLevelsMap,
  getItemByInstanceId,
  isProficientWithEquipmentCategory,
} from '../formulas';

function compareOp(actual: number, op: BonusConditionOp, expected: number): boolean {
  if (op === 'gte') return actual >= expected;
  if (op === 'lte') return actual <= expected;
  return actual === expected;
}

function evaluateClause(
  clause: BonusConditionClause,
  sheet: SkyfallSheet,
  effectiveAttributes: AttributeRecord
): boolean {
  let result = false;
  const wornArmor = getItemByInstanceId(sheet.inventory, sheet.equippedArmorId);
  const wieldedShield = getItemByInstanceId(sheet.inventory, sheet.equippedShieldId);
  const mainHand = getItemByInstanceId(sheet.inventory, sheet.wieldedMainHandId);
  const offHand = getItemByInstanceId(sheet.inventory, sheet.wieldedOffHandId);
  const classMap = getClassLevelsMap(sheet.classLevels);

  switch (clause.kind) {
    case 'wearingArmor':
      result = Boolean(wornArmor);
      break;
    case 'wearingHeavyArmor':
      result = wornArmor?.category === 'armadura_pesada';
      break;
    case 'wieldingShield':
      result = Boolean(wieldedShield);
      break;
    case 'wieldingOneHandedWithFreeOffHand':
      result = Boolean(mainHand && mainHand.hands !== 2 && !offHand && !wieldedShield);
      break;
    case 'wieldingTwoWeapons':
      result = Boolean(mainHand && offHand && mainHand.instanceId !== offHand.instanceId);
      break;
    case 'level':
      result = compareOp(sheet.level, clause.op, clause.value);
      break;
    case 'attribute':
      result = compareOp(effectiveAttributes[clause.attribute], clause.op, clause.value);
      break;
    case 'hasClass':
      result = classMap[clause.classId] > 0;
      break;
    case 'hasPath':
      result = sheet.pathIds.includes(clause.pathId);
      break;
    case 'hasTalent':
      result = sheet.talentIds.includes(clause.talentId);
      break;
    case 'hasLegacy':
      result = sheet.legacyId === clause.legacyId;
      break;
    case 'hasHeritage':
      result = sheet.heritageId === clause.heritageId;
      break;
    case 'hasCurse':
      result = sheet.curseId === clause.curseId;
      break;
    case 'hasProficiency':
      result = sheet.equipmentProficiencies
        .map((p) => p.toLowerCase())
        .includes(clause.proficiency.toLowerCase());
      break;
  }

  return clause.negate ? !result : result;
}

export function isBonusConditionActive(
  condition: BonusCondition | undefined,
  sheet: SkyfallSheet,
  effectiveAttributes: AttributeRecord
): boolean {
  if (!condition || condition.clauses.length === 0) return true;
  if (condition.combinator === 'AND') {
    return condition.clauses.every((c) => evaluateClause(c, sheet, effectiveAttributes));
  }
  return condition.clauses.some((c) => evaluateClause(c, sheet, effectiveAttributes));
}

export function resolveModifierValue(
  modifier: StatModifierValue,
  sheet: SkyfallSheet,
  effectiveAttributes: AttributeRecord,
  proficiencyBonus: number
): number {
  switch (modifier.type) {
    case 'Fixed':
      return modifier.value;
    case 'PerLevel':
      return modifier.valuePerLevel * sheet.level;
    case 'ProficiencyBonus':
      return proficiencyBonus * (modifier.multiplier ?? 1);
    case 'Attribute':
      return effectiveAttributes[modifier.attribute];
    case 'ShieldDR': {
      const shield = getItemByInstanceId(sheet.inventory, sheet.equippedShieldId);
      if (!shield) return 0;
      const prof = isProficientWithEquipmentCategory(
        shield.category,
        shield.name,
        sheet.equipmentProficiencies
      );
      return prof ? (shield.manualStats?.damageReduction ?? shield.damageReduction ?? 0) : 0;
    }
  }
}

/** Avalia pré-requisitos em Forma Normal Disjuntiva (array externo = OR, interno = AND). */
export function meetsRequirements(
  requirements: Requirement[][] | undefined,
  sheet: SkyfallSheet
): boolean {
  if (!requirements || requirements.length === 0) return true;
  const classMap = getClassLevelsMap(sheet.classLevels);

  return requirements.some((group) =>
    group.every((req) => {
      switch (req.type) {
        case 'level':
          return sheet.level >= req.minLevel;
        case 'classLevel':
          return classMap[req.classId] >= req.minLevel;
        case 'legacy':
          return sheet.legacyId === req.legacyId;
        case 'heritage':
          return sheet.heritageId === req.heritageId;
        case 'curse':
          return sheet.curseId === req.curseId;
        case 'path':
          return sheet.pathIds.includes(req.pathId);
        case 'talent':
          return sheet.talentIds.includes(req.talentId);
        case 'attribute':
          return sheet.baseAttributes[req.attribute] >= req.minValue;
      }
    })
  );
}

import type {
  AttributeRecord,
  BonusBreakdownEntry,
  ClassId,
  SheetBonus,
  SkyfallSheet,
} from '@/types';
import { dataRegistry } from '@/data/registry';
import { isBonusConditionActive, resolveModifierValue } from '../actions/conditions';
import { getShadowHealingStatus } from '../formulas';

export interface VitalsStepResult {
  maxHp: number;
  hpBreakdown: BonusBreakdownEntry[];
  hitDiceByClass: Record<ClassId, { die: 6 | 8 | 10; count: number }>;
  totalHitDice: number;
  maxEp: number;
  epBreakdown: BonusBreakdownEntry[];
  maxModificationEp: number;
  shadowHealingStatus: 'normal' | 'halved' | 'blocked';
}

/**
 * Step 3: Calcula PV máximos (com CON retroativa em todos os níveis),
 * Dados de Vida por classe, PE máximos (3 × nível) e Limite de PE em Modificações.
 */
export function computeVitalsStep(
  sheet: SkyfallSheet,
  bonuses: readonly SheetBonus[],
  effectiveAttributes: AttributeRecord,
  proficiencyBonus: number
): VitalsStepResult {
  const hpBreakdown: BonusBreakdownEntry[] = [];
  const hitDiceByClass: Record<ClassId, { die: 6 | 8 | 10; count: number }> = {
    combatente: { die: 10, count: 0 },
    especialista: { die: 8, count: 0 },
    ocultista: { die: 6, count: 0 },
  };

  let baseHpFromLevels = 0;
  const sortedLevels = [...sheet.classLevels].sort(
    (a, b) => a.characterLevel - b.characterLevel
  );

  for (let i = 0; i < sortedLevels.length; i += 1) {
    const entry = sortedLevels[i]!;
    const cls = dataRegistry.getClassById(entry.classId);
    if (!cls) continue;

    hitDiceByClass[entry.classId].count += 1;

    if (i === 0) {
      baseHpFromLevels += cls.initialHpBase;
      hpBreakdown.push({
        label: `1º nível (${cls.name})`,
        value: cls.initialHpBase,
      });
    } else {
      const gain =
        entry.hpGainMethod === 'roll' && typeof entry.hpRollValue === 'number'
          ? Math.max(1, entry.hpRollValue)
          : cls.hpPerLevelFixed;
      baseHpFromLevels += gain;
      hpBreakdown.push({
        label: `Nv. ${entry.characterLevel} (${cls.name})`,
        value: gain,
      });
    }
  }

  // CON retroativa (p. 19): somada em todos os níveis
  const conHp = effectiveAttributes.CON * Math.max(1, sortedLevels.length);
  if (conHp !== 0) {
    hpBreakdown.push({
      label: `Constituição (${effectiveAttributes.CON >= 0 ? '+' : ''}${effectiveAttributes.CON} × ${sortedLevels.length})`,
      value: conHp,
    });
  }

  let hpBonusSum = 0;
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'HP') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    const val = resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
    if (val !== 0) {
      hpBonusSum += val;
      hpBreakdown.push({ label: bonus.source.label, value: val });
    }
  }

  if (sheet.manualOverrides?.bonusHp) {
    hpBonusSum += sheet.manualOverrides.bonusHp;
    hpBreakdown.push({ label: 'Ajuste manual', value: sheet.manualOverrides.bonusHp });
  }

  const calculatedHp = Math.max(1, baseHpFromLevels + conHp + hpBonusSum);
  const maxHp = sheet.manualOverrides?.maxHp ?? calculatedHp;

  // Pontos de Ênfase (3 por nível em todas as classes)
  const epBase = sheet.level * 3;
  const epBreakdown: BonusBreakdownEntry[] = [
    { label: `Nível ${sheet.level} (3 PE/nível)`, value: epBase },
  ];

  let epBonusSum = 0;
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'EP') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    const val = resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
    if (val !== 0) {
      epBonusSum += val;
      epBreakdown.push({ label: bonus.source.label, value: val });
    }
  }

  if (sheet.manualOverrides?.bonusEp) {
    epBonusSum += sheet.manualOverrides.bonusEp;
    epBreakdown.push({ label: 'Ajuste manual', value: sheet.manualOverrides.bonusEp });
  }

  const maxEp = sheet.manualOverrides?.maxEp ?? Math.max(0, epBase + epBonusSum);

  // Limite de PE em Modificações = Bônus de Proficiência + bônus (ex: Tradição Inata +1)
  let maxModificationEp = proficiencyBonus;
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'EPModLimit') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    maxModificationEp += resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
  }

  return {
    maxHp,
    hpBreakdown,
    hitDiceByClass,
    totalHitDice:
      hitDiceByClass.combatente.count +
      hitDiceByClass.especialista.count +
      hitDiceByClass.ocultista.count,
    maxEp,
    epBreakdown,
    maxModificationEp,
    shadowHealingStatus: getShadowHealingStatus(sheet.session.shadowPointsSpent),
  };
}

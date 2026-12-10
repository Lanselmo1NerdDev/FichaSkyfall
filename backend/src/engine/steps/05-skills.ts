import type {
  AttributeRecord,
  BonusBreakdownEntry,
  ProficiencyRank,
  SheetBonus,
  SkillId,
  SkyfallSheet,
} from '@/types';
import { CORE_SKILLS } from '@/data/skills';
import { isBonusConditionActive, resolveModifierValue } from '../actions/conditions';

export type SkillsStepResult = Record<
  SkillId,
  {
    rank: ProficiencyRank;
    defaultAttribute: keyof AttributeRecord;
    total: number;
    otherBonus: number;
    breakdown: BonusBreakdownEntry[];
  }
>;

/**
 * Step 5: Calcula as 15 perícias fixas oficiais do Livro 1.0 aplicando:
 * - Regra de acúmulo na criação (p. 111): proficiência repetida entre
 *   Legado, Herança, Maldição e Antecedente promove automaticamente para Expert!
 * - Proficiente = +proficiência; Expert = +2 × proficiência.
 */
export function computeSkillsStep(
  sheet: SkyfallSheet,
  bonuses: readonly SheetBonus[],
  effectiveAttributes: AttributeRecord,
  proficiencyBonus: number
): SkillsStepResult {
  const originCounts = new Map<SkillId, number>();
  for (const sk of sheet.originSkillGrants) {
    originCounts.set(sk, (originCounts.get(sk) ?? 0) + 1);
  }
  const classSkillSet = new Set(sheet.classSkillGrants);

  const result = {} as SkillsStepResult;

  for (const def of CORE_SKILLS) {
    const originCount = originCounts.get(def.id) ?? 0;
    let rank: ProficiencyRank = 'none';
    if (originCount >= 2) {
      rank = 'expert';
    } else if (originCount === 1 || classSkillSet.has(def.id)) {
      rank = 'proficient';
    }

    // Override manual de grau (ex: talento Expert de Verdade ou edição do jogador)
    const manualRank = sheet.manualSkillRanks?.[def.id];
    if (manualRank) {
      rank = manualRank;
    }

    const attrVal = effectiveAttributes[def.defaultAttribute];
    const breakdown: BonusBreakdownEntry[] = [
      { label: def.defaultAttribute, value: attrVal },
    ];
    let total = attrVal;

    if (rank === 'proficient') {
      total += proficiencyBonus;
      breakdown.push({ label: 'Proficiente', value: proficiencyBonus });
    } else if (rank === 'expert') {
      const exp = proficiencyBonus * 2;
      total += exp;
      breakdown.push({ label: 'Expert (2× Prof.)', value: exp });
    }

    let otherBonus = 0;
    for (const bonus of bonuses) {
      if (bonus.target.type !== 'Skill' || bonus.target.skillId !== def.id) continue;
      if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
      const val = resolveModifierValue(
        bonus.modifier,
        sheet,
        effectiveAttributes,
        proficiencyBonus
      );
      if (val !== 0) {
        otherBonus += val;
        total += val;
        breakdown.push({ label: bonus.source.label, value: val });
      }
    }

    const manualAdj = sheet.manualOverrides?.bonusSkills?.[def.id];
    if (manualAdj) {
      otherBonus += manualAdj;
      total += manualAdj;
      breakdown.push({ label: 'Ajuste manual', value: manualAdj });
    }

    result[def.id] = {
      rank,
      defaultAttribute: def.defaultAttribute,
      total,
      otherBonus,
      breakdown,
    };
  }

  return result;
}

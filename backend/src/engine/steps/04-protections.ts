import type {
  AttributeKey,
  AttributeRecord,
  BonusBreakdownEntry,
  DamageType,
  SheetBonus,
  SkyfallSheet,
} from '@/types';
import {
  ATTRIBUTE_KEYS,
  MENTAL_ATTRIBUTES,
  PHYSICAL_ATTRIBUTES,
} from '@/types';
import { isBonusConditionActive, resolveModifierValue } from '../actions/conditions';
import {
  getItemByInstanceId,
  isProficientWithEquipmentCategory,
} from '../formulas';

export interface ProtectionsStepResult {
  protections: Record<
    AttributeKey,
    { total: number; proficient: boolean; breakdown: BonusBreakdownEntry[] }
  >;
  physicalDamageReduction: number;
  rdBreakdown: BonusBreakdownEntry[];
  armorArcanePenaltyEp: number;
  resistances: DamageType[];
  immunities: DamageType[];
  vulnerabilities: DamageType[];
}

/**
 * Step 4: Calcula as 6 Proteções (`10 + attr + prof? + bônus`), a Redução de Dano
 * de Armadura/Escudo (apenas se proficiente — p. 227), a penalidade arcana de
 * armadura em PE (p. 268) e resistências/imunidades com regra de acúmulo (p. 111).
 */
export function computeProtectionsStep(
  sheet: SkyfallSheet,
  bonuses: readonly SheetBonus[],
  effectiveAttributes: AttributeRecord,
  proficiencyBonus: number
): ProtectionsStepResult {
  const profSet = new Set(sheet.protectionProficiencies);
  const protections = {} as ProtectionsStepResult['protections'];

  for (const attr of ATTRIBUTE_KEYS) {
    const proficient = profSet.has(attr);
    const breakdown: BonusBreakdownEntry[] = [
      { label: 'Base', value: 10 },
      { label: attr, value: effectiveAttributes[attr] },
    ];
    let total = 10 + effectiveAttributes[attr];

    if (proficient) {
      total += proficiencyBonus;
      breakdown.push({ label: 'Proficiência', value: proficiencyBonus });
    }

    const isPhysical = PHYSICAL_ATTRIBUTES.includes(attr);
    const isMental = MENTAL_ATTRIBUTES.includes(attr);

    for (const bonus of bonuses) {
      const matches =
        (bonus.target.type === 'Protection' && bonus.target.attribute === attr) ||
        (bonus.target.type === 'PhysicalProtections' && isPhysical) ||
        (bonus.target.type === 'MentalProtections' && isMental) ||
        bonus.target.type === 'AllProtections';
      if (!matches) continue;
      if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;

      const val = resolveModifierValue(
        bonus.modifier,
        sheet,
        effectiveAttributes,
        proficiencyBonus
      );
      if (val !== 0) {
        total += val;
        breakdown.push({ label: bonus.source.label, value: val });
      }
    }

    const manualAdj = sheet.manualOverrides?.bonusProtection?.[attr];
    if (manualAdj) {
      total += manualAdj;
      breakdown.push({ label: 'Ajuste manual', value: manualAdj });
    }

    // Piso mínimo de Proteções físicas concedido por efeitos ativos (ex.: Pele-Casca = 16)
    if (isPhysical) {
      for (const effect of sheet.session.activeEffects ?? []) {
        if (
          typeof effect.minPhysicalProtection === 'number' &&
          total < effect.minPhysicalProtection
        ) {
          const delta = effect.minPhysicalProtection - total;
          total = effect.minPhysicalProtection;
          breakdown.push({ label: effect.name, value: delta });
        }
      }
    }

    protections[attr] = { total, proficient, breakdown };
  }

  // Redução de Dano Física (Armadura + Escudo se proficiente + bônus)
  const rdBreakdown: BonusBreakdownEntry[] = [];
  let physicalDamageReduction = 0;
  let armorArcanePenaltyEp = 0;

  const isNacarItem = (item?: { name: string; descriptors?: string[] }): boolean =>
    Boolean(
      item &&
        ((item.descriptors ?? []).some((d) => {
          const up = d.trim().toUpperCase();
          return up === 'NÁCAR' || up === 'NACAR';
        }) ||
          /\bn[aá]car\b/i.test(item.name))
    );

  const wornArmor = getItemByInstanceId(sheet.inventory, sheet.equippedArmorId);
  if (wornArmor) {
    const armorRd =
      wornArmor.manualStats?.damageReduction ?? wornArmor.damageReduction ?? 0;
    const isProf = isProficientWithEquipmentCategory(
      wornArmor.category,
      wornArmor.name,
      sheet.equipmentProficiencies
    );
    if (isProf && armorRd > 0) {
      physicalDamageReduction += armorRd;
      rdBreakdown.push({ label: wornArmor.name, value: armorRd });
    }
    // Penalidade arcana aplica enquanto veste armadura/escudo (p. 268), exceto material Nácar
    if (!isNacarItem(wornArmor)) {
      armorArcanePenaltyEp += armorRd;
    }
  }

  const shield = getItemByInstanceId(sheet.inventory, sheet.equippedShieldId);
  if (shield) {
    const shieldRd =
      shield.manualStats?.damageReduction ?? shield.damageReduction ?? 0;
    const isProf = isProficientWithEquipmentCategory(
      shield.category,
      shield.name,
      sheet.equipmentProficiencies
    );
    if (isProf && shieldRd > 0) {
      physicalDamageReduction += shieldRd;
      rdBreakdown.push({ label: shield.name, value: shieldRd });
    }
    if (!isNacarItem(shield)) {
      armorArcanePenaltyEp += shieldRd;
    }
  }

  // Herança Magiprotetor (Kishin) ignora penalidade arcana de armadura
  if (sheet.heritageId === 'kishin-magiprotetor') {
    armorArcanePenaltyEp = 0;
  }

  for (const bonus of bonuses) {
    if (bonus.target.type !== 'DamageReduction') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    const val = resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
    if (val !== 0) {
      physicalDamageReduction += val;
      rdBreakdown.push({ label: bonus.source.label, value: val });
    }
  }

  if (sheet.manualOverrides?.bonusRd) {
    physicalDamageReduction += sheet.manualOverrides.bonusRd;
    rdBreakdown.push({ label: 'Ajuste manual', value: sheet.manualOverrides.bonusRd });
  }

  // Resistências, Imunidades e Vulnerabilidades (p. 111: 2× resistência de criação → Imunidade!)
  const originResCounts = new Map<DamageType, number>();
  const resistancesSet = new Set<DamageType>();
  const immunitiesSet = new Set<DamageType>();
  const vulnerabilitiesSet = new Set<DamageType>();

  for (const res of sheet.originResistanceGrants) {
    originResCounts.set(res, (originResCounts.get(res) ?? 0) + 1);
  }

  for (const bonus of bonuses) {
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    if (bonus.target.type === 'DamageResistance') {
      const isOriginSource =
        bonus.source.type === 'legacy' ||
        bonus.source.type === 'heritage' ||
        bonus.source.type === 'curse' ||
        bonus.source.type === 'background';
      if (isOriginSource) {
        originResCounts.set(
          bonus.target.damageType,
          (originResCounts.get(bonus.target.damageType) ?? 0) + 1
        );
      } else {
        resistancesSet.add(bonus.target.damageType);
      }
    } else if (bonus.target.type === 'DamageImmunity') {
      immunitiesSet.add(bonus.target.damageType);
    } else if (bonus.target.type === 'DamageVulnerability') {
      vulnerabilitiesSet.add(bonus.target.damageType);
    }
  }

  for (const [dmgType, count] of originResCounts.entries()) {
    if (count >= 2) {
      immunitiesSet.add(dmgType);
    } else if (count === 1) {
      resistancesSet.add(dmgType);
    }
  }

  // Imunidade prevalece sobre resistência na listagem final
  for (const imm of immunitiesSet) {
    resistancesSet.delete(imm);
  }

  return {
    protections,
    physicalDamageReduction: Math.max(0, physicalDamageReduction),
    rdBreakdown,
    armorArcanePenaltyEp: Math.max(0, armorArcanePenaltyEp),
    resistances: Array.from(resistancesSet),
    immunities: Array.from(immunitiesSet),
    vulnerabilities: Array.from(vulnerabilitiesSet),
  };
}

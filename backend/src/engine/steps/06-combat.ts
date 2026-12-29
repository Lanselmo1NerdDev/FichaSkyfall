import type {
  AttributeKey,
  AttributeRecord,
  BonusBreakdownEntry,
  ComputedAttack,
  CreatureSize,
  SheetBonus,
  SkyfallSheet,
} from '@/types';
import { dataRegistry } from '@/data/registry';
import { isBonusConditionActive, resolveModifierValue } from '../actions/conditions';
import {
  getClassLevelsMap,
  getCombatentePowerfulAttack,
  getMaxVolume,
  isProficientWithEquipmentCategory,
} from '../formulas';

export interface CombatStepResult {
  initiative: number;
  size: CreatureSize;
  baseDisplacement: number;
  effectiveDisplacement: number;
  displacementBreakdown: BonusBreakdownEntry[];
  specialMovements: Partial<Record<'natacao' | 'escalada' | 'voo' | 'escavar', number>>;
  usedVolume: number;
  maxVolume: number;
  isOverloaded: boolean;
  isAboveHardVolumeLimit: boolean;
  spellAttackBonus: number;
  attacks: ComputedAttack[];
}

/**
 * Step 6: Calcula Iniciativa, Tamanho, Deslocamento, Volume/Sobrecarga (Tabela 3-1),
 * Bônus de Ataque Mágico e a tabela de Ataques de todas as armas no inventário.
 */
export function computeCombatStep(
  sheet: SkyfallSheet,
  bonuses: readonly SheetBonus[],
  effectiveAttributes: AttributeRecord,
  proficiencyBonus: number
): CombatStepResult {
  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  const classMap = getClassLevelsMap(sheet.classLevels);

  // Tamanho
  const size: CreatureSize =
    heritage?.sizeOverride ??
    (legacy?.size === 'Pequeno ou Médio' ? 'Médio' : legacy?.size ?? 'Médio');

  // Deslocamento base + herança + bônus (incluindo efeitos ativos)
  const legacyMove = legacy?.displacement ?? 9;
  const displacementBreakdown: BonusBreakdownEntry[] = [
    { label: legacy?.name ? `Legado (${legacy.name})` : 'Base', value: legacyMove },
  ];
  let baseDisplacement = legacyMove;

  if (heritage?.displacementBonus) {
    baseDisplacement += heritage.displacementBonus;
    displacementBreakdown.push({
      label: `Herança (${heritage.name})`,
      value: heritage.displacementBonus,
    });
  }

  for (const bonus of bonuses) {
    if (bonus.target.type !== 'Displacement') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    const val = resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
    if (val !== 0) {
      baseDisplacement += val;
      displacementBreakdown.push({ label: bonus.source.label, value: val });
    }
  }

  if (typeof sheet.manualOverrides?.displacement === 'number') {
    const delta = sheet.manualOverrides.displacement - baseDisplacement;
    baseDisplacement = sheet.manualOverrides.displacement;
    if (delta !== 0) {
      displacementBreakdown.push({ label: 'Ajuste manual', value: delta });
    }
  }

  // Multiplicadores temporários de deslocamento (ex.: Velocidade de Enoch ×2)
  for (const effect of sheet.session.activeEffects ?? []) {
    if (
      typeof effect.displacementMultiplier === 'number' &&
      effect.displacementMultiplier > 0 &&
      effect.displacementMultiplier !== 1
    ) {
      const multiplied = Math.round(baseDisplacement * effect.displacementMultiplier * 10) / 10;
      const delta = Math.round((multiplied - baseDisplacement) * 10) / 10;
      baseDisplacement = multiplied;
      if (delta !== 0) {
        displacementBreakdown.push({
          label: `${effect.name} (×${effect.displacementMultiplier})`,
          value: delta,
        });
      }
    }
  }

  baseDisplacement = Math.max(0, baseDisplacement);

  const specialMovements = { ...(heritage?.specialMovements ?? {}) };

  // Deslocamento Perigoso (Anuro): +3 m também se aplica a escalada e natação pré-existentes
  // (terrestre já recebe +3 m via sheetBonus; natação do traço Anfíbio acompanha o terrestre)
  const hasDeslocamentoPerigoso = sheet.talentIds.includes('anuro-deslocamento-perigoso');
  if (hasDeslocamentoPerigoso) {
    if (typeof specialMovements.escalada === 'number' && specialMovements.escalada > 0) {
      specialMovements.escalada += 3;
    }
    if (typeof specialMovements.natacao === 'number' && specialMovements.natacao > 0) {
      specialMovements.natacao += 3;
    }
  }

  // Deslocamento Titânico (Elfe): para Elfes da Corte do Outono, +3 m também entra em Natação
  if (
    sheet.heritageId === 'elfe-outono' &&
    sheet.talentIds.includes('elfe-deslocamento-titanico') &&
    typeof specialMovements.natacao === 'number' &&
    specialMovements.natacao > 0
  ) {
    specialMovements.natacao += 3;
  }

  // Volume / Carga (Tabela 3-1, p. 219)
  let maxVolume = getMaxVolume(effectiveAttributes.FOR);
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'MaxVolume') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    maxVolume += resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
  }
  if (typeof sheet.manualOverrides?.maxVolume === 'number') {
    maxVolume = sheet.manualOverrides.maxVolume;
  }

  const usedVolume = sheet.inventory.reduce(
    (sum, item) => sum + item.volume * item.quantity,
    0
  );
  const isOverloaded = usedVolume > maxVolume;
  const isAboveHardVolumeLimit = usedVolume > maxVolume * 2;

  // Sobrecarga reduz deslocamento pela metade (p. 219); Contido/Atordoado reduz a 0
  const allConditionIds = [
    ...(sheet.session.activeConditionIds ?? []),
    ...(sheet.session.activeEffects ?? []).flatMap((e) => e.grantedConditionIds ?? []),
  ];
  const hasZeroMoveCondition = allConditionIds.some(
    (c) => c === 'contido' || c === 'atordoado' || c === 'paralisado' || c === 'inconsciente' || c === 'petrificado'
  );
  let effectiveDisplacement = baseDisplacement;
  if (hasZeroMoveCondition) {
    effectiveDisplacement = 0;
  } else if (isOverloaded) {
    effectiveDisplacement = Math.floor((baseDisplacement / 2) * 10) / 10;
  }

  // Aplica restrições de movimento (Contido/Atordoado -> 0; Sobrecarga -> metade) aos movimentos especiais fixos
  if (hasZeroMoveCondition) {
    delete specialMovements.escalada;
    delete specialMovements.natacao;
    delete specialMovements.voo;
    delete specialMovements.escavar;
  } else if (isOverloaded) {
    for (const key of ['escalada', 'natacao', 'voo', 'escavar'] as const) {
      const val = specialMovements[key];
      if (typeof val === 'number' && val > 0) {
        specialMovements[key] = Math.floor((val / 2) * 10) / 10;
      }
    }
  }

  // Traço Anfíbio (Anuro): natação igual ao deslocamento terrestre em todas as heranças
  if (sheet.legacyId === 'anuro') {
    if (effectiveDisplacement > 0) {
      specialMovements.natacao = Math.max(
        specialMovements.natacao ?? 0,
        effectiveDisplacement
      );
    } else {
      delete specialMovements.natacao;
    }
  }

  // Movimentos especiais concedidos por efeitos ativos (ex.: Aspecto Aracnoide)
  for (const effect of sheet.session.activeEffects ?? []) {
    for (const mov of effect.specialMovements ?? []) {
      let val = mov.matchTerrestrial ? effectiveDisplacement : (mov.value ?? 0);
      if (!mov.matchTerrestrial && val > 0) {
        if (hasDeslocamentoPerigoso && (mov.kind === 'escalada' || mov.kind === 'natacao')) {
          val += 3;
        }
        if (hasZeroMoveCondition) {
          val = 0;
        } else if (isOverloaded) {
          val = Math.floor((val / 2) * 10) / 10;
        }
      }
      if (val > 0) {
        specialMovements[mov.kind] = Math.max(specialMovements[mov.kind] ?? 0, val);
      }
    }
  }

  // Iniciativa (p. 40): DES + bônus
  let initiative = effectiveAttributes.DES;
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'Initiative') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    initiative += resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
  }
  if (sheet.manualOverrides?.bonusInitiative) {
    initiative += sheet.manualOverrides.bonusInitiative;
  }

  // Bônus de Ataque Mágico (p. 42, 149): usa atributo-chave de Ocultista ou o maior entre INT/SAB/CAR
  const mentalKeys: readonly ('INT' | 'SAB' | 'CAR')[] = ['INT', 'SAB', 'CAR'];
  let highestMental: 'INT' | 'SAB' | 'CAR' = 'INT';
  for (const key of mentalKeys) {
    if (effectiveAttributes[key] > effectiveAttributes[highestMental]) {
      highestMental = key;
    }
  }
  const spellAttr = sheet.spellcastingAttribute ?? highestMental;
  const isSpellProficient = classMap.ocultista > 0;
  let spellAttackBonus =
    effectiveAttributes[spellAttr] + (isSpellProficient ? proficiencyBonus : 0);
  for (const bonus of bonuses) {
    if (bonus.target.type !== 'SpellAttack') continue;
    if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
    spellAttackBonus += resolveModifierValue(
      bonus.modifier,
      sheet,
      effectiveAttributes,
      proficiencyBonus
    );
  }
  if (sheet.manualOverrides?.bonusSpellAttack) {
    spellAttackBonus += sheet.manualOverrides.bonusSpellAttack;
  }

  // Tabela de Ataques das Armas
  const powerfulAttack = getCombatentePowerfulAttack(classMap.combatente);
  const amplifyNote = powerfulAttack
    ? `Ampliar ${powerfulAttack.threshold}+ (+${powerfulAttack.bonusDice})`
    : undefined;

  const weaponCategories = new Set([
    'arma_simples',
    'arma_marcial',
    'arma_fogo',
    'arma_regional',
  ]);

  const activeEffects = sheet.session.activeEffects ?? [];
  const totalMeleeReachBonus = activeEffects.reduce(
    (sum, effect) =>
      sum + (typeof effect.meleeReachBonus === 'number' ? effect.meleeReachBonus : 0),
    0
  );
  const useSpellcastingAttrForWeapons = activeEffects.some(
    (effect) => Boolean(effect.useSpellcastingAttrForWeapons)
  );

  const formatMeters = (val: number): string => {
    const rounded = Math.round(val * 10) / 10;
    return String(rounded).replace('.', ',');
  };

  const computeBoostedMeleeRange = (
    rawRange: string | undefined,
    bonusMeters: number
  ): string => {
    const bonusStr = `+${formatMeters(bonusMeters)} m`;
    if (rawRange) {
      const mMatch = rawRange.match(/(\d+(?:[.,]\d+)?)\s*m/i);
      if (mMatch?.[1]) {
        const baseMeters = Number.parseFloat(mMatch[1].replace(',', '.'));
        if (Number.isFinite(baseMeters)) {
          return `${formatMeters(baseMeters + bonusMeters)} m (${bonusStr})`;
        }
      }
      return `${rawRange} (${bonusStr})`;
    }
    return `${formatMeters(1.5 + bonusMeters)} m (${bonusStr})`;
  };

  const attacks: ComputedAttack[] = sheet.inventory
    .filter((item) => weaponCategories.has(item.category) && item.damage)
    .map((item) => {
      const isRanged = Boolean(item.isRanged);
      const defaultAttr: AttributeKey = isRanged ? 'DES' : 'FOR';
      const attr: AttributeKey = useSpellcastingAttrForWeapons
        ? spellAttr
        : defaultAttr;
      const isProficient = isProficientWithEquipmentCategory(
        item.category,
        item.name,
        sheet.equipmentProficiencies
      );

      let attackBonus =
        effectiveAttributes[attr] + (isProficient ? proficiencyBonus : 0);
      let flatDamageBonus = effectiveAttributes[attr];

      for (const bonus of bonuses) {
        if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
        if (bonus.target.type === 'WeaponAttack') {
          if (bonus.target.rangedOnly && !isRanged) continue;
          if (bonus.target.meleeOnly && isRanged) continue;
          attackBonus += resolveModifierValue(
            bonus.modifier,
            sheet,
            effectiveAttributes,
            proficiencyBonus
          );
        } else if (bonus.target.type === 'WeaponDamage') {
          if (bonus.target.rangedOnly && !isRanged) continue;
          if (bonus.target.meleeOnly && isRanged) continue;
          flatDamageBonus += resolveModifierValue(
            bonus.modifier,
            sheet,
            effectiveAttributes,
            proficiencyBonus
          );
        }
      }

      if (typeof item.manualStats?.attackBonus === 'number') {
        attackBonus = item.manualStats.attackBonus;
      }

      const sign = flatDamageBonus >= 0 ? `+${flatDamageBonus}` : `${flatDamageBonus}`;
      const damageFormula =
        item.manualStats?.damage ??
        `${item.damage}${flatDamageBonus !== 0 ? sign : ''}`;

      const extraDamageDice = activeEffects.flatMap((effect) =>
        (effect.bonusDamageDice ?? [])
          .filter((d) => !(d.meleeOnly && isRanged) && !(d.rangedOnly && !isRanged))
          .map((d) => ({
            formula: d.formula,
            damageType: d.damageType,
            sourceName: effect.name,
          }))
      );

      const rangeBoosted = !isRanged && totalMeleeReachBonus > 0;
      const resolvedRange = rangeBoosted
        ? computeBoostedMeleeRange(item.range, totalMeleeReachBonus)
        : item.range;

      // Material Nácar: armas feitas de nácar causam dano como se fossem MÁGICAS
      const isNacarWeapon =
        item.descriptors.some((d) => {
          const up = d.trim().toUpperCase();
          return up === 'NÁCAR' || up === 'NACAR';
        }) || /\bn[aá]car\b/i.test(item.name);
      const resolvedDescriptors = isNacarWeapon
        ? Array.from(new Set([...item.descriptors, 'NÁCAR', 'MÁGICA']))
        : item.descriptors;

      return {
        itemInstanceId: item.instanceId,
        name: item.name,
        attackBonus,
        attackAttribute: attr,
        isProficient,
        damageFormula,
        damageType: item.damageType,
        range: resolvedRange,
        ...(rangeBoosted ? { rangeBoosted: true } : {}),
        isRanged,
        ...(extraDamageDice.length > 0 ? { extraDamageDice } : {}),
        descriptors: resolvedDescriptors,
        amplifyNote,
        amplifyThreshold: powerfulAttack?.threshold,
        amplifyBonusDice: powerfulAttack?.bonusDice,
      };
    });

  // Armas Naturais de Legado: Armas Dracônicas (Draco)
  // 1d6, LEVE, sempre proficiente, escolhe FOR ou DES (padrão = maior bônus), recebe Ataque Poderoso e bônus corpo a corpo
  if (sheet.legacyId === 'draco') {
    const defaultNaturalAttr: AttributeKey =
      effectiveAttributes.DES > effectiveAttributes.FOR ? 'DES' : 'FOR';
    const attr: AttributeKey = useSpellcastingAttrForWeapons
      ? spellAttr
      : defaultNaturalAttr;
    const selectableAttributes: AttributeKey[] = useSpellcastingAttrForWeapons
      ? Array.from(new Set<AttributeKey>([spellAttr, 'FOR', 'DES']))
      : ['FOR', 'DES'];

    let attackBonus = effectiveAttributes[attr] + proficiencyBonus;
    let flatDamageBonus = effectiveAttributes[attr];

    for (const bonus of bonuses) {
      if (!isBonusConditionActive(bonus.condition, sheet, effectiveAttributes)) continue;
      if (bonus.target.type === 'WeaponAttack') {
        if (bonus.target.rangedOnly) continue;
        attackBonus += resolveModifierValue(
          bonus.modifier,
          sheet,
          effectiveAttributes,
          proficiencyBonus
        );
      } else if (bonus.target.type === 'WeaponDamage') {
        if (bonus.target.rangedOnly) continue;
        flatDamageBonus += resolveModifierValue(
          bonus.modifier,
          sheet,
          effectiveAttributes,
          proficiencyBonus
        );
      }
    }

    const sign = flatDamageBonus >= 0 ? `+${flatDamageBonus}` : `${flatDamageBonus}`;
    const damageFormula = `1d6${flatDamageBonus !== 0 ? sign : ''}`;
    const extraDamageDice = activeEffects.flatMap((effect) =>
      (effect.bonusDamageDice ?? [])
        .filter((d) => !d.rangedOnly)
        .map((d) => ({
          formula: d.formula,
          damageType: d.damageType,
          sourceName: effect.name,
        }))
    );

    const rangeBoosted = totalMeleeReachBonus > 0;
    const resolvedRange = rangeBoosted
      ? computeBoostedMeleeRange('1,5 m', totalMeleeReachBonus)
      : '1,5 m';

    attacks.push({
      itemInstanceId: 'natural-draco-armas-draconicas',
      name: 'Armas Dracônicas',
      attackBonus,
      attackAttribute: attr,
      selectableAttributes,
      isProficient: true,
      damageFormula,
      damageType: 'Cortante',
      damageVariants: [
        { id: 'garras', label: 'Garras', damageType: 'Cortante' },
        { id: 'presas', label: 'Presas', damageType: 'Perfurante' },
        { id: 'cauda', label: 'Cauda', damageType: 'Contundente' },
      ],
      range: resolvedRange,
      ...(rangeBoosted ? { rangeBoosted: true } : {}),
      isRanged: false,
      isNaturalWeapon: true,
      ...(extraDamageDice.length > 0 ? { extraDamageDice } : {}),
      descriptors: ['DRACO', 'NATURAL', 'LEVE'],
      amplifyNote,
      amplifyThreshold: powerfulAttack?.threshold,
      amplifyBonusDice: powerfulAttack?.bonusDice,
    });
  }

  return {
    initiative,
    size,
    baseDisplacement,
    effectiveDisplacement,
    displacementBreakdown,
    specialMovements,
    usedVolume,
    maxVolume,
    isOverloaded,
    isAboveHardVolumeLimit,
    spellAttackBonus,
    attacks,
  };
}

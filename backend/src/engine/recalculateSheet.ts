import type { SkyfallSheet } from '@/types';
import { getClassLevelsMap, getProficiencyBonus } from './formulas';
import { collectSheetBonuses } from './steps/01-collectBonuses';
import { computeAttributesStep } from './steps/02-attributes';
import { computeVitalsStep } from './steps/03-vitals';
import { computeProtectionsStep } from './steps/04-protections';
import { computeSkillsStep } from './steps/05-skills';
import { computeCombatStep } from './steps/06-combat';

/**
 * Pipeline determinístico e idempotente de recálculo completo da ficha Skyfall.
 * Inspirado no `recalculateSheet` do Fichas de Nimb, modularizado em etapas puras.
 */
export function recalculateSheet(sheet: SkyfallSheet): SkyfallSheet {
  const level = Math.max(1, Math.min(12, sheet.classLevels.length || sheet.level));
  const proficiencyBonus = getProficiencyBonus(level);
  const classLevelsMap = getClassLevelsMap(sheet.classLevels);

  // Deduplica listas básicas
  const normalized: SkyfallSheet = {
    ...sheet,
    level,
    languages: Array.from(new Set(sheet.languages)),
    equipmentProficiencies: Array.from(new Set(sheet.equipmentProficiencies)),
    protectionProficiencies: Array.from(new Set(sheet.protectionProficiencies)),
    pathIds: Array.from(new Set(sheet.pathIds)),
    advancedPathIds: Array.from(new Set(sheet.advancedPathIds)),
    spellIds: Array.from(new Set(sheet.spellIds)),
    trickIds: Array.from(new Set(sheet.trickIds)),
    customEffects: Array.isArray(sheet.customEffects) ? sheet.customEffects : [],
    session: {
      ...sheet.session,
      activeConditionIds: Array.isArray(sheet.session.activeConditionIds)
        ? sheet.session.activeConditionIds
        : [],
      activeEffects: Array.isArray(sheet.session.activeEffects)
        ? sheet.session.activeEffects
        : [],
    },
  };

  // Step 1: Coleta limpa de todos os SheetBonuses
  const appliedBonuses = collectSheetBonuses(normalized);

  // Step 2: Atributos efetivos + INT + Fragmentação Arcana
  const attrStep = computeAttributesStep(normalized, appliedBonuses, proficiencyBonus);

  // Step 3: PV, Dados de Vida, PE, Limite de Modificações, Sombra
  const vitalsStep = computeVitalsStep(
    normalized,
    appliedBonuses,
    attrStep.effectiveAttributes,
    proficiencyBonus
  );

  // Step 4: 6 Proteções, RD Física, Penalidade Arcana de Armadura, Resistências/Imunidades
  const protStep = computeProtectionsStep(
    normalized,
    appliedBonuses,
    attrStep.effectiveAttributes,
    proficiencyBonus
  );

  // Step 5: 15 Perícias Fixas (com promoção p.111 → Expert)
  const skills = computeSkillsStep(
    normalized,
    appliedBonuses,
    attrStep.effectiveAttributes,
    proficiencyBonus
  );

  // Step 6: Iniciativa, Tamanho, Deslocamento, Volume/Sobrecarga, Ataques
  const combatStep = computeCombatStep(
    normalized,
    appliedBonuses,
    attrStep.effectiveAttributes,
    proficiencyBonus
  );

  // Step 7: Clamping seguro dos recursos de sessão (sem zerar edições legítimas)
  const clampedSession = {
    ...normalized.session,
    currentHp: Math.min(normalized.session.currentHp, vitalsStep.maxHp),
    currentEp: Math.min(normalized.session.currentEp, vitalsStep.maxEp),
    catharsis: Math.max(0, Math.min(5, normalized.session.catharsis)),
    shadowPointsSpent: Math.max(0, Math.min(5, normalized.session.shadowPointsSpent)),
    deathSavesFailed: Math.max(0, Math.min(3, normalized.session.deathSavesFailed)),
    shortRestsSinceLong: Math.max(0, Math.min(2, normalized.session.shortRestsSinceLong)),
  };

  return {
    ...normalized,
    session: clampedSession,
    appliedBonuses,
    computed: {
      proficiencyBonus,
      effectiveAttributes: attrStep.effectiveAttributes,
      protections: protStep.protections,
      maxHp: vitalsStep.maxHp,
      hpBreakdown: vitalsStep.hpBreakdown,
      hitDiceByClass: vitalsStep.hitDiceByClass,
      totalHitDice: vitalsStep.totalHitDice,
      maxEp: vitalsStep.maxEp,
      epBreakdown: vitalsStep.epBreakdown,
      maxModificationEp: vitalsStep.maxModificationEp,
      physicalDamageReduction: protStep.physicalDamageReduction,
      rdBreakdown: protStep.rdBreakdown,
      armorArcanePenaltyEp: protStep.armorArcanePenaltyEp,
      resistances: protStep.resistances,
      immunities: protStep.immunities,
      vulnerabilities: protStep.vulnerabilities,
      initiative: combatStep.initiative,
      size: combatStep.size,
      baseDisplacement: combatStep.baseDisplacement,
      effectiveDisplacement: combatStep.effectiveDisplacement,
      displacementBreakdown: combatStep.displacementBreakdown,
      specialMovements: combatStep.specialMovements,
      usedVolume: combatStep.usedVolume,
      maxVolume: combatStep.maxVolume,
      isOverloaded: combatStep.isOverloaded,
      isAboveHardVolumeLimit: combatStep.isAboveHardVolumeLimit,
      usedArcaneFragments: attrStep.usedArcaneFragments,
      arcaneFragmentLimit: attrStep.arcaneFragmentLimit,
      isOverFragmentLimit: attrStep.isOverFragmentLimit,
      intBonusChoicesAllowed: attrStep.intBonusChoicesAllowed,
      skills,
      spellAttackBonus: combatStep.spellAttackBonus,
      attacks: combatStep.attacks,
      classLevelsMap,
      shadowHealingStatus: vitalsStep.shadowHealingStatus,
    },
  };
}

import type {
  AttributeKey,
  ClassId,
  ClassLevelRecord,
  OccultistTraditionId,
  SkyfallSheet,
  SpellcastingAttributeKey,
  SpellLayer,
} from '@/types';
import { MAX_ATTRIBUTE_VALUE } from '@/types';
import { getOccultistSpellsKnown } from '@/data/core/classes';
import { getClassLevelsMap } from '../formulas';
import { recalculateSheet } from '../recalculateSheet';

export interface LevelUpRequirements {
  nextCharacterLevel: number;
  chosenClassId: ClassId;
  nextClassLevel: number;
  canMulticlass: boolean;
  isFirstLevelInMulticlass: boolean;
  needsPathSelection: boolean;
  grantsExpandedTalent: boolean;
  needsAdvancedOrSecondPath: boolean;
  needsTalentSelection: boolean;
  grantsHeroiAvancadoAttr: boolean;
  newSpellsCount: number;
  newTricksCount: number;
  maxSpellLayerAvailable?: SpellLayer;
  needsOccultistSetup: boolean;
}

export interface LevelUpSelection {
  classId: ClassId;
  hpGainMethod: 'fixed' | 'roll';
  hpRollValue?: number;
  chosenPathId?: string;
  advancedPathId?: string;
  heroiAvancadoAttribute?: AttributeKey;
  chosenTalentId?: string;
  talentAttributeIncrease?: AttributeKey;
  learnedSpellIds?: string[];
  learnedTrickIds?: string[];
  forgottenSpellId?: string;
  forgottenTrickId?: string;
  occultistTradition?: OccultistTraditionId;
  spellcastingAttribute?: SpellcastingAttributeKey;
  multiclassSkillChoice?: string;
}

/**
 * Regras puras de Subida de Nível (Livro 1.0, p. 131–156):
 * - Multiclasse permitida a partir do 3º nível de personagem (p. 153).
 * - Trilha obrigatória no 2º nível da classe inicial.
 * - 2º nível em classe adicional (multiclasse) concede Talento Expandido (p. 153).
 * - 7º nível em uma classe concede Trilha Avançada (com Herói Avançado +1 attr) OU 2ª Trilha.
 * - Talentos Adquiridos nos níveis 4, 6, 8, 10, 12 de classe.
 */
export function getLevelUpRequirements(
  sheet: SkyfallSheet,
  chosenClassId: ClassId,
  occultistTraditionOverride?: OccultistTraditionId
): LevelUpRequirements {
  const nextCharacterLevel = sheet.level + 1;
  const classMap = getClassLevelsMap(sheet.classLevels);
  const currentClassLevel = classMap[chosenClassId];
  const nextClassLevel = currentClassLevel + 1;

  const initialClassId = sheet.classLevels[0]?.classId ?? chosenClassId;
  const canMulticlass = nextCharacterLevel >= 3;
  const isFirstLevelInMulticlass =
    currentClassLevel === 0 && chosenClassId !== initialClassId;

  const needsPathSelection =
    nextClassLevel === 2 && sheet.pathIds.length === 0;
  const grantsExpandedTalent =
    nextClassLevel === 2 && sheet.pathIds.length > 0;
  const needsAdvancedOrSecondPath = nextClassLevel === 7;
  const needsTalentSelection =
    [4, 6, 8, 10, 12].includes(nextClassLevel) || grantsExpandedTalent;

  // Progressão de Ocultista
  let newSpellsCount = 0;
  let newTricksCount = 0;
  let maxSpellLayerAvailable: SpellLayer | undefined;
  const needsOccultistSetup =
    chosenClassId === 'ocultista' &&
    currentClassLevel === 0 &&
    (!sheet.occultistTradition || !sheet.spellcastingAttribute);

  if (chosenClassId === 'ocultista') {
    const trad = sheet.occultistTradition ?? occultistTraditionOverride ?? 'foco';
    const prev = getOccultistSpellsKnown(trad, currentClassLevel).total;
    const next = getOccultistSpellsKnown(trad, nextClassLevel).total;
    newSpellsCount = Math.max(0, next - prev);

    if (nextClassLevel === 1) newTricksCount = 3;
    else if (nextClassLevel === 5 || nextClassLevel === 9) newTricksCount = 1;

    if (nextClassLevel >= 9) maxSpellLayerAvailable = 'profunda';
    else if (nextClassLevel >= 5) maxSpellLayerAvailable = 'rasa';
    else maxSpellLayerAvailable = 'superficial';
  }

  return {
    nextCharacterLevel,
    chosenClassId,
    nextClassLevel,
    canMulticlass,
    isFirstLevelInMulticlass,
    needsPathSelection,
    grantsExpandedTalent,
    needsAdvancedOrSecondPath,
    needsTalentSelection,
    grantsHeroiAvancadoAttr: needsAdvancedOrSecondPath,
    newSpellsCount,
    newTricksCount,
    maxSpellLayerAvailable,
    needsOccultistSetup,
  };
}

export function applyLevelUp(
  sheet: SkyfallSheet,
  selection: LevelUpSelection
): SkyfallSheet {
  if (sheet.level >= 12) {
    throw new Error('O nível máximo em Skyfall RPG é 12.');
  }

  const reqs = getLevelUpRequirements(sheet, selection.classId);
  const initialClassId = sheet.classLevels[0]?.classId ?? selection.classId;
  if (selection.classId !== initialClassId && !reqs.canMulticlass) {
    throw new Error('Multiclasse só é permitida a partir do 3º nível de personagem.');
  }

  const newRecord: ClassLevelRecord = {
    characterLevel: reqs.nextCharacterLevel,
    classId: selection.classId,
    hpGainMethod: selection.hpGainMethod,
    hpRollValue: selection.hpRollValue,
    chosenPathId: selection.chosenPathId,
    advancedPathId: selection.advancedPathId,
    chosenTalentId: selection.chosenTalentId,
    chosenTalentAttribute: selection.talentAttributeIncrease,
    learnedSpellIds: selection.learnedSpellIds,
    learnedTrickIds: selection.learnedTrickIds,
    forgottenSpellId: selection.forgottenSpellId,
    forgottenTrickId: selection.forgottenTrickId,
  };

  const baseAttributes = { ...sheet.baseAttributes };
  if (
    selection.talentAttributeIncrease &&
    baseAttributes[selection.talentAttributeIncrease] < MAX_ATTRIBUTE_VALUE
  ) {
    baseAttributes[selection.talentAttributeIncrease] += 1;
  }
  if (
    selection.advancedPathId &&
    selection.heroiAvancadoAttribute &&
    baseAttributes[selection.heroiAvancadoAttribute] < MAX_ATTRIBUTE_VALUE
  ) {
    baseAttributes[selection.heroiAvancadoAttribute] += 1;
  }

  const equipmentProficiencies = [...sheet.equipmentProficiencies];
  const protectionProficiencies = [...sheet.protectionProficiencies];

  // Benefício de Primeiro Nível em Multiclasse (p. 153)
  if (reqs.isFirstLevelInMulticlass) {
    if (selection.classId === 'combatente') {
      const hadLight = equipmentProficiencies
        .map((p) => p.toLowerCase())
        .includes('armaduras leves');
      equipmentProficiencies.push('Armaduras Leves', 'Escudos', 'Armas Marciais');
      if (hadLight) {
        equipmentProficiencies.push('Armaduras Pesadas');
      }
    } else if (selection.classId === 'ocultista') {
      const keyAttr = selection.spellcastingAttribute ?? sheet.spellcastingAttribute;
      if (keyAttr) protectionProficiencies.push(keyAttr);
    }
  }

  const pathIds = [...sheet.pathIds];
  if (selection.chosenPathId && !pathIds.includes(selection.chosenPathId)) {
    pathIds.push(selection.chosenPathId);
  }

  const advancedPathIds = [...sheet.advancedPathIds];
  if (selection.advancedPathId && !advancedPathIds.includes(selection.advancedPathId)) {
    advancedPathIds.push(selection.advancedPathId);
  }

  const talentIds = [...sheet.talentIds];
  if (selection.chosenTalentId) {
    talentIds.push(selection.chosenTalentId);
  }

  let spellIds = [...sheet.spellIds];
  if (selection.forgottenSpellId) {
    spellIds = spellIds.filter((s) => s !== selection.forgottenSpellId);
  }
  if (selection.learnedSpellIds) {
    spellIds.push(...selection.learnedSpellIds);
  }

  let trickIds = [...sheet.trickIds];
  if (selection.forgottenTrickId) {
    trickIds = trickIds.filter((t) => t !== selection.forgottenTrickId);
  }
  if (selection.learnedTrickIds) {
    trickIds.push(...selection.learnedTrickIds);
  }

  const prevMaxHp = sheet.computed.maxHp;
  const prevMaxEp = sheet.computed.maxEp;

  const updated = recalculateSheet({
    ...sheet,
    level: reqs.nextCharacterLevel,
    updatedAt: new Date().toISOString(),
    classLevels: [...sheet.classLevels, newRecord],
    baseAttributes,
    equipmentProficiencies,
    protectionProficiencies,
    pathIds,
    advancedPathIds,
    talentIds,
    spellIds,
    trickIds,
    occultistTradition: selection.occultistTradition ?? sheet.occultistTradition,
    spellcastingAttribute:
      selection.spellcastingAttribute ?? sheet.spellcastingAttribute,
  });

  // Soma a diferença de PV/PE máximos aos valores atuais
  const hpGain = Math.max(0, updated.computed.maxHp - prevMaxHp);
  const epGain = Math.max(0, updated.computed.maxEp - prevMaxEp);

  return {
    ...updated,
    session: {
      ...updated.session,
      currentHp: Math.min(updated.computed.maxHp, updated.session.currentHp + hpGain),
      currentEp: Math.min(updated.computed.maxEp, updated.session.currentEp + epGain),
    },
  };
}

/** Reverte o último nível adicionado (padrão RevertLevel do Fichas de Nimb). */
export function revertLastLevel(sheet: SkyfallSheet): SkyfallSheet {
  if (sheet.classLevels.length <= 1) {
    return sheet;
  }
  const removed = sheet.classLevels[sheet.classLevels.length - 1]!;
  const remaining = sheet.classLevels.slice(0, -1);

  const baseAttributes = { ...sheet.baseAttributes };
  if (removed.chosenTalentAttribute) {
    baseAttributes[removed.chosenTalentAttribute] -= 1;
  }

  const talentIds = [...sheet.talentIds];
  if (removed.chosenTalentId) {
    const idx = talentIds.lastIndexOf(removed.chosenTalentId);
    if (idx >= 0) talentIds.splice(idx, 1);
  }

  const pathIds = removed.chosenPathId
    ? sheet.pathIds.filter((p) => p !== removed.chosenPathId)
    : sheet.pathIds;

  const advancedPathIds = removed.advancedPathId
    ? sheet.advancedPathIds.filter((p) => p !== removed.advancedPathId)
    : sheet.advancedPathIds;

  const learnedSet = new Set(removed.learnedSpellIds ?? []);
  const spellIds = sheet.spellIds.filter((s) => !learnedSet.has(s));
  if (removed.forgottenSpellId) spellIds.push(removed.forgottenSpellId);

  const learnedTricks = new Set(removed.learnedTrickIds ?? []);
  const trickIds = sheet.trickIds.filter((t) => !learnedTricks.has(t));
  if (removed.forgottenTrickId) trickIds.push(removed.forgottenTrickId);

  return recalculateSheet({
    ...sheet,
    level: remaining.length,
    updatedAt: new Date().toISOString(),
    classLevels: remaining,
    baseAttributes,
    talentIds,
    pathIds,
    advancedPathIds,
    spellIds,
    trickIds,
  });
}

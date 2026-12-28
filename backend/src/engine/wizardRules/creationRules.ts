import type {
  AttributeGenerationMethod,
  AttributeKey,
  AttributeRecord,
  ClassId,
  ContentPackId,
  InventoryItem,
  OccultistTraditionId,
  SkillId,
  SkyfallSheet,
  SpellcastingAttributeKey,
} from '@/types';
import {
  ATTRIBUTE_KEYS,
  FIXED_ATTRIBUTE_VALUES,
  MAX_ATTRIBUTE_VALUE,
  MAX_INITIAL_FIXED_ATTRIBUTE,
} from '@/types';
import { dataRegistry } from '@/data/registry';
import { getOccultistSpellsKnown } from '@/data/core/classes';
import { getIntBonusChoices } from '../formulas';
import { recalculateSheet } from '../recalculateSheet';
import {
  applyLevelUp,
  getLevelUpRequirements,
  type LevelUpSelection,
} from './levelUpRules';

export type CreationStepId =
  | 'setup'
  | 'legacy'
  | 'background'
  | 'class'
  | 'attributes'
  | 'spells'
  | 'progression'
  | 'equipment'
  | 'details';

export type CurrencyChoiceMode = 'average' | 'roll';

export interface ClassEquipmentChoices {
  combatenteSet1?: 'a' | 'b';
  combatenteSet2?: 'a' | 'b';
  combatenteSet2Weapons?: string[];
  combatenteSet3?: 'a' | 'b';
  especialistaSimpleWeapons?: string[];
  ocultistaSimpleWeapon?: string;
}

export interface BackgroundEquipmentChoices {
  weaponId?: string;
  armorOrShieldId?: string;
}

export interface InitialCurrencyRollState {
  classMode?: CurrencyChoiceMode;
  classRolledTotal?: number;
  classRolls?: number[];
  backgroundMode?: CurrencyChoiceMode;
  backgroundRolledTotal?: number;
  backgroundRolls?: number[];
}

/**
 * Tabela oficial "Criando Personagens Acima do 1º Nível — Dinheiro Inicial" (Livro Básico, p. 437).
 * Valores em Trocados (T$) somados ao equipamento e dinheiro iniciais do 1º nível.
 */
export const ABOVE_LEVEL_1_BONUS_TROCADOS: Readonly<Record<number, number>> = {
  1: 0,
  2: 100,
  3: 200,
  4: 350,
  5: 550,
  6: 1000,
  7: 1500,
  8: 3000,
  9: 4500,
  10: 6000,
  11: 7500,
  12: 10000,
};

export function getAboveLevel1BonusTrocados(level?: number): number {
  const normalized = normalizeTargetLevel(level);
  return ABOVE_LEVEL_1_BONUS_TROCADOS[normalized] ?? 0;
}

export type WizardLevelUpDraft = Partial<LevelUpSelection>;

export interface CreationWizardState {
  campaignId?: string;
  enabledPacks?: ContentPackId[];
  targetLevel?: number;
  levelUpSelections?: WizardLevelUpDraft[];
  legacyId?: string;
  heritageId?: string;
  legacyTalentId?: string;
  curseId?: string;
  backgroundId?: string;
  backgroundSkillChoices?: SkillId[];
  backgroundAptitudeChoices?: string[];
  backgroundLanguages?: string[];
  classId?: ClassId;
  classProtectionChoices?: AttributeKey[];
  classSkillChoices?: SkillId[];
  fightingStyleId?: string;
  specialtyId?: string;
  occultistTradition?: OccultistTraditionId;
  spellcastingAttribute?: SpellcastingAttributeKey;
  attributeMethod: AttributeGenerationMethod;
  baseAttributes: AttributeRecord;
  fixedBonusAttribute?: AttributeKey;
  intBonusSkillChoices?: SkillId[];
  intBonusTrickChoices?: string[];
  initialTrickIds?: string[];
  initialSpellIds?: string[];
  initialInventory?: InventoryItem[];
  initialTrocados?: number;
  classEquipmentChoices?: ClassEquipmentChoices;
  backgroundEquipmentChoices?: BackgroundEquipmentChoices;
  currencyChoices?: InitialCurrencyRollState;
  name?: string;
  pronouns?: string;
  playerName?: string;
  motivation?: string;
  presentationPhrase?: string;
}

export function normalizeTargetLevel(level?: number): number {
  if (typeof level !== 'number' || !Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(12, Math.floor(level)));
}

/**
 * Deriva dinamicamente os passos do Wizard com base nas escolhas atuais
 * (padrão `creationWizardRules.ts` do Fichas de Nimb — 100% puro e testável).
 */
export function getCreationSteps(state: CreationWizardState): CreationStepId[] {
  const steps: CreationStepId[] = ['setup', 'legacy', 'background', 'class', 'attributes'];
  if (state.classId === 'ocultista') {
    steps.push('spells');
  }
  if (normalizeTargetLevel(state.targetLevel) > 1) {
    steps.push('progression');
  }
  steps.push('equipment', 'details');
  return steps;
}

export interface WizardLevelCheckIssue {
  field: string;
  code: string;
  message: string;
  severity: 'error' | 'warning';
}

export function resolveWizardLevelUpSelection(
  state: CreationWizardState,
  index: number,
  initialClassId: ClassId
): LevelUpSelection {
  const raw = state.levelUpSelections?.[index];
  if (!raw) {
    return {
      classId: initialClassId,
      hpGainMethod: 'fixed',
    };
  }
  return {
    ...raw,
    classId: raw.classId ?? initialClassId,
    hpGainMethod: raw.hpGainMethod ?? 'fixed',
  };
}

export function validateWizardProgressionStep(
  sheet: SkyfallSheet,
  rawSelection: WizardLevelUpDraft | undefined,
  initialClassIdOverride?: ClassId
): WizardLevelCheckIssue[] {
  const issues: WizardLevelCheckIssue[] = [];
  const initialClassId =
    initialClassIdOverride ?? sheet.classLevels[0]?.classId ?? 'combatente';
  const lvl = sheet.level + 1;
  const effectiveClassId = rawSelection?.classId ?? initialClassId;
  const selection: LevelUpSelection = {
    ...rawSelection,
    classId: effectiveClassId,
    hpGainMethod: rawSelection?.hpGainMethod ?? 'fixed',
  };

  const reqs = getLevelUpRequirements(
    sheet,
    selection.classId,
    selection.occultistTradition
  );

  if (reqs.canMulticlass && !rawSelection?.classId) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].classId`,
      code: 'CLASS_REQUIRED',
      message: `Nível ${lvl}: escolha a classe deste nível.`,
      severity: 'error',
    });
  } else if (selection.classId !== initialClassId && !reqs.canMulticlass) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].classId`,
      code: 'MULTICLASS_RESTRICTED',
      message: `Nível ${lvl}: multiclasse só é permitida a partir do 3º nível de personagem.`,
      severity: 'error',
    });
  }

  const clsDef = dataRegistry.getClassById(selection.classId);
  if (!clsDef) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].classId`,
      code: 'CLASS_NOT_FOUND',
      message: `Nível ${lvl}: classe "${selection.classId}" inválida.`,
      severity: 'error',
    });
  } else if (!rawSelection?.hpGainMethod) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].hpGainMethod`,
      code: 'HP_GAIN_METHOD_REQUIRED',
      message: `Nível ${lvl}: escolha o ganho de PV (Valor Fixo ou Rolar 1d${clsDef.hitDie}).`,
      severity: 'error',
    });
  } else if (selection.hpGainMethod === 'roll') {
    if (
      typeof selection.hpRollValue !== 'number' ||
      selection.hpRollValue < 1 ||
      selection.hpRollValue > clsDef.hitDie
    ) {
      issues.push({
        field: `levelUpSelections[${lvl - 2}].hpRollValue`,
        code: 'HP_ROLL_OUT_OF_RANGE',
        message: `Nível ${lvl}: rolagem de PV deve estar entre 1 e ${clsDef.hitDie}.`,
        severity: 'error',
      });
    }
  }

  if (reqs.needsOccultistSetup && (!selection.occultistTradition || !selection.spellcastingAttribute)) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].occultistTradition`,
      code: 'OCCULTIST_SETUP_REQUIRED',
      message: `Nível ${lvl}: defina Tradição Ocultista e Atributo-Chave ao adquirir o 1º nível de Ocultista.`,
      severity: 'error',
    });
  }

  if (reqs.needsPathSelection) {
    if (!selection.chosenPathId) {
      issues.push({
        field: `levelUpSelections[${lvl - 2}].chosenPathId`,
        code: 'PATH_REQUIRED',
        message: `Nível ${lvl}: escolha uma Trilha obrigatória.`,
        severity: 'error',
      });
    } else if (!dataRegistry.getPathById(selection.chosenPathId)) {
      issues.push({
        field: `levelUpSelections[${lvl - 2}].chosenPathId`,
        code: 'PATH_NOT_FOUND',
        message: `Nível ${lvl}: trilha "${selection.chosenPathId}" não existe no catálogo.`,
        severity: 'error',
      });
    }
  }

  if (reqs.needsAdvancedOrSecondPath) {
    if (!selection.advancedPathId && !selection.chosenPathId) {
      issues.push({
        field: `levelUpSelections[${lvl - 2}].advancedPathId`,
        code: 'ADVANCED_OR_SECOND_PATH_REQUIRED',
        message: `Nível ${lvl}: aprofunde sua Trilha atual ou escolha uma 2ª Trilha.`,
        severity: 'error',
      });
    } else if (selection.advancedPathId) {
      if (!selection.heroiAvancadoAttribute) {
        issues.push({
          field: `levelUpSelections[${lvl - 2}].heroiAvancadoAttribute`,
          code: 'HEROI_AVANCADO_ATTR_REQUIRED',
          message: `Nível ${lvl}: escolha o atributo que recebe +1 por Herói Avançado.`,
          severity: 'error',
        });
      } else if (sheet.baseAttributes[selection.heroiAvancadoAttribute] >= MAX_ATTRIBUTE_VALUE) {
        issues.push({
          field: `levelUpSelections[${lvl - 2}].heroiAvancadoAttribute`,
          code: 'ATTRIBUTE_AT_MAX',
          message: `Nível ${lvl}: atributo ${selection.heroiAvancadoAttribute} já atingiu o máximo (+${MAX_ATTRIBUTE_VALUE}).`,
          severity: 'error',
        });
      }
    }
  }

  if (reqs.needsTalentSelection) {
    if (!selection.chosenTalentId) {
      issues.push({
        field: `levelUpSelections[${lvl - 2}].chosenTalentId`,
        code: 'TALENT_REQUIRED',
        message: `Nível ${lvl}: selecione um Talento.`,
        severity: 'error',
      });
    } else if (selection.chosenTalentId.includes('aumento-atributo')) {
      if (!selection.talentAttributeIncrease) {
        issues.push({
          field: `levelUpSelections[${lvl - 2}].talentAttributeIncrease`,
          code: 'TALENT_ATTRIBUTE_REQUIRED',
          message: `Nível ${lvl}: escolha o atributo para receber +1 do talento Aumento de Atributo.`,
          severity: 'error',
        });
      } else if (sheet.baseAttributes[selection.talentAttributeIncrease] >= MAX_ATTRIBUTE_VALUE) {
        issues.push({
          field: `levelUpSelections[${lvl - 2}].talentAttributeIncrease`,
          code: 'ATTRIBUTE_AT_MAX',
          message: `Nível ${lvl}: atributo ${selection.talentAttributeIncrease} já atingiu o máximo (+${MAX_ATTRIBUTE_VALUE}).`,
          severity: 'error',
        });
      }
    }
  }

  if (reqs.newTricksCount > 0 && (selection.learnedTrickIds?.length ?? 0) < reqs.newTricksCount) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].learnedTrickIds`,
      code: 'TRICKS_REQUIRED',
      message: `Nível ${lvl}: escolha ${reqs.newTricksCount} novo(s) truque(s) mágico(s).`,
      severity: 'error',
    });
  }

  if (reqs.newSpellsCount > 0 && (selection.learnedSpellIds?.length ?? 0) < reqs.newSpellsCount) {
    issues.push({
      field: `levelUpSelections[${lvl - 2}].learnedSpellIds`,
      code: 'SPELLS_REQUIRED',
      message: `Nível ${lvl}: escolha ${reqs.newSpellsCount} nova(s) magia(s).`,
      severity: 'error',
    });
  }

  return issues;
}

/**
 * Valida o método oficial de Valores Fixos (p. 153):
 * - Pool base: [+3, +2, +1, +1, 0, -1]
 * - +1 em um atributo à escolha, sem ultrapassar +3.
 */
export function validateFixedAttributes(
  baseAttributes: AttributeRecord,
  bonusAttribute?: AttributeKey
): { valid: boolean; reason?: string } {
  const working = { ...baseAttributes };
  if (bonusAttribute) {
    if (working[bonusAttribute] > MAX_INITIAL_FIXED_ATTRIBUTE) {
      return {
        valid: false,
        reason: `Nenhum atributo pode iniciar acima de +${MAX_INITIAL_FIXED_ATTRIBUTE} no método Fixo.`,
      };
    }
    working[bonusAttribute] -= 1;
  } else {
    return {
      valid: false,
      reason: 'Escolha 1 atributo para receber o +1 adicional (máximo +3).',
    };
  }

  const actual = ATTRIBUTE_KEYS.map((k) => working[k]).sort((a, b) => b - a);
  const expected = [...FIXED_ATTRIBUTE_VALUES].sort((a, b) => b - a);
  const matches = actual.every((v, idx) => v === expected[idx]);

  if (!matches) {
    return {
      valid: false,
      reason: 'Os atributos base devem usar exatamente os valores fixos: +3, +2, +1, +1, 0 e -1.',
    };
  }

  return { valid: true };
}

export function isCreationStepComplete(
  step: CreationStepId,
  state: CreationWizardState
): boolean {
  switch (step) {
    case 'setup': {
      if (state.targetLevel === undefined) return true;
      return (
        typeof state.targetLevel === 'number' &&
        Number.isInteger(state.targetLevel) &&
        state.targetLevel >= 1 &&
        state.targetLevel <= 12
      );
    }
    case 'legacy': {
      if (!state.legacyId || !state.heritageId) return false;
      const legacy = dataRegistry.getLegacyById(state.legacyId);
      if (!legacy) return false;
      return legacy.heritages.some((h) => h.id === state.heritageId);
    }
    case 'background': {
      if (!state.backgroundId) return false;
      const bg = dataRegistry.getBackgroundById(state.backgroundId);
      if (!bg) return false;
      const picked =
        (state.backgroundSkillChoices?.length ?? 0) +
        (state.backgroundAptitudeChoices?.length ?? 0);
      return picked >= bg.skillChoices.pick;
    }
    case 'class': {
      if (!state.classId) return false;
      const cls = dataRegistry.getClassById(state.classId);
      if (!cls) return false;
      if (state.classId === 'combatente' && !state.fightingStyleId) return false;
      if (state.classId === 'especialista' && !state.specialtyId) return false;
      if (
        state.classId === 'ocultista' &&
        (!state.occultistTradition || !state.spellcastingAttribute)
      ) {
        return false;
      }
      const protCount = state.classProtectionChoices?.length ?? 0;
      if (protCount < cls.protectionProficiencies.chooseCount) return false;
      return true;
    }
    case 'attributes': {
      if (state.attributeMethod === 'fixed') {
        const res = validateFixedAttributes(
          state.baseAttributes,
          state.fixedBonusAttribute
        );
        if (!res.valid) return false;
      }
      const intAllowed = getIntBonusChoices(state.baseAttributes.INT);
      const intPicked =
        (state.intBonusSkillChoices?.length ?? 0) +
        (state.intBonusTrickChoices?.length ?? 0);
      return intPicked <= intAllowed;
    }
    case 'spells': {
      if (state.classId !== 'ocultista' || !state.occultistTradition) return true;
      const expected = getOccultistSpellsKnown(state.occultistTradition, 1);
      const tricksOk = (state.initialTrickIds?.length ?? 0) >= 3;
      const spellsOk = (state.initialSpellIds?.length ?? 0) >= expected.total;
      return tricksOk && spellsOk;
    }
    case 'progression': {
      const targetLevel = normalizeTargetLevel(state.targetLevel);
      if (targetLevel <= 1) return true;
      if (!state.classId) return false;
      let working = buildLevel1Sheet(state, 'preview');
      const initialClassId = working.classLevels[0]?.classId ?? state.classId;
      for (let lvl = 2; lvl <= targetLevel; lvl += 1) {
        const rawSelection = state.levelUpSelections?.[lvl - 2];
        const issues = validateWizardProgressionStep(
          working,
          rawSelection,
          initialClassId
        );
        if (issues.length > 0) return false;
        const resolved = resolveWizardLevelUpSelection(state, lvl - 2, initialClassId);
        working = applyLevelUp(working, resolved);
      }
      return true;
    }
    case 'equipment':
      return true;
    case 'details':
      return Boolean(state.name && state.name.trim().length > 0);
  }
}

/** Constrói a base de 1º nível de uma `SkyfallSheet` recalculada. */
export function buildLevel1Sheet(
  state: CreationWizardState,
  id: string = crypto.randomUUID()
): SkyfallSheet {
  const now = new Date().toISOString();
  const classId: ClassId = state.classId ?? 'combatente';
  const legacyId = state.legacyId ?? 'humani';
  const legacy = dataRegistry.getLegacyById(legacyId);
  const heritageId =
    state.heritageId ??
    (id === 'preview' ? '' : legacy?.heritages[0]?.id ?? 'humani-mortalha');
  const backgroundId = state.backgroundId ?? 'heroi-do-povo';
  const bg = dataRegistry.getBackgroundById(backgroundId);
  const cls = dataRegistry.getClassById(classId);

  // Coleta perícias de origem (Legado, Herança, Maldição, Antecedente) preservando duplicatas para regra p.111!
  const originSkillGrants: SkillId[] = [];
  if (legacy?.sheetActions) {
    for (const act of legacy.sheetActions) {
      if (act.type === 'grantSkill' && act.originPhase) {
        originSkillGrants.push(act.skillId);
      }
    }
  }
  const heritage = legacy?.heritages.find((h) => h.id === heritageId);
  if (heritage?.sheetActions) {
    for (const act of heritage.sheetActions) {
      if (act.type === 'grantSkill' && act.originPhase) {
        originSkillGrants.push(act.skillId);
      }
    }
  }
  if (state.backgroundSkillChoices) {
    originSkillGrants.push(...state.backgroundSkillChoices);
  }
  if (state.legacyTalentId) {
    const chosenTalent = dataRegistry.getTalentById(state.legacyTalentId);
    for (const act of chosenTalent?.sheetActions ?? []) {
      if (act.type === 'grantSkill') {
        originSkillGrants.push(act.skillId);
      }
    }
  }

  // Coleta perícias de classe + bônus de INT
  const classSkillGrants: SkillId[] = [
    ...(cls?.skillProficiencies.fixed ?? []),
    ...(state.classSkillChoices ?? []),
    ...(state.intBonusSkillChoices ?? []),
  ];

  // Proficiências em Proteções
  const protectionProficiencies: AttributeKey[] = [
    ...(cls?.protectionProficiencies.fixed ?? []),
    ...(state.classProtectionChoices ?? []),
  ];
  if (cls?.protectionProficiencies.usesSpellcastingAttr && state.spellcastingAttribute) {
    protectionProficiencies.push(state.spellcastingAttribute);
  }

  // Proficiências de equipamentos
  const equipmentProficiencies: string[] = [
    ...(cls?.armorProficiencies ?? []),
    ...(cls?.weaponProficiencies ?? []),
  ];
  for (const act of [...(bg?.sheetActions ?? []), ...(heritage?.sheetActions ?? [])]) {
    if (act.type === 'grantProficiency') {
      equipmentProficiencies.push(act.proficiency);
    }
  }

  // Idiomas
  const languages = Array.from(
    new Set(['Comum', ...(bg?.languagesFixed ?? []), ...(state.backgroundLanguages ?? [])])
  );

  // Talentos iniciais (Legado/Maldição)
  const talentIds = state.legacyTalentId ? [state.legacyTalentId] : [];

  // Sombrio começa com 2 falhas em testes de morte (p. 120)
  const initialDeathSavesFailed = state.curseId === 'sombrio' ? 2 : 0;

  const baseSheet: SkyfallSheet = {
    id,
    schemaVersion: 1,
    campaignId: state.campaignId,
    enabledPacks: state.enabledPacks ?? ['core'],
    createdAt: now,
    updatedAt: now,
    name: state.name?.trim() || 'Nova Personagem',
    pronouns: state.pronouns,
    playerName: state.playerName,
    status: 'complete',
    motivation: state.motivation,
    presentationPhrase: state.presentationPhrase,
    legacyId,
    heritageId,
    curseId: state.curseId,
    backgroundId,
    level: 1,
    classLevels: [
      {
        characterLevel: 1,
        classId,
        hpGainMethod: 'fixed',
      },
    ],
    pathIds: [],
    advancedPathIds: [],
    fightingStyleId: state.fightingStyleId,
    specialtyId: state.specialtyId,
    occultistTradition: state.occultistTradition,
    spellcastingAttribute: state.spellcastingAttribute,
    attributeMethod: state.attributeMethod,
    baseAttributes: { ...state.baseAttributes },
    originSkillGrants,
    originResistanceGrants: [],
    classSkillGrants,
    aptitudes: (state.backgroundAptitudeChoices ?? []).map((name, idx) => ({
      id: `apt-${idx + 1}`,
      name,
      rank: 'proficient' as const,
      defaultAttribute: 'INT' as const,
    })),
    languages,
    equipmentProficiencies,
    protectionProficiencies,
    talentIds,
    spellIds: [...(state.initialSpellIds ?? [])],
    trickIds: [
      ...(state.initialTrickIds ?? []),
      ...(state.intBonusTrickChoices ?? []),
    ],
    customAbilities: [],
    customEffects: [],
    inventory: state.initialInventory ?? [],
    wornClothingSlots: {},
    currency: {
      trocados:
        state.initialTrocados ??
        20 + getAboveLevel1BonusTrocados(state.targetLevel),
      pilas: 0,
      kurmacs: 0,
    },
    session: {
      currentHp: 999, // será ajustado ao maxHp no recalculateSheet
      tempHp: 0,
      hitDiceUsed: 0,
      currentEp: 999, // será ajustado ao maxEp no recalculateSheet
      tempEp: 0,
      catharsis: 1,
      shadowPointsSpent: 0,
      deathSavesFailed: initialDeathSavesFailed,
      shortRestsSinceLong: 0,
      activeConditionIds: [],
      activeEffects: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {} as SkyfallSheet['computed'],
  };

  const calculated = recalculateSheet(baseSheet);
  return {
    ...calculated,
    session: {
      ...calculated.session,
      currentHp: calculated.computed.maxHp,
      currentEp: calculated.computed.maxEp,
    },
  };
}

/**
 * Constrói uma `SkyfallSheet` inicial válida e já recalculada no nível definido
 * em `state.targetLevel` (1..12, padrão 1), aplicando sequencialmente `levelUpSelections`.
 */
export function buildInitialSheet(
  state: CreationWizardState,
  id: string = crypto.randomUUID()
): SkyfallSheet {
  let sheet = buildLevel1Sheet(state, id);
  const targetLevel = normalizeTargetLevel(state.targetLevel);
  if (targetLevel <= 1) return sheet;

  const initialClassId = sheet.classLevels[0]?.classId ?? state.classId ?? 'combatente';
  for (let lvl = 2; lvl <= targetLevel; lvl += 1) {
    const selection = resolveWizardLevelUpSelection(state, lvl - 2, initialClassId);
    const reqs = getLevelUpRequirements(
      sheet,
      selection.classId,
      selection.occultistTradition
    );
    const safeSelection: LevelUpSelection =
      id === 'preview' && selection.classId !== initialClassId && !reqs.canMulticlass
        ? { ...selection, classId: initialClassId }
        : selection;
    sheet = applyLevelUp(sheet, safeSelection);
  }

  return {
    ...sheet,
    session: {
      ...sheet.session,
      currentHp: sheet.computed.maxHp,
      currentEp: sheet.computed.maxEp,
    },
  };
}

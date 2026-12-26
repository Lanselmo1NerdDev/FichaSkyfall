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
  MAX_INITIAL_FIXED_ATTRIBUTE,
} from '@/types';
import { dataRegistry } from '@/data/registry';
import { getOccultistSpellsKnown } from '@/data/core/classes';
import { getIntBonusChoices } from '../formulas';
import { recalculateSheet } from '../recalculateSheet';

export type CreationStepId =
  | 'legacy'
  | 'background'
  | 'class'
  | 'attributes'
  | 'spells'
  | 'equipment'
  | 'details';

export interface CreationWizardState {
  campaignId?: string;
  enabledPacks?: ContentPackId[];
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
  name?: string;
  pronouns?: string;
  playerName?: string;
  motivation?: string;
  presentationPhrase?: string;
}

/**
 * Deriva dinamicamente os passos do Wizard com base nas escolhas atuais
 * (padrão `creationWizardRules.ts` do Fichas de Nimb — 100% puro e testável).
 */
export function getCreationSteps(state: CreationWizardState): CreationStepId[] {
  const steps: CreationStepId[] = ['legacy', 'background', 'class', 'attributes'];
  if (state.classId === 'ocultista') {
    steps.push('spells');
  }
  steps.push('equipment', 'details');
  return steps;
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
    case 'equipment':
      return true;
    case 'details':
      return Boolean(state.name && state.name.trim().length > 0);
  }
}

/** Constrói uma `SkyfallSheet` inicial (nível 1) válida e já recalculada. */
export function buildInitialSheet(
  state: CreationWizardState,
  id: string = crypto.randomUUID()
): SkyfallSheet {
  const now = new Date().toISOString();
  const classId: ClassId = state.classId ?? 'combatente';
  const legacyId = state.legacyId ?? 'humani';
  const legacy = dataRegistry.getLegacyById(legacyId);
  const heritageId = state.heritageId ?? legacy?.heritages[0]?.id ?? 'humani-mortalha';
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
      trocados: state.initialTrocados ?? 20,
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

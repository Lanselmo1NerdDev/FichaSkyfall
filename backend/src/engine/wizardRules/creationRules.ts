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

export interface HeritageEquipmentChoices {
  nacarWeaponId?: string;
  nacarLv5ArmorId?: string;
  nacarLv9WeaponId?: string;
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
  legacySkillChoices?: SkillId[];
  heritageId?: string;
  heritageSkillChoices?: SkillId[];
  heritageTrickChoices?: string[];
  heritageSpellChoices?: string[];
  heritageFightingStyleId?: string;
  heritageAptitudeChoices?: string[];
  heritageProficiencyMode?: 'fixed' | 'weapon';
  heritageWeaponProficiencyChoices?: string[];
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
  heritageEquipmentChoices?: HeritageEquipmentChoices;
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
      if (legacy.skillChoices) {
        const allowed = legacy.skillChoices.from
          ? new Set(legacy.skillChoices.from)
          : undefined;
        const picked = Array.from(new Set(state.legacySkillChoices ?? [])).filter(
          (sk) => !allowed || allowed.has(sk)
        );
        if (picked.length < legacy.skillChoices.pick) return false;
      }
      const heritage = legacy.heritages.find((h) => h.id === state.heritageId);
      if (!heritage) return false;
      if (heritage.skillChoices) {
        const allowed = heritage.skillChoices.from
          ? new Set(heritage.skillChoices.from)
          : undefined;
        const picked = Array.from(new Set(state.heritageSkillChoices ?? [])).filter(
          (sk) => !allowed || allowed.has(sk)
        );
        if (picked.length < heritage.skillChoices.pick) return false;
      }
      if (heritage.trickChoices) {
        const pickedTricks = Array.from(new Set(state.heritageTrickChoices ?? [])).filter(
          (tid) => dataRegistry.getSpellById(tid)?.layer === 'truque'
        );
        if (pickedTricks.length < heritage.trickChoices.pick) return false;
      }
      if (heritage.spellChoices) {
        const targetLayer = heritage.spellChoices.layer;
        const pickedSpells = Array.from(new Set(state.heritageSpellChoices ?? [])).filter(
          (sid) => dataRegistry.getSpellById(sid)?.layer === targetLayer
        );
        if (pickedSpells.length < heritage.spellChoices.pick) return false;
      }
      if (heritage.fightingStyleChoice) {
        const combatenteStyles =
          dataRegistry.getClassById('combatente')?.subChoices?.options ?? [];
        const validStyle = Boolean(
          state.heritageFightingStyleId &&
            combatenteStyles.some((o) => o.id === state.heritageFightingStyleId)
        );
        if (!validStyle) return false;
      }
      if (heritage.aptitudeChoices) {
        const pickedApts = Array.from(
          new Set(
            (state.heritageAptitudeChoices ?? [])
              .map((a) => a.trim())
              .filter(Boolean)
          )
        );
        if (pickedApts.length < heritage.aptitudeChoices.pick) return false;
      }
      if (heritage.proficiencyChoice) {
        const cfg = heritage.proficiencyChoice;
        if (state.heritageProficiencyMode === 'fixed') {
          // Proficiência fixa escolhida (ex.: Armaduras Leves)
        } else if (state.heritageProficiencyMode === 'weapon') {
          const weaponSet = new Set(
            dataRegistry
              .getEquipment()
              .filter((e) => e.category === cfg.weaponOption.category)
              .map((e) => e.name.toLowerCase())
          );
          const pickedWeapons = Array.from(
            new Set(state.heritageWeaponProficiencyChoices ?? [])
          ).filter((w) => weaponSet.has(w.toLowerCase()));
          if (pickedWeapons.length < cfg.weaponOption.pick) return false;
        } else {
          return false;
        }
      }
      if (heritage.weaponProficiencyChoices) {
        const cfg = heritage.weaponProficiencyChoices;
        const allEquipment = dataRegistry.getEquipment();
        const martialSet = new Set(
          allEquipment
            .filter((e) => e.category === cfg.category)
            .map((e) => e.name.toLowerCase())
        );
        const regionalSet = cfg.fallbackIfProficientInCategory
          ? new Set(
              allEquipment
                .filter((e) => e.category === cfg.fallbackIfProficientInCategory!.category)
                .map((e) => e.name.toLowerCase())
            )
          : new Set<string>();
        const picked = Array.from(new Set(state.heritageWeaponProficiencyChoices ?? []));
        const pickedMartial = picked.filter((w) => martialSet.has(w.toLowerCase()));
        const pickedRegional = picked.filter((w) => regionalSet.has(w.toLowerCase()));

        if (state.classId && cfg.fallbackIfProficientInCategory) {
          const cls = dataRegistry.getClassById(state.classId);
          const bg = state.backgroundId
            ? dataRegistry.getBackgroundById(state.backgroundId)
            : undefined;
          const targetLabel =
            cfg.fallbackIfProficientInCategory.proficiencyLabel.toLowerCase();
          const alreadyProficient =
            Boolean(
              cls?.weaponProficiencies.some((p) => p.toLowerCase() === targetLabel)
            ) ||
            Boolean(
              bg?.sheetActions?.some(
                (a) =>
                  a.type === 'grantProficiency' &&
                  a.proficiency.toLowerCase() === targetLabel
              )
            );
          if (alreadyProficient) {
            if (pickedRegional.length < cfg.fallbackIfProficientInCategory.pick) {
              return false;
            }
          } else if (pickedMartial.length < cfg.pick) {
            return false;
          }
        } else {
          const martialOk = pickedMartial.length >= cfg.pick;
          const regionalOk = Boolean(
            cfg.fallbackIfProficientInCategory &&
              pickedRegional.length >= cfg.fallbackIfProficientInCategory.pick
          );
          if (!martialOk && !regionalOk) return false;
        }
      }
      if (state.legacyTalentId) {
        const curse = state.curseId
          ? dataRegistry.getCurseById(state.curseId)
          : undefined;
        const pool = [...legacy.talents, ...(curse?.talents ?? [])];
        const chosenTalent = pool.find((t) => t.id === state.legacyTalentId);
        if (!chosenTalent) return false;
        if (chosenTalent.requirements && chosenTalent.requirements.length > 0) {
          const heritageOk = chosenTalent.requirements.some((group) =>
            group.every((req) =>
              req.type === 'heritage' ? req.heritageId === state.heritageId : true
            )
          );
          if (!heritageOk) return false;
        }
      }
      return true;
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
      if (
        state.classId === 'combatente' &&
        state.fightingStyleId &&
        state.heritageFightingStyleId &&
        state.fightingStyleId === state.heritageFightingStyleId
      ) {
        return false;
      }
      if (state.classId === 'especialista' && !state.specialtyId) return false;
      if (
        state.classId === 'ocultista' &&
        (!state.occultistTradition || !state.spellcastingAttribute)
      ) {
        return false;
      }
      const protCount = state.classProtectionChoices?.length ?? 0;
      if (protCount < cls.protectionProficiencies.chooseCount) return false;
      // Valida compatibilidade da escolha de armas de herança (ex.: Arcanum de Talyiesin) com a classe escolhida
      if (state.legacyId && state.heritageId) {
        const legacy = dataRegistry.getLegacyById(state.legacyId);
        const heritage = legacy?.heritages.find((h) => h.id === state.heritageId);
        const cfg = heritage?.weaponProficiencyChoices;
        if (cfg && cfg.fallbackIfProficientInCategory) {
          const targetLabel =
            cfg.fallbackIfProficientInCategory.proficiencyLabel.toLowerCase();
          const bg = state.backgroundId
            ? dataRegistry.getBackgroundById(state.backgroundId)
            : undefined;
          const alreadyProficient =
            cls.weaponProficiencies.some((p) => p.toLowerCase() === targetLabel) ||
            Boolean(
              bg?.sheetActions?.some(
                (a) =>
                  a.type === 'grantProficiency' &&
                  a.proficiency.toLowerCase() === targetLabel
              )
            );
          const allEquipment = dataRegistry.getEquipment();
          const allowedCategory = alreadyProficient
            ? cfg.fallbackIfProficientInCategory.category
            : cfg.category;
          const requiredPick = alreadyProficient
            ? cfg.fallbackIfProficientInCategory.pick
            : cfg.pick;
          const allowedSet = new Set(
            allEquipment
              .filter((e) => e.category === allowedCategory)
              .map((e) => e.name.toLowerCase())
          );
          const validCount = Array.from(
            new Set(state.heritageWeaponProficiencyChoices ?? [])
          ).filter((w) => allowedSet.has(w.toLowerCase())).length;
          if (validCount < requiredPick) return false;
        }
        const profCfg = heritage?.proficiencyChoice;
        if (profCfg && state.heritageProficiencyMode === 'weapon') {
          const allowedSet = new Set(
            dataRegistry
              .getEquipment()
              .filter((e) => e.category === profCfg.weaponOption.category)
              .map((e) => e.name.toLowerCase())
          );
          const validCount = Array.from(
            new Set(state.heritageWeaponProficiencyChoices ?? [])
          ).filter((w) => allowedSet.has(w.toLowerCase())).length;
          if (validCount < profCfg.weaponOption.pick) return false;
        }
      }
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
  let validLegacySkills: SkillId[] | undefined;
  if (legacy?.skillChoices && state.legacySkillChoices?.length) {
    const allowed = legacy.skillChoices.from
      ? new Set(legacy.skillChoices.from)
      : undefined;
    validLegacySkills = Array.from(new Set(state.legacySkillChoices))
      .filter((sk) => !allowed || allowed.has(sk))
      .slice(0, legacy.skillChoices.pick);
    originSkillGrants.push(...validLegacySkills);
  }
  const heritage = legacy?.heritages.find((h) => h.id === heritageId);
  if (heritage?.sheetActions) {
    for (const act of heritage.sheetActions) {
      if (act.type === 'grantSkill' && act.originPhase) {
        originSkillGrants.push(act.skillId);
      }
    }
  }
  if (heritage?.skillChoices && state.heritageSkillChoices?.length) {
    const allowed = heritage.skillChoices.from
      ? new Set(heritage.skillChoices.from)
      : undefined;
    const validHeritageSkills = Array.from(new Set(state.heritageSkillChoices))
      .filter((sk) => !allowed || allowed.has(sk))
      .slice(0, heritage.skillChoices.pick);
    originSkillGrants.push(...validHeritageSkills);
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
  if (heritage?.weaponProficiencyChoices && state.heritageWeaponProficiencyChoices?.length) {
    const cfg = heritage.weaponProficiencyChoices;
    const fallback = cfg.fallbackIfProficientInCategory;
    const alreadyProficient = Boolean(
      fallback &&
        equipmentProficiencies.some(
          (p) => p.toLowerCase() === fallback.proficiencyLabel.toLowerCase()
        )
    );
    const allowedCategory =
      alreadyProficient && fallback ? fallback.category : cfg.category;
    const maxPick = alreadyProficient && fallback ? fallback.pick : cfg.pick;
    const allowedNamesByLower = new Map(
      dataRegistry
        .getEquipment()
        .filter((e) => e.category === allowedCategory)
        .map((e) => [e.name.toLowerCase(), e.name])
    );
    const validWeapons = Array.from(new Set(state.heritageWeaponProficiencyChoices))
      .map((w) => allowedNamesByLower.get(w.toLowerCase()))
      .filter((name): name is string => Boolean(name))
      .slice(0, maxPick);
    for (const weaponName of validWeapons) {
      if (!equipmentProficiencies.some((p) => p.toLowerCase() === weaponName.toLowerCase())) {
        equipmentProficiencies.push(weaponName);
      }
    }
  }
  if (heritage?.proficiencyChoice) {
    const cfg = heritage.proficiencyChoice;
    if (state.heritageProficiencyMode === 'fixed') {
      const targetProf = cfg.fixedOption.proficiency;
      if (!equipmentProficiencies.some((p) => p.toLowerCase() === targetProf.toLowerCase())) {
        equipmentProficiencies.push(targetProf);
      }
    } else if (state.heritageProficiencyMode === 'weapon') {
      const allowedNamesByLower = new Map(
        dataRegistry
          .getEquipment()
          .filter((e) => e.category === cfg.weaponOption.category)
          .map((e) => [e.name.toLowerCase(), e.name])
      );
      const validWeapons = Array.from(new Set(state.heritageWeaponProficiencyChoices ?? []))
        .map((w) => allowedNamesByLower.get(w.toLowerCase()))
        .filter((name): name is string => Boolean(name))
        .slice(0, cfg.weaponOption.pick);
      for (const weaponName of validWeapons) {
        if (!equipmentProficiencies.some((p) => p.toLowerCase() === weaponName.toLowerCase())) {
          equipmentProficiencies.push(weaponName);
        }
      }
    }
  }

  // Idiomas
  const languages = Array.from(
    new Set(['Comum', ...(bg?.languagesFixed ?? []), ...(state.backgroundLanguages ?? [])])
  );

  // Magias aprendidas por Herança/Legado (não sofrem penalidade arcana de armaduras e escudos)
  const validHeritageSpells = heritage?.spellChoices
    ? Array.from(new Set(state.heritageSpellChoices ?? []))
        .filter((sid) => dataRegistry.getSpellById(sid)?.layer === heritage.spellChoices!.layer)
        .slice(0, heritage.spellChoices.pick)
    : [];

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
    ...(validLegacySkills && validLegacySkills.length > 0
      ? { legacySkillChoices: validLegacySkills }
      : {}),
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
    ...(heritage?.fightingStyleChoice && state.heritageFightingStyleId
      ? { heritageFightingStyleId: state.heritageFightingStyleId }
      : {}),
    specialtyId: state.specialtyId,
    occultistTradition: state.occultistTradition,
    spellcastingAttribute: state.spellcastingAttribute,
    attributeMethod: state.attributeMethod,
    baseAttributes: { ...state.baseAttributes },
    originSkillGrants,
    originResistanceGrants: [],
    classSkillGrants,
    aptitudes: (() => {
      const validHeritageApts = heritage?.aptitudeChoices
        ? Array.from(
            new Set(
              (state.heritageAptitudeChoices ?? [])
                .map((a) => a.trim())
                .filter(Boolean)
            )
          ).slice(0, heritage.aptitudeChoices.pick)
        : [];
      const bgApts = (state.backgroundAptitudeChoices ?? [])
        .map((a) => a.trim())
        .filter(Boolean);
      const merged = new Map<string, { name: string; count: number }>();
      for (const name of [...validHeritageApts, ...bgApts]) {
        const key = name.toLowerCase();
        const prev = merged.get(key);
        if (prev) {
          prev.count += 1;
        } else {
          merged.set(key, { name, count: 1 });
        }
      }
      return Array.from(merged.values()).map((entry, idx) => ({
        id: `apt-${idx + 1}`,
        name: entry.name,
        rank: entry.count > 1 ? ('expert' as const) : ('proficient' as const),
        defaultAttribute: 'INT' as const,
      }));
    })(),
    languages,
    equipmentProficiencies,
    protectionProficiencies,
    talentIds,
    spellIds: Array.from(
      new Set([...(state.initialSpellIds ?? []), ...validHeritageSpells])
    ),
    ...(validHeritageSpells.length > 0
      ? { legacySpellIds: validHeritageSpells }
      : {}),
    trickIds: Array.from(
      new Set([
        ...(state.initialTrickIds ?? []),
        ...(state.intBonusTrickChoices ?? []),
        ...(heritage?.trickChoices
          ? (state.heritageTrickChoices ?? [])
              .filter((tid) => dataRegistry.getSpellById(tid)?.layer === 'truque')
              .slice(0, heritage.trickChoices.pick)
          : []),
      ])
    ),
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

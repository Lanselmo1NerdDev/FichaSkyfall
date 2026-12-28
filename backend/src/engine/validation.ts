import type {
  AttributeRecord,
  CampaignRestrictions,
  ClassId,
  SkyfallSheet,
  TalentDefinition,
} from '@/types';
import {
  ATTRIBUTE_KEYS,
  DEFAULT_CAMPAIGN_RESTRICTIONS,
  MAX_ATTRIBUTE_VALUE,
} from '@/types';
import { dataRegistry } from '@/data/registry';
import { getOccultistSpellsKnown } from '@/data/core/classes';
import { getIntBonusChoices, getMaxVolume } from './formulas';
import { meetsRequirements } from './actions/conditions';
import { recalculateSheet } from './recalculateSheet';
import {
  buildLevel1Sheet,
  getCreationSteps,
  isCreationStepComplete,
  normalizeTargetLevel,
  resolveWizardLevelUpSelection,
  validateFixedAttributes,
  validateWizardProgressionStep,
  type CreationStepId,
  type CreationWizardState,
  type WizardLevelUpDraft,
} from './wizardRules/creationRules';
import {
  applyLevelUp,
  getLevelUpRequirements,
  type LevelUpRequirements,
  type LevelUpSelection,
} from './wizardRules/levelUpRules';

export interface ValidationIssue {
  field: string;
  code: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface SheetValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface WizardProgressionLevelEvaluation {
  characterLevel: number;
  selection: WizardLevelUpDraft;
  requirements: LevelUpRequirements;
  eligibleTalents: TalentDefinition[];
  availablePaths: Array<{ id: string; name: string; category: string; summary: string }>;
  existingPathIds: string[];
  existingSpellIds: string[];
  existingTrickIds: string[];
  baseAttributesBeforeLevel: AttributeRecord;
  effectiveConBeforeLevel: number;
  valid: boolean;
  issues: ValidationIssue[];
}

export interface WizardEvaluationResult {
  steps: CreationStepId[];
  stepStatuses: Record<CreationStepId, boolean>;
  canFinish: boolean;
  fixedAttributesValidation: { valid: boolean; reason?: string };
  intBonusAllowed: number;
  maxVolume: number;
  usedVolume: number;
  occultistSpellsExpected: { total: number; tricks: number } | null;
  progressionLevels?: WizardProgressionLevelEvaluation[];
  preview: SkyfallSheet;
}

export interface LevelUpOptionsResult {
  requirements: LevelUpRequirements;
  eligibleTalents: TalentDefinition[];
  availablePaths: Array<{ id: string; name: string; category: string; summary: string }>;
}

/**
 * Validação completa de domínio de uma ficha Skyfall RPG (Livro 1.0).
 * Executa exclusivamente no backend para garantir integridade das regras.
 */
export function validateSheet(sheet: SkyfallSheet): SheetValidationResult {
  const recalculated = recalculateSheet(sheet);
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (!recalculated.name || recalculated.name.trim().length === 0) {
    errors.push({
      field: 'name',
      code: 'NAME_REQUIRED',
      message: 'O nome da personagem é obrigatório.',
      severity: 'error',
    });
  }

  if (recalculated.level < 1 || recalculated.level > 12) {
    errors.push({
      field: 'level',
      code: 'LEVEL_OUT_OF_RANGE',
      message: 'O nível da personagem deve estar entre 1 e 12.',
      severity: 'error',
    });
  }

  if (recalculated.classLevels.length === 0) {
    errors.push({
      field: 'classLevels',
      code: 'CLASS_LEVELS_EMPTY',
      message: 'A ficha deve possuir ao menos um registro de nível de classe.',
      severity: 'error',
    });
  } else {
    const initialClassId = recalculated.classLevels[0]?.classId;
    for (let i = 0; i < recalculated.classLevels.length; i += 1) {
      const entry = recalculated.classLevels[i]!;
      if (i < 2 && entry.classId !== initialClassId) {
        errors.push({
          field: `classLevels[${i}]`,
          code: 'MULTICLASS_TOO_EARLY',
          message: 'Multiclasse só é permitida a partir do 3º nível de personagem.',
          severity: 'error',
        });
      }
    }
  }

  const legacy = dataRegistry.getLegacyById(recalculated.legacyId);
  if (!legacy) {
    errors.push({
      field: 'legacyId',
      code: 'LEGACY_NOT_FOUND',
      message: `Legado "${recalculated.legacyId}" não existe no catálogo.`,
      severity: 'error',
    });
  } else if (!legacy.heritages.some((h) => h.id === recalculated.heritageId)) {
    errors.push({
      field: 'heritageId',
      code: 'HERITAGE_INVALID_FOR_LEGACY',
      message: `Herança "${recalculated.heritageId}" não pertence ao legado "${legacy.name}".`,
      severity: 'error',
    });
  }

  if (recalculated.curseId && !dataRegistry.getCurseById(recalculated.curseId)) {
    errors.push({
      field: 'curseId',
      code: 'CURSE_NOT_FOUND',
      message: `Maldição "${recalculated.curseId}" não existe no catálogo.`,
      severity: 'error',
    });
  }

  if (!dataRegistry.getBackgroundById(recalculated.backgroundId)) {
    errors.push({
      field: 'backgroundId',
      code: 'BACKGROUND_NOT_FOUND',
      message: `Antecedente "${recalculated.backgroundId}" não existe no catálogo.`,
      severity: 'error',
    });
  }

  for (const attr of ATTRIBUTE_KEYS) {
    const val = recalculated.baseAttributes[attr];
    if (typeof val !== 'number' || Number.isNaN(val)) {
      errors.push({
        field: `baseAttributes.${attr}`,
        code: 'ATTRIBUTE_INVALID',
        message: `Atributo ${attr} inválido.`,
        severity: 'error',
      });
    } else if (val > MAX_ATTRIBUTE_VALUE) {
      errors.push({
        field: `baseAttributes.${attr}`,
        code: 'ATTRIBUTE_ABOVE_MAX',
        message: `Atributo base ${attr} (${val}) ultrapassa o limite máximo de +${MAX_ATTRIBUTE_VALUE}.`,
        severity: 'error',
      });
    }
  }

  for (const pathId of recalculated.pathIds) {
    if (!dataRegistry.getPathById(pathId)) {
      errors.push({
        field: 'pathIds',
        code: 'PATH_NOT_FOUND',
        message: `Trilha "${pathId}" não existe no catálogo.`,
        severity: 'error',
      });
    }
  }

  for (const advId of recalculated.advancedPathIds) {
    if (!recalculated.pathIds.includes(advId)) {
      errors.push({
        field: 'advancedPathIds',
        code: 'ADVANCED_PATH_NOT_OWNED',
        message: `Trilha avançada "${advId}" exige possuir a trilha base.`,
        severity: 'error',
      });
    }
  }

  // Avisos mecânicos (não bloqueantes)
  if (recalculated.computed.isAboveHardVolumeLimit) {
    warnings.push({
      field: 'inventory',
      code: 'VOLUME_HARD_LIMIT',
      message: `Volume (${recalculated.computed.usedVolume}) excede o limite rígido (${recalculated.computed.maxVolume * 2}).`,
      severity: 'warning',
    });
  } else if (recalculated.computed.isOverloaded) {
    warnings.push({
      field: 'inventory',
      code: 'VOLUME_OVERLOADED',
      message: `Personagem sobrecarregada (${recalculated.computed.usedVolume}/${recalculated.computed.maxVolume} de volume).`,
      severity: 'warning',
    });
  }

  if (recalculated.computed.isOverFragmentLimit) {
    warnings.push({
      field: 'inventory',
      code: 'ARCANE_FRAGMENTATION_EXCEEDED',
      message: `Fragmentos arcanos (${recalculated.computed.usedArcaneFragments}) excedem o limite (${recalculated.computed.arcaneFragmentLimit}).`,
      severity: 'warning',
    });
  }

  if (recalculated.computed.shadowHealingStatus === 'blocked') {
    warnings.push({
      field: 'session.shadowPointsSpent',
      code: 'SHADOW_HEALING_BLOCKED',
      message: 'Com 5 pontos de Sombra gastos, cura mágica está bloqueada (p. 24).',
      severity: 'warning',
    });
  } else if (recalculated.computed.shadowHealingStatus === 'halved') {
    warnings.push({
      field: 'session.shadowPointsSpent',
      code: 'SHADOW_HEALING_HALVED',
      message: 'Com 3+ pontos de Sombra gastos, cura mágica é reduzida pela metade (p. 24).',
      severity: 'warning',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Avalia o estado atual do Wizard de Criação em uma única chamada de backend:
 * passos dinâmicos, status de completude, validações de atributos, progressão de níveis (2..12),
 * limites e preview recalculado.
 */
export function evaluateWizardState(
  state: CreationWizardState
): WizardEvaluationResult {
  const steps = getCreationSteps(state);
  const targetLevel = normalizeTargetLevel(state.targetLevel);
  const restrictions: CampaignRestrictions = {
    ...DEFAULT_CAMPAIGN_RESTRICTIONS,
    enabledPacks: state.enabledPacks ?? ['core'],
  };

  let preview = buildLevel1Sheet(state, 'preview');
  let progressionLevels: WizardProgressionLevelEvaluation[] | undefined;

  if (targetLevel > 1) {
    progressionLevels = [];
    const initialClassId = preview.classLevels[0]?.classId ?? state.classId ?? 'combatente';

    for (let lvl = 2; lvl <= targetLevel; lvl += 1) {
      const rawSelection = state.levelUpSelections?.[lvl - 2];
      const resolvedSelection = resolveWizardLevelUpSelection(
        state,
        lvl - 2,
        initialClassId
      );
      const reqs = getLevelUpRequirements(
        preview,
        resolvedSelection.classId,
        resolvedSelection.occultistTradition
      );
      const effectiveClassId =
        resolvedSelection.classId !== initialClassId && !reqs.canMulticlass
          ? initialClassId
          : resolvedSelection.classId;
      const options = getLevelUpOptions(preview, effectiveClassId, restrictions);
      const issues = validateWizardProgressionStep(
        preview,
        rawSelection,
        initialClassId
      );

      progressionLevels.push({
        characterLevel: lvl,
        selection: rawSelection ?? (lvl === 2 ? { classId: initialClassId } : {}),
        requirements: reqs,
        eligibleTalents: options.eligibleTalents,
        availablePaths: options.availablePaths,
        existingPathIds: [...preview.pathIds],
        existingSpellIds: [...preview.spellIds],
        existingTrickIds: [...preview.trickIds],
        baseAttributesBeforeLevel: { ...preview.baseAttributes },
        effectiveConBeforeLevel: preview.computed.effectiveAttributes.CON,
        valid: issues.length === 0,
        issues,
      });

      const safeSelection: LevelUpSelection =
        effectiveClassId !== resolvedSelection.classId
          ? { ...resolvedSelection, classId: effectiveClassId }
          : resolvedSelection;
      preview = applyLevelUp(preview, safeSelection);
    }

    preview = {
      ...preview,
      session: {
        ...preview.session,
        currentHp: preview.computed.maxHp,
        currentEp: preview.computed.maxEp,
      },
    };
  }

  const stepStatuses = {} as Record<CreationStepId, boolean>;
  for (const step of steps) {
    if (step === 'progression') {
      stepStatuses[step] = Boolean(
        state.classId && (progressionLevels?.every((l) => l.valid) ?? true)
      );
    } else {
      stepStatuses[step] = isCreationStepComplete(step, state);
    }
  }

  const fixedAttributesValidation =
    state.attributeMethod === 'fixed'
      ? validateFixedAttributes(state.baseAttributes, state.fixedBonusAttribute)
      : { valid: true };

  const intBonusAllowed = getIntBonusChoices(state.baseAttributes.INT);
  const maxVolume = getMaxVolume(preview.computed.effectiveAttributes.FOR);
  const usedVolume = (state.initialInventory ?? []).reduce(
    (sum, item) => sum + item.volume * item.quantity,
    0
  );

  const occultistSpellsExpected =
    state.classId === 'ocultista'
      ? {
          total: getOccultistSpellsKnown(state.occultistTradition ?? 'foco', 1).total,
          tricks: 3,
        }
      : null;

  return {
    steps,
    stepStatuses,
    canFinish: steps.every((s) => stepStatuses[s]),
    fixedAttributesValidation,
    intBonusAllowed,
    maxVolume,
    usedVolume,
    occultistSpellsExpected,
    ...(progressionLevels ? { progressionLevels } : {}),
    preview,
  };
}

export function validateWizardForBuild(state: CreationWizardState): {
  valid: boolean;
  incompleteSteps: CreationStepId[];
  issues: ValidationIssue[];
} {
  const steps = getCreationSteps(state);
  const incompleteSteps = steps.filter((step) => !isCreationStepComplete(step, state));
  const issues: ValidationIssue[] = [];

  if (state.attributeMethod === 'fixed') {
    const fixedCheck = validateFixedAttributes(
      state.baseAttributes,
      state.fixedBonusAttribute
    );
    if (!fixedCheck.valid) {
      issues.push({
        field: 'baseAttributes',
        code: 'FIXED_ATTRIBUTES_INVALID',
        message: fixedCheck.reason ?? 'Distribuição de atributos fixos inválida.',
        severity: 'error',
      });
    }
  }

  const intAllowed = getIntBonusChoices(state.baseAttributes.INT);
  const intUsed =
    (state.intBonusSkillChoices?.length ?? 0) +
    (state.intBonusTrickChoices?.length ?? 0);
  if (intUsed > intAllowed) {
    issues.push({
      field: 'intBonusChoices',
      code: 'INT_BONUS_EXCEEDED',
      message: `Escolhas de bônus de INT (${intUsed}) excedem o permitido (${intAllowed}).`,
      severity: 'error',
    });
  }

  const targetLevel = normalizeTargetLevel(state.targetLevel);
  if (targetLevel > 1 && state.classId) {
    let working = buildLevel1Sheet(state, 'preview');
    const initialClassId = working.classLevels[0]?.classId ?? state.classId;
    for (let lvl = 2; lvl <= targetLevel; lvl += 1) {
      const rawSelection = state.levelUpSelections?.[lvl - 2];
      const resolved = resolveWizardLevelUpSelection(state, lvl - 2, initialClassId);
      const levelIssues = validateWizardProgressionStep(
        working,
        rawSelection,
        initialClassId
      );
      issues.push(...levelIssues);
      if (resolved.classId !== initialClassId && lvl < 3) {
        working = applyLevelUp(working, { ...resolved, classId: initialClassId });
      } else {
        working = applyLevelUp(working, resolved);
      }
    }
  }

  for (const step of incompleteSteps) {
    issues.push({
      field: step,
      code: 'WIZARD_STEP_INCOMPLETE',
      message: `A etapa "${step}" ainda não foi concluída.`,
      severity: 'error',
    });
  }

  return {
    valid: incompleteSteps.length === 0 && issues.length === 0,
    incompleteSteps,
    issues,
  };
}

export function getLevelUpOptions(
  sheet: SkyfallSheet,
  chosenClassId: ClassId,
  restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
): LevelUpOptionsResult {
  const recalculated = recalculateSheet(sheet);
  const requirements = getLevelUpRequirements(recalculated, chosenClassId);
  const clsDef = dataRegistry.getClassById(chosenClassId);
  const legacy = dataRegistry.getLegacyById(recalculated.legacyId);
  const curse = recalculated.curseId
    ? dataRegistry.getCurseById(recalculated.curseId)
    : undefined;
  const paths = recalculated.pathIds
    .map((id) => dataRegistry.getPathById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const allCandidateTalents: TalentDefinition[] = [
    ...(clsDef?.talents ?? []),
    ...(legacy?.talents ?? []),
    ...(curse?.talents ?? []),
    ...paths.flatMap((p) => p.talents),
  ];

  const eligibleTalents = allCandidateTalents.filter((talent) =>
    meetsRequirements(talent.requirements, recalculated)
  );

  const availablePaths = dataRegistry.getPaths(restrictions).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    summary: p.summary,
  }));

  return {
    requirements,
    eligibleTalents,
    availablePaths,
  };
}

export function validateLevelUpSelection(
  sheet: SkyfallSheet,
  selection: LevelUpSelection
): { valid: boolean; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];
  const recalculated = recalculateSheet(sheet);

  if (recalculated.level >= 12) {
    issues.push({
      field: 'level',
      code: 'MAX_LEVEL_REACHED',
      message: 'O nível máximo em Skyfall RPG é 12.',
      severity: 'error',
    });
    return { valid: false, issues };
  }

  const reqs = getLevelUpRequirements(recalculated, selection.classId);
  const initialClassId = recalculated.classLevels[0]?.classId ?? selection.classId;
  if (selection.classId !== initialClassId && !reqs.canMulticlass) {
    issues.push({
      field: 'classId',
      code: 'MULTICLASS_RESTRICTED',
      message: 'Multiclasse só é permitida a partir do 3º nível de personagem.',
      severity: 'error',
    });
  }

  const clsDef = dataRegistry.getClassById(selection.classId);
  if (!clsDef) {
    issues.push({
      field: 'classId',
      code: 'CLASS_NOT_FOUND',
      message: `Classe "${selection.classId}" inválida.`,
      severity: 'error',
    });
  } else if (selection.hpGainMethod === 'roll') {
    if (
      typeof selection.hpRollValue !== 'number' ||
      selection.hpRollValue < 1 ||
      selection.hpRollValue > clsDef.hitDie
    ) {
      issues.push({
        field: 'hpRollValue',
        code: 'HP_ROLL_OUT_OF_RANGE',
        message: `Rolagem de PV deve estar entre 1 e ${clsDef.hitDie}.`,
        severity: 'error',
      });
    }
  }

  if (reqs.needsPathSelection && !selection.chosenPathId) {
    issues.push({
      field: 'chosenPathId',
      code: 'PATH_REQUIRED',
      message: 'Escolha uma Trilha obrigatória no 2º nível.',
      severity: 'error',
    });
  }

  if (
    reqs.needsAdvancedOrSecondPath &&
    !selection.advancedPathId &&
    !selection.chosenPathId
  ) {
    issues.push({
      field: 'advancedPathId',
      code: 'ADVANCED_OR_SECOND_PATH_REQUIRED',
      message: 'No 7º nível, aprofunde sua Trilha atual ou escolha uma 2ª Trilha.',
      severity: 'error',
    });
  }

  if (reqs.needsTalentSelection && !selection.chosenTalentId) {
    issues.push({
      field: 'chosenTalentId',
      code: 'TALENT_REQUIRED',
      message: 'Selecione um Talento para este nível.',
      severity: 'error',
    });
  }

  if (
    reqs.needsOccultistSetup &&
    (!selection.occultistTradition || !selection.spellcastingAttribute)
  ) {
    issues.push({
      field: 'occultistTradition',
      code: 'OCCULTIST_SETUP_REQUIRED',
      message: 'Defina Tradição Ocultista e Atributo-Chave ao adquirir o 1º nível de Ocultista.',
      severity: 'error',
    });
  }

  if (
    selection.talentAttributeIncrease &&
    recalculated.baseAttributes[selection.talentAttributeIncrease] >= MAX_ATTRIBUTE_VALUE
  ) {
    issues.push({
      field: 'talentAttributeIncrease',
      code: 'ATTRIBUTE_AT_MAX',
      message: `Atributo ${selection.talentAttributeIncrease} já atingiu o máximo (+${MAX_ATTRIBUTE_VALUE}).`,
      severity: 'error',
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
